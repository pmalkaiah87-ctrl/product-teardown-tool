import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import vm from 'node:vm';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { createRequire } from 'node:module';

const require = createRequire(import.meta.url);
const core = require('../js/core.js');
const here = path.dirname(fileURLToPath(import.meta.url));
const root = path.join(here, '..');

function loadProcesses() {
  const ctx = { window: {} };
  vm.createContext(ctx);
  vm.runInContext(fs.readFileSync(path.join(root, 'js/data.processes.js'), 'utf8'), ctx);
  return ctx.window.TD_PROCESSES;
}

const db = loadProcesses();

test('工艺知识库覆盖 PROCESS_LIBRARY 的每道工序与每个方法', () => {
  assert.ok(Array.isArray(db.steps));
  core.PROCESS_LIBRARY.forEach((step) => {
    const found = db.steps.find((s) => s.step === step.step);
    assert.ok(found, '缺少工序：' + step.step);
    step.methods.forEach((method) => {
      const entry = found.methods.find((m) => m.method === method);
      assert.ok(entry, '缺少工艺方法：' + step.step + ' / ' + method);
    });
    assert.equal(found.methods.length, step.methods.length);
  });
  assert.equal(db.steps.reduce((n, s) => n + s.methods.length, 0), 27);
});

test('每个工艺方法都有说明、原理、适用场景、要点、成本与标准/来源', () => {
  db.steps.forEach((s) => {
    assert.ok(s.summary && s.summary.length >= 8, s.step + ' 工序摘要过短');
    s.methods.forEach((m) => {
      assert.ok(m.summary && m.summary.length >= 10, s.step + '/' + m.method + ' 缺少简介');
      assert.ok(m.principle && m.principle.length >= 20, s.step + '/' + m.method + ' 缺少原理');
      assert.ok(m.applicable && m.applicable.length >= 8, s.step + '/' + m.method + ' 缺少适用场景');
      assert.ok(Array.isArray(m.watchouts) && m.watchouts.length >= 2, s.step + '/' + m.method + ' 缺少关注要点');
      assert.ok(m.cost && m.cost.length >= 8, s.step + '/' + m.method + ' 缺少成本说明');
      assert.ok(Array.isArray(m.standards), s.step + '/' + m.method + ' 缺少标准来源字段');
      m.standards.forEach((st) => {
        assert.match(st.code, /^GB\/T \d+(\.\d+)*-\d{4}$/);
        assert.ok(st.name && st.name.length >= 4);
      });
    });
  });
  assert.ok(db.disclaimer && db.disclaimer.indexOf('标准原文') >= 0);
});
