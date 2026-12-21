import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import vm from 'node:vm';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import {
  SRC_PATH, OUT_PATH, loadMaterials, validateSource, buildData, renderModule
} from '../tools/build-material-standards.mjs';

const here = path.dirname(fileURLToPath(import.meta.url));
const root = path.join(here, '..');

function loadStandards() {
  const ctx = { window: {} };
  vm.createContext(ctx);
  vm.runInContext(fs.readFileSync(OUT_PATH, 'utf8'), ctx);
  return ctx.window;
}

const source = JSON.parse(fs.readFileSync(SRC_PATH, 'utf8'));
const materials = loadMaterials();
const built = buildData(source, materials);
const win = loadStandards();
const std = win.TD_STANDARDS;
const byMaterial = win.TD_STANDARDS_BY_MATERIAL;

test('国标源数据校验通过，且静态生成文件与源文件一致', () => {
  const { errors } = validateSource(source, materials);
  assert.deepEqual(errors, []);
  assert.equal(fs.readFileSync(OUT_PATH, 'utf8'), renderModule(built));
});

test('牌号挂载的 materialId 全部存在于材料库', () => {
  const ids = new Set(materials.map(m => m.id));
  assert.ok(Object.keys(byMaterial).length >= 8);
  for (const [mid, grades] of Object.entries(byMaterial)) {
    assert.ok(ids.has(mid), `未知材料 ${mid}`);
    assert.ok(grades.length >= 1);
    for (const g of grades) {
      assert.ok(g.name);
      assert.ok(g.basisLabel);
      if (g.basis === 'industry') assert.equal(g.standard, null);
      else assert.ok(g.standard && g.standard.code);
      assert.ok(Array.isArray(g.properties) && g.properties.length >= 1);
      for (const p of g.properties) {
        const hasMin = typeof p.min === 'number';
        const hasMax = typeof p.max === 'number';
        const hasTypical = typeof p.typical === 'number';
        assert.ok(hasMin || hasMax || hasTypical, `${mid}/${g.id}/${p.key} 缺少数值`);
        if (hasMin && hasMax) assert.ok(p.min <= p.max, `${mid}/${g.id}/${p.key} 区间倒置`);
        assert.ok(p.label && p.unit);
      }
    }
  }
});

test('标准入口指向国家标准全文公开系统', () => {
  assert.ok(std.meta.standardsCount >= 8);
  assert.ok(std.meta.gradesCount >= 10);
  assert.match(std.meta.disclaimer, /不替代正式标准/);
  for (const s of std.standards) {
    assert.match(s.openstdUrl, /^https:\/\/openstd\.samr\.gov\.cn\//);
    assert.ok(s.code && s.title && s.status);
  }
  for (const g of std.grades) {
    if (g.standard) assert.match(g.standard.openstdUrl, /^https:\/\/openstd\.samr\.gov\.cn\//);
    else assert.equal(g.basis, 'industry');
    for (const e of g.evidence) assert.match(e.url, /^https?:\/\//);
  }
});

test('关键材料映射正确：Q235 / SPCC / 304 / 6063 / HT200', () => {
  const codes = (mid) => (byMaterial[mid] || []).map(g => g.name + '@' + g.standard.code);
  assert.ok(codes('steel-q235').includes('Q235B@GB/T 700-2006'));
  assert.ok(codes('steel-cr').some(c => c.startsWith('DC01@GB/T 5213-2019')));
  assert.ok(codes('steel-ss304').some(c => c.includes('06Cr19Ni10')));
  assert.ok(codes('al-6063').some(c => c.startsWith('6063-T5')));
  assert.ok(codes('iron-ht200').some(c => c.startsWith('HT200')));
  const dc01 = byMaterial['steel-cr'][0];
  const tens = dc01.properties.find(p => p.key === 'tensile');
  assert.equal(tens.min, 270);
  assert.equal(tens.max, 410);
  assert.ok(dc01.properties.filter(p => p.key === 'elongation').length === 3);
});

test('压铸合金以行业物性表挂载，不伪造国标牌号', () => {
  for (const mid of ['al-die', 'zinc-alloy']) {
    const cards = byMaterial[mid] || [];
    assert.equal(cards.length, 1, `${mid} 应有 1 张行业物性卡`);
    assert.equal(cards[0].basis, 'industry');
    assert.equal(cards[0].standard, null);
    assert.ok(cards[0].evidence.length >= 1);
  }
  assert.equal(byMaterial['al-die'][0].properties.find(p => p.key === 'tensile').typical, 310);
  assert.equal(byMaterial['zinc-alloy'][0].properties.find(p => p.key === 'tensile').typical, 283);
});

test('塑料牌号与力学性能：PP / ABS / PA6 依据类型与数值可追溯', () => {
  const pp = byMaterial['pp'] || [];
  assert.ok(pp.length >= 7);
  assert.ok(pp.some(g => g.name.includes('1040N') && g.standard.code === 'GB/T 12670-2008'));
  assert.ok(pp.every(g => g.basis === 'standard' && g.basisLabel === '国家标准'));
  const p1040 = pp.find(g => g.name.includes('1040N'));
  assert.equal(p1040.properties.find(p => p.key === 'tensile').min, 31);
  assert.equal(p1040.properties.find(p => p.key === 'mfr').max, 15.6);

  const abs = byMaterial['abs'] || [];
  assert.equal(abs.length, 1);
  assert.equal(abs[0].standard.code, 'GB/T 12672-2025');
  assert.equal(abs[0].basis, 'interpretation');
  assert.deepEqual(
    [abs[0].properties.find(p => p.key === 'tensile').min, abs[0].properties.find(p => p.key === 'tensile').max],
    [37.0, 45.0]
  );

  const pa6 = byMaterial['pa6'] || [];
  assert.equal(pa6.length, 1);
  assert.equal(pa6[0].basis, 'industry');
  assert.equal(pa6[0].standard, null);
  assert.equal(pa6[0].properties.find(p => p.key === 'tensile').typical, 59.21);
  assert.equal(pa6[0].properties.find(p => p.key === 'flexuralModulus').typical, 1510);
});

test('全部 50 种材料均已挂载牌号/物性数据，依据类型正确', () => {
  const allIds = materials.map(m => m.id);
  assert.equal(allIds.length, 50);
  for (const mid of allIds) {
    assert.ok((byMaterial[mid] || []).length >= 1, `${mid} 缺少牌号/物性数据`);
  }
  assert.equal(std.meta.standardsCount, 20);
  assert.equal(std.meta.gradesCount, 59);
  assert.equal(Object.keys(byMaterial).length, 50);

  const pc = byMaterial['pc'][0];
  assert.equal(pc.basis, 'industry');
  assert.equal(pc.properties.find(p => p.key === 'tensile').typical, 66);

  const pcAbs = byMaterial['pc-abs'][0];
  assert.equal(pcAbs.basis, 'industry');
  assert.equal(pcAbs.properties.find(p => p.key === 'impact').typical, 54);

  const pe = byMaterial['pe'][0];
  assert.equal(pe.properties.find(p => p.key === 'density').typical, 0.954);

  const pvc = byMaterial['pvc'][0];
  assert.equal(pvc.basis, 'interpretation');
  assert.equal(pvc.standard.code, 'GB/T 8814-2017');
  assert.equal(pvc.properties.find(p => p.key === 'tensile').min, 37);

  const pom = byMaterial['pom'][0];
  assert.equal(pom.properties.find(p => p.key === 'tensile').typical, 160);

  const pmma = byMaterial['pmma'][0];
  assert.equal(pmma.properties.find(p => p.key === 'tensile').max, 78);

  const tpu = byMaterial['tpu'][0];
  assert.equal(tpu.properties.find(p => p.key === 'tear').typical, 160);
  assert.equal(tpu.properties.find(p => p.key === 'elongation').typical, 500);
});

test('面料、板材、表面处理、包装与电子件也已挂载依据清楚的物性卡', () => {
  const cases = {
    'copper-motor': { basis: 'industry', key: 'resistance', max: 0.02842 },
    'silicon-steel': { basis: 'industry', key: 'ironLoss', typical: 4.0 },
    pcb: { basis: 'industry', key: 'peelStrength', typical: 1.30 },
    battery: { basis: 'industry', key: 'capacity', typical: 3075 },
    'hall-sensor': { basis: 'industry', key: 'sensitivity', min: 1.0, max: 1.75 },
    'magnet-nd': { basis: 'industry', key: 'remanence', min: 1170, max: 1220 },
    tpr: { basis: 'industry', key: 'tensile', typical: 11.0 },
    silicone: { basis: 'industry', key: 'tensile', typical: 11.17 },
    eva: { basis: 'industry', key: 'density', min: 28, max: 38 },
    'foam-pu': { basis: 'interpretation', standard: 'GB/T 10802-2023', key: 'resilience', min: 35 },
    'rubber-natural': { basis: 'industry', key: 'tensile', typical: 20 },
    felt: { basis: 'industry', key: 'density', typical: 0.65 },
    'leather-pu': { basis: 'industry', key: 'tensile', min: 350 },
    'leather-real': { basis: 'industry', key: 'tensile', typical: 15 },
    'silicone-oil': { basis: 'industry', key: 'viscosity', typical: 350 },
    mdf: { basis: 'interpretation', standard: 'GB/T 11718-2021', key: 'flexural', min: 24 },
    plywood: { basis: 'interpretation', standard: 'GB/T 9846-2015', key: 'bondStrength', min: 0.70, max: 1.00 },
    'particle-board': { basis: 'interpretation', standard: 'GB/T 4897-2015', key: 'swelling', max: 8 },
    'wood-pine': { basis: 'industry', key: 'flexural', typical: 79.2 },
    bamboo: { basis: 'industry', key: 'flexural', typical: 228.2 },
    'powder-coat': { basis: 'industry', key: 'saltSpray', typical: 500 },
    galvanized: { basis: 'interpretation', standard: 'GB/T 13912-2020', key: 'thickness', min: 70 },
    'chrome-plate': { basis: 'industry', key: 'hardness', min: 850, max: 1000 },
    primer: { basis: 'industry', key: 'saltSpray', min: 240 },
    corrugated: { basis: 'interpretation', standard: 'GB/T 6544-2026', key: 'ect', min: 3.5, max: 5.5 },
    epe: { basis: 'industry', key: 'compressionStrength', min: 4.9, max: 19.6 },
    honeycomb: { basis: 'interpretation', standard: 'GB/T 19788-2021', key: 'fct', min: 18 },
    paper: { basis: 'interpretation', standard: 'GB/T 30130-2013', key: 'tensile', min: 20, max: 35 }
  };
  for (const [mid, exp] of Object.entries(cases)) {
    const card = (byMaterial[mid] || [])[0];
    assert.ok(card, `${mid} 缺少物性卡`);
    assert.equal(card.basis, exp.basis, `${mid} 依据类型`);
    if (exp.standard) assert.equal(card.standard.code, exp.standard, `${mid} 标准号`);
    const prop = card.properties.find(p => p.key === exp.key);
    assert.ok(prop, `${mid} 缺少属性 ${exp.key}`);
    for (const field of ['min', 'max', 'typical']) {
      if (Object.prototype.hasOwnProperty.call(exp, field)) assert.equal(prop[field], exp[field], `${mid}/${exp.key}.${field}`);
    }
  }
});

test('新增材料未挂载牌号且不在排除清单时，校验会提醒补数据', () => {
  const fake = { id: 'new-plastic', name: '新塑料', family: '塑料' };
  const clean = validateSource(source, [...materials, fake]);
  assert.deepEqual(clean.errors, []);
  assert.ok(clean.warnings.some(w => w.includes('new-plastic') && w.includes('补数据')));

  const listed = {
    ...source,
    meta: { ...source.meta, untrackedMaterials: [...source.meta.untrackedMaterials, 'new-plastic'] }
  };
  const excluded = validateSource(listed, [...materials, fake]);
  assert.deepEqual(excluded.errors, []);
  assert.ok(!excluded.warnings.some(w => w.includes('new-plastic')));
});
