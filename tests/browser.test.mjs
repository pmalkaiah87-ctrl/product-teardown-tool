/* 浏览器冒烟测试：Chrome headless + CDP，真实点击与 localStorage
 * 运行：node tests/browser.test.mjs
 */
import { spawn } from 'node:child_process';
import { mkdtempSync, writeFileSync, rmSync, existsSync, mkdirSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join, dirname } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
const SHOTS = join(ROOT, 'shots');
const CHROME = process.env.CHROME_PATH || 'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe';
const PORT = 9333;
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

if (!existsSync(CHROME)) { console.error('找不到 Chrome：' + CHROME); process.exit(2); }
mkdirSync(SHOTS, { recursive: true });

let passed = 0;
const failures = [];
function check(name, cond, extra) {
  if (cond) { passed += 1; console.log('  ✓ ' + name); }
  else { failures.push(name + (extra ? ' — ' + extra : '')); console.log('  ✗ ' + name + (extra ? ' — ' + extra : '')); }
}

const profile = mkdtempSync(join(tmpdir(), 'teardown-cdp-'));
const chrome = spawn(CHROME, [
  '--headless=new', '--disable-gpu', '--no-first-run', '--no-default-browser-check',
  '--remote-debugging-port=' + PORT, '--user-data-dir=' + profile,
  '--window-size=1440,1100', 'about:blank'
], { stdio: 'ignore' });

async function waitChrome() {
  for (let i = 0; i < 80; i += 1) {
    try {
      const res = await fetch('http://127.0.0.1:' + PORT + '/json/version');
      if (res.ok) return await res.json();
    } catch (e) { /* not ready */ }
    await sleep(150);
  }
  throw new Error('Chrome 调试端口未就绪');
}

let nextId = 0;
const pending = new Map();
const events = [];
let ws;

function send(method, params = {}) {
  const id = ++nextId;
  ws.send(JSON.stringify({ id, method, params }));
  return new Promise((resolve, reject) => {
    const timer = setTimeout(() => { pending.delete(id); reject(new Error('CDP 超时：' + method)); }, 15000);
    pending.set(id, { resolve, reject, timer });
  });
}

async function evaluate(expression) {
  const r = await send('Runtime.evaluate', { expression, returnByValue: true, awaitPromise: true });
  if (r.exceptionDetails) throw new Error('页面脚本异常：' + (r.exceptionDetails.text || '') + ' ' + (r.exceptionDetails.exception?.description || ''));
  return r.result.value;
}

async function waitFor(expression, timeout = 8000) {
  const start = Date.now();
  while (Date.now() - start < timeout) {
    try { if (await evaluate(expression)) return true; } catch (e) { /* retry */ }
    await sleep(120);
  }
  return false;
}

async function shot(name) {
  const r = await send('Page.captureScreenshot', { format: 'png', captureBeyondViewport: true });
  writeFileSync(join(SHOTS, name), Buffer.from(r.data, 'base64'));
  console.log('  · 截图 ' + name);
}
async function shotViewport(name) {
  const r = await send('Page.captureScreenshot', { format: 'png' });
  writeFileSync(join(SHOTS, name), Buffer.from(r.data, 'base64'));
  console.log('  · 截图 ' + name);
}

const base = pathToFileURL(join(ROOT, 'index.html')).href;

async function main() {
  const version = await waitChrome();
  console.log('Chrome ' + version.Browser);
  const list = await (await fetch('http://127.0.0.1:' + PORT + '/json/list')).json();
  const target = list.find((t) => t.type === 'page');
  ws = new WebSocket(target.webSocketDebuggerUrl);
  await new Promise((resolve, reject) => { ws.onopen = resolve; ws.onerror = reject; });
  ws.onmessage = (msg) => {
    const data = JSON.parse(msg.data);
    if (data.id && pending.has(data.id)) {
      const p = pending.get(data.id);
      pending.delete(data.id);
      clearTimeout(p.timer);
      if (data.error) p.reject(new Error(JSON.stringify(data.error)));
      else p.resolve(data.result);
    } else if (data.method) {
      events.push(data.method);
      if (data.method === 'Runtime.exceptionThrown') events.push('EXC:' + JSON.stringify(data.params.exceptionDetails));
    }
  };

  await send('Page.enable');
  await send('Runtime.enable');
  await send('Log.enable');
  await send('Page.navigate', { url: base });

  check('总览页渲染（无产品卡片）', await waitFor("document.querySelectorAll('.stat-card').length === 4 && document.querySelectorAll('.product-card').length === 0 && document.readyState === 'complete'"));
  check('顶栏导出按钮存在', await evaluate("!!document.querySelector('[data-action=\"export-json\"]')"));
  check('侧边栏含 14 个产品入口', (await evaluate("document.querySelectorAll('.side-product').length")) >= 14);
  check('铁架床 2401 在侧边栏', await evaluate("Array.from(document.querySelectorAll('.side-product')).some(a => a.textContent.includes('铁架床 2401'))"));
  check('侧边栏可收起且内容区撑满', await (async () => {
    await evaluate("document.querySelector('[data-action=\"toggle-sidebar\"]').click()");
    await sleep(200);
    const hidden = await evaluate("(() => { const s = document.querySelector('.sidebar'); if (!s) return true; const cs = getComputedStyle(s); return cs.display === 'none' || cs.visibility === 'hidden' || s.getBoundingClientRect().width === 0; })()");
    const wide = await evaluate("document.querySelector('.content').getBoundingClientRect().width > 1200");
    await evaluate("document.querySelector('[data-action=\"toggle-sidebar\"]').click()");
    await sleep(200);
    return hidden && wide;
  })());
  await evaluate("location.hash = '#/category/furniture'");
  check('品类页列出产品行', await waitFor("document.querySelectorAll('.prod-row').length >= 6"));
  await shot('01-products.png');

  // 拆解页：树 + 部件详情 + 改材料 + 保存
  await evaluate("location.hash = '#/product/wp-01'");
  check('拆解树渲染', await waitFor("document.querySelectorAll('.tree-row.part').length >= 20"));
  check('部件清单显示人民币市面参考价', await evaluate("(() => { const p = document.querySelector('.tree-row.part .tree-price'); return !!p && p.textContent.indexOf('¥') >= 0; })()"));
  check('部件清单价格明细悬浮提示', await evaluate("(() => { const p = document.querySelector('.tree-row.part .tree-price'); return !!p && (p.getAttribute('title') || '').indexOf('人民币明细') >= 0 && (p.getAttribute('title') || '').indexOf('kg') >= 0 && (p.getAttribute('title') || '').indexOf('/kg') >= 0; })()"));
  const firstPartId = await evaluate("document.querySelector('.tree-row.part').getAttribute('data-id')");
  await evaluate("document.querySelector('.tree-row.part').click()");
  check('部件详情表单出现', await waitFor("!!document.getElementById('live-score')"));
  check('部件详情显示国内市面材料参考', await evaluate("(() => { const d = document.querySelector('.detail-panel'); return !!d && d.innerText.indexOf('国内市面材料参考') >= 0 && d.innerText.indexOf('材料市面参考价') >= 0; })()"));
  check('部件详情展示人民币明细（重量×单价）', await evaluate("(() => { const b = document.querySelector('.detail-panel .cny-breakdown'); if (!b) return false; const t = b.innerText; return t.indexOf('人民币参考价明细') >= 0 && t.indexOf('件重') >= 0 && t.indexOf('材料单价') >= 0 && t.indexOf('kg') >= 0 && t.indexOf('/kg') >= 0 && t.indexOf('1.4') >= 0 && t.indexOf('¥') >= 0; })()"));
  const scoreText = await evaluate("document.getElementById('live-score').querySelector('b').textContent");
  check('匹配分是数字', /^\d+$/.test(scoreText), scoreText);
  check('替代材料按钮 >= 4', (await evaluate("document.querySelectorAll('.alts .alt').length")) >= 4);
  const beforeMat = await evaluate("document.getElementById('edit-part-material').value");
  await evaluate("document.querySelector('.alts .alt:last-child').click()");
  await sleep(150);
  const afterMat = await evaluate("document.getElementById('edit-part-material').value");
  check('点替代材料后选材切换', afterMat !== beforeMat, beforeMat + ' -> ' + afterMat);
  check('匹配分已重算', /^\d+$/.test(await evaluate("document.getElementById('live-score').querySelector('b').textContent")));
  check('替换对比面板出现', await waitFor("!!document.querySelector('#mat-compare .mat-compare .mc-cols')"));
  check('替换前后并排展示各自优缺点', await evaluate("document.querySelectorAll('#mat-compare .mc-col').length === 2 && document.querySelectorAll('#mat-compare .mc-col.mc-from .mc-points').length >= 2 && document.querySelectorAll('#mat-compare .mc-col.mc-to .mc-points').length >= 2 && document.querySelector('#mat-compare').innerText.indexOf('替换前') >= 0 && document.querySelector('#mat-compare').innerText.indexOf('替换后') >= 0"));
  check('替换对比展示 8 维能力差', await evaluate("document.querySelectorAll('#mat-compare .mc-dims .mc-dim-row').length === 8 && document.querySelectorAll('#mat-compare .mc-delta').length === 8"));
  check('替换对比显示匹配分变化与结论', await evaluate("document.querySelector('#mat-compare .mc-score').innerText.indexOf('匹配分') >= 0 && document.querySelector('#mat-compare .mc-change').innerText.indexOf('提升') >= 0 && document.querySelector('#mat-compare .mc-change').innerText.indexOf('变弱') >= 0"));
  check('替换对比展示市面价格与估算成本变化', await evaluate("document.querySelector('#mat-compare .mc-col.mc-from .mc-price') && document.querySelector('#mat-compare .mc-col.mc-to .mc-price') && !!document.querySelector('#mat-compare .mc-cost-line') && document.querySelector('#mat-compare .mc-cost-line').innerText.indexOf('市面参考价') >= 0"));
  check('替换对比拆开重量与单价明细', await evaluate("document.querySelectorAll('#mat-compare .mc-breakdown .mc-bd-row').length === 2 && document.querySelector('#mat-compare .mc-breakdown').innerText.indexOf('kg') >= 0 && document.querySelector('#mat-compare .mc-breakdown').innerText.indexOf('/kg') >= 0 && document.querySelector('#mat-compare .mc-breakdown').innerText.indexOf('1.4') >= 0"));
  await evaluate("document.getElementById('mat-compare').scrollIntoView({ block: 'center' })");
  await sleep(120);
  await shotViewport('11-replace-compare.png');
  await evaluate("(() => { const s = document.getElementById('edit-part-material'); s.value = 'al-6063'; s.dispatchEvent(new Event('change', { bubbles: true })); })()");
  await sleep(150);
  const syncedChain = await evaluate("Array.from(document.querySelectorAll('#proc-rows .proc-row')).map(r => (r.querySelector('[data-proc-step]').value || '') + '|' + (r.querySelector('[data-proc-method]').value || '')).filter(x => { const a = x.split('|'); return a[0] && a[1] && a[1] !== '无'; }).join('>')");
  check('手工工艺链换材后保持原链', syncedChain.indexOf('下料|激光切割') >= 0 && syncedChain.indexOf('表面|喷塑') >= 0, syncedChain);
  await evaluate("document.querySelector('[data-action=\"save-part\"]').click()");
  await sleep(400);
  check('保存后出现 toast', await evaluate("document.getElementById('toast').classList.contains('show')"));
  check('保存后替换对比回到当前材料', await waitFor("!!document.querySelector('#mat-compare .mc-single') && document.querySelector('#mat-compare').innerText.indexOf('当前材料') >= 0"));
  await evaluate("document.querySelector('[data-action=\"prod-view\"][data-view=\"process\"]').click()");
  await waitFor("!!document.querySelector('.proc-table tr[data-id=\"" + firstPartId + "\"]')");
  const changedProcChain = await evaluate("(() => { const row = document.querySelector('.proc-table tr[data-id=\"" + firstPartId + "\"]'); return Array.from(row.querySelectorAll('.proc-chain .proc-chip')).map(b => b.getAttribute('data-step') + '|' + b.getAttribute('data-method')).join('>'); })()");
  await evaluate("document.querySelector('[data-action=\"prod-view\"][data-view=\"flow\"]').click()");
  await waitFor("!!document.querySelector('.flow-card[data-flow-part=\"" + firstPartId + "\"]')");
  const changedFlowChain = await evaluate("(() => { const c = document.querySelector('.flow-card[data-flow-part=\"" + firstPartId + "\"]'); return Array.from(c.querySelectorAll('.flow-table .proc-chip')).map(b => b.getAttribute('data-step') + '|' + b.getAttribute('data-method')).join('>'); })()");
  check('更换材料后材料工艺与工艺流程显示同一新工艺链', changedProcChain === syncedChain && changedFlowChain === syncedChain, changedProcChain + ' vs ' + changedFlowChain);
  await evaluate("document.querySelector('[data-action=\"prod-view\"][data-view=\"structure\"]').click()");
  await waitFor("document.querySelectorAll('.tree-row.part').length >= 20");

  // 新增部件弹窗：初始选材预览、换材对比与撤销
  await evaluate("document.querySelector('[data-action=\"add-part\"]').click()");
  check('新增部件弹窗打开', await waitFor("!!document.getElementById('np-material') && !!document.getElementById('np-compare')"));
  await evaluate(`(() => {
    const s = document.getElementById('np-material');
    const opt = Array.from(s.options).find(o => o.value);
    s.value = opt.value;
    s.dispatchEvent(new Event('change', { bubbles: true }));
  })()`);
  check('首次选材展示候选材料与撤销选择', await waitFor("!!document.querySelector('#np-compare .mc-col.mc-to') && !!document.querySelector('#np-compare [data-action=\"undo-np-swap\"]')"));
  const npFirstMat = await evaluate("document.getElementById('np-material').value");
  await evaluate(`(() => {
    const s = document.getElementById('np-material');
    const opt = Array.from(s.options).find(o => o.value && o.value !== s.value);
    s.value = opt.value;
    s.dispatchEvent(new Event('change', { bubbles: true }));
  })()`);
  check('新增部件换材展示 8 维替换对比', await waitFor("document.querySelectorAll('#np-compare .mc-cols .mc-col').length === 2 && document.querySelectorAll('#np-compare .mc-dims .mc-dim-row').length === 8 && !!document.querySelector('#np-compare .mc-score')"));
  await shotViewport('12-newpart-compare.png');
  await evaluate("document.querySelector('#np-compare [data-action=\"undo-np-swap\"]').click()");
  await sleep(150);
  check('撤销新增部件换材恢复原选', (await evaluate("document.getElementById('np-material').value")) === npFirstMat && await evaluate("!!document.querySelector('#np-compare .mc-single')"));
  await evaluate("document.querySelector('[data-action=\"close-modal\"]').click()");
  check('新增部件弹窗关闭', await waitFor("!document.getElementById('modal').classList.contains('open')"));
  await evaluate("document.querySelector('[data-action=\"add-part\"]').click()");
  await waitFor("!!document.getElementById('np-name')");
  await evaluate("(() => { document.getElementById('np-name').value = '测试同步垫片'; const s = document.getElementById('np-material'); s.value = 'al-6063'; s.dispatchEvent(new Event('change', { bubbles: true })); })()");
  await sleep(120);
  await evaluate("document.querySelector('[data-action=\"save-new-part\"]').click()");
  await waitFor("Array.from(document.querySelectorAll('.tree-row.part')).some(r => r.textContent.indexOf('测试同步垫片') >= 0)");
  const newPartId = await evaluate("Array.from(document.querySelectorAll('.tree-row.part')).find(r => r.textContent.indexOf('测试同步垫片') >= 0).getAttribute('data-id')");
  await evaluate("document.querySelector('[data-action=\"prod-view\"][data-view=\"process\"]').click()");
  await waitFor("!!document.querySelector('.proc-table tr[data-id=\"" + newPartId + "\"]')");
  const newProcChain = await evaluate("(() => { const row = document.querySelector('.proc-table tr[data-id=\"" + newPartId + "\"]'); return Array.from(row.querySelectorAll('.proc-chain .proc-chip')).map(b => b.getAttribute('data-step') + '|' + b.getAttribute('data-method')).join('>'); })()");
  await evaluate("document.querySelector('[data-action=\"prod-view\"][data-view=\"flow\"]').click()");
  await waitFor("!!document.querySelector('.flow-card[data-flow-part=\"" + newPartId + "\"]')");
  const newFlowChain = await evaluate("(() => { const c = document.querySelector('.flow-card[data-flow-part=\"" + newPartId + "\"]'); return Array.from(c.querySelectorAll('.flow-table .proc-chip')).map(b => b.getAttribute('data-step') + '|' + b.getAttribute('data-method')).join('>'); })()");
  check('新增部件后材料工艺与工艺流程显示同一自动工艺链', newProcChain.length > 0 && newProcChain === newFlowChain, newProcChain + ' vs ' + newFlowChain);
  await evaluate("document.querySelector('[data-action=\"prod-view\"][data-view=\"structure\"]').click()");
  await waitFor("!!document.querySelector('.tree-row.part')");
  await waitFor("!!document.querySelector('[data-action=\"delete-part\"][data-id=\"" + newPartId + "\"]')");
  await evaluate("window.confirm = function () { return true; }");
  await evaluate("document.querySelector('[data-action=\"delete-part\"][data-id=\"" + newPartId + "\"]').click()");
  await waitFor("!Array.from(document.querySelectorAll('.tree-row.part')).some(r => r.getAttribute('data-id') === \"" + newPartId + "\")");
  await evaluate("document.querySelector('.tree-row.part[data-id=\"wp-p3\"]').click()");
  await waitFor("!!document.getElementById('proc-rows') && document.querySelectorAll('#proc-rows .proc-row').length >= 1");
  const autoOldChain = await evaluate("Array.from(document.querySelectorAll('#proc-rows .proc-row')).map(r => (r.querySelector('[data-proc-step]').value || '') + '|' + (r.querySelector('[data-proc-method]').value || '')).filter(x => { const a = x.split('|'); return a[0] && a[1] && a[1] !== '无'; }).join('>')");
  await evaluate("(() => { const s = document.getElementById('edit-part-material'); s.value = 'al-6063'; s.dispatchEvent(new Event('change', { bubbles: true })); })()");
  await sleep(150);
  const autoNewChain = await evaluate("Array.from(document.querySelectorAll('#proc-rows .proc-row')).map(r => (r.querySelector('[data-proc-step]').value || '') + '|' + (r.querySelector('[data-proc-method]').value || '')).filter(x => { const a = x.split('|'); return a[0] && a[1] && a[1] !== '无'; }).join('>')");
  check('自动工艺链换材后随新材料重算', autoOldChain !== autoNewChain && autoNewChain.indexOf('表面|阳极氧化') >= 0, autoOldChain + ' -> ' + autoNewChain);
  await evaluate("document.querySelector('[data-action=\"save-part\"]').click()");
  await sleep(400);
  await evaluate("document.querySelector('[data-action=\"prod-view\"][data-view=\"process\"]').click()");
  await waitFor("!!document.querySelector('.proc-table tr[data-id=\"wp-p3\"]')");
  const autoProcChain = await evaluate("(() => { const row = document.querySelector('.proc-table tr[data-id=\"wp-p3\"]'); return Array.from(row.querySelectorAll('.proc-chain .proc-chip')).map(b => b.getAttribute('data-step') + '|' + b.getAttribute('data-method')).join('>'); })()");
  await evaluate("document.querySelector('[data-action=\"prod-view\"][data-view=\"flow\"]').click()");
  await waitFor("!!document.querySelector('.flow-card[data-flow-part=\"wp-p3\"]')");
  const autoFlowChain = await evaluate("(() => { const c = document.querySelector('.flow-card[data-flow-part=\"wp-p3\"]'); return Array.from(c.querySelectorAll('.flow-table .proc-chip')).map(b => b.getAttribute('data-step') + '|' + b.getAttribute('data-method')).join('>'); })()");
  check('自动工艺链换材后材料工艺与工艺流程一致', autoProcChain === autoNewChain && autoFlowChain === autoNewChain, autoProcChain + ' vs ' + autoFlowChain);
  await evaluate("document.querySelector('[data-action=\"prod-view\"][data-view=\"structure\"]').click()");
  await waitFor("document.querySelectorAll('.tree-row.part').length >= 20");

  // 目录产品：平板走步机详情
  await evaluate("location.hash = '#/product/tm-1025101'");
  check('走步机产品页渲染', await waitFor("document.querySelectorAll('.tree-row.part').length >= 18"));
  check('走步机标题正确', await evaluate("document.querySelector('h1').textContent.includes('SP1025101')"));

  // 材料库 + 抽屉 + 图鉴
  await evaluate("location.hash = '#/materials'");
  check('材料库表格渲染', await waitFor("document.querySelectorAll('.data-table tbody tr').length >= 49"));
  check('材料库表格展示市面参考价', await evaluate("[...document.querySelectorAll('.data-table th')].some(th => th.innerText.indexOf('市面参考价') >= 0) && !!document.querySelector('.data-table tbody tr .price-tag') && document.querySelector('.data-table tbody tr .price-tag').innerText.indexOf('¥') >= 0"));
  await evaluate("document.querySelector('.data-table tbody tr').click()");
  check('材料抽屉打开', await waitFor("document.getElementById('drawer').classList.contains('open')"));
  check('雷达图渲染', await evaluate("!!document.querySelector('.drawer .radar polygon')"));
  check('材料抽屉展示国标牌号与力学性能', await waitFor("document.querySelectorAll('.drawer .std-item').length >= 1 && document.querySelector('.drawer').innerText.indexOf('Q235B') >= 0 && document.querySelector('.drawer').innerText.indexOf('GB/T 700-2006') >= 0"));
  check('标准链接指向国家标准全文公开系统', await evaluate("document.querySelector('.drawer .std-head a').href.indexOf('openstd.samr.gov.cn') >= 0"));
  check('力学性能数值已渲染', await evaluate("document.querySelector('.drawer .std-props').innerText.indexOf('235') >= 0"));
  check('材料抽屉展示人民币市面参考价', await evaluate("!!document.querySelector('.drawer .price-note') && document.querySelector('.drawer .price-note').innerText.indexOf('市面参考价') >= 0 && document.querySelector('.drawer .meta-chips').innerText.indexOf('市面参考') >= 0"));
  await sleep(350);
  await evaluate("document.getElementById('toast').classList.remove('show')");
  await shot('03-materials.png');
  await evaluate("document.querySelector('[data-action=\"close-drawer\"]').click()");
  check('材料抽屉关闭', await waitFor("!document.getElementById('drawer').classList.contains('open')"));
  await evaluate("[...document.querySelectorAll('.data-table tbody tr')].find(r => r.innerText.indexOf('PP 聚丙烯') >= 0).click()");
  check('PP 材料抽屉展示牌号与标准', await waitFor("document.querySelector('.drawer').innerText.indexOf('1040N') >= 0 && document.querySelector('.drawer').innerText.indexOf('GB/T 12670-2008') >= 0"));
  check('PP 牌号力学性能数值渲染', await evaluate("document.querySelector('.drawer .std-props').innerText.indexOf('≥ 31') >= 0"));
  await evaluate("document.querySelector('[data-action=\"close-drawer\"]').click()");
  await waitFor("!document.getElementById('drawer').classList.contains('open')");
  await evaluate("[...document.querySelectorAll('.data-table tbody tr')].find(r => r.innerText.indexOf('ABS') >= 0).click()");
  check('ABS 材料抽屉展示公开解读标识', await waitFor("document.querySelector('.drawer').innerText.indexOf('GB/T 12672-2025') >= 0 && document.querySelector('.drawer').innerText.indexOf('公开解读') >= 0"));
  await evaluate("document.querySelector('[data-action=\"close-drawer\"]').click()");
  await waitFor("!document.getElementById('drawer').classList.contains('open')");
  await evaluate("[...document.querySelectorAll('.data-table tbody tr')].find(r => r.innerText.indexOf('尼龙 PA6') >= 0).click()");
  check('PA6 材料抽屉展示行业典型值', await waitFor("document.querySelector('.drawer').innerText.indexOf('1013B') >= 0 && document.querySelector('.drawer').innerText.indexOf('典型值') >= 0"));
  await evaluate("document.querySelector('[data-action=\"close-drawer\"]').click()");
  await waitFor("!document.getElementById('drawer').classList.contains('open')");
  await evaluate("[...document.querySelectorAll('.data-table tbody tr')].find(r => r.innerText.indexOf('PC/ABS') >= 0).click()");
  check('PC/ABS 材料抽屉展示行业物性表', await waitFor("document.querySelector('.drawer').innerText.indexOf('CYCOLOY C1200HF-100') >= 0 && document.querySelector('.drawer').innerText.indexOf('行业资料') >= 0"));
  await evaluate("document.querySelector('[data-action=\"close-drawer\"]').click()");
  await waitFor("!document.getElementById('drawer').classList.contains('open')");
  await evaluate("[...document.querySelectorAll('.data-table tbody tr')].find(r => r.innerText.indexOf('PVC 聚氯乙烯') >= 0).click()");
  check('PVC 材料抽屉展示国标解读与力学值', await waitFor("document.querySelector('.drawer').innerText.indexOf('GB/T 8814-2017') >= 0 && document.querySelector('.drawer').innerText.indexOf('公开解读') >= 0"));
  await evaluate("document.querySelector('[data-action=\"close-drawer\"]').click()");
  await waitFor("!document.getElementById('drawer').classList.contains('open')");
  await evaluate("[...document.querySelectorAll('.data-table tbody tr')].find(r => r.innerText.indexOf('TPU 热塑性聚氨酯') >= 0).click()");
  check('TPU 材料抽屉展示撕裂强度等行业典型值', await waitFor("document.querySelector('.drawer').innerText.indexOf('Desmopan 255') >= 0 && document.querySelector('.drawer').innerText.indexOf('撕裂强度') >= 0"));
  await evaluate("document.querySelector('[data-action=\"close-drawer\"]').click()");
  await waitFor("!document.getElementById('drawer').classList.contains('open')");
  await evaluate("[...document.querySelectorAll('.data-table tbody tr')].find(r => r.innerText.indexOf('刨花板') >= 0).click()");
  check('刨花板抽屉展示国标解读与依据', await waitFor("document.querySelector('.drawer').innerText.indexOf('P2 型刨花板') >= 0 && document.querySelector('.drawer').innerText.indexOf('GB/T 4897-2015') >= 0 && document.querySelector('.drawer').innerText.indexOf('公开解读') >= 0"));
  await evaluate("document.querySelector('[data-action=\"close-drawer\"]').click()");
  await waitFor("!document.getElementById('drawer').classList.contains('open')");
  await evaluate("[...document.querySelectorAll('.data-table tbody tr')].find(r => r.innerText.indexOf('MDF 密度板') >= 0).click()");
  check('MDF 密度板抽屉展示国标解读与静曲强度', await waitFor("document.querySelector('.drawer').innerText.indexOf('GB/T 11718-2021') >= 0 && document.querySelector('.drawer .std-props').innerText.indexOf('≥ 24') >= 0"));
  await evaluate("document.querySelector('[data-action=\"close-drawer\"]').click()");
  await waitFor("!document.getElementById('drawer').classList.contains('open')");
  await evaluate("[...document.querySelectorAll('.data-table tbody tr')].find(r => r.innerText.indexOf('电机铜线') >= 0).click()");
  check('电机铜线抽屉展示 QZ-2 手册值与行业资料依据', await waitFor("document.querySelector('.drawer').innerText.indexOf('QZ-2') >= 0 && document.querySelector('.drawer').innerText.indexOf('行业资料') >= 0 && document.querySelector('.drawer .std-props').innerText.indexOf('0.02842') >= 0"));
  await evaluate("document.querySelector('[data-action=\"close-drawer\"]').click()");
  await waitFor("!document.getElementById('drawer').classList.contains('open')");
  await evaluate("[...document.querySelectorAll('.data-table tbody tr')].find(r => r.innerText.indexOf('瓦楞纸箱') >= 0).click()");
  check('瓦楞纸箱抽屉展示 GB/T 6544-2026 摘要', await waitFor("document.querySelector('.drawer').innerText.indexOf('GB/T 6544-2026') >= 0 && document.querySelector('.drawer').innerText.indexOf('公开解读') >= 0"));
  await evaluate("document.querySelector('[data-action=\"close-drawer\"]').click()");
  await waitFor("!document.getElementById('drawer').classList.contains('open')");
  await evaluate("[...document.querySelectorAll('.data-table tbody tr')].find(r => r.innerText.indexOf('干电池') >= 0).click()");
  check('干电池抽屉展示 Procell AA 行业物性值', await waitFor("document.querySelector('.drawer').innerText.indexOf('Procell AA') >= 0 && document.querySelector('.drawer .std-props').innerText.indexOf('3075') >= 0"));
  await evaluate("document.querySelector('[data-action=\"close-drawer\"]').click()");
  await waitFor("!document.getElementById('drawer').classList.contains('open')");
  await evaluate("document.querySelector('[data-view=\"gallery\"]').click()");
  check('材料图鉴渲染', await waitFor("document.querySelectorAll('.mat-gallery .mat-card').length >= 49"));
  await shot('08-materials-gallery.png');

  // 选配工坊
  await evaluate("location.hash = '#/workshop/wp-01'");
  check('工坊控件渲染', await waitFor("!!document.getElementById('ws-scenario')"));
  await evaluate("document.getElementById('ws-scenario').value = 'gift'");
  await evaluate("document.getElementById('ws-budget').value = '45'");
  await evaluate("document.querySelector('[data-action=\"gen-schemes\"]').click()");
  check('生成 3 档方案', await waitFor("document.querySelectorAll('.scheme-card').length === 3"));
  check('方案卡显示单台成本', (await evaluate("document.querySelector('.scheme-card .scheme-cost')?.textContent || ''")).includes('单台成本'));
  check('工坊方案显示国内人民币参考价', await evaluate("document.querySelectorAll('.scheme-card .scheme-cny').length === 3 && [...document.querySelectorAll('.scheme-card .scheme-table thead th')].some(th => th.innerText.indexOf('参考¥') >= 0) && !!document.querySelector('.scheme-table td.scheme-cny-cell') && document.querySelector('.scheme-table td.scheme-cny-cell').innerText.indexOf('¥') >= 0"));
  check('工坊部件参考价附带重量单价明细', await evaluate("(() => { const c = document.querySelector('.scheme-table td.scheme-cny-cell'); return !!c && c.innerText.indexOf('kg') >= 0 && c.innerText.indexOf('/kg') >= 0 && (c.getAttribute('title') || '').indexOf('人民币明细') >= 0; })()"));
  const before = await evaluate("document.querySelector('.scheme-table tbody tr select').value");
  await evaluate(`(() => {
    const s = document.querySelector('.scheme-table tbody tr select');
    const other = Array.from(s.options).find(o => o.value !== s.value);
    s.value = other.value;
    s.dispatchEvent(new Event('change', { bubbles: true }));
  })()`);
  await sleep(400);
  check('方案内换材料并重算', before !== (await evaluate("document.querySelector('.scheme-table tbody tr select').value")));
  check('方案替换显示对比与撤销', await evaluate("!!document.querySelector('.scheme-compare .mc-cols') && document.querySelectorAll('.scheme-compare .mc-dims .mc-dim-row').length === 8 && !!document.querySelector('.scheme-compare .mc-score') && !!document.querySelector('.scheme-compare [data-action=\"undo-scheme-swap\"]')"));
  check('方案替换对比展示部件人民币明细', await evaluate("document.querySelectorAll('.scheme-compare .mc-breakdown .mc-bd-row').length === 2 && document.querySelector('.scheme-compare .mc-breakdown').innerText.indexOf('/kg') >= 0"));
  await sleep(300);
  await evaluate("document.getElementById('toast').classList.remove('show')");
  await shot('04-workshop.png');
  await evaluate("document.querySelector('.scheme-compare [data-action=\"undo-scheme-swap\"]').click()");
  check('撤销方案替换恢复原材', before === (await evaluate("document.querySelector('.scheme-table tbody tr select').value")) && await evaluate("!document.querySelector('.scheme-compare')"));

  // 方案对比
  await evaluate("location.hash = '#/compare/wp-01'");
  check('对比页三档列', await waitFor("document.querySelectorAll('.compare-table thead th').length === 4"));
  check('对比表有差异高亮', (await evaluate("document.querySelectorAll('.compare-table .cmp-cell.diff').length")) >= 1);
  check('方案对比显示国内材料参考价', await evaluate("!!document.querySelector('.compare-table .cmp-price') && [...document.querySelectorAll('.compare-table tr')].some(tr => tr.innerText.indexOf('国内材料参考') >= 0)"));
  check('方案对比部件价格拆开展示重量与单价', await evaluate("(() => { const b = document.querySelector('.compare-table .cmp-bd'); return !!b && b.innerText.indexOf('kg') >= 0 && b.innerText.indexOf('/kg') >= 0; })()"));
  await sleep(250);
  await shot('06-compare.png');

  // 产品模型
  await evaluate("location.hash = '#/model/wp-01'");
  check('产品模型 SVG 渲染', await waitFor("!!document.querySelector('.model-canvas svg')"));
  check('模型含部件块', (await evaluate("document.querySelectorAll('.model-canvas .part-rect').length")) >= 20);
  await evaluate("document.querySelector('[data-action=\"model-tier\"][data-tier=\"flagship\"]').click()");
  await sleep(200);
  check('模型可切换档位', await evaluate("!!document.querySelector('[data-action=\"model-tier\"].on[data-tier=\"flagship\"]')"));
  await shot('09-model.png');

  // 报告
  await evaluate("location.hash = '#/report/wp-01'");
  check('报告 iframe 出现', await waitFor("!!document.getElementById('report-frame')"));
  await sleep(600);
  check('报告内容含产品名', (await evaluate("(() => { const d = document.getElementById('report-frame').contentDocument; return d && d.body ? d.body.innerText.slice(0, 200) : ''; })()")).includes('走步机'));
  await shot('05-report.png');

  // BOM 导入：构造 CSV 拖入 → 预览 → 全部确认 → 落库
  await evaluate("location.hash = '#/import'");
  check('导入页空状态', await waitFor("!!document.getElementById('import-drop')"));
  await evaluate(`(() => {
    const csv = '分组,部件名称,材料,数量,件重(kg)\\n机架,主梁,Q235,1,6.5\\n坐垫,坐垫海绵,PU泡棉,1,2';
    const file = new File([csv], 'bom.csv', { type: 'text/csv' });
    const dt = new DataTransfer();
    dt.items.add(file);
    const zone = document.getElementById('import-drop');
    zone.dispatchEvent(new DragEvent('drop', { dataTransfer: dt, bubbles: true, cancelable: true }));
  })()`);
  check('导入预览表出现', await waitFor("document.querySelectorAll('.import-table tbody tr').length === 2"));
  check('导入预览部件成本展示人民币重量单价明细', await evaluate("(() => { const t = document.querySelector('.import-table tbody').innerText; return t.indexOf('kg ×') >= 0 && t.indexOf('/kg') >= 0 && t.indexOf('¥') >= 0; })()"));
  check('材料自动匹配', await evaluate("document.querySelector('.import-table').textContent.includes('Q235 冷轧钢管')"));
  const impBefore = await evaluate("document.querySelector('.import-table tbody tr select').value");
  await evaluate(`(() => {
    const s = document.querySelector('.import-table tbody tr select');
    const other = Array.from(s.options).find(o => o.value && o.value !== s.value);
    s.value = other.value;
    s.dispatchEvent(new Event('change', { bubbles: true }));
  })()`);
  check('导入行替换显示对比与撤销', await waitFor("!!document.querySelector('.import-compare .mc-cols') && document.querySelectorAll('.import-compare .mc-dims .mc-dim-row').length === 8 && !!document.querySelector('.import-compare [data-action=\"undo-import-swap\"]')"));
  await evaluate("document.querySelector('.import-compare [data-action=\"undo-import-swap\"]').click()");
  await sleep(150);
  check('撤销导入行替换恢复原材', impBefore === (await evaluate("document.querySelector('.import-table tbody tr select').value")) && await evaluate("!document.querySelector('.import-compare')"));
  await evaluate(`(() => {
    const s = document.querySelector('.import-table tbody tr select');
    const other = Array.from(s.options).find(o => o.value && o.value !== s.value);
    s.value = other.value;
    s.dispatchEvent(new Event('change', { bubbles: true }));
  })()`);
  check('导入行再次替换展示对比', await waitFor("!!document.querySelector('.import-compare .mc-cols')"));
  const impSecond = await evaluate("document.querySelector('.import-table tbody tr select').value");
  await evaluate(`(() => {
    const s = document.querySelector('.import-table tbody tr select');
    s.value = '';
    s.dispatchEvent(new Event('change', { bubbles: true }));
  })()`);
  check('导入行清空材料仍展示当前材料与撤销', await waitFor("!!document.querySelector('.import-compare .mc-single') && document.querySelector('.import-compare').innerText.indexOf('已清空') >= 0 && !!document.querySelector('.import-compare [data-action=\"undo-import-swap\"]')"));
  await evaluate("document.querySelector('.import-compare [data-action=\"undo-import-swap\"]').click()");
  await sleep(150);
  check('撤销清空导入行恢复材料', (await evaluate("document.querySelector('.import-table tbody tr select').value")) === impSecond && await evaluate("!document.querySelector('.import-compare')"));
  await evaluate("document.querySelector('[data-action=\"import-confirm-all\"]').click()");
  await sleep(300);
  check('全部确认后按钮可用', await evaluate("!document.querySelector('[data-action=\"import-commit\"]').disabled"));
  await evaluate("document.getElementById('toast').classList.remove('show')");
  await shot('07-import.png');
  await evaluate("document.querySelector('[data-action=\"import-commit\"]').click()");
  check('导入后进入产品页', await waitFor("!!document.querySelector('.page-head h1') && document.querySelector('.page-head h1').textContent.includes('bom')"));
  check('导入产品含 2 个配件', await evaluate("document.querySelectorAll('.tree-row.part').length === 2"));

  // 渠道毛利：出厂价 + 平台售价（巴西平台预建）
  await evaluate("location.hash = '#/product/wp-01'");
  check('产品页渠道面板出现', await waitFor("!!document.getElementById('co-factory')"));
  check('巴西平台渠道已预建（含 TikTok Shop）', (await evaluate("document.querySelectorAll('.channel-table tbody tr').length")) >= 5);
  check('TikTok Shop 在平台列表', await evaluate("Array.from(document.querySelectorAll('.channel-table select[data-field=\"platform\"] option')).some(function (o) { return o.value === 'TikTok Shop'; })"));
  check('产品整机图出现', await evaluate("!!document.querySelector('.hero-media img')"));
  await evaluate("document.querySelector('[data-action=\"add-channel\"]').click()");
  check('新增渠道行', await waitFor("document.querySelectorAll('.channel-table tbody tr').length >= 1"));
  await evaluate("document.getElementById('co-factory').value = '300'");
  await evaluate(`(() => {
    const r = document.querySelector('.channel-table tbody tr');
    const set = (f, v) => { const el = r.querySelector('[data-field="' + f + '"]'); if (el) el.value = v; };
    set('platform', 'Mercado Livre'); set('name', '自营'); set('price', '1099'); set('warehouseCostCNY', '50');
  })()`);
  await evaluate("document.querySelector('[data-action=\"save-cost\"]').click()");
  await sleep(500);
  check('佣金按售价区间自动套用', await evaluate("(document.querySelector('.channel-table .fee-cell') || {}).textContent ? document.querySelector('.channel-table .fee-cell').textContent.indexOf('13%') >= 0 : false"));
  check('未填海运费时用到仓成本且不扣出厂价', await evaluate("document.body.innerText.indexOf('用到仓成本（不扣出厂价）') >= 0"));
  check('到仓成本可选美元/人民币等币种', await evaluate("!!document.querySelector('[data-field=\"warehouseCurrency\"] option[value=\"USD\"]') && document.querySelector('[data-field=\"warehouseCurrency\"]').value === 'CNY'"));
  check('到仓成本输入框足够宽（≥90px）', (await evaluate("document.querySelector('.warehouse-cell input').getBoundingClientRect().width")) >= 90);
  const marginWithWarehouse = parseFloat(await evaluate("document.querySelector('.channel-table tbody tr .score-chip').textContent"));
  await evaluate("document.querySelector('.channel-table tbody tr [data-field=\"freightCNY\"]').value = '80'");
  await evaluate("document.querySelector('[data-action=\"save-cost\"]').click()");
  await sleep(500);
  check('填了海运费优先用海运费', await evaluate("document.body.innerText.indexOf('用海运费') >= 0"));
  const marginWithFreight = parseFloat(await evaluate("document.querySelector('.channel-table tbody tr .score-chip').textContent"));
  check('海运费降低毛利率', marginWithFreight < marginWithWarehouse, marginWithWarehouse + ' -> ' + marginWithFreight);
  await sleep(400);
  check('保存后渠道毛利出现', await evaluate("!!document.querySelector('.channel-table .score-chip')"));

  // 拆解图（结构分层 + 部件标注 + 材料说明 + 点击看牌号/力学性能）
  await evaluate("document.querySelector('[data-action=\"prod-view\"][data-view=\"diagram\"]').click()");
  check('拆解图 SVG 渲染', await waitFor("!!document.querySelector('svg.diagram-svg')"));
  check('拆解图标注人民币市面参考价', await evaluate("(() => { const svg = document.querySelector('svg.diagram-svg'); return !!svg && svg.textContent.indexOf('/kg') >= 0 && svg.textContent.indexOf('¥') >= 0; })()"));
  check('拆解图部件卡展示价格明细', await evaluate("document.querySelector('svg.diagram-svg').textContent.indexOf('价格明细：') >= 0 && /价格明细：[^价]*kg ×/.test(document.querySelector('svg.diagram-svg').textContent)"));
  check('拆解图覆盖全部部件', (await evaluate("document.querySelectorAll('.diagram-svg .dg-part').length")) === 24);
  check('拆解图按配件生成结构卡', (await evaluate("document.querySelectorAll('.diagram-svg .dg-part-card').length")) === 24);
  check('拆解图显示结构分层与材料族图例', await evaluate("!!document.querySelector('.dg-layer-flow') && !!document.querySelector('.dg-legend')"));
  check('拆解图标注部件材料名', await waitFor("document.querySelector('.diagram-svg').textContent.indexOf('Q235 冷轧钢管') >= 0"));
  check('配件卡逐个展开系统层/部件层/材料层', await evaluate("(function(){var t=document.querySelector('.diagram-svg').textContent;return t.indexOf('系统层')>=0&&t.indexOf('部件层')>=0&&t.indexOf('材料层')>=0&&t.indexOf('材料说明：')>=0;})()"));
  await sleep(300);
  await shot('10-diagram.png');
  await evaluate("document.querySelector('.diagram-svg .dg-part[data-action=\"open-material\"]').dispatchEvent(new MouseEvent('click', { bubbles: true }))");
  check('点击拆解图部件打开材料抽屉', await waitFor("document.getElementById('drawer').classList.contains('open')"));
  check('拆解图抽屉展示牌号与力学性能', await waitFor("document.querySelector('.drawer').innerText.indexOf('牌号与力学性能') >= 0 && !!document.querySelector('.drawer .std-props') && document.querySelectorAll('.drawer .std-item').length >= 1"));
  const dgPartId = await evaluate("document.querySelector('.diagram-svg .dg-part[data-action=\"open-material\"]').getAttribute('data-part')");
  const dgCandName = await evaluate("document.querySelector('.drawer .drawer-compare .dc-cands .alt span').textContent");
  const dgFromName = await evaluate("document.querySelector('.drawer-compare .mc-col.mc-from .mc-col-head b').textContent");
  check('拆解图材料抽屉展示当前材料与候选对比入口', await waitFor("!!document.querySelector('.drawer .drawer-compare .mat-compare .mc-single') && document.querySelectorAll('.drawer .drawer-compare .dc-cands .alt').length >= 1"));
  await evaluate("document.querySelector('.drawer .drawer-compare .dc-cands .alt').click()");
  check('拆解图材料抽屉支持候选材料换材对比', await waitFor("document.querySelectorAll('.drawer .drawer-compare .mc-cols .mc-col').length === 2 && document.querySelectorAll('.drawer .drawer-compare .mc-dims .mc-dim-row').length === 8 && !!document.querySelector('.drawer .drawer-compare .mc-score') && !!document.querySelector('.drawer .drawer-compare [data-action=\"diagram-apply-material\"]')"));
  await sleep(300);
  await shotViewport('13-diagram-compare.png');
  await evaluate("document.querySelector('.drawer .drawer-compare [data-action=\"diagram-apply-material\"]').click()");
  await sleep(300);
  check('拆解图应用替换后同步更新部件材料', await waitFor("!!document.querySelector('.drawer-compare [data-action=\"undo-diagram-material\"]') && document.querySelector('.diagram-svg .dg-part[data-part=\"" + dgPartId + "\"]').textContent.indexOf(" + JSON.stringify(dgCandName) + ") >= 0"));
  await evaluate("document.querySelector('.drawer-compare [data-action=\"undo-diagram-material\"]').click()");
  await sleep(250);
  check('拆解图可撤销替换恢复原材', await evaluate("!!document.querySelector('.drawer-compare .mc-cols') && !document.querySelector('.drawer-compare [data-action=\"undo-diagram-material\"]') && document.querySelector('.diagram-svg .dg-part[data-part=\"" + dgPartId + "\"]').textContent.indexOf(" + JSON.stringify(dgFromName) + ") >= 0"));
  await evaluate("document.querySelector('[data-action=\"close-drawer\"]').click()");
  await waitFor("!document.getElementById('drawer').classList.contains('open')");
  await evaluate("document.querySelector('[data-action=\"diagram-mode\"][data-mode=\"module\"]').click()");
  check('拆解图可切换为按功能模块', await waitFor("document.querySelector('.diagram-svg').textContent.indexOf('按功能模块爆炸展开') >= 0"));
  await evaluate("document.querySelector('.diagram-svg .dg-part[data-action=\"open-material\"]').dispatchEvent(new MouseEvent('click', { bubbles: true }))");
  check('功能模块拆解图同样支持换材对比', await waitFor("document.getElementById('drawer').classList.contains('open') && !!document.querySelector('.drawer .drawer-compare .mat-compare')"));
  await evaluate("document.querySelector('[data-action=\"close-drawer\"]').click()");
  await waitFor("!document.getElementById('drawer').classList.contains('open')");
  await evaluate("document.querySelector('[data-action=\"diagram-mode\"][data-mode=\"part\"]').click()");
  check('拆解图可切回按配件逐个展开', await waitFor("document.querySelector('.diagram-svg').textContent.indexOf('按配件逐个展开') >= 0"));

  // 三视角 + 功能 + 工艺 + 检查表
  check('产品页有七个拆解视角（含拆解图、工艺流程与向导）', (await evaluate("document.querySelectorAll('.view-tab').length")) === 7);
  await evaluate("document.querySelector('[data-action=\"prod-view\"][data-view=\"function\"]').click()");
  check('功能拆解卡渲染', await waitFor("document.querySelectorAll('.fn-card').length >= 4"));
  check('功能卡显示成本', await evaluate("document.querySelector('.fn-card').innerText.indexOf('R$') >= 0"));
  check('功能卡显示人民币参考', await evaluate("document.querySelector('.fn-card').innerText.indexOf('¥') >= 0"));
  check('功能卡部件参考价展示重量单价明细', await evaluate("(() => { const b = document.querySelector('.fn-card .fn-part-bd'); return !!b && b.innerText.indexOf('kg') >= 0 && b.innerText.indexOf('/kg') >= 0; })()"));
  await evaluate("document.querySelector('[data-action=\"prod-view\"][data-view=\"process\"]').click()");
  check('材料工艺表渲染', await waitFor("document.querySelectorAll('.proc-table tbody tr').length >= 20"));
  check('材料工艺表显示市面参考价', await evaluate("[...document.querySelectorAll('.proc-table thead th')].some(th => th.innerText.indexOf('市面参考') >= 0) && document.querySelector('.proc-table tbody tr').innerText.indexOf('¥') >= 0"));
  check('材料工艺表部件参考价展示重量单价明细', await evaluate("(() => { const b = document.querySelector('.proc-table .cny-mini'); return !!b && b.innerText.indexOf('kg') >= 0 && b.innerText.indexOf('/kg') >= 0; })()"));
  const procChains = await evaluate("[...document.querySelectorAll('.proc-table tbody tr')].map(tr => [tr.querySelector('td b').innerText.trim(), [...tr.querySelectorAll('.proc-chain .proc-chip')].map(b => b.innerText.trim())])");
  check('材料工艺表工艺链全部已同步（无未录入）', procChains.length >= 20 && procChains.every(x => x[1].length >= 1) && (await evaluate("document.querySelector('.proc-table').innerText.indexOf('未录入') < 0")), JSON.stringify(procChains[0]));
  await evaluate("document.querySelector('.proc-table .proc-chip.link').click()");
  check('工艺标签可打开工艺说明抽屉', await waitFor("document.getElementById('drawer').classList.contains('open') && !!document.querySelector('.drawer .proc-entry')"));
  check('工艺抽屉展示原理、关注要点与来源链接', await evaluate("(() => { const p = document.querySelector('.drawer .proc-entry'); return !!p && p.innerText.indexOf('工艺原理') >= 0 && p.innerText.indexOf('关注要点') >= 0 && p.querySelectorAll('.proc-source').length >= 3 && p.querySelector('.proc-source').href.indexOf('openstd.samr.gov.cn') >= 0; })()"));
  await sleep(300);
  await shot('15-process-drawer.png');
  await evaluate("document.querySelector('.drawer [data-action=\"close-drawer\"]').click()");
  await sleep(150);
  await evaluate("document.querySelector('[data-action=\"open-process-search\"]').click()");
  check('工艺查询手册可打开', await waitFor("document.getElementById('drawer').classList.contains('open') && !!document.querySelector('.drawer .proc-search') && document.querySelectorAll('.drawer .proc-dir-step').length >= 6"));
  await evaluate("(() => { const inp = document.getElementById('proc-search-input'); inp.value = '注塑'; inp.dispatchEvent(new Event('input', { bubbles: true })); })()");
  check('工艺查询支持关键词过滤', await waitFor("document.querySelectorAll('.drawer .proc-result').length >= 1 && document.querySelector('.drawer .proc-result').innerText.indexOf('注塑') >= 0"));
  await evaluate("document.querySelector('.drawer .proc-result').click()");
  check('工艺查询结果可打开条目详情', await waitFor("!!document.querySelector('.drawer .proc-entry') && document.querySelector('.drawer .proc-entry-head').innerText.indexOf('注塑') >= 0"));
  await evaluate("document.querySelector('.drawer [data-action=\"close-drawer\"]').click()");
  await sleep(150);
  await evaluate("document.querySelector('[data-action=\"prod-view\"][data-view=\"flow\"]').click()");
  check('自动工艺流程面板按部件渲染', await waitFor("document.querySelectorAll('.flow-card').length >= 20"));
  check('工艺流程按部件复杂度与工序难度分级估算', await evaluate("(() => { const c = document.querySelector('.flow-card'); if (!c) return false; const rows = c.querySelectorAll('.flow-table tbody tr'); if (rows.length < 2) return false; const headers = [...c.querySelectorAll('.flow-table thead th')].map(th => th.innerText).join('|'); const r0 = rows[0]; const eq = r0.querySelector('[data-flow-field=\"equipment\"]'); const h = r0.querySelector('[data-flow-field=\"hours\"]'); const y = r0.querySelector('[data-flow-field=\"yield\"]'); const cards = [...document.querySelectorAll('.flow-card')]; const hours = new Set(cards.map(x => x.querySelector('[data-flow-field=\"hours\"]').placeholder)); const yields = new Set(cards.map(x => x.querySelector('[data-flow-field=\"yield\"]').placeholder)); const rates = new Set(cards.map(x => (x.querySelector('.flow-rate-chip') || {}).innerText || '')); return headers.indexOf('设备（可编辑）') >= 0 && headers.indexOf('工时（h/件）') >= 0 && headers.indexOf('良率（%）') >= 0 && !!eq && !!h && !!y && eq.disabled && h.disabled && y.disabled && c.innerText.indexOf('复杂度 ×') >= 0 && hours.size >= 3 && yields.size >= 2 && rates.size >= 2; })()"));
  check('工艺流程初始只读且提供修改保存按钮', await evaluate("(() => { const panel = document.querySelector('.flow-panel'); const edit = panel.querySelector('[data-action=\"flow-edit\"]'); const save = panel.querySelector('[data-action=\"flow-save\"]'); return !!edit && !!save && !edit.disabled && save.disabled && panel.querySelectorAll('.flow-card input:not([disabled])').length === 0 && panel.innerText.indexOf('全部为估算参考区间') >= 0 && panel.innerText.indexOf('按实际工艺难度分级') >= 0 && panel.innerText.indexOf('¥45/h') < 0 && panel.innerText.indexOf('点右上「修改」') >= 0; })()"));
  check('工艺流程明确标注估算参考区间', await evaluate("(() => { const c = document.querySelector('.flow-card'); const panel = document.querySelector('.flow-panel'); return !!c && c.innerText.indexOf('参考估算') >= 0 && panel.innerText.indexOf('全部为估算参考区间') >= 0 && panel.innerText.indexOf('按实际工艺难度分级') >= 0 && c.querySelectorAll('.flow-rate-chip').length === 1; })()"));
  check('工艺流程卡片用关键控制点与风险替代逐卡免责声明', await evaluate("(() => { const c = document.querySelector('.flow-card'); const panel = document.querySelector('.flow-panel'); if (!c || !panel) return false; const care = c.querySelector('.flow-care'); if (!care || c.querySelector('.flow-note')) return false; const cols = care.querySelectorAll('.flow-care-col'); if (cols.length !== 2) return false; const ctrl = cols[0].querySelectorAll('li').length; const risks = cols[1].innerText; return cols[0].innerText.indexOf('关键控制点') >= 0 && cols[1].innerText.indexOf('成本 / 产能风险') >= 0 && ctrl >= 2 && risks.indexOf('设备瓶颈') >= 0 && risks.indexOf('返工风险') >= 0 && risks.indexOf('工艺风险') >= 0 && panel.querySelector('.flow-disclaimer').innerText.indexOf('估算参考区间') >= 0; })()"));
  check('工艺流程汇总展示工时、累计良率、投料系数、产能与人工成本', await evaluate("(() => { const c = document.querySelector('.flow-card'); return !!c && c.innerText.indexOf('累计参考良率') >= 0 && c.innerText.indexOf('参考投料系数') >= 0 && c.innerText.indexOf('参考产能') >= 0 && c.innerText.indexOf('参考人工成本') >= 0 && document.querySelector('.flow-overview').innerText.indexOf('单台参考工时合计') >= 0; })()"));
  const flowChains = await evaluate("[...document.querySelectorAll('.flow-card')].map(card => [card.querySelector('.flow-title b').innerText.trim(), [...card.querySelectorAll('.flow-table tbody tr')].map(tr => tr.children[0].innerText.trim() + ' · ' + tr.children[1].innerText.trim())])");
  check('材料工艺与工艺流程的工艺链逐件一致', JSON.stringify(procChains) === JSON.stringify(flowChains), procChains.length + ' / ' + flowChains.length);
  const baseFlow = await evaluate("(() => { const c = document.querySelector('.flow-card'); const row = [...c.querySelectorAll('.flow-table tbody tr')].find(r => r.querySelector('.proc-chip') && r.querySelector('.proc-chip').getAttribute('data-method') === '焊接'); const rate = c.querySelector('.flow-rate-chip'); return { summary: c.querySelector('.flow-summary').innerText, overview: document.querySelector('.flow-overview').innerText, equip: row ? row.querySelector('[data-flow-field=\"equipment\"]').value : '', hours: row ? row.querySelector('[data-flow-field=\"hours\"]').placeholder : '', rate: rate ? rate.innerText : '' }; })()");
  await evaluate("document.querySelector('.flow-edit-bar [data-action=\"flow-edit\"]').click()");
  check('点击修改后进入编辑态并解锁输入', await evaluate("(() => { const panel = document.querySelector('.flow-panel'); const c = document.querySelector('.flow-card'); const inputs = c.querySelectorAll('.flow-table input, .flow-rate-input'); const edit = panel.querySelector('[data-action=\"flow-edit\"]'); const save = panel.querySelector('[data-action=\"flow-save\"]'); return panel.classList.contains('is-editing') && c.classList.contains('is-editing') && edit.disabled && !save.disabled && inputs.length >= 7 && [...inputs].every(i => !i.disabled) && !!c.querySelector('[data-flow-rate]') && panel.innerText.indexOf('编辑中 · 未保存') >= 0; })()"));
  await evaluate("(() => { const c = document.querySelector('.flow-card'); const row = [...c.querySelectorAll('.flow-table tbody tr')].find(r => r.querySelector('.proc-chip') && r.querySelector('.proc-chip').getAttribute('data-method') === '焊接'); row.querySelector('[data-flow-field=\"hours\"]').value = '0.25'; row.querySelector('[data-flow-field=\"yield\"]').value = '90'; row.querySelector('[data-flow-field=\"equipment\"]').value = '机器人焊接站'; c.querySelector('[data-flow-rate]').value = '55'; })()");
  check('编辑态修改工时良率设备与费率但保存前不重算', await evaluate("(() => { const c = document.querySelector('.flow-card'); return document.querySelector('.flow-overview').innerText === " + JSON.stringify(baseFlow.overview) + " && c.querySelector('.flow-rate-chip') === null && !!c.querySelector('[data-flow-rate]') && c.querySelector('[data-flow-rate]').value === '55' && document.querySelector('.flow-panel').classList.contains('is-editing') && !c.querySelector('.chip.actual'); })()"));
  await evaluate("document.querySelector('.flow-edit-bar [data-action=\"flow-save\"]').click()");
  check('点击保存后实际值生效并重算产能与人工成本', await evaluate("(() => { const panel = document.querySelector('.flow-panel'); const c = document.querySelector('.flow-card'); const row = [...c.querySelectorAll('.flow-table tbody tr')].find(r => r.querySelector('.proc-chip') && r.querySelector('.proc-chip').getAttribute('data-method') === '焊接'); const sum = c.querySelector('.flow-summary').innerText; const risk = c.querySelector('.flow-care-col.risk').innerText; const rate = c.querySelector('.flow-rate-chip'); return !panel.classList.contains('is-editing') && document.querySelector('.flow-edit-bar [data-action=\"flow-save\"]').disabled && c.querySelector('[data-flow-rate]') === null && !!rate && rate.innerText.indexOf('¥55/h') >= 0 && rate.innerText.indexOf('实际值') >= 0 && sum !== " + JSON.stringify(baseFlow.summary) + " && sum.indexOf('人工费率') >= 0 && risk.indexOf('实际值') >= 0 && risk.indexOf('实际良率 90%') >= 0 && row.querySelector('[data-flow-field=\"equipment\"]').value === '机器人焊接站' && row.querySelector('[data-flow-field=\"hours\"]').value === '0.25' && row.querySelector('[data-flow-field=\"yield\"]').value === '90' && !!c.querySelector('.chip.actual') && panel.innerText.indexOf('含实际费率') >= 0 && panel.innerText.indexOf('含实际值') >= 0; })()"));
  await shot('16-process-flow-edit.png');
  check('保存后设备工时良率输入为只读', await evaluate("(() => { const c = document.querySelector('.flow-card'); const inputs = c.querySelectorAll('.flow-table input'); return inputs.length >= 4 && [...inputs].every(i => i.disabled); })()"));
  await evaluate("document.querySelector('.flow-card [data-action=\"flow-reset\"]').click()");
  check('工艺流程恢复参考后还原设备、工时、良率与人工费率', await evaluate("(() => { const c = document.querySelector('.flow-card'); const row = [...c.querySelectorAll('.flow-table tbody tr')].find(r => r.querySelector('.proc-chip') && r.querySelector('.proc-chip').getAttribute('data-method') === '焊接'); const eq = row.querySelector('[data-flow-field=\"equipment\"]'); const h = row.querySelector('[data-flow-field=\"hours\"]'); const y = row.querySelector('[data-flow-field=\"yield\"]'); const rate = c.querySelector('.flow-rate-chip'); return eq.value === " + JSON.stringify(baseFlow.equip) + " && h.value === '' && y.value === '' && h.placeholder === " + JSON.stringify(baseFlow.hours) + " && !c.querySelector('.chip.actual') && c.querySelector('.flow-summary').innerText === " + JSON.stringify(baseFlow.summary) + " && !!rate && rate.innerText === " + JSON.stringify(baseFlow.rate) + "; })()"));
  await evaluate("document.querySelector('.flow-edit-bar [data-action=\"flow-edit\"]').click()");
  await evaluate("(() => { const c = document.querySelector('.flow-card'); const row = [...c.querySelectorAll('.flow-table tbody tr')].find(r => r.querySelector('.proc-chip') && r.querySelector('.proc-chip').getAttribute('data-method') === '焊接'); row.querySelector('[data-flow-field=\"hours\"]').value = '-1'; })()");
  await evaluate("document.querySelector('.flow-edit-bar [data-action=\"flow-save\"]').click()");
  await sleep(200);
  check('非法工时保存被拦截并保持编辑态', await evaluate("document.querySelector('.flow-panel').classList.contains('is-editing') && !document.querySelector('.flow-edit-bar [data-action=\"flow-save\"]').disabled && document.querySelector('.flow-overview').innerText === " + JSON.stringify(baseFlow.overview)));
  await evaluate("(() => { const c = document.querySelector('.flow-card'); const row = [...c.querySelectorAll('.flow-table tbody tr')].find(r => r.querySelector('.proc-chip') && r.querySelector('.proc-chip').getAttribute('data-method') === '焊接'); row.querySelector('[data-flow-field=\"hours\"]').value = ''; })()");
  await evaluate("document.querySelector('.flow-edit-bar [data-action=\"flow-save\"]').click()");
  await shot('16-process-flow.png');
  await evaluate("document.querySelector('[data-action=\"prod-view\"][data-view=\"process\"]').click()");
  await waitFor("document.querySelectorAll('.proc-table tbody tr').length >= 20");
  await evaluate("document.querySelector('.proc-table tbody tr').click()");
  check('点工艺行回到结构并打开部件', await waitFor("document.getElementById('proc-rows') && document.querySelectorAll('#proc-rows .proc-row').length >= 1"));
  const procBefore = await evaluate("document.querySelectorAll('#proc-rows .proc-row').length");
  await evaluate("document.querySelector('#proc-rows [data-action=\"open-process\"]').click()");
  check('部件详情工艺按钮可打开工艺说明', await waitFor("document.getElementById('drawer').classList.contains('open') && !!document.querySelector('.drawer .proc-entry')"));
  await evaluate("document.querySelector('.drawer [data-action=\"close-drawer\"]').click()");
  await sleep(150);
  await evaluate("document.querySelector('[data-action=\"step-add\"]').click()");
  await evaluate("document.querySelector('[data-action=\"save-part\"]').click()");
  await sleep(400);
  const procAfter = await evaluate("document.querySelectorAll('#proc-rows .proc-row').length");
  check('工艺步骤可新增并保存', procAfter === procBefore + 1, procBefore + ' -> ' + procAfter);
  await evaluate("document.querySelector('[data-action=\"prod-view\"][data-view=\"checklist\"]').click()");
  check('检查表渲染', await waitFor("document.querySelectorAll('.ck-item').length >= 5"));
  const ckBefore = await evaluate("document.querySelector('.ck-progress b').textContent");
  await evaluate("(() => { const cb = document.querySelectorAll('.ck-item input')[1]; cb.checked = true; cb.dispatchEvent(new Event('change', { bubbles: true })); })()");
  await sleep(300);
  const ckAfter = await evaluate("document.querySelector('.ck-progress b').textContent");
  check('勾选检查项后进度变化', ckBefore !== ckAfter, ckBefore + ' -> ' + ckAfter);
  await shot('34-views.png');
  await evaluate("document.querySelector('[data-action=\"prod-view\"][data-view=\"structure\"]').click()");
  await sleep(200);

  await evaluate("location.hash = '#/channels'");
  check('渠道毛利页汇总渲染', await waitFor("document.body.innerText.indexOf('按渠道汇总') >= 0 && document.body.innerText.indexOf('家用折叠走步机') >= 0"));
  check('平台费率表含 TikTok Shop 与分档', await evaluate("document.body.innerText.indexOf('平台费率') >= 0 && document.body.innerText.indexOf('TikTok Shop') >= 0 && document.body.innerText.indexOf('R$80–99.99') >= 0"));
  check('实时汇率面板出现', (await evaluate("document.querySelectorAll('.fx-row').length")) === 4);
  await shot('14-channels.png');

  // 产品拆解助手：通义千问 VL 识图拆解（/api/analyze 桩）+ 链接抓取 → 逐项确认 → 生成产品
  await evaluate("location.hash = '#/autofill'");
  check('产品拆解助手页渲染', await waitFor("!!document.getElementById('af-name')"));
  check('侧边栏导航已改名为产品拆解', await evaluate("document.querySelector('.side-link[href=\"#/autofill\"]').innerText.trim() === '产品拆解' && document.querySelector('.sidebar').innerText.indexOf('自动补全') < 0"));
  check('产品拆解助手标题与面包屑正确', await evaluate("document.querySelector('.page-head h1').innerText.trim() === '产品拆解助手' && document.querySelector('.crumbs').innerText.indexOf('产品拆解') >= 0"));
  check('页面旧文案自动补全已清除', await evaluate("document.body.innerText.indexOf('自动补全') < 0"));
  check('拆解流程引导初始位于第1步', await evaluate("!!document.getElementById('af-guide') && document.querySelectorAll('.af-stepper .af-step').length === 4 && document.getElementById('af-step-1').classList.contains('active') && document.getElementById('af-progress-text').innerText.indexOf('第 1 / 4 步') >= 0 && document.getElementById('af-chip-state').innerText.indexOf('还需补充素材') >= 0"));
  await evaluate("window.scrollTo(0, 0)");
  await sleep(180);
  await shot('19-autofill-guide.png');
  const AI_STUB = {
    provider: 'dashscope:qwen3-vl-plus', title: '链接抓取折叠走步机 静音款',
    category: 'fitness', categoryName: '健身器材', subCategory: '走步机',
    specs: [{ key: '承重', value: '100 kg', evidence: '页面参数', confidence: 'high' }, { key: '跑带宽度', value: '42 cm', evidence: '图片中跑带', confidence: 'medium' }],
    parts: [
      { name: '跑带', module: '行走系统', layer: '零件', role: '功能件', qty: 1, importance: 5, materialClass: '橡胶/弹性体', materialHint: 'PVC 聚氯乙烯', connection: '无', process: ['裁切', '成型'], evidence: '图片中部黑色环形带', confidence: 'high' },
      { name: '主框架钢管', module: '机架系统', layer: '零件', role: '结构件', qty: 2, importance: 5, materialClass: '金属', materialHint: 'Q235 冷轧钢管', connection: '焊接', process: ['下料', '焊接'], evidence: '图片前立管', confidence: 'high' },
      { name: '跑板', module: '行走系统', layer: '零件', role: '结构件', qty: 1, importance: 4, materialClass: '板材', materialHint: 'MDF 密度板', connection: '无', process: [], evidence: '图片跑带下方', confidence: 'medium' },
      { name: '直流电机', module: '驱动与电控', layer: '零件', role: '功能件', qty: 1, importance: 5, materialClass: '电子/磁材', materialHint: '电机铜线 + 硅钢片', connection: '螺栓', process: [], evidence: '结构推断', confidence: 'low' },
      { name: '控制器主板', module: '驱动与电控', layer: '零件', role: '电子件', qty: 1, importance: 4, materialClass: '电子/磁材', materialHint: '电子主板（PCBA）', connection: '螺栓', process: [], evidence: '结构推断', confidence: 'low' },
      { name: '整机纸箱', module: '包装与物流', layer: '包装', role: '包装', qty: 1, importance: 2, materialClass: '包装', materialHint: '瓦楞纸箱', connection: '无', process: [], evidence: '结构推断', confidence: 'low' }
    ],
    warnings: ['跑板厚度看不清，建议补图']
  };
  // 链接抓取：前端桩验证字段回填与草稿（后端 /api/link 由 server 测试覆盖）
  await evaluate(`(() => {
    window.__origFetch = window.fetch;
    window.__lastAnalyze = null;
    window.__analyzeCalls = 0;
    window.__lastSearch = null;
    window.__searchStatus = 200;
    window.__searchResponse = null;
    window.__failAnalyze = false;
    window.__resolveAnalyze = null;
    window.__aiStub = ${JSON.stringify(AI_STUB)};
    window.fetch = function (u, o) {
      const url = String(u);
      if (url.indexOf('/api/link') >= 0) {
        return Promise.resolve(new Response(JSON.stringify({
          ok: true, platform: '1688', url: 'https://detail.1688.com/offer/123456789.html', offerId: '123456789',
          title: '链接抓取折叠走步机 静音款', price: 268, currency: 'CNY', supplier: '链接示例厂',
          image: 'https://example.com/a.jpg', images: ['https://example.com/a.jpg'],
          params: { '材质': 'Q235 钢管', '承重': '100 kg' }, warnings: []
        }), { status: 200, headers: { 'Content-Type': 'application/json' } }));
      }
      if (url.indexOf('/api/search') >= 0) {
        window.__lastSearch = JSON.parse((o && o.body) || '{}');
        return Promise.resolve(new Response(JSON.stringify(window.__searchResponse || {}), { status: window.__searchStatus || 200, headers: { 'Content-Type': 'application/json' } }));
      }
      if (url.indexOf('/api/analyze') >= 0) {
        window.__lastAnalyze = JSON.parse((o && o.body) || '{}');
        window.__analyzeCalls += 1;
        if (window.__failAnalyze) {
          return Promise.resolve(new Response(JSON.stringify({ error: '模型服务繁忙（测试）' }), { status: 500, headers: { 'Content-Type': 'application/json' } }));
        }
        return new Promise(function (resolve) {
          window.__resolveAnalyze = function () {
            window.__resolveAnalyze = null;
            resolve(new Response(JSON.stringify(window.__aiStub), { status: 200, headers: { 'Content-Type': 'application/json' } }));
          };
        });
      }
      return window.__origFetch.call(window, u, o);
    };
  })()`);
  await evaluate("document.getElementById('af-api').value = 'http://mock.local'");
  await evaluate("(function () { const l = document.getElementById('af-link'); l.value = 'https://detail.1688.com/offer/123456789.html'; l.dispatchEvent(new Event('input', { bubbles: true })); })()");
  check('填写商品链接后流程进入第2步', await evaluate("document.getElementById('af-step-1').classList.contains('done') && document.getElementById('af-step-2').classList.contains('active') && document.getElementById('af-chip-link').innerText.indexOf('已填写') >= 0 && document.getElementById('af-progress-text').innerText.indexOf('第 2 / 4 步') >= 0"));
  await evaluate("document.querySelector('[data-action=\"af-link\"]').click()");
  check('识图拆解时显示进度提示并禁用输入', await waitFor("!!document.getElementById('af-busy') && document.getElementById('af-busy').innerText.indexOf('正在识图拆解') >= 0 && document.querySelector('[data-action=\"af-analyze\"]').disabled && document.querySelector('[data-action=\"af-link\"]').disabled && document.getElementById('af-elapsed').innerText.indexOf('已用时') >= 0 && document.getElementById('af-step-2').classList.contains('active')"));
  await sleep(1200);
  check('处理进度计时持续更新', (await evaluate("document.getElementById('af-elapsed').innerText")).indexOf('已用时') >= 0 && (await evaluate("document.getElementById('af-elapsed').innerText")).match(/\d+ 秒/) !== null);
  await shot('20-autofill-busy.png');
  await evaluate("window.__resolveAnalyze && window.__resolveAnalyze()");
  check('链接抓取后调用 /api/analyze 并生成草稿', await waitFor("document.querySelectorAll('[data-action=\"af-field\"]').length >= 3 && document.querySelectorAll('[data-action=\"af-part-confirm\"]').length >= 5"));
  check('识图请求带上了图片与页面参数', await evaluate("!!window.__lastAnalyze && window.__lastAnalyze.image === 'https://example.com/a.jpg' && window.__lastAnalyze.params['承重'] === '100 kg'"));
  check('链接标题回填产品名称', (await evaluate("document.getElementById('af-name').value")).indexOf('链接抓取折叠走步机') >= 0);
  check('链接主图显示', await evaluate("!!document.querySelector('.af-media img')"));
  check('链接参数回填粘贴框', await evaluate("document.getElementById('af-paste').value.indexOf('承重: 100 kg') >= 0"));
  check('链接参数进入规格字段', await evaluate("Array.from(document.querySelectorAll('[data-field]')).some(function (el) { return el.getAttribute('data-field') === 'spec:承重' && el.value === '100 kg'; })"));
  check('草稿来自 AI 识图拆解而非模板', await evaluate("document.body.innerText.indexOf('BOM（AI 识图拆解）') >= 0 && document.body.innerText.indexOf('图片中部黑色环形带') >= 0 && document.body.innerText.indexOf('模型：dashscope:qwen3-vl-plus') >= 0 && document.body.innerText.indexOf('模板：') < 0"));
  check('AI 材质建议与材料匹配展示', await evaluate("document.body.innerText.indexOf('AI 建议：PVC 聚氯乙烯') >= 0"));
  check('草稿阶段流程进入第3步并显示确认进度', await evaluate("!document.getElementById('af-busy') && document.getElementById('af-step-2').classList.contains('done') && document.getElementById('af-step-3').classList.contains('active') && document.getElementById('af-confirm-progress').innerText.indexOf('项已确认') >= 0 && document.getElementById('af-confirm-progress').innerText.indexOf('字段 0/') >= 0 && document.getElementById('af-confirm-progress').innerText.indexOf('部件 0/') >= 0 && document.querySelector('[data-action=\"af-save\"]').disabled"));
  await evaluate("document.querySelector('[data-action=\"af-field\"]').click()");
  await sleep(160);
  check('勾选确认项后确认进度更新', await evaluate("document.getElementById('af-confirm-progress').innerText.indexOf('字段 1/') >= 0 && document.getElementById('af-confirm-progress').innerText.indexOf('1 / ') >= 0"));
  const afBefore = await evaluate("document.querySelector('select[data-action=\"af-part-material\"]').value");
  await evaluate(`(() => {
    const s = document.querySelector('select[data-action="af-part-material"]');
    const other = Array.from(s.options).find(o => o.value && o.value !== s.value);
    s.value = other.value;
    s.dispatchEvent(new Event('change', { bubbles: true }));
  })()`);
  check('AI 草稿替换显示对比与撤销', await waitFor("!!document.querySelector('.af-compare .mc-cols') && document.querySelectorAll('.af-compare .mc-dims .mc-dim-row').length === 8 && !!document.querySelector('.af-compare [data-action=\"undo-af-swap\"]')"));
  await sleep(200);
  await evaluate("document.getElementById('toast').classList.remove('show')");
  await shot('41-autofill-link.png');
  await evaluate("document.querySelector('.af-compare [data-action=\"undo-af-swap\"]').click()");
  check('撤销 AI 草稿替换恢复原材', afBefore === (await evaluate("document.querySelector('select[data-action=\"af-part-material\"]').value")) && await evaluate("!document.querySelector('.af-compare')"));
  await evaluate("document.querySelector('[data-action=\"af-reset\"]').click()");
  await waitFor("!!document.getElementById('af-name')");
  check('重新开始后流程回到第1步并清空错误', await evaluate("document.getElementById('af-step-1').classList.contains('active') && document.getElementById('af-progress-text').innerText.indexOf('第 1 / 4 步') >= 0 && !document.querySelector('.af-error')"));
  check('搜索按钮文案改为搜索候选商品', await evaluate("document.querySelector('[data-action=\"af-fetch\"]').innerText.indexOf('搜索候选商品') >= 0 && document.body.innerText.indexOf('从后端检索（P1）') < 0"));
  await evaluate("(function () { const n = document.getElementById('af-name'); n.value = '不锈钢保温杯 500ml'; n.dispatchEvent(new Event('input', { bubbles: true })); })()");
  const afCallBase = await evaluate("window.__analyzeCalls");
  await evaluate("window.__searchStatus = 503; window.__searchResponse = { ok: false, error: '商品搜索数据源未配置：1688 开放平台凭据尚未就绪' }");
  await evaluate("document.querySelector('[data-action=\"af-fetch\"]').click()");
  check('搜索未配置时显示明确错误且不生成假候选', await waitFor("!!document.querySelector('.af-error') && document.querySelector('.af-error').innerText.indexOf('操作失败') >= 0 && document.querySelector('.af-error').innerText.indexOf('商品搜索数据源未配置') >= 0 && !document.getElementById('af-candidates') && document.getElementById('af-name').value === '不锈钢保温杯 500ml' && !document.querySelector('[data-action=\"af-fetch\"]').disabled"));
  await evaluate(`(() => {
    window.__searchStatus = 200;
    window.__searchResponse = {
      provider: 'mock', mock: true, warning: 'MOCK 示例数据：仅用于联调，不代表真实商品、供应商或报价。',
      candidates: [
        { title: '不锈钢保温杯 500ml · 家用折叠走步机 静音跑步机 走步机 跨境', price: 268, currency: 'CNY', supplier: '永康市示例健身器材厂', url: 'https://detail.1688.com/offer/mock-walkpad.html', image: 'https://example.com/thermos.jpg', attrs: { '材质': 'Q235 钢管 + ABS', '承重': '100 kg' }, mock: true },
        { title: '折叠走步机 静音跑步机', price: 268, currency: 'CNY', supplier: '永康市示例健身器材厂', url: 'https://detail.1688.com/offer/mock-walkpad2.html', attrs: { '材质': 'Q235 钢管' }, mock: true }
      ]
    };
  })()`);
  await evaluate("document.querySelector('[data-action=\"af-fetch\"]').click()");
  check('搜索后展示候选列表与 MOCK 显式提示', await waitFor("!!document.getElementById('af-candidates') && document.querySelectorAll('#af-candidates .af-cand').length === 2 && document.querySelector('#af-candidates .af-warn-banner').innerText.indexOf('MOCK 示例数据') >= 0 && document.querySelector('#af-candidates').innerText.indexOf('永康市示例健身器材厂') >= 0 && document.querySelector('#af-candidates').innerText.indexOf('材质：Q235 钢管 + ABS') >= 0"));
  check('候选列表显示匹配度并提示与查询差异较大', await evaluate("document.querySelectorAll('#af-candidates .af-cand-score').length === 2 && document.querySelectorAll('#af-candidates .af-cand-score.warn').length === 1 && document.querySelector('#af-candidates').innerText.indexOf('与查询词差异较大') >= 0"));
  check('搜索不会自动发起拆解且保留用户输入', await evaluate(`window.__analyzeCalls === ${afCallBase} && !document.getElementById('af-draft') && document.getElementById('af-name').value === '不锈钢保温杯 500ml' && document.getElementById('af-paste').value === '' && window.__lastSearch.q === '不锈钢保温杯 500ml'`));
  await evaluate("document.getElementById('af-candidates').scrollIntoView({ block: 'start' });");
  await sleep(150);
  await evaluate("document.getElementById('toast').classList.remove('show')");
  await shot('23-search-candidates.png');
  await evaluate("document.querySelector('[data-action=\"af-use-candidate\"][data-idx=\"0\"]').click()");
  check('选用候选后发起识图拆解并保留产品名称', await waitFor(`!!document.getElementById('af-busy') && window.__analyzeCalls === ${afCallBase + 1}`));
  check('选用候选后使用统一 attrs 参数并保留名称/填充候选信息', await evaluate("window.__lastAnalyze.name === '不锈钢保温杯 500ml' && window.__lastAnalyze.title.indexOf('不锈钢保温杯 500ml · 家用折叠走步机') >= 0 && window.__lastAnalyze.params['材质'] === 'Q235 钢管 + ABS' && window.__lastAnalyze.image === 'https://example.com/thermos.jpg' && document.getElementById('af-name').value === '不锈钢保温杯 500ml' && document.getElementById('af-paste').value.indexOf('材质: Q235 钢管 + ABS') >= 0"));
  await evaluate("window.__resolveAnalyze && window.__resolveAnalyze()");
  check('候选拆解草稿显示 MOCK 示例警告', await waitFor("document.body.innerText.indexOf('候选商品为 MOCK 示例数据') >= 0 && document.getElementById('af-step-3').classList.contains('active')"));
  await evaluate("document.querySelector('[data-action=\"af-reset\"]').click()");
  await waitFor("!!document.getElementById('af-name') && !document.getElementById('af-candidates')");
  await evaluate("(function () { const n = document.getElementById('af-name'); n.value = '测试折叠走步机'; n.dispatchEvent(new Event('input', { bubbles: true })); const p = document.getElementById('af-paste'); p.value = '测试折叠走步机\\n价格：268 元\\n供应商：测试供应商\\n材质：Q235钢管\\n承重：100kg'; p.dispatchEvent(new Event('input', { bubbles: true })); })()");
  check('填写名称后流程进入第2步', await evaluate("document.getElementById('af-step-2').classList.contains('active') && document.getElementById('af-chip-text').innerText.indexOf('已填写') >= 0"));
  await evaluate("window.__failAnalyze = true");
  await evaluate("document.querySelector('[data-action=\"af-analyze\"]').click()");
  check('识图失败显示错误提示并保留输入', await waitFor("!!document.querySelector('.af-error') && document.querySelector('.af-error').innerText.indexOf('模型服务繁忙（测试）') >= 0 && !document.getElementById('af-busy') && document.getElementById('af-name').value === '测试折叠走步机' && document.getElementById('af-step-2').classList.contains('active')"));
  check('失败后按钮恢复可重试', await evaluate("!document.querySelector('[data-action=\"af-analyze\"]').disabled"));
  await evaluate("window.__failAnalyze = false");
  await evaluate("document.querySelector('[data-action=\"af-analyze\"]').click()");
  check('重试后再次显示识图进度', await waitFor("!!document.getElementById('af-busy') && document.getElementById('af-busy').innerText.indexOf('正在识图拆解') >= 0"));
  await evaluate("window.__resolveAnalyze && window.__resolveAnalyze()");
  check('名称 + 粘贴文本触发 AI 识图拆解', await waitFor("document.querySelectorAll('[data-action=\"af-field\"]').length >= 3 && document.querySelectorAll('[data-action=\"af-part-confirm\"]').length >= 5"));
  check('重试成功清除错误', await evaluate("!document.querySelector('.af-error') && document.getElementById('af-step-3').classList.contains('active')"));
  check('草稿包含 6 个 AI 部件', (await evaluate("document.querySelectorAll('[data-action=\"af-part-confirm\"]').length")) === 6);
  check('草稿展示 AI 警告', await evaluate("document.body.innerText.indexOf('跑板厚度看不清') >= 0"));
  await sleep(200);
  await shot('30-autofill.png');
  await evaluate("document.querySelector('[data-action=\"af-confirm-all\"]').click()");
  await sleep(300);
  check('全部确认后生成按钮可用', await evaluate("!document.querySelector('[data-action=\"af-save\"]').disabled"));
  check('全部确认后流程进入第4步', await evaluate("document.getElementById('af-step-3').classList.contains('done') && document.getElementById('af-step-4').classList.contains('active') && document.getElementById('af-confirm-progress').innerText.indexOf('全部确认完成') >= 0 && document.getElementById('af-progress-text').innerText.indexOf('第 4 / 4 步') >= 0"));
  await evaluate("document.querySelector('[data-action=\"af-save\"]').click()");
  check('生成产品并进入详情', await waitFor("document.body.innerText.indexOf('测试折叠走步机') >= 0 && !!document.querySelector('.hero-media')"));

  // P1：模块成本 roll-up / 拆解向导 / 竞品逐层对比
  await evaluate("location.hash = '#/product/wp-01'");
  await waitFor("!!document.getElementById('co-factory')");
  await evaluate("document.querySelector('[data-action=\"prod-view\"][data-view=\"function\"]').click()");
  check('功能拆解出现模块成本 roll-up', await waitFor("document.querySelectorAll('.rollup .roll-row').length >= 4"));
  check('roll-up 展示总成本与百分比', await evaluate("document.querySelector('.rollup').innerText.indexOf('R$') >= 0 && document.querySelector('.rollup').innerText.indexOf('%') >= 0"));
  await sleep(200);
  await shot('37-rollup.png');
  await evaluate("document.querySelector('[data-action=\"prod-view\"][data-view=\"wizard\"]').click()");
  check('拆解向导四步出现', await waitFor("document.querySelectorAll('.wizard .wz-tab').length === 4"));
  await evaluate("document.querySelector('[data-wz=\"problem\"]').value = '小户型居家快走，公寓用户'");
  await evaluate("document.querySelector('[data-action=\"wizard-save-step\"]').click()");
  await sleep(350);
  check('向导保存后进入第二步', await evaluate("document.querySelectorAll('.wizard .wz-tab')[1].classList.contains('on')"));
  await evaluate("document.querySelectorAll('.wizard .wz-tab')[0].click()");
  await sleep(200);
  check('向导回答已保存', await evaluate("document.querySelector('[data-wz=\"problem\"]').value.indexOf('公寓用户') >= 0"));
  check('第一步标记完成', await evaluate("document.querySelectorAll('.wizard .wz-tab')[0].classList.contains('done')"));
  await shot('38-wizard.png');
  await evaluate("location.hash = '#/vs/fitness'");
  check('竞品模块对比页渲染', await waitFor("document.querySelectorAll('.vs-module').length >= 2"));
  check('对比模块有功能/结构/材料三层', await evaluate("document.querySelector('.vs-module').innerText.indexOf('功能层') >= 0 && document.querySelector('.vs-module').innerText.indexOf('结构层') >= 0 && document.querySelector('.vs-module').innerText.indexOf('材料工艺') >= 0"));
  check('对比列展示成本与占比', await evaluate("document.querySelectorAll('.vs-cost').length >= 2 && document.querySelector('.vs-cost').innerText.indexOf('%') >= 0"));
  check('对比页有产品选择器', (await evaluate("document.querySelectorAll('[data-action=\"vs-toggle\"]').length")) >= 5);
  await sleep(200);
  await shot('39-vs.png');

  // 持久化：刷新后仍在
  await evaluate("location.hash = '#/products'");
  await sleep(200);
  await send('Page.reload');
  check('刷新后产品仍在', await waitFor("document.querySelectorAll('.side-product').length >= 14"));
  check('localStorage 持久化方案', await evaluate("!!JSON.parse(localStorage.getItem('teardown.v1.schemeSets') || '{}')['wp-01']"));

  const dims = await evaluate("JSON.stringify(window.TDCore.DIM_KEYS)");
  check('8 维材料能力', JSON.parse(dims).length === 8);

  const exc = events.filter((e) => e.startsWith('EXC:'));
  check('无未捕获异常', exc.length === 0, exc.join(' | ').slice(0, 200));

  console.log('\n' + (failures.length ? '失败 ' + failures.length + ' 项：\n- ' + failures.join('\n- ') : '全部通过：' + passed + ' 项'));
}

main().then(() => {
  try { chrome.kill(); } catch (e) { /* ignore */ }
  setTimeout(() => {
    try { rmSync(profile, { recursive: true, force: true }); } catch (e) { /* ignore */ }
    process.exit(failures.length ? 1 : 0);
  }, 300);
}).catch((err) => {
  console.error('测试崩溃：', err);
  try { chrome.kill(); } catch (e) { /* ignore */ }
  process.exit(2);
});
