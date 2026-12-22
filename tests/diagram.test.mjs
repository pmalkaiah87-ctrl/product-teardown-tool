import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import vm from 'node:vm';
import path from 'node:path';
import { spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { createRequire } from 'node:module';

const require = createRequire(import.meta.url);
const core = require('../js/core.js');
const diagram = require('../js/diagram.js');
const here = path.dirname(fileURLToPath(import.meta.url));
const root = path.join(here, '..');

function loadSeed() {
  const ctx = { window: {} };
  vm.createContext(ctx);
  for (const rel of [
    'js/data.materials.js', 'js/data.standards.js', 'js/data.beds.js',
    'js/data.catalog.js', 'js/data.seed.js', 'js/data.images.js'
  ]) {
    vm.runInContext(fs.readFileSync(path.join(root, rel), 'utf8'), ctx, { filename: rel });
  }
  return ctx.window;
}

const w = loadSeed();
const products = w.TD_SEED.products;
const materials = w.TD_MATERIALS;
const standards = w.TD_STANDARDS_BY_MATERIAL;
const partCount = (p) => p.components.filter((c) => c.kind === 'part').length;

test('拆解图：14 款种子产品全部自动生成 SVG，覆盖全部部件与分组', () => {
  assert.equal(products.length, 14);
  let totalParts = 0;
  for (const p of products) {
    const dg = diagram.build(p, materials, standards);
    const n = partCount(p);
    totalParts += n;
    assert.equal(dg.stats.partCount, n, p.id + ' 部件数');
    assert.equal(dg.parts.length, n, p.id + ' 部件明细');
    assert.equal(dg.stats.moduleCount, p.components.filter((c) => c.kind === 'group' && !c.parentId && p.components.some((x) => x.kind === 'part' && x.parentId === c.id)).length, p.id + ' 模块数');
    assert.equal(dg.layers.length, 4, p.id + ' 结构分层');
    assert.deepEqual(dg.layers.map((l) => l.count), [1, dg.stats.moduleCount, n, dg.stats.materialCount]);
    assert.ok(dg.svg.startsWith('<svg') && dg.svg.endsWith('</svg>'), p.id + ' SVG 结构');
    assert.ok(dg.svg.includes('viewBox="0 0 ' + dg.width + ' ' + dg.height + '"'), p.id + ' viewBox');
    assert.equal(dg.mode, 'part', p.id + ' 默认按配件组织');
    assert.equal((dg.svg.match(/class="dg-part dg-part-card"/g) || []).length, n, p.id + ' 配件卡数量');
    for (const part of p.components.filter((c) => c.kind === 'part')) {
      assert.ok(dg.svg.includes(part.name), p.id + ' 缺少部件标注 ' + part.name);
    }
    assert.equal((dg.svg.match(/data-action="open-material"/g) || []).length, n, p.id + ' 可点击部件数');
    assert.ok(dg.families.length >= 1, p.id + ' 材料族图例');
  }
  assert.equal(totalParts, 205);
});

test('拆解图：按配件逐个展开结构分层，并带出材料说明', () => {
  const wp = products.find((p) => p.id === 'wp-01');
  const dg = diagram.build(wp, materials, standards);
  assert.deepEqual(dg.modules.map((m) => m.name), ['机架系统', '行走系统', '驱动系统', '操控系统', '外观与辅料', '包装']);
  const frame = dg.modules[0];
  assert.equal(frame.parts.length, 4);
  assert.equal(frame.parts[0].name, '主框架钢管');
  assert.equal(frame.parts[0].materialName, 'Q235 冷轧钢管');
  assert.equal(frame.parts[0].family, '金属');
  assert.ok(frame.parts[0].gradeCount >= 1);
  assert.ok(dg.svg.includes('主框架钢管'));
  assert.ok(dg.svg.includes('Q235 冷轧钢管 · 金属'));
  assert.ok(dg.svg.includes('牌号 '));
  assert.ok(dg.svg.includes('按配件逐个展开'));
  assert.ok(dg.svg.includes('系统层') && dg.svg.includes('部件层') && dg.svg.includes('材料层'));
  assert.ok(dg.svg.includes('所属模块：机架系统'));
  assert.ok(dg.svg.includes('材料说明：'));

  const moduleView = diagram.build(wp, materials, standards, { mode: 'module' });
  assert.equal(moduleView.mode, 'module');
  assert.ok(moduleView.svg.includes('按功能模块爆炸展开'));
});

test('拆解图：部件与材料数据变化后自动反映，无需重新配置', () => {
  const p = {
    id: 'demo-diagram', name: '演示新品', brand: '演示', subCategory: '测试', image: '',
    components: [
      { id: 'g1', parentId: '', kind: 'group', name: '传动模块' },
      { id: 'p1', parentId: 'g1', kind: 'part', name: '测试齿轮', qty: 2, role: '功能件', materialId: 'pom' },
      { id: 'p2', parentId: 'g1', kind: 'part', name: '未绑定支架', qty: 1, role: '结构件', materialId: '' }
    ]
  };
  const before = diagram.build(p, materials, standards);
  assert.equal(before.stats.partCount, 2);
  assert.equal((before.svg.match(/data-action="open-material"/g) || []).length, 1);
  assert.equal((before.svg.match(/data-action="diagram-part"/g) || []).length, 1);
  assert.ok(before.svg.includes('data-part="p1"'));
  assert.ok(before.svg.includes('未绑定材料 · 未绑定'));
  assert.ok(before.svg.includes('牌号 '));

  const mats2 = materials.map((m) => m.id === 'pom' ? Object.assign({}, m, { name: 'POM 测试改名' }) : m);
  const after = diagram.build(p, mats2, standards);
  assert.ok(after.svg.includes('POM 测试改名 · 塑料'));
  assert.ok(!after.svg.includes('POM 聚甲醛 · 塑料'));

  p.components[1].name = '测试齿轮改名';
  p.components[2].materialId = 'steel-q235';
  const updated = diagram.build(p, materials, standards);
  assert.ok(updated.svg.includes('测试齿轮改名'));
  assert.equal((updated.svg.match(/data-action="open-material"/g) || []).length, 2);
  assert.ok(updated.svg.includes('Q235 冷轧钢管 · 金属'));
});

test('拆解图：每款当前产品都有静态 SVG，且与数据同步', () => {
  const r = spawnSync(process.execPath, [path.join(root, 'tools', 'build-product-diagrams.mjs'), '--check'], { cwd: root, encoding: 'utf8' });
  assert.equal(r.status, 0, r.stderr || r.stdout);
  assert.match(r.stdout, /拆解图已同步：14 款产品/);
  const manifest = JSON.parse(fs.readFileSync(path.join(root, 'diagrams', 'manifest.json'), 'utf8'));
  assert.equal(manifest.products.length, products.length);
  for (const p of products) {
    const entry = manifest.products.find((x) => x.id === p.id);
    assert.ok(entry, 'manifest 缺少 ' + p.id);
    const file = path.join(root, entry.file);
    assert.ok(fs.existsSync(file), '缺少拆解图文件 ' + entry.file);
    const svg = fs.readFileSync(file, 'utf8');
    assert.ok(svg.startsWith('<svg'));
    assert.ok(svg.includes(p.name), p.id + ' 静态图缺少产品名');
    assert.equal(entry.parts, partCount(p));
    assert.ok(entry.modules >= 1);
    assert.ok(svg.includes('data:image/'), p.id + ' 静态图应内嵌整机图');
    assert.ok(svg.includes('/kg') && svg.includes('¥'), p.id + ' 静态图应标注人民币市面参考价');
  }
});

test('拆解图：导出 API 与辅助入口可用', () => {
  const p = products[0];
  const svg = diagram.render(p, materials, standards);
  assert.ok(svg.includes('class="diagram-svg"'));
  assert.equal(diagram.styleFor('金属').key, 'metal');
  assert.equal(diagram.styleFor('不存在的族').key, 'unknown');
  assert.ok(core.moduleBucket('机架系统').label === '骨架与承重');
});
