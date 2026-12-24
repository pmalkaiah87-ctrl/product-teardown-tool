import { test } from 'node:test';
import assert from 'node:assert/strict';
import { spawn } from 'node:child_process';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import crypto from 'node:crypto';
import { sign } from '../server/alibaba.mjs';

const root = path.join(path.dirname(fileURLToPath(import.meta.url)), '..');
const PORT = 8790 + Math.floor(Math.random() * 50);

test('1688 签名：参数排序后 HMAC-SHA1 大写 hex', () => {
  const params = { b: '2', a: '1' };
  const secret = 'test-secret';
  const expected = crypto.createHmac('sha1', secret).update('a1b2').digest('hex').toUpperCase();
  assert.equal(sign(params, secret), expected);
});

test('mock 后端：health / search / analyze', async () => {
  const child = spawn(process.execPath, [path.join(root, 'server/server.mjs')], {
    env: Object.assign({}, process.env, { PORT: String(PORT), MOCK: '1', DISABLE_ENV_FILE: '1' }),
    stdio: 'ignore'
  });
  try {
    let ready = false;
    for (let i = 0; i < 60; i += 1) {
      try {
        const r = await fetch('http://127.0.0.1:' + PORT + '/api/health');
        if (r.ok) { ready = true; break; }
      } catch (e) { /* waiting */ }
      await new Promise((r) => setTimeout(r, 100));
    }
    assert.ok(ready, 'server not ready');

    const health = await (await fetch('http://127.0.0.1:' + PORT + '/api/health')).json();
    assert.equal(health.ok, true);
    assert.equal(health.mock, true);

    const search = await (await fetch('http://127.0.0.1:' + PORT + '/api/search', {
      method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ q: '折叠走步机' })
    })).json();
    assert.equal(search.provider, 'mock');
    assert.equal(search.mock, true);
    assert.ok(search.warning.indexOf('MOCK') >= 0);
    assert.ok(search.candidates.length >= 1);
    assert.ok(search.candidates[0].price > 0);
    assert.equal(search.candidates[0].mock, true);

    const unknownSearch = await (await fetch('http://127.0.0.1:' + PORT + '/api/search', {
      method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ q: '不锈钢保温杯 500ml' })
    })).json();
    assert.equal(unknownSearch.provider, 'mock');
    assert.equal(unknownSearch.candidates.length, 0);
    assert.ok(unknownSearch.warning.indexOf('未匹配') >= 0);

    const analyze = await (await fetch('http://127.0.0.1:' + PORT + '/api/analyze', {
      method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ name: '铁架床' })
    })).json();
    assert.equal(analyze.subCategory, '铁架床');
    assert.ok(analyze.parts.length >= 5);
    const p0 = analyze.parts[0];
    assert.ok(p0.module && p0.layer && p0.role && p0.confidence);
    assert.ok('materialClass' in p0 && 'materialHint' in p0 && 'evidence' in p0);
    assert.ok(Array.isArray(analyze.warnings) && analyze.warnings.length >= 1);
  } finally {
    child.kill();
  }
});

test('非 MOCK 模式：搜索未配置时明确报错，不静默返回 mock', async () => {
  const port = 8840 + Math.floor(Math.random() * 30);
  const child = spawn(process.execPath, [path.join(root, 'server/server.mjs')], {
    env: Object.assign({}, process.env, {
      PORT: String(port), MOCK: '0', DISABLE_ENV_FILE: '1',
      DASHSCOPE_API_KEY: '', ALIBABA_APP_KEY: '', ALIBABA_APP_SECRET: '',
      ALIBABA_ACCESS_TOKEN: '', ALIBABA_SEARCH_API: '', ALIBABA_DETAIL_API: ''
    }),
    stdio: 'ignore'
  });
  try {
    let ready = false;
    for (let i = 0; i < 60; i += 1) {
      try {
        const r = await fetch('http://127.0.0.1:' + port + '/api/health');
        if (r.ok) { ready = true; break; }
      } catch (e) { /* waiting */ }
      await new Promise((r) => setTimeout(r, 100));
    }
    assert.ok(ready, 'server not ready');

    const health = await (await fetch('http://127.0.0.1:' + port + '/api/health')).json();
    assert.equal(health.mock, false);
    assert.equal(health.providers.alibaba1688, false);
    assert.equal(health.providers.dashscope, false);

    const sr = await fetch('http://127.0.0.1:' + port + '/api/search', {
      method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ q: '不锈钢保温杯 500ml' })
    });
    assert.equal(sr.status, 503);
    const search = await sr.json();
    assert.equal(search.ok, false);
    assert.equal(search.provider, 'unconfigured');
    assert.equal(search.candidates.length, 0);
    assert.ok(search.error.indexOf('1688') >= 0);

    const ar = await fetch('http://127.0.0.1:' + port + '/api/analyze', {
      method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ name: '不锈钢保温杯 500ml' })
    });
    assert.equal(ar.status, 503);
    const analyze = await ar.json();
    assert.ok(analyze.error.indexOf('DASHSCOPE_API_KEY') >= 0);
  } finally {
    child.kill();
  }
});
