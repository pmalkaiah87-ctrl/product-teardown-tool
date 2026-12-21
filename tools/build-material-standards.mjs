#!/usr/bin/env node
/* 构建期脚本：把人工核录的国标牌号/力学性能源文件，校验后生成浏览器可直接加载的静态数据。
 * 运行：node tools/build-material-standards.mjs
 * 只校验：node tools/build-material-standards.mjs --check
 *
 * 数据来源与边界：
 * - 标准题录入口指向“国家标准全文公开系统”（openstd.samr.gov.cn）检索页。
 * - 力学性能数值来自公开标准文本/摘要的人工摘录，写在 tools/materials/standards.source.json 中；
 *   脚本不联网抓取、不复制标准全文，仅做 schema 校验、与材料库 id 对齐、生成静态 JS。
 */
import fs from 'node:fs';
import path from 'node:path';
import vm from 'node:vm';
import { fileURLToPath } from 'node:url';

const HERE = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(HERE, '..');
export const SRC_PATH = path.join(HERE, 'materials', 'standards.source.json');
export const OUT_PATH = path.join(ROOT, 'js', 'data.standards.js');

const SLUG_RE = /^[a-z0-9][a-z0-9-]*$/;
const PROP_KEYS = [
  'yield', 'tensile', 'tensileModulus', 'elongation', 'hardness', 'impact', 'mfr',
  'flexural', 'flexuralModulus', 'vicat', 'hdt', 'density', 'tear',
  'resistance', 'thickness', 'ironLoss', 'magneticInduction', 'tg', 'peelStrength',
  'voltage', 'capacity', 'impedance', 'supplyVoltage', 'sensitivity', 'zeroVoltage',
  'remanence', 'bhmax', 'maxTemp', 'compressionStrength', 'resilience', 'viscosity',
  'refractiveIndex', 'flashPoint', 'adhesion', 'bend', 'saltSpray', 'internalBond',
  'bondStrength', 'swelling', 'compression', 'shear', 'ect', 'fct', 'breakingStrength',
  'moisture'
];
const BASIS_LABELS = {
  standard: '国家标准',
  interpretation: '公开解读',
  industry: '行业资料'
};
const OPENSTD_PREFIX = 'https://openstd.samr.gov.cn/';

function isNonEmptyString(v) {
  return typeof v === 'string' && v.trim().length > 0;
}

function isHttpUrl(v) {
  if (!isNonEmptyString(v)) return false;
  try {
    const u = new URL(v);
    return u.protocol === 'https:' || u.protocol === 'http:';
  } catch (e) {
    return false;
  }
}

/** 读取前端材料库，用于校验牌号挂载的 materialId 一定存在。 */
export function loadMaterials() {
  const ctx = { window: {} };
  vm.createContext(ctx);
  vm.runInContext(fs.readFileSync(path.join(ROOT, 'js', 'data.materials.js'), 'utf8'), ctx);
  if (!Array.isArray(ctx.window.TD_MATERIALS)) throw new Error('js/data.materials.js 未导出 TD_MATERIALS 数组');
  return ctx.window.TD_MATERIALS;
}

export function validateSource(source, materials) {
  const errors = [];
  const warnings = [];
  const add = (list, msg) => list.push(msg);

  if (!source || typeof source !== 'object' || Array.isArray(source)) {
    add(errors, '源文件顶层必须是 JSON 对象');
    return { errors, warnings };
  }
  const meta = source.meta || {};
  if (!isNonEmptyString(meta.title)) add(errors, 'meta.title 必填');
  if (!isNonEmptyString(meta.updatedAt)) add(errors, 'meta.updatedAt 必填');
  if (!isNonEmptyString(meta.disclaimer)) add(errors, 'meta.disclaimer 必填');

  const materialIds = new Set((materials || []).map(m => m.id));
  const untrackedSet = new Set();
  if (meta.untrackedMaterials != null) {
    if (!Array.isArray(meta.untrackedMaterials)) {
      add(errors, 'meta.untrackedMaterials 必须是材料 id 数组');
    } else {
      meta.untrackedMaterials.forEach((id, i) => {
        if (!isNonEmptyString(id)) add(errors, `meta.untrackedMaterials[${i}] 必须是材料 id`);
        else if (!materialIds.has(id)) add(errors, `meta.untrackedMaterials 引用不存在的材料：${id}`);
        else if (untrackedSet.has(id)) add(errors, `meta.untrackedMaterials 重复：${id}`);
        else untrackedSet.add(id);
      });
    }
  }
  const stdMap = new Map();
  if (!Array.isArray(source.standards) || source.standards.length === 0) {
    add(errors, 'standards 必须是非空数组');
  } else {
    source.standards.forEach((s, i) => {
      const at = `standards[${i}]`;
      if (!isNonEmptyString(s.code)) add(errors, `${at}.code 必填`);
      else if (stdMap.has(s.code)) add(errors, `${at}.code 重复：${s.code}`);
      if (!isNonEmptyString(s.title)) add(errors, `${at}.title 必填`);
      if (!isNonEmptyString(s.status)) add(errors, `${at}.status 必填`);
      if (!isHttpUrl(s.openstdUrl)) add(errors, `${at}.openstdUrl 不是合法 URL`);
      else if (!s.openstdUrl.startsWith(OPENSTD_PREFIX)) add(warnings, `${at}.openstdUrl 未指向国家标准全文公开系统`);
      if (isNonEmptyString(s.code)) stdMap.set(s.code, s);
    });
  }

  const gradeIds = new Set();
  const usedMaterials = new Set();
  if (!Array.isArray(source.grades) || source.grades.length === 0) {
    add(errors, 'grades 必须是非空数组');
  } else {
    source.grades.forEach((g, i) => {
      const at = `grades[${i}]`;
      if (!isNonEmptyString(g.id) || !SLUG_RE.test(g.id)) add(errors, `${at}.id 必须是 kebab-case slug`);
      else if (gradeIds.has(g.id)) add(errors, `${at}.id 重复：${g.id}`);
      else gradeIds.add(g.id);
      if (!isNonEmptyString(g.name)) add(errors, `${at}.name 必填`);
      const basis = g.basis == null ? 'standard' : g.basis;
      if (!Object.prototype.hasOwnProperty.call(BASIS_LABELS, basis)) {
        add(errors, `${at}.basis 必须是 standard / interpretation / industry 之一`);
      }
      if (g.standard == null) {
        if (basis !== 'industry') add(errors, `${at}.standard 必填（仅 basis=industry 的行业资料可省略）`);
      } else if (!isNonEmptyString(g.standard) || !stdMap.has(g.standard)) {
        add(errors, `${at}.standard 未在 standards 中定义：${g.standard}`);
      }
      if (g.condition != null && typeof g.condition !== 'string') add(errors, `${at}.condition 必须是字符串`);
      if (typeof g.note !== 'string') add(warnings, `${at}.note 建议填写使用边界/备注`);

      if (!Array.isArray(g.materialIds) || g.materialIds.length === 0) {
        add(errors, `${at}.materialIds 必须是非空数组`);
      } else {
        const seen = new Set();
        g.materialIds.forEach((id) => {
          if (!isNonEmptyString(id)) add(errors, `${at}.materialIds 含非法 id`);
          else if (seen.has(id)) add(errors, `${at}.materialIds 重复：${id}`);
          else if (!materialIds.has(id)) add(errors, `${at}.materialIds 引用不存在的材料：${id}`);
          else { seen.add(id); usedMaterials.add(id); }
        });
      }

      if (!Array.isArray(g.properties) || g.properties.length === 0) {
        add(errors, `${at}.properties 必须是非空数组`);
      } else {
        g.properties.forEach((p, j) => {
          const pat = `${at}.properties[${j}]`;
          if (!isNonEmptyString(p.key)) add(errors, `${pat}.key 必填`);
          else if (!PROP_KEYS.includes(p.key)) add(warnings, `${pat}.key 非常见键：${p.key}`);
          if (!isNonEmptyString(p.label)) add(errors, `${pat}.label 必填`);
          if (!isNonEmptyString(p.unit)) add(errors, `${pat}.unit 必填`);
          const hasMin = typeof p.min === 'number' && Number.isFinite(p.min);
          const hasMax = typeof p.max === 'number' && Number.isFinite(p.max);
          const hasTypical = typeof p.typical === 'number' && Number.isFinite(p.typical);
          if (p.min != null && !hasMin) add(errors, `${pat}.min 必须是有限数值`);
          if (p.max != null && !hasMax) add(errors, `${pat}.max 必须是有限数值`);
          if (p.typical != null && !hasTypical) add(errors, `${pat}.typical 必须是有限数值`);
          if (!hasMin && !hasMax && !hasTypical) add(errors, `${pat} 至少要有 min、max 或 typical 之一`);
          if (hasMin && hasMax && p.min > p.max) add(errors, `${pat}.min 大于 max`);
          if (hasMin && p.min < 0) add(errors, `${pat}.min 不能为负`);
          if (hasMax && p.max < 0) add(errors, `${pat}.max 不能为负`);
          if (hasTypical && p.typical < 0) add(errors, `${pat}.typical 不能为负`);
          if (hasTypical && (hasMin || hasMax)) add(warnings, `${pat} 同时给出 typical 与 min/max，页面优先显示 typical`);
          if (p.condition != null && typeof p.condition !== 'string') add(errors, `${pat}.condition 必须是字符串`);
        });
      }

      if (g.evidence != null) {
        if (!Array.isArray(g.evidence)) add(errors, `${at}.evidence 必须是数组`);
        else g.evidence.forEach((e, j) => {
          const eat = `${at}.evidence[${j}]`;
          if (!isNonEmptyString(e.title)) add(errors, `${eat}.title 必填`);
          if (!isHttpUrl(e.url)) add(errors, `${eat}.url 不是合法 URL`);
        });
      }
    });
  }

  // 新增材料统一提醒：既没有挂载牌号/物性表，也没有登记为明确不覆盖时，提示补数据。
  const unmapped = (materials || [])
    .map(m => m.id)
    .filter(id => !usedMaterials.has(id) && !untrackedSet.has(id));
  if (unmapped.length) {
    warnings.push('新增或尚未挂载牌号/力学性能数据的材料（补数据，或登记到 meta.untrackedMaterials 明确排除）：' + unmapped.join(', '));
  }
  const coveredAndUntracked = [...usedMaterials].filter(id => untrackedSet.has(id));
  if (coveredAndUntracked.length) {
    warnings.push('以下材料已挂载牌号但仍列在 meta.untrackedMaterials（可移出排除清单）：' + coveredAndUntracked.join(', '));
  }

  return { errors, warnings };
}

export function buildData(source, materials) {
  const stdMap = new Map(source.standards.map(s => [s.code, s]));
  const grades = source.grades.map((g) => {
    const basis = g.basis == null ? 'standard' : g.basis;
    const s = g.standard == null ? null : stdMap.get(g.standard);
    return {
      id: g.id,
      name: g.name,
      standard: s ? {
        code: s.code,
        title: s.title,
        status: s.status,
        openstdUrl: s.openstdUrl
      } : null,
      basis,
      basisLabel: BASIS_LABELS[basis] || basis,
      materialIds: g.materialIds.slice(),
      condition: g.condition || '',
      properties: g.properties.map(p => ({
        key: p.key,
        label: p.label,
        min: typeof p.min === 'number' ? p.min : null,
        max: typeof p.max === 'number' ? p.max : null,
        typical: typeof p.typical === 'number' ? p.typical : null,
        unit: p.unit,
        condition: p.condition || ''
      })),
      evidence: (g.evidence || []).map(e => ({ title: e.title, url: e.url })),
      note: g.note || ''
    };
  });

  // 按材料库原有顺序组织 byMaterial，保证输出稳定、页面易定位。
  const byMaterial = {};
  for (const m of materials) {
    const list = [];
    for (const g of grades) {
      if (!g.materialIds.includes(m.id)) continue;
      const entry = Object.assign({}, g);
      delete entry.materialIds;
      list.push(entry);
    }
    if (list.length) byMaterial[m.id] = list;
  }

  return {
    meta: {
      title: source.meta.title,
      updatedAt: source.meta.updatedAt,
      disclaimer: source.meta.disclaimer,
      standardsCount: source.standards.length,
      gradesCount: grades.length,
      mappedMaterialsCount: Object.keys(byMaterial).length
    },
    standards: source.standards.map(s => ({
      code: s.code,
      title: s.title,
      status: s.status,
      openstdUrl: s.openstdUrl
    })),
    grades,
    byMaterial
  };
}

export function renderModule(data) {
  const safe = (obj) => JSON.stringify(obj, null, 2).replace(/</g, '\\u003c');
  return '/* 拆解台 · 国标牌号与力学性能（静态生成文件）\n' +
    '   数据源：tools/materials/standards.source.json\n' +
    '   生成：node tools/build-material-standards.mjs\n' +
    '   请勿手改本文件；修改源数据后重新生成。 */\n' +
    'window.TD_STANDARDS = ' + safe(data) + ';\n' +
    'window.TD_STANDARDS_BY_MATERIAL = ' + safe(data.byMaterial) + ';\n';
}

function main() {
  const args = new Set(process.argv.slice(2));
  const check = args.has('--check');
  let source;
  try {
    source = JSON.parse(fs.readFileSync(SRC_PATH, 'utf8'));
  } catch (e) {
    console.error('读取/解析源文件失败：' + SRC_PATH + '\n' + e.message);
    process.exit(1);
  }

  const materials = loadMaterials();
  const { errors, warnings } = validateSource(source, materials);
  warnings.forEach(w => console.warn('⚠ ' + w));
  if (errors.length) {
    console.error('校验失败（' + errors.length + ' 项）：');
    errors.forEach(e => console.error('  - ' + e));
    process.exit(1);
  }

  const data = buildData(source, materials);
  const rendered = renderModule(data);

  if (check) {
    const current = fs.existsSync(OUT_PATH) ? fs.readFileSync(OUT_PATH, 'utf8') : '';
    if (current !== rendered) {
      console.error('静态数据与源文件不一致：请运行 node tools/build-material-standards.mjs');
      process.exit(1);
    }
    console.log('✓ 静态数据已是最新：' + data.meta.standardsCount + ' 项标准、' + data.meta.gradesCount + ' 个牌号、挂载 ' + data.meta.mappedMaterialsCount + ' 种材料');
    return;
  }

  fs.mkdirSync(path.dirname(OUT_PATH), { recursive: true });
  fs.writeFileSync(OUT_PATH, rendered, 'utf8');
  console.log('✓ 已生成 ' + path.relative(ROOT, OUT_PATH).split(path.sep).join('/') +
    '：' + data.meta.standardsCount + ' 项标准、' + data.meta.gradesCount + ' 个牌号、挂载 ' + data.meta.mappedMaterialsCount + ' 种材料');
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) main();
