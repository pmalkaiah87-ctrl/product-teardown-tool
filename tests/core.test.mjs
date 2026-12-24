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

function loadSeed() {
  const ctx = { window: {} };
  vm.createContext(ctx);
  vm.runInContext(fs.readFileSync(path.join(root, 'js/data.materials.js'), 'utf8'), ctx);
  vm.runInContext(fs.readFileSync(path.join(root, 'js/data.beds.js'), 'utf8'), ctx);
  vm.runInContext(fs.readFileSync(path.join(root, 'js/data.catalog.js'), 'utf8'), ctx);
  vm.runInContext(fs.readFileSync(path.join(root, 'js/data.seed.js'), 'utf8'), ctx);
  vm.runInContext(fs.readFileSync(path.join(root, 'js/data.economics.js'), 'utf8'), ctx);
  vm.runInContext(fs.readFileSync(path.join(root, 'js/importer.js'), 'utf8'), ctx);
  globalThis.TD_ECON = ctx.window.TD_ECON;
  globalThis.TDImport = ctx.TDImport;
  core.applyEconomics(ctx.window.TD_MATERIALS, ctx.window.TD_SEED.products);
  return { materials: ctx.window.TD_MATERIALS, seed: ctx.window.TD_SEED, importer: ctx.TDImport };
}

const { materials, seed, importer } = loadSeed();
const byId = new Map(materials.map((m) => [m.id, m]));
const wp = seed.products.find((p) => p.id === 'wp-01');
const bed = seed.products.find((p) => p.id === 'bed-2401');

test('材料库包含 8 维评分且取值在 1-5', () => {
  assert.equal(core.DIMS.length, 8);
  assert.ok(materials.length >= 40, '材料不少于 40 条');
  for (const m of materials) {
    for (const dim of core.DIMS) {
      const v = m.properties[dim.key];
      assert.ok(Number.isInteger(v) && v >= 1 && v <= 5, `${m.id}.${dim.key}=${v}`);
    }
    assert.ok([1, 2, 3].includes(m.costTier), `${m.id} costTier`);
    assert.ok(['轻', '中', '重'].includes(m.weightFeel), `${m.id} weightFeel`);
  }
});

test('种子产品结构合法：材料 id 存在、部件有角色、分组无材料', () => {
  assert.equal(seed.products.length, 14);
  for (const p of seed.products) {
    const ids = new Set();
    for (const c of p.components) {
      assert.ok(!ids.has(c.id), `重复 id ${c.id}`);
      ids.add(c.id);
      if (c.kind === 'group') {
        assert.ok(!c.materialId, '分组不应绑定材料');
        assert.equal(c.importance, 0, '分组重要度为 0');
      } else {
        assert.ok(c.role, `${c.id} 缺少角色`);
        assert.ok(byId.has(c.materialId), `${c.id} 材料 ${c.materialId} 不存在`);
      }
      if (c.parentId) assert.ok(ids.has(c.parentId), `${c.id} 的父节点未先出现`);
    }
    assert.ok(p.components.some((c) => c.kind === 'part'), `${p.id} 无可评分部件`);
  }
});

test('目录产品：走步机 / 单车 / 置物架均可出三档方案', () => {
  const ids = ['tm-1025101', 'tm-1025102', 'bk-1025001', 'ts-0125001', 'ts-0225001', 'ts-0325001'];
  for (const id of ids) {
    const p = seed.products.find((x) => x.id === id);
    assert.ok(p, '缺少产品 ' + id);
    assert.ok(p.components.filter((c) => c.kind === 'part').length >= 8, id + ' 配件数不足');
    const set = core.generateSchemeSet(p, materials, { scenario: 'home', budget: 60, constraints: [] });
    assert.equal(set.schemes.length, 3, id + ' 方案数');
    set.schemes.forEach((s) => {
      assert.ok(s.entries.length >= 8);
      assert.ok(s.cost && s.cost.unit > 0, id + ' 单台成本 > 0');
    });
  }
});

test('匹配分：全 5 材料 + 均匀需求 = 100', () => {
  const req = {};
  core.DIM_KEYS.forEach((k) => { req[k] = 3; });
  const perfect = { properties: {} };
  core.DIM_KEYS.forEach((k) => { perfect.properties[k] = 5; });
  const r = core.scoreMaterial(req, perfect.properties, {});
  assert.equal(r.score, 100);
});

test('匹配分：高权重维度能力低会把分数拉下来', () => {
  const steel = byId.get('steel-q235');
  const abs = byId.get('abs');
  const req = core.normalizeRequirement({ strength: 5, light: 1, cost: 2, weather: 2, feel: 1, process: 2, eco: 1, safety: 2 }, '结构件');
  const s = core.scoreMaterial(req, steel.properties, {});
  const a = core.scoreMaterial(req, abs.properties, {});
  assert.ok(s.score > a.score, `钢 ${s.score} 应高于 ABS ${a.score}`);
});

test('normalizeRequirement：需求为空时回退角色默认画像', () => {
  const req = core.normalizeRequirement(null, '结构件');
  assert.equal(req.strength, 5);
  assert.equal(req.cost, 4);
  assert.equal(req.feel, 2);
  assert.equal(req.safety, 3);
});

test('rankMaterials：按分数降序，且档位过滤生效', () => {
  const comp = wp.components.find((c) => c.kind === 'part' && c.role === '结构件');
  const req = core.normalizeRequirement(comp.requirement, comp.role);
  const all = core.rankMaterials(materials, req, {});
  for (let i = 1; i < all.length; i += 1) assert.ok(all[i - 1].score >= all[i].score);
  const entryOnly = core.rankMaterials(materials, req, {}, { maxTier: 1 });
  assert.ok(entryOnly.length > 0);
  assert.ok(entryOnly.every((r) => r.material.costTier <= 1));
});

test('compareMaterials：同需求画像下给出替换前后匹配分与 8 维能力差', () => {
  const req = core.normalizeRequirement({ strength: 5, cost: 4, light: 4 }, '结构件');
  const a = materials.find((m) => m.id === 'steel-q235');
  const b = materials.find((m) => m.id === 'al-6063');
  const cmp = core.compareMaterials(req, a, b, null);
  assert.equal(cmp.fromScore, core.scoreMaterial(req, a.properties, null).score);
  assert.equal(cmp.toScore, core.scoreMaterial(req, b.properties, null).score);
  assert.equal(cmp.delta, cmp.toScore - cmp.fromScore);
  assert.equal(cmp.dims.length, 8);
  cmp.dims.forEach((d) => {
    assert.equal(d.from, core.scoreMaterial(req, a.properties, null).breakdown.find((x) => x.key === d.key).cap);
    assert.equal(d.to, core.scoreMaterial(req, b.properties, null).breakdown.find((x) => x.key === d.key).cap);
    assert.equal(d.delta, d.to - d.from);
    assert.ok(d.weight >= 1);
  });
  assert.ok(cmp.dims.find((d) => d.key === 'light').delta > 0, '铝件更轻，轻量能力应提升');
  assert.ok(cmp.dims.find((d) => d.key === 'strength').delta < 0, '铝件强度能力应更低');
});

test('describe：返回 0-100 分并带可解释文字', () => {
  const comp = wp.components.find((c) => c.kind === 'part');
  const mat = byId.get(comp.materialId);
  const d = core.describe(core.normalizeRequirement(comp.requirement, comp.role), mat, {});
  assert.ok(d.score >= 0 && d.score <= 100);
  assert.ok(d.text.includes(mat.name));
});

test('buildScheme：部件全覆盖、材料存在、指数在 0-100', () => {
  const parts = wp.components.filter((c) => c.kind === 'part');
  const scheme = core.buildScheme(wp, materials, { tier: 'standard', scenario: 'home', budget: 60, constraints: [] });
  assert.equal(scheme.entries.length, parts.length);
  for (const e of scheme.entries) assert.ok(byId.has(e.materialId));
  for (const k of ['costIndex', 'weightIndex', 'feelIndex', 'strengthIndex']) {
    assert.ok(scheme.summary[k] >= 0 && scheme.summary[k] <= 100, `${k}=${scheme.summary[k]}`);
  }
});

test('档位过滤：入门方案只用低档材料；族内无低档时按族放宽并记注', () => {
  const scheme = core.buildScheme(wp, materials, { tier: 'entry', scenario: 'home', budget: 100, constraints: [] });
  for (const e of scheme.entries) {
    const m = byId.get(e.materialId);
    if (m.costTier <= 1) continue;
    const part = wp.components.find((c) => c.id === e.componentId);
    if (part && Array.isArray(part.candidates) && part.candidates.length) continue; // 白名单部件不受档位限制
    const fam = core.familiesFor(part);
    const famHasCheap = materials.some((x) => fam && fam.includes(x.family) && x.costTier <= 1);
    assert.equal(famHasCheap, false, e.componentId + ' 族内有低档材料却用了 ' + m.name);
  }
  assert.ok(scheme.notes.some((n) => n.level === 'info'), '放宽应有说明');
});

test('预算约束：低预算方案的成本指数不高于高预算方案', () => {
  const low = core.buildScheme(wp, materials, { tier: 'flagship', scenario: 'home', budget: 30, constraints: [] });
  const high = core.buildScheme(wp, materials, { tier: 'flagship', scenario: 'home', budget: 90, constraints: [] });
  assert.ok(low.summary.costIndex <= high.summary.costIndex, `${low.summary.costIndex} vs ${high.summary.costIndex}`);
});

test('硬约束校验：结构件用塑料会报风险', () => {
  const fake = {
    id: 'test', components: [
      { id: 't1', kind: 'part', name: '主梁', role: '结构件', qty: 1, importance: 5, materialId: 'abs', requirement: { strength: 5 } }
    ],
    constraints: [{ id: 'c1', label: '承重', type: 'minCapability', roles: ['结构件'], dim: 'strength', min: 4 }]
  };
  const scheme = {
    entries: [{ componentId: 't1', materialId: 'abs' }],
    constraints: ['c1'],
    summary: {}
  };
  const out = core.summarize(fake, scheme, materials);
  assert.equal(out.risks.length, 1, '应检出 1 条风险');
  assert.match(out.risks[0].text, /主梁/);
});

test('generateSchemeSet：三档齐全且元数据正确', () => {
  const set = core.generateSchemeSet(wp, materials, { scenario: 'pro', budget: 70, constraints: ['wp-c1'] });
  assert.equal(set.schemes.length, 3);
  assert.deepEqual(set.schemes.map((s) => s.tier), ['entry', 'standard', 'flagship']);
  assert.equal(set.scenario, 'pro');
  assert.equal(set.budget, 70);
});

test('swapSchemeMaterial：替换材料后分数与摘要同步更新', () => {
  const scheme = core.buildScheme(wp, materials, { tier: 'standard', scenario: 'home', budget: 60, constraints: [] });
  const part = wp.components.find((c) => c.kind === 'part');
  const before = scheme.entries.find((e) => e.componentId === part.id).score;
  core.swapSchemeMaterial(wp, scheme, materials, part.id, 'steel-ss304');
  const after = scheme.entries.find((e) => e.componentId === part.id).score;
  assert.notEqual(before, after);
  assert.equal(scheme.entries.find((e) => e.componentId === part.id).materialId, 'steel-ss304');
});

test('材料族过滤：跑板 / 显示屏 / 传动带只在允许族内选材', () => {
  const scheme = core.buildScheme(wp, materials, { tier: 'flagship', scenario: 'pro', budget: 100, constraints: [] });
  const pick = (id) => byId.get(scheme.entries.find((e) => e.componentId === id).materialId);
  assert.ok(['板材', '金属'].includes(pick('wp-p6').family), '跑板=' + pick('wp-p6').name);
  assert.equal(pick('wp-p17').family, '塑料', '显示屏=' + pick('wp-p17').name);
  assert.equal(pick('wp-p12').family, '橡胶/弹性体', '传动带=' + pick('wp-p12').name);
  const cand = core.candidateMaterials(materials, wp.components.find((c) => c.id === 'wp-p1'));
  assert.ok(cand.length > 0 && cand.every((m) => ['金属', '板材', '塑料'].includes(m.family)));
});

test('成本与毛利：价格解析、单台成本、毛利率与净重', () => {
  assert.equal(core.parsePriceBand('R$ 899 – 1,299'), 1099);
  assert.equal(core.parsePriceBand('R$ 399 – 699'), 549);
  const set = core.generateSchemeSet(wp, materials, { scenario: 'gift', budget: 60, constraints: [] });
  const [entry, , flagship] = set.schemes;
  for (const s of set.schemes) {
    assert.ok(s.cost && s.cost.unit > 0, '单台成本 > 0：' + s.tier);
    assert.ok(s.cost.marginPct > -100 && s.cost.marginPct <= 100, '毛利率合理：' + s.tier + ' ' + s.cost.marginPct);
    assert.ok(s.cost.weightKg > 0, '净重 > 0：' + s.tier);
  }
  assert.ok(flagship.cost.unit >= entry.cost.unit, '旗舰成本应不低于入门');
});

test('BOM 导入：CSV 解析、材料自动匹配、角色推断与成本件重', () => {
  const csv = '分组,部件名称,角色,数量,重要度,材料,件重(kg),备注\n机架,主梁,结构件,1,5,Q235冷轧钢管,8.2,承重梁\n坐垫,坐垫海绵,软性件,1,4,PU泡棉,0.9,\n';
  const matrix = importer.parseCSV(csv);
  assert.equal(matrix.length, 3);
  const plan = importer.planImport(matrix, materials);
  assert.equal(plan.rows.length, 2);
  assert.equal(plan.rows[0].matchedId, 'steel-q235');
  assert.equal(plan.rows[1].matchedId, 'foam-pu');
  assert.equal(plan.rows[0].role, '结构件');
  assert.equal(plan.rows[0].weightKg, 8.2);
  assert.equal(plan.rows[0].errors.length, 0);
  assert.ok(importer.matchMaterial('Q235', materials).material);
  assert.equal(importer.inferRole('M6 螺栓').role, '紧固件');
});

test('BOM 导入：非法数量进入错误清单', () => {
  const plan = importer.planImport([['分组', '部件名称', '数量'], ['A', 'B', 'abc']], materials);
  assert.equal(plan.rows.length, 1);
  assert.ok(plan.rows[0].errors.length >= 1, JSON.stringify(plan.rows[0].errors));
});

test('平台费率：按售价区间自动套用（ML/Shopee/TikTok/Magalu/Amazon）', () => {
  const f = (platform, price) => core.platformFee(platform, price);
  assert.equal(f('Mercado Livre', 60).pct, 13);
  assert.equal(f('Mercado Livre', 60).fixed, 6.75);
  assert.equal(f('Mercado Livre', 100).fixed, 0);
  assert.equal(f('Shopee', 50).pct, 20);
  assert.equal(f('Shopee', 50).fixed, 4.5);
  assert.equal(f('Shopee', 100).pct, 14);
  assert.equal(f('Shopee', 100).fixed, 20);
  assert.equal(f('Shopee', 250).fixed, 26);
  assert.equal(f('TikTok Shop', 40).pct, 10);
  assert.equal(f('TikTok Shop', 40).fixed, 4);
  assert.equal(f('TikTok Shop', 60).pct, 6);
  assert.equal(f('TikTok Shop', 60).fixed, 6);
  assert.equal(f('Magalu', 100).pct, 9.9);
  assert.equal(f('Amazon', 100).pct, 15);
  assert.equal(f('Amazon', 300).pct, 10);
});

test('渠道毛利：人民币汇总后折 BRL（固定费 + 广告售后 10% + 海运费）', () => {
  const settings = core.normalizeSettings({ fx: { CNY: 0.78, USD: 5 } });
  const p = { factoryPriceCNY: 300, weightKg: 10, channels: [] };
  const c = core.channelCost(p, { currency: 'BRL', price: 500, platform: 'Shopee', freightCNY: 0 }, settings, 0);
  assert.equal(c.priceBRL, 500);
  assert.equal(c.feePct, 14);
  assert.equal(c.commissionBRL, 70);
  assert.equal(c.fixedBRL, 26);
  assert.equal(c.adBRL, 50);
  assert.ok(Math.abs(c.priceCNY - 641.03) < 0.02);
  assert.ok(Math.abs(c.costCNY - 487.17) < 0.05);
  assert.ok(Math.abs(c.profitBRL - 120) < 0.5);
  assert.equal(c.marginPct, 24);
  const withFreight = core.channelCost(p, { currency: 'BRL', price: 500, platform: 'Shopee', freightCNY: 40 }, settings, 0);
  assert.ok(withFreight.profitBRL < c.profitBRL);
  const tt = core.channelCost(p, { currency: 'BRL', price: 40, platform: 'TikTok Shop', freightCNY: 0 }, settings, 0);
  assert.equal(tt.feePct, 10);
  assert.equal(tt.commissionBRL, 4);
  assert.equal(tt.fixedBRL, 4);
  assert.equal(tt.adBRL, 4);
  const usd = core.channelCost({ factoryPriceCNY: 100, channels: [] }, { currency: 'USD', price: 100, platform: '自定义', freightCNY: 0 }, settings, 0);
  assert.equal(usd.priceBRL, 500);
});

test('到仓成本：不扣出厂价；海运费优先；两者都填以海运费为准', () => {
  const settings = core.normalizeSettings({ fx: { CNY: 0.78, USD: 5 } });
  const p = { factoryPriceCNY: 300, weightKg: 10, channels: [] };
  const wh = core.channelCost(p, { currency: 'BRL', price: 500, platform: 'Shopee', warehouseCostCNY: 60 }, settings, 0);
  assert.equal(wh.logisticsSource, 'warehouse');
  assert.equal(wh.factoryDeducted, false);
  assert.ok(Math.abs(wh.costCNY - 247.17) < 0.1, 'cost=' + wh.costCNY);
  assert.ok(Math.abs(wh.profitCNY - 393.86) < 0.2, 'profit=' + wh.profitCNY);
  const fr = core.channelCost(p, { currency: 'BRL', price: 500, platform: 'Shopee', freightCNY: 40, warehouseCostCNY: 60 }, settings, 0);
  assert.equal(fr.logisticsSource, 'freight');
  assert.equal(fr.factoryDeducted, true);
  assert.ok(Math.abs(fr.costCNY - 527.17) < 0.1, 'freight cost=' + fr.costCNY);
  assert.ok(fr.profitCNY < wh.profitCNY);
  const none = core.channelCost(p, { currency: 'BRL', price: 500, platform: 'Shopee' }, settings, 0);
  assert.equal(none.logisticsSource, 'none');
  assert.equal(none.factoryDeducted, true);
  assert.equal(none.logisticsCNY, 0);
  const usdWh = core.channelCost(p, { currency: 'BRL', price: 500, platform: 'Shopee', warehouseCostCNY: 10, warehouseCurrency: 'USD' }, settings, 0);
  assert.equal(usdWh.warehouseCurrency, 'USD');
  assert.ok(Math.abs(usdWh.warehouseCNY - 64.1) < 0.05, 'usd warehouse=' + usdWh.warehouseCNY);
  assert.ok(Math.abs(usdWh.costCNY - 251.27) < 0.1, 'usd cost=' + usdWh.costCNY);
});

test('实时汇率（CNY 基准）与成本区间', () => {
  const st = core.applyLiveRates({ CNY: 1, BRL: 0.76, USD: 0.14, ARS: 150, CLP: 130, MXN: 2.5 }, null);
  assert.equal(st.fx.BRL, 1);
  assert.ok(Math.abs(st.fx.CNY - 0.76) < 0.001);
  assert.ok(st.fx.USD > 5 && st.fx.USD < 6, 'USD=' + st.fx.USD);
  const s = { entries: [{ componentId: 'wp-p1', materialId: 'steel-q235' }] };
  const r = core.schemeCostRange(wp, s, materials);
  assert.ok(r.low > 0 && r.high > r.low);
});

test('人民币市面参考价：材料单价、部件估算与方案合计', () => {
  for (const m of materials) assert.ok(Number(m.marketPriceCNY) > 0, m.id + ' 缺 marketPriceCNY');
  const wpPart = wp.components.find((c) => c.id === 'wp-p1');
  const q235 = byId.get('steel-q235');
  assert.ok(Math.abs(core.partCostCNY(wpPart, q235) - 41.86) < 0.01, 'wp-p1 × Q235 人民币估算');
  const bd = core.partCostCNYBreakdown(wpPart, q235);
  assert.equal(bd.weightKg, 6.5, '明细件重');
  assert.equal(bd.qty, 1, '明细数量');
  assert.equal(bd.unitPrice, 4.6, '明细单价');
  assert.equal(bd.totalWeightKg, 6.5, '明细总重');
  assert.equal(bd.materialCostCNY, 29.9, '明细材料费');
  assert.equal(bd.processMultiplier, 1.4, '明细制造系数');
  assert.equal(bd.cost, 41.86, '明细合计');
  assert.equal(core.partCostCNYBreakdown({ id: 'x', qty: 2, weightKg: 2 }, q235).totalWeightKg, 4, '数量计入总重');
  assert.equal(core.partCostCNYBreakdown({ id: 'x', qty: 1 }, q235), null, '无件重无明细');
  assert.equal(core.partCostCNY({ id: 'x', qty: 1 }, q235), null, '无件重部件不应伪造人民币成本');
  assert.equal(core.partCostCNY({ id: 'x', qty: 1, weightKg: 1 }, { marketPriceCNY: null }), null, '无市面价不应伪造人民币成本');
  const one = core.schemeCostRangeCNY(wp, { entries: [{ componentId: 'wp-p1', materialId: 'steel-q235' }] }, materials);
  assert.equal(one.priced, 1);
  assert.equal(one.total, 1);
  assert.equal(one.mid, 41.9);
  const full = core.schemeCostRangeCNY(wp, {
    entries: wp.components.filter((c) => c.kind === 'part').map((c) => ({ componentId: c.id, materialId: c.materialId }))
  }, materials);
  assert.equal(full.priced, 24);
  assert.equal(full.total, 24);
  assert.ok(full.low < full.mid && full.mid < full.high);
  assert.ok(core.functionCostCNY(wp, wp.functions[0], materials) > 0);
});

test('产品拆解助手：通义千问 VL 拆解结果 → 草稿（无模板）与产品生成', () => {
  const ctx = { window: {} };
  vm.createContext(ctx);
  ['js/data.materials.js', 'js/data.beds.js', 'js/data.catalog.js', 'js/data.seed.js'].forEach((f) => {
    vm.runInContext(fs.readFileSync(path.join(root, f), 'utf8'), ctx);
  });
  require('../js/importer.js');
  require('../js/autofill.js');
  const AF = globalThis.TD_AUTOFILL;
  const state = { products: [], materials: ctx.window.TD_MATERIALS };

  assert.equal(AF.SUB_CATEGORIES.length, 5);
  const parsed = AF.parsePastedText('测试折叠走步机\n价格：268 元\n供应商：测试厂\n材质：Q235钢管\n承重：100kg');
  assert.equal(parsed.price, 268);
  assert.equal(parsed.supplier, '测试厂');
  assert.equal(parsed.attrs['材质'], 'Q235钢管');

  const ai = {
    provider: 'dashscope:qwen3-vl-plus',
    title: '测试折叠走步机',
    category: 'fitness',
    categoryName: '健身器材',
    subCategory: '走步机',
    specs: [{ key: '承重', value: '90kg', evidence: '图片参数表', confidence: 'medium' }, { key: '颜色', value: '黑色', evidence: '图片', confidence: 'high' }],
    parts: [
      { name: '跑带', module: '行走系统', layer: '零件', role: '功能件', qty: 1, importance: 5, materialClass: '橡胶/弹性体', materialHint: 'PVC 聚氯乙烯', evidence: '图片中黑色环形带', confidence: 'high' },
      { name: '主框架钢管', module: '机架系统', layer: '零件', role: '结构件', qty: 2, importance: 5, materialClass: '金属', materialHint: 'Q235 冷轧钢管', evidence: '图片中前立管', confidence: 'medium' },
      { name: '整机纸箱', module: '包装与物流', layer: '包装', role: '包装', qty: 1, importance: 2, materialClass: '包装', materialHint: '瓦楞纸箱', evidence: '结构推断', confidence: 'low' }
    ],
    warnings: ['跑板被遮挡，建议补拍']
  };

  const draft = AF.buildDraftFromAI(state, { name: '测试走步机', image: 'data:image/png;base64,AAAA', market: parsed, ai: ai });
  assert.equal(draft.aiModel, 'dashscope:qwen3-vl-plus');
  assert.equal(draft.templateId, undefined);
  const parts = draft.components.filter((c) => c.kind === 'part');
  assert.equal(parts.length, 3);
  const groups = draft.components.filter((c) => c.kind === 'group');
  assert.deepEqual(groups.map((c) => c.name), ['行走系统', '机架系统', '包装与物流']);
  assert.equal(parts[0].parentId, groups[0].id);
  assert.equal(parts[0].role, '功能件');
  assert.equal(parts[0].materialId, 'pvc');
  assert.equal(parts[0].layer, '零件');
  assert.equal(parts[0].evidence, '图片中黑色环形带');
  assert.equal(parts[0].qty, 1);
  assert.equal(parts[1].qty, 2);
  assert.equal(parts[1].materialId, 'steel-q235');
  assert.equal(parts[2].layer, '包装');
  assert.ok(parts.every((c) => c.confidence && c.confirmed === false && c.source === 'ai'));
  const specMap = Object.fromEntries(draft.specs.map((s) => [s.key, s]));
  assert.equal(specMap['承重'].value, '100kg');
  assert.equal(specMap['承重'].confidence, 'high');
  assert.equal(specMap['颜色'].confidence, 'high');
  assert.ok(draft.warnings.some((w) => w.indexOf('跑板被遮挡') >= 0));

  const empty = AF.buildDraftFromAI(state, { name: '无图产品', ai: { parts: [] } });
  assert.equal(empty.components.length, 0);
  assert.ok(empty.warnings.length > 0);

  draft.fields = AF.makeFields(draft);
  draft.fields.forEach((f) => { f.confirmed = true; });
  parts.forEach((c) => { c.confirmed = true; });
  AF.applyFields(draft, draft.fields);
  const product = AF.toProduct(draft);
  assert.match(product.id, /^pr-af-/);
  assert.equal(product.name, '测试走步机');
  assert.equal(product.source.supplier, '测试厂');
  assert.equal(product.fieldMeta.components, 'ai');
  assert.ok(product.marketNotes.some((n) => n.label === '生成方式' && n.value.indexOf('通义千问 VL 识图拆解') >= 0));
  assert.ok(product.marketNotes.some((n) => n.label === '生成方式' && n.value.indexOf('产品拆解助手') >= 0));
  assert.ok(product.positioning.indexOf('产品拆解助手') >= 0);
  assert.equal(product.components.filter((c) => c.kind === 'part').length, 3);
});

test('功能 / 工艺 / 检查表：成本、进度与一键生成', () => {
  assert.ok(core.LAYERS.length >= 5 && core.PROCESS_LIBRARY.length >= 6);
  assert.ok(core.partCost(wp, 'wp-p1', materials) > 0);
  assert.ok(core.functionCost(wp, wp.functions[0], materials) > 0);
  const prog = core.checklistProgress(wp);
  assert.equal(prog.total, wp.checklist.length);
  assert.ok(prog.pct >= 0 && prog.pct <= 100);
  const sug = core.suggestFunctions(wp);
  assert.ok(sug.length >= 4 && sug[0].parts.length > 0, '从分组生成功能');
});

test('功能统一模型：product.functions 字段补全，分组派生模块带 metric 与 principle', () => {
  const fnKeys = ['id', 'name', 'metric', 'target', 'principle', 'parts'];
  const bedParts = bed.components.filter((c) => c.kind === 'part').slice(0, 2).map((c) => c.id);
  const sparse = Object.assign({}, bed, { functions: [{ name: '管件', parts: bedParts }] });
  const norm = core.normalizeFunctions(sparse, materials);
  assert.equal(norm.length, 1);
  for (const k of fnKeys) assert.ok(k in norm[0], '功能缺少字段 ' + k);
  assert.ok(norm[0].id, '补齐 id');
  assert.ok(norm[0].metric, '补齐 metric');
  assert.ok(norm[0].principle && norm[0].principle.includes('部件'), '补齐 principle');
  assert.deepEqual(norm[0].parts, bedParts);
  assert.equal(sparse.functions[0].metric, undefined, '补全不修改原对象');

  const wpMods = core.productModules(wp, materials);
  assert.ok(wpMods.every((m) => !m.derived && m.metric && m.principle), '显式功能字段完整');

  for (const p of seed.products) {
    const mods = core.productModules(p, materials);
    assert.ok(mods.length > 0, p.id + ' 应有模块');
    for (const m of mods) {
      for (const k of fnKeys) assert.ok(k in m, p.id + '/' + m.name + ' 缺少 ' + k);
      assert.ok(m.metric, p.id + '/' + m.name + ' 缺少 metric');
      assert.ok(m.principle, p.id + '/' + m.name + ' 缺少 principle');
    }
  }

  for (const p of seed.products) {
    assert.ok(Array.isArray(p.functions) && p.functions.length > 0, p.id + ' 应显式写入 functions');
    for (const fn of p.functions) {
      for (const k of fnKeys) assert.ok(k in fn, p.id + '/' + fn.name + ' 功能缺少字段 ' + k);
      assert.ok(fn.metric, p.id + '/' + fn.name + ' 缺少 metric');
      assert.ok(fn.principle, p.id + '/' + fn.name + ' 缺少 principle');
    }
    const mods = core.productModules(p, materials);
    assert.ok(mods.every((m) => !m.derived), p.id + ' 种子产品应走显式 functions');
  }

  const noFns = Object.assign({}, bed, { functions: [] });
  const derived = core.productModules(noFns, materials);
  assert.ok(derived.every((m) => m.derived), '无 functions 的产品仍按分组派生');
  assert.ok(derived.some((m) => m.principle.indexOf('主材') >= 0), '原理汇总部件材料信息');
});

test('toCSV：逗号、引号、换行都转义', () => {
  const csv = core.toCSV([['a,b', 'c"d', 'e\nf']]);
  assert.equal(csv, '"a,b","c""d","e\nf"');
});

test('standaloneReport：包含产品名与方案，不出现 undefined', () => {
  const set = core.generateSchemeSet(bed, materials, { scenario: 'humid', budget: 60, constraints: ['bed-2401-c1', 'bed-2401-c2'] });
  const html = core.standaloneReport(bed, set, materials);
  assert.ok(html.includes('铁架床 2401'));
  assert.ok(html.includes('入门') && html.includes('旗舰'));
  assert.ok(!html.includes('undefined'));
  assert.ok(html.includes('拆解与选配报告'));
});

test('模块级成本 roll-up：模块成本 + 未归属 = 全件成本', () => {
  const roll = core.moduleRollup(wp, materials);
  assert.ok(roll.modules.length >= 4);
  const sumParts = wp.components.filter((c) => c.kind === 'part').reduce((s, c) => s + Math.round(core.partCost(wp, c.id, materials)), 0);
  assert.equal(roll.total, sumParts);
  assert.equal(roll.modules.reduce((s, m) => s + m.cost, 0) + roll.unassigned, roll.total);
  assert.ok(roll.unassigned > 0, 'wp-01 包装件未归属到功能');
  assert.ok(roll.modules.every((m) => m.pct >= 0 && m.pct <= 100));
  assert.ok(roll.modules[0].cost >= roll.modules[roll.modules.length - 1].cost, '按成本降序');
});

test('竞品模块逐层对比：同桶对齐、成本与部件层/工艺可见', () => {
  const tm = seed.products.find((p) => p.id === 'tm-1025101');
  const vs = core.vsProducts([wp, tm], materials);
  assert.equal(vs.products.length, 2);
  const drive = vs.buckets.find((b) => b.key === 'drive');
  assert.ok(drive, '应有驱动与传动桶');
  assert.ok(drive.byProduct[wp.id] && drive.byProduct[tm.id], '两个产品都有驱动模块');
  assert.ok(drive.byProduct[wp.id].parts.length > 0);
  assert.ok(drive.byProduct[wp.id].parts[0].layer && drive.byProduct[wp.id].parts[0].material);
  const control = vs.buckets.find((b) => b.key === 'control');
  assert.ok(control && control.byProduct[wp.id] && control.byProduct[tm.id], '控制与人机应可对齐');
  const p0 = vs.products[0];
  assert.equal(p0.total, Math.round(wp.components.filter((c) => c.kind === 'part').reduce((s, c) => s + core.partCost(wp, c.id, materials), 0)));
  assert.ok(vs.products[1].mods.length >= 2, '显式功能产品按模块桶对齐');
});

test('moduleBucket：典型模块名归类', () => {
  assert.equal(core.moduleBucket('驱动与安全').key, 'drive');
  assert.equal(core.moduleBucket('行走与减震').key, 'motion');
  assert.equal(core.moduleBucket('人机交互').key, 'control');
  assert.equal(core.moduleBucket('包装与耗材').key, 'pack');
  assert.equal(core.moduleBucket('管件').key, 'frame');
  assert.equal(core.moduleBucket('随想模块').key, 'other');
});

test('产品拆解助手：搜索候选统一 attrs、匹配度与 mock/冲突提示', () => {
  require('../js/autofill.js');
  const AF = globalThis.TD_AUTOFILL;
  assert.equal(AF.candidateMatchScore('不锈钢保温杯 500ml', '316不锈钢保温杯 500ml 便携'), 100);
  assert.ok(AF.candidateMatchScore('不锈钢保温杯 500ml', '折叠走步机 静音跑步机') < 50);
  assert.equal(AF.formatLinkText({ title: '候选', attrs: { '材质': '304 不锈钢', '容量': '500ml' } }).indexOf('材质: 304 不锈钢') >= 0, true);
  const fromAttrs = AF.linkToMarket({ title: '候选', attrs: { '材质': '304' }, url: 'https://example.com/a' });
  assert.equal(fromAttrs.attrs['材质'], '304');
  const cand = AF.candidateToMarket({ title: '不锈钢保温杯 500ml', price: 59.9, attrs: { '材质': '304' }, url: 'https://example.com/b', mock: true }, 'mock', true);
  assert.equal(cand.provider, 'mock');
  assert.equal(cand.mock, true);
  assert.equal(cand.price, 59.9);
  assert.equal(cand.attrs['材质'], '304');
  const draft = AF.buildDraftFromAI({ products: [], materials: [] }, {
    name: '不锈钢保温杯 500ml',
    market: AF.candidateToMarket({ title: '折叠走步机 静音跑步机', attrs: { '材质': 'Q235' } }, 'mock', true),
    ai: { parts: [] }
  });
  assert.ok(draft.warnings.some((w) => w.indexOf('MOCK') >= 0));
  assert.ok(draft.warnings.some((w) => w.indexOf('差异较大') >= 0));
});
