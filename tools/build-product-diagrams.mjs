/* 拆解台 · 构建期生成每个产品的拆解图 SVG
 * 用法：
 *   node tools/build-product-diagrams.mjs           生成 diagrams/*.svg 与 manifest.json
 *   node tools/build-product-diagrams.mjs --check   只校验是否与当前产品数据同步（不写文件）
 * 部署脚本 deploy-pages.ps1 会在复制站点前自动运行本脚本。
 */
import fs from 'node:fs';
import path from 'node:path';
import vm from 'node:vm';
import { fileURLToPath } from 'node:url';

const ROOT = path.join(path.dirname(fileURLToPath(import.meta.url)), '..');
const OUT = path.join(ROOT, 'diagrams');
const CHECK = process.argv.includes('--check');

function loadAppContext() {
  const ctx = { window: {}, console };
  ctx.window.window = ctx.window;
  vm.createContext(ctx);
  const files = [
    'js/core.js', 'js/data.materials.js', 'js/data.standards.js',
    'js/data.economics.js',
    'js/data.beds.js', 'js/data.catalog.js', 'js/data.seed.js',
    'js/data.images.js', 'js/diagram.js'
  ];
  for (const rel of files) {
    const file = path.join(ROOT, rel);
    vm.runInContext(fs.readFileSync(file, 'utf8'), ctx, { filename: file });
  }
  if (ctx.window.TD_ECON && !ctx.TD_ECON) ctx.TD_ECON = ctx.window.TD_ECON;
  if (ctx.TDCore && !ctx.window.TDCore) ctx.window.TDCore = ctx.TDCore;
  return ctx.window;
}

function embedImage(product) {
  const href = product.image;
  if (!href || href.startsWith('data:') || /^https?:/i.test(href)) return product;
  const rel = href.replace(/^\.?\//, '').replace(/\\/g, '/');
  if (rel.startsWith('/') || rel.includes('..')) return product;
  const abs = path.join(ROOT, rel);
  if (!fs.existsSync(abs)) return product;
  const ext = path.extname(abs).toLowerCase();
  const mime = ext === '.png' ? 'image/png' : ext === '.webp' ? 'image/webp' : ext === '.svg' ? 'image/svg+xml' : 'image/jpeg';
  return Object.assign({}, product, { image: 'data:' + mime + ';base64,' + fs.readFileSync(abs).toString('base64') });
}

export function buildDiagrams() {
  const w = loadAppContext();
  const products = w.TD_SEED.products || [];
  const materials = w.TD_MATERIALS || [];
  if (w.TDCore && w.TDCore.applyEconomics) w.TDCore.applyEconomics(materials, products);
  const standards = w.TD_STANDARDS_BY_MATERIAL || {};
  const images = w.TD_IMAGES || {};
  const diagram = w.TDDiagram;
  if (!diagram) throw new Error('TDDiagram 未加载');
  const used = new Set();
  const entries = [];
  const files = new Map();
  for (const p of products) {
    const withImage = Object.assign({}, p, { image: p.image || images[p.id] || '' });
    const model = diagram.build(embedImage(withImage), materials, standards);
    const base = String(p.id || 'product').replace(/[^A-Za-z0-9_-]/g, '_') || 'product';
    let name = base;
    let n = 2;
    while (used.has(name)) { name = base + '-' + n; n += 1; }
    used.add(name);
    const file = name + '.svg';
    files.set(file, model.svg);
    entries.push({
      id: p.id,
      name: p.name || '',
      file: 'diagrams/' + file,
      modules: model.stats.moduleCount,
      parts: model.stats.partCount,
      materials: model.stats.materialCount,
      grades: model.stats.gradeCount
    });
  }
  const manifest = JSON.stringify({ version: 1, generator: 'tools/build-product-diagrams.mjs', products: entries }, null, 2) + '\n';
  return { files, manifest, entries };
}

export function checkDiagrams(built) {
  const problems = [];
  if (!fs.existsSync(OUT)) return ['diagrams/ 目录不存在'];
  const expectedNames = new Set(built.files.keys());
  for (const [file, content] of built.files) {
    const abs = path.join(OUT, file);
    if (!fs.existsSync(abs)) problems.push('缺少 ' + file);
    else if (fs.readFileSync(abs, 'utf8') !== content) problems.push('内容过期 ' + file);
  }
  const manifestPath = path.join(OUT, 'manifest.json');
  if (!fs.existsSync(manifestPath)) problems.push('缺少 manifest.json');
  else if (fs.readFileSync(manifestPath, 'utf8') !== built.manifest) problems.push('manifest.json 过期');
  for (const f of fs.readdirSync(OUT)) {
    if (f.endsWith('.svg') && !expectedNames.has(f)) problems.push('多余文件 ' + f);
  }
  return problems;
}

function main() {
  const built = buildDiagrams();
  if (CHECK) {
    const problems = checkDiagrams(built);
    if (problems.length) {
      console.error('✗ 拆解图未同步：\n  - ' + problems.join('\n  - '));
      console.error('请运行：node tools/build-product-diagrams.mjs');
      process.exit(1);
    }
    console.log('✓ 拆解图已同步：' + built.files.size + ' 款产品（diagrams/）');
    return;
  }
  fs.mkdirSync(OUT, { recursive: true });
  for (const f of fs.readdirSync(OUT)) {
    if (f.endsWith('.svg') && !built.files.has(f)) fs.rmSync(path.join(OUT, f), { force: true });
  }
  for (const [file, content] of built.files) {
    fs.writeFileSync(path.join(OUT, file), content, 'utf8');
  }
  fs.writeFileSync(path.join(OUT, 'manifest.json'), built.manifest, 'utf8');
  const totalParts = built.entries.reduce((n, e) => n + e.parts, 0);
  console.log('✓ 已生成 ' + built.files.size + ' 张产品拆解图（共 ' + totalParts + ' 个部件）→ diagrams/');
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) main();
