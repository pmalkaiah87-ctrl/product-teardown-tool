import { test } from 'node:test';
import assert from 'node:assert/strict';
import { spawn } from 'node:child_process';
import http from 'node:http';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { normalizeUrl, extractOfferId, extract1688, extractGeneric, fetchProductLink } from '../server/link.mjs';

const root = path.join(path.dirname(fileURLToPath(import.meta.url)), '..');

test('链接解析：URL 规范化、1688 offerId 提取与内网拦截', () => {
  const u = normalizeUrl('detail.1688.com/offer/123456789.html');
  assert.equal(u.protocol, 'https:');
  assert.equal(extractOfferId(u), '123456789');
  assert.equal(extractOfferId('https://m.1688.com/offer/987654321.html'), '987654321');
  assert.equal(extractOfferId('https://detail.1688.com/page/offerId/555.html'), '555');
  assert.throws(() => normalizeUrl('javascript:alert(1)'), /只支持 http/);
  assert.throws(() => normalizeUrl('http://127.0.0.1/x'), /本机\/内网/);
  assert.throws(() => normalizeUrl(''), /链接为空/);
});

test('1688 页面解析：标题 / 价格 / 供应商 / 参数 / 主图', () => {
  const html = '<!doctype html><html><head><title>折叠走步机 家用静音 - 阿里巴巴</title>' +
    '<meta property="og:title" content="折叠走步机 家用静音 跨境">' +
    '<meta property="og:image" content="https://cbu01.alicdn.com/img/ibank/aaa.jpg">' +
    '</head><body><h1>折叠走步机</h1>' +
    '<div class="offer-attr-item-name">材质</div><div class="offer-attr-item-value">Q235 钢管 + ABS</div>' +
    '<div class="offer-attr-item-name">承重</div><div class="offer-attr-item-value">100 kg</div>' +
    '<div class="offer-attr-item-name">电压</div><div class="offer-attr-item-value">220V</div>' +
    '<script>window.__DATA__ = {"price":"268.00","companyName":"永康市示例健身器材厂","defaultImage":"https://cbu01.alicdn.com/img/ibank/bbb.jpg"};</script>' +
    '</body></html>';
  const info = extract1688(html, 'https://detail.1688.com/offer/123456789.html');
  assert.equal(info.title, '折叠走步机 家用静音 跨境');
  assert.equal(info.price, 268);
  assert.equal(info.supplier, '永康市示例健身器材厂');
  assert.equal(info.params['材质'], 'Q235 钢管 + ABS');
  assert.equal(info.params['承重'], '100 kg');
  assert.equal(info.params['电压'], '220V');
  assert.ok(info.images[0].indexOf('cbu01.alicdn.com') >= 0);
  assert.ok(info.images.some((u) => u.indexOf('bbb.jpg') >= 0));
});

test('通用页面解析：JSON-LD + dl 参数 + 相对图片', () => {
  const html = '<!doctype html><html><head><title>Shop</title>' +
    '<script type="application/ld+json">' + JSON.stringify({
      '@context': 'https://schema.org', '@type': 'Product', name: 'Metal Bed Frame',
      brand: { name: 'Acme' }, image: ['/img/bed.jpg'],
      offers: { price: '399.00', priceCurrency: 'BRL' },
      additionalProperty: [{ name: '尺寸', value: '158x198' }]
    }) + '</script></head><body>' +
    '<dl><dt>承重</dt><dd>300 kg</dd></dl></body></html>';
  const info = extractGeneric(html, 'https://shop.example.com/bed/1');
  assert.equal(info.title, 'Metal Bed Frame');
  assert.equal(info.price, 399);
  assert.equal(info.currency, 'BRL');
  assert.equal(info.supplier, 'Acme');
  assert.equal(info.images[0], 'https://shop.example.com/img/bed.jpg');
  assert.equal(info.params['尺寸'], '158x198');
  assert.equal(info.params['承重'], '300 kg');
});

test('抓取主入口：本地 HTML 页面（LINK_ALLOW_PRIVATE=1）与 404 报错', async () => {
  process.env.LINK_ALLOW_PRIVATE = '1';
  const server = http.createServer((req, res) => {
    if (req.url === '/gone') { res.writeHead(404); res.end('nope'); return; }
    res.writeHead(200, { 'Content-Type': 'text/html; charset=utf-8' });
    res.end('<html><head><meta property="og:title" content="示例商品页"><meta property="og:image" content="https://img.example.com/a.jpg"></head>' +
      '<body><div><span>功率</span><span>1.5 HP</span></div><p>价格 ¥1999</p></body></html>');
  });
  await new Promise((r) => server.listen(0, '127.0.0.1', r));
  const port = server.address().port;
  try {
    const info = await fetchProductLink('http://127.0.0.1:' + port + '/item', { useApi: false });
    assert.equal(info.ok, true);
    assert.equal(info.platform, 'generic');
    assert.equal(info.title, '示例商品页');
    assert.equal(info.price, 1999);
    assert.equal(info.images[0], 'https://img.example.com/a.jpg');
    await assert.rejects(() => fetchProductLink('http://127.0.0.1:' + port + '/gone', { useApi: false }), /HTTP 404/);
  } finally {
    await new Promise((r) => server.close(r));
    delete process.env.LINK_ALLOW_PRIVATE;
  }
});

test('mock 后端 /api/link：1688 链接返回标题 / 图片 / 参数', async () => {
  const PORT = 8850 + Math.floor(Math.random() * 40);
  const child = spawn(process.execPath, [path.join(root, 'server/server.mjs')], {
    env: Object.assign({}, process.env, { PORT: String(PORT), MOCK: '1' }),
    stdio: 'ignore'
  });
  try {
    let ready = false;
    for (let i = 0; i < 60; i += 1) {
      try { const r = await fetch('http://127.0.0.1:' + PORT + '/api/health'); if (r.ok) { ready = true; break; } } catch (e) { /* waiting */ }
      await new Promise((r) => setTimeout(r, 100));
    }
    assert.ok(ready, 'server not ready');
    const resp = await fetch('http://127.0.0.1:' + PORT + '/api/link', {
      method: 'POST', headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ url: 'https://detail.1688.com/offer/123456789.html' })
    });
    const data = await resp.json();
    assert.equal(data.ok, true);
    assert.equal(data.platform, '1688');
    assert.equal(data.mock, true);
    assert.ok(data.title.indexOf('走步机') >= 0);
    assert.ok(data.image.indexOf('http') === 0);
    assert.ok(data.params['承重']);
    assert.equal(data.price, 268);

    const bed = await (await fetch('http://127.0.0.1:' + PORT + '/api/link', {
      method: 'POST', headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ url: 'https://detail.1688.com/offer/777888999.html?bed' })
    })).json();
    assert.ok(bed.title.indexOf('床架') >= 0 || bed.title.indexOf('铁架床') >= 0);
  } finally {
    child.kill();
  }
});
