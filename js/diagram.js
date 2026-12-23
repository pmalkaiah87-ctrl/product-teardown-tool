/* 拆解台 · 产品拆解图：从 BOM（部件 + 材料 + 分组）自动生成可交互 SVG 爆炸示意图
 * 浏览器与 Node 通用（无 DOM 依赖，仅返回 SVG 字符串与布局模型）。
 * 点击带材料绑定的部件 -> data-action="open-material" data-id="材料id"
 * 未绑定材料 -> data-action="diagram-part" data-id="部件id"
 */
(function (root, factory) {
  'use strict';
  const api = factory();
  if (typeof module === 'object' && module.exports) module.exports = api;
  if (typeof window !== 'undefined') window.TDDiagram = api;
  if (root) root.TDDiagram = api;
})(typeof globalThis !== 'undefined' ? globalThis : this, function () {
  'use strict';

  const W = 1240;
  const PAD = 28;
  const GAP = 20;
  const COL_W = (W - PAD * 2 - GAP) / 2;
  const PRODUCT_TOP = 24;
  const PRODUCT_H = 104;
  const MODULE_HEAD = 58;
  const ROW_H = 60;
  const MODULE_BOTTOM = 14;
  const CARD_H = 238;
  const CARD_GAP = 18;
  const TIMES = '×';

  const FAMILY_STYLES = {
    '金属': { key: 'metal', a: '#f1f5f9', b: '#a8b4c2', stroke: '#64748b', dark: '#7c8b9c' },
    '塑料': { key: 'plastic', a: '#fff7ed', b: '#fdba74', stroke: '#c2410c', dark: '#e58a3d' },
    '橡胶/弹性体': { key: 'rubber', a: '#f4f4f5', b: '#a1a1aa', stroke: '#52525b', dark: '#71717a' },
    '软性材料': { key: 'soft', a: '#fffbeb', b: '#fcd34d', stroke: '#b45309', dark: '#d97706' },
    '板材': { key: 'board', a: '#fbf5ec', b: '#d6b28a', stroke: '#92400e', dark: '#b0804e' },
    '表面处理': { key: 'surface', a: '#f5f3ff', b: '#c4b5fd', stroke: '#6d28d9', dark: '#9f85e8' },
    '包装': { key: 'pack', a: '#fefce8', b: '#fde047', stroke: '#a16207', dark: '#d8b21a' },
    '电子/磁材': { key: 'electronic', a: '#f0fdf4', b: '#86efac', stroke: '#15803d', dark: '#4bbd76' }
  };
  const UNKNOWN_STYLE = { key: 'unknown', a: '#f8fafc', b: '#e2e8f0', stroke: '#94a3b8', dark: '#cbd5e1' };
  const FAMILY_ORDER = ['金属', '塑料', '橡胶/弹性体', '软性材料', '板材', '表面处理', '包装', '电子/磁材'];

  function esc(s) {
    return String(s == null ? '' : s).replace(/[&<>"']/g, function (ch) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[ch];
    });
  }

  function styleFor(family) {
    return FAMILY_STYLES[family] || UNKNOWN_STYLE;
  }

  function trunc(s, max) {
    s = String(s == null ? '' : s);
    return s.length > max ? s.slice(0, max - 1) + '…' : s;
  }

  function cnyShort(n) {
    if (n == null || !isFinite(Number(n))) return '';
    const v = Math.round(Number(n) * 10) / 10;
    return '¥' + v.toLocaleString('zh-CN', { maximumFractionDigits: 1, minimumFractionDigits: 0 });
  }

  function kgShort(n) {
    if (n == null || !isFinite(Number(n))) return '';
    const v = Math.round(Number(n) * 100) / 100;
    return v.toLocaleString('zh-CN', { maximumFractionDigits: 2, minimumFractionDigits: 0 }) + 'kg';
  }

  function cnyBreakdownShort(b) {
    if (!b) return '';
    return kgShort(b.weightKg) + ' × ' + b.qty + ' × ' + cnyShort(b.unitPrice) + '/kg × ' + b.processMultiplier + ' = ' + cnyShort(b.cost);
  }

  function bucketLabel(name) {
    const C = (typeof window !== 'undefined' && window.TDCore) || (typeof globalThis !== 'undefined' && globalThis.TDCore);
    if (C && typeof C.moduleBucket === 'function') {
      const r = C.moduleBucket(name);
      if (r && r.label) return r.label;
      if (typeof r === 'string') return r;
    }
    const rules = [
      ['驱动与传动', ['驱动', '传动', '动力', '电机', '马达', '电控', '飞轮', '皮带', '链条']],
      ['运动与阻尼', ['行走', '跑台', '减震', '缓冲', '阻力', '跑带', '跑板']],
      ['控制与人机', ['操控', '控制', '电子', '人机', '显示', '仪表', '按键', '遥控', '传感', '外设', '交互']],
      ['折叠与收纳', ['折叠', '收纳', '锁扣', '铰链']],
      ['骨架与承重', ['机架', '车架', '框架', '机身', '管件', '床板', '层板', '网片', '骨架', '结构', '支撑', '底座', '脚管', '立柱', '横梁']],
      ['乘坐与软性件', ['乘坐', '坐垫', '座椅', '扶手', '靠背', '泡棉', '软性']],
      ['安全与保护', ['安全', '刹车', '锁', '保护', '断电']],
      ['五金与紧固', ['五金', '配件', '紧固', '螺丝', '螺栓']],
      ['表面与外观', ['表面', '外观', '喷涂', '饰', '罩', '外壳']],
      ['包装与物流', ['包装', '耗材', '纸箱', '说明', '内衬', '物流']]
    ];
    for (let i = 0; i < rules.length; i += 1) {
      if (rules[i][1].some(function (k) { return String(name || '').indexOf(k) >= 0; })) return rules[i][0];
    }
    return '其他';
  }

  function gradeSummary(grades) {
    if (!grades || !grades.length) return '';
    const seen = {};
    const names = [];
    grades.forEach(function (g) {
      const nm = g.name || (g.standard && g.standard.code) || '牌号';
      if (seen[nm]) return;
      seen[nm] = true;
      names.push({ name: nm, code: (g.standard && g.standard.code) || '' });
    });
    return names.slice(0, 2).map(function (x) {
      return x.name + (x.code ? '（' + x.code + '）' : '');
    }).join(' / ') + (names.length > 2 ? ' 等 ' + names.length + ' 个' : '');
  }

  function mechSummary(grades) {
    const g = grades && grades[0];
    if (!g || !g.properties || !g.properties.length) return '';
    const p = g.properties[0];
    let v = '';
    if (p.min != null && p.max != null) v = p.min + '–' + p.max;
    else if (p.min != null) v = '≥' + p.min;
    else if (p.max != null) v = '≤' + p.max;
    else if (p.typical != null) v = '≈' + p.typical;
    return p.label + (v ? ' ' + v : '') + (p.unit ? ' ' + p.unit : '');
  }

  /* ---------- 组件图形：按材料族 + 部件名关键词选择示意形状 ---------- */
  function glyph(x, y, part, seed) {
    const st = styleFor(part.family);
    const grad = 'url(#dg-grad-' + st.key + ')';
    const stroke = 'stroke="' + st.stroke + '" stroke-width="1.2" stroke-linejoin="round"';
    const name = part.name || '';
    const n = seed % 4;
    const off = (n - 1.5) * 1.2;
    let s = '<ellipse cx="' + x + '" cy="' + (y + 21) + '" rx="29" ry="4" fill="#0f172a" opacity="0.06"/>';
    const fam = part.family;

    if (fam === '金属') {
      if (/螺丝|螺栓|螺母|垫片|卡扣|铆|销|弹簧|轴承|五金包/.test(name)) {
        s += '<rect x="' + (x - 23) + '" y="' + (y - 5) + '" width="42" height="10" rx="3" fill="' + grad + '" ' + stroke + '/>';
        s += '<path d="M' + (x - 13) + ' ' + (y - 5) + 'v10M' + (x - 8) + ' ' + (y - 5) + 'v10M' + (x - 3) + ' ' + (y - 5) + 'v10M' + (x + 2) + ' ' + (y - 5) + 'v10M' + (x + 7) + ' ' + (y - 5) + 'v10" stroke="' + st.stroke + '" stroke-width="0.8" opacity="0.55"/>';
        s += '<rect x="' + (x - 34) + '" y="' + (y - 11) + '" width="12" height="22" rx="3.5" fill="' + grad + '" ' + stroke + '/>';
        s += '<rect x="' + (x - 31) + '" y="' + (y - 8) + '" width="2.5" height="16" rx="1.2" fill="#fff" opacity="0.55"/>';
      } else if (/管|梁|杆|架|框|横|竖|脚|立柱|导轨/.test(name)) {
        s += '<rect x="' + (x - 32) + '" y="' + (y - 12) + '" width="58" height="24" rx="12" fill="' + grad + '" ' + stroke + '/>';
        s += '<ellipse cx="' + (x + 26) + '" cy="' + y + '" rx="6" ry="12" fill="' + st.a + '" ' + stroke + '/>';
        s += '<ellipse cx="' + (x + 26) + '" cy="' + y + '" rx="2.4" ry="6" fill="' + st.dark + '" opacity="0.5"/>';
        s += '<rect x="' + (x - 26) + '" y="' + (y - 7) + '" width="44" height="4" rx="2" fill="#fff" opacity="0.5"/>';
      } else {
        s += '<path d="M' + (x - 26) + ' ' + (y - 4) + 'L' + (x + 22) + ' ' + (y - 4) + 'L' + (x + 22) + ' ' + (y + 14) + 'L' + (x - 26) + ' ' + (y + 14) + 'Z" fill="' + grad + '" ' + stroke + '/>';
        s += '<path d="M' + (x - 26) + ' ' + (y - 4) + 'L' + (x - 15) + ' ' + (y - 13) + 'L' + (x + 30) + ' ' + (y - 13) + 'L' + (x + 22) + ' ' + (y - 4) + 'Z" fill="#fff" opacity="0.55" ' + stroke + '/>';
        s += '<path d="M' + (x + 22) + ' ' + (y - 4) + 'L' + (x + 30) + ' ' + (y - 13) + 'L' + (x + 30) + ' ' + (y + 5) + 'L' + (x + 22) + ' ' + (y + 14) + 'Z" fill="' + st.dark + '" opacity="0.45" ' + stroke + '/>';
      }
    } else if (fam === '塑料') {
      if (/屏|显示|透明|灯|镜|面板/.test(name)) {
        s += '<rect x="' + (x - 26) + '" y="' + (y - 15) + '" width="52" height="30" rx="5" fill="' + grad + '" ' + stroke + '/>';
        s += '<line x1="' + (x - 13) + '" y1="' + (y - 8) + '" x2="' + (x - 5) + '" y2="' + (y - 8) + '" stroke="#fff" stroke-width="3" stroke-linecap="round" opacity="0.75"/>';
        s += '<line x1="' + (x - 18) + '" y1="' + (y - 3) + '" x2="' + (x - 10) + '" y2="' + (y - 3) + '" stroke="#fff" stroke-width="2" stroke-linecap="round" opacity="0.55"/>';
      } else if (/壳|盖|盒|座|支架|手柄|外壳|罩/.test(name)) {
        s += '<path d="M' + (x - 28) + ' ' + (y + 10) + 'Q' + (x - 30) + ' ' + (y - 14) + ' ' + (x - 8) + ' ' + (y - 15) + 'L' + (x + 12) + ' ' + (y - 15) + 'Q' + (x + 30) + ' ' + (y - 14) + ' ' + (x + 28) + ' ' + (y + 8) + 'Q' + (x + 26) + ' ' + (y + 14) + ' ' + (x + 16) + ' ' + (y + 14) + 'L' + (x - 18) + ' ' + (y + 14) + 'Q' + (x - 26) + ' ' + (y + 14) + ' ' + (x - 28) + ' ' + (y + 10) + 'Z" fill="' + grad + '" ' + stroke + '/>';
        s += '<path d="M' + (x - 18) + ' ' + (y - 9) + 'Q' + (x - 4) + ' ' + (y - 12) + ' ' + (x + 10) + ' ' + (y - 11) + '" stroke="#fff" stroke-width="3" fill="none" stroke-linecap="round" opacity="0.6"/>';
      } else {
        s += '<rect x="' + (x - 25) + '" y="' + (y - 13 + off) + '" width="50" height="26" rx="9" fill="' + grad + '" ' + stroke + '/>';
        s += '<rect x="' + (x - 19) + '" y="' + (y - 8 + off) + '" width="38" height="5" rx="2.5" fill="#fff" opacity="0.6"/>';
      }
    } else if (fam === '橡胶/弹性体') {
      s += '<rect x="' + (x - 26) + '" y="' + (y - 9) + '" width="52" height="20" rx="9" fill="' + grad + '" ' + stroke + '/>';
      s += '<circle cx="' + (x - 14) + '" cy="' + (y - 4) + '" r="2.2" fill="' + st.a + '"/><circle cx="' + (x - 4) + '" cy="' + (y - 4) + '" r="2.2" fill="' + st.a + '"/><circle cx="' + (x + 6) + '" cy="' + (y - 4) + '" r="2.2" fill="' + st.a + '"/><circle cx="' + (x + 16) + '" cy="' + (y - 4) + '" r="2.2" fill="' + st.a + '"/>';
      s += '<rect x="' + (x - 20) + '" y="' + (y + 4) + '" width="40" height="3" rx="1.5" fill="' + st.dark + '" opacity="0.35"/>';
    } else if (fam === '软性材料') {
      s += '<path d="M' + (x - 26) + ' ' + (y - 7) + 'Q' + (x - 26) + ' ' + (y - 14) + ' ' + (x - 15) + ' ' + (y - 14) + 'L' + (x + 14) + ' ' + (y - 14) + 'Q' + (x + 27) + ' ' + (y - 14) + ' ' + (x + 27) + ' ' + (y - 4) + 'L' + (x + 27) + ' ' + (y + 7) + 'Q' + (x + 27) + ' ' + (y + 14) + ' ' + (x + 14) + ' ' + (y + 14) + 'L' + (x - 14) + ' ' + (y + 14) + 'Q' + (x - 27) + ' ' + (y + 14) + ' ' + (x - 27) + ' ' + (y + 5) + 'Z" fill="' + grad + '" ' + stroke + '/>';
      s += '<path d="M' + (x - 18) + ' ' + (y + 1) + 'Q' + (x) + ' ' + (y + 5) + ' ' + (x + 18) + ' ' + (y + 1) + '" stroke="' + st.stroke + '" stroke-width="0.9" stroke-dasharray="3 3" fill="none" opacity="0.6"/>';
    } else if (fam === '板材') {
      s += '<path d="M' + (x - 28) + ' ' + (y - 4) + 'L' + (x + 18) + ' ' + (y - 4) + 'L' + (x + 28) + ' ' + (y + 11) + 'L' + (x - 18) + ' ' + (y + 11) + 'Z" fill="' + grad + '" ' + stroke + '/>';
      s += '<path d="M' + (x - 28) + ' ' + (y - 4) + 'L' + (x - 18) + ' ' + (y - 14) + 'L' + (x + 28) + ' ' + (y - 14) + 'L' + (x + 18) + ' ' + (y - 4) + 'Z" fill="#fff" opacity="0.5" ' + stroke + '/>';
      s += '<path d="M' + (x - 16) + ' ' + (y + 1) + 'L' + (x + 20) + ' ' + (y + 1) + 'M' + (x - 10) + ' ' + (y + 6) + 'L' + (x + 16) + ' ' + (y + 6) + '" stroke="' + st.stroke + '" stroke-width="0.8" opacity="0.4"/>';
    } else if (fam === '表面处理') {
      s += '<path d="M' + (x - 30) + ' ' + (y + 7) + 'L' + (x - 16) + ' ' + (y - 12) + 'L' + (x + 30) + ' ' + (y - 12) + 'L' + (x + 16) + ' ' + (y + 7) + 'Z" fill="' + grad + '" ' + stroke + '/>';
      s += '<path d="M' + (x - 18) + ' ' + (y - 6) + 'L' + (x + 18) + ' ' + (y - 6) + 'M' + (x - 12) + ' ' + (y - 1) + 'L' + (x + 12) + ' ' + (y - 1) + '" stroke="#fff" stroke-width="2" stroke-linecap="round" opacity="0.65"/>';
      s += '<circle cx="' + (x + 12) + '" cy="' + (y + 3) + '" r="1.4" fill="#fff" opacity="0.7"/><circle cx="' + (x - 4) + '" cy="' + (y + 3) + '" r="1.4" fill="#fff" opacity="0.7"/>';
    } else if (fam === '包装') {
      if (/说明|纸|袋|膜|内衬|泡棉|缓冲|标签/.test(name)) {
        s += '<rect x="' + (x - 24) + '" y="' + (y - 14) + '" width="48" height="28" rx="3" fill="' + grad + '" ' + stroke + '/>';
        s += '<path d="M' + (x - 16) + ' ' + (y - 6) + 'H' + (x + 16) + 'M' + (x - 16) + ' ' + (y) + 'H' + (x + 10) + 'M' + (x - 16) + ' ' + (y + 6) + 'H' + (x + 16) + '" stroke="' + st.stroke + '" stroke-width="1" opacity="0.45"/>';
      } else {
        s += '<path d="M' + (x - 26) + ' ' + (y - 5) + 'L' + (x + 16) + ' ' + (y - 5) + 'L' + (x + 26) + ' ' + (y - 14) + 'L' + (x - 16) + ' ' + (y - 14) + 'Z" fill="#fff" opacity="0.55" ' + stroke + '/>';
        s += '<rect x="' + (x - 26) + '" y="' + (y - 5) + '" width="42" height="20" rx="2" fill="' + grad + '" ' + stroke + '/>';
        s += '<path d="M' + (x + 16) + ' ' + (y - 5) + 'L' + (x + 26) + ' ' + (y - 14) + 'L' + (x + 26) + ' ' + (y + 6) + 'L' + (x + 16) + ' ' + (y + 15) + 'Z" fill="' + st.dark + '" opacity="0.4" ' + stroke + '/>';
        s += '<rect x="' + (x - 8) + '" y="' + (y - 14) + '" width="7" height="29" fill="' + st.dark + '" opacity="0.45"/>';
      }
    } else if (fam === '电子/磁材') {
      if (/电池|电芯/.test(name)) {
        s += '<rect x="' + (x - 25) + '" y="' + (y - 9) + '" width="42" height="18" rx="4" fill="' + grad + '" ' + stroke + '/>';
        s += '<rect x="' + (x + 18) + '" y="' + (y - 4) + '" width="6" height="8" rx="2" fill="' + st.stroke + '"/>';
        s += '<rect x="' + (x - 18) + '" y="' + (y - 9) + '" width="6" height="18" fill="#fff" opacity="0.45"/>';
      } else if (/电机|马达|线圈|磁|传感器|霍尔/.test(name)) {
        s += '<ellipse cx="' + (x - 6) + '" cy="' + y + '" rx="18" ry="15" fill="' + grad + '" ' + stroke + '/>';
        s += '<ellipse cx="' + (x - 6) + '" cy="' + y + '" rx="7" ry="6" fill="' + st.a + '" ' + stroke + '/>';
        s += '<path d="M' + (x + 12) + ' ' + (y - 4) + 'H' + (x + 28) + 'M' + (x + 12) + ' ' + (y + 4) + 'H' + (x + 28) + '" stroke="' + st.stroke + '" stroke-width="2" stroke-linecap="round"/>';
      } else {
        s += '<rect x="' + (x - 25) + '" y="' + (y - 14) + '" width="50" height="28" rx="4" fill="' + grad + '" ' + stroke + '/>';
        s += '<rect x="' + (x - 9) + '" y="' + (y - 7) + '" width="18" height="14" rx="2" fill="' + st.stroke + '" opacity="0.75"/>';
        s += '<path d="M' + (x - 20) + ' ' + (y - 8) + 'h7M' + (x - 20) + ' ' + (y - 2) + 'h7M' + (x - 20) + ' ' + (y + 4) + 'h7M' + (x + 13) + ' ' + (y - 8) + 'h7M' + (x + 13) + ' ' + (y - 2) + 'h7M' + (x + 13) + ' ' + (y + 4) + 'h7" stroke="' + st.stroke + '" stroke-width="1.2" opacity="0.5"/>';
      }
    } else {
      s += '<rect x="' + (x - 24) + '" y="' + (y - 12) + '" width="48" height="24" rx="7" fill="' + grad + '" ' + stroke + '" stroke-dasharray="4 3"/>';
      s += '<text x="' + x + '" y="' + (y + 4) + '" text-anchor="middle" font-size="14" font-weight="700" fill="' + st.stroke + '">?</text>';
    }
    return s;
  }

  function defs() {
    const grads = Object.keys(FAMILY_STYLES).map(function (fam) {
      const s = FAMILY_STYLES[fam];
      return '<linearGradient id="dg-grad-' + s.key + '" x1="0" y1="0" x2="0.8" y2="1">' +
        '<stop offset="0" stop-color="' + s.a + '"/><stop offset="0.55" stop-color="' + s.b + '"/><stop offset="1" stop-color="' + s.dark + '"/></linearGradient>';
    }).join('') +
      '<linearGradient id="dg-grad-unknown" x1="0" y1="0" x2="0.8" y2="1">' +
      '<stop offset="0" stop-color="' + UNKNOWN_STYLE.a + '"/><stop offset="1" stop-color="' + UNKNOWN_STYLE.b + '"/></linearGradient>' +
      '<filter id="dg-shadow" x="-20%" y="-20%" width="140%" height="150%"><feDropShadow dx="0" dy="2" stdDeviation="3" flood-color="#0f172a" flood-opacity="0.06"/></filter>';
    const clip = '<clipPath id="dg-clip"><rect x="' + (PAD + 20) + '" y="' + (PRODUCT_TOP + 12) + '" width="128" height="80" rx="12"/></clipPath>';
    return '<defs>' + grads + clip + '</defs>';
  }

  function build(product, materials, standardsByMaterial, options) {
    product = product || {};
    materials = materials || [];
    standardsByMaterial = standardsByMaterial || {};
    const C = (typeof window !== 'undefined' && window.TDCore) || (typeof globalThis !== 'undefined' && globalThis.TDCore);
    const mode = options && options.mode === 'module' ? 'module' : 'part';
    const matMap = {};
    materials.forEach(function (m) { matMap[m.id] = m; });
    const components = product.components || [];
    const byId = {};
    components.forEach(function (c) { byId[c.id] = c; });
    const allParts = components.filter(function (c) { return c.kind === 'part'; });

    function topGroupOf(part) {
      let cur = part;
      let top = null;
      let guard = 0;
      while (cur && cur.parentId && guard < 80) {
        guard += 1;
        const parent = byId[cur.parentId];
        if (!parent) break;
        cur = parent;
        if (cur.kind === 'group') top = cur;
        if (!cur.parentId) break;
      }
      return top;
    }

    const groupOrder = components.filter(function (c) { return c.kind === 'group' && !c.parentId; });
    const moduleMap = {};
    const modules = [];
    function ensureModule(id, name) {
      if (!moduleMap[id]) {
        moduleMap[id] = { id: id, name: name, bucket: bucketLabel(name), parts: [] };
        modules.push(moduleMap[id]);
      }
      return moduleMap[id];
    }
    groupOrder.forEach(function (g) { ensureModule(g.id, g.name || '未命名分组'); });
    const autoSeen = {};
    allParts.forEach(function (c) {
      const tg = topGroupOf(c);
      if (tg) {
        const mod = ensureModule(tg.id, tg.name || '未命名分组');
        mod.parts.push(c);
      } else {
        const b = bucketLabel(c.name);
        if (!autoSeen[b]) {
          autoSeen[b] = true;
          ensureModule('auto-' + b, b);
        }
        moduleMap['auto-' + b].parts.push(c);
      }
    });
    const usedModules = modules.filter(function (m) { return m.parts.length > 0; });

    let seq = 0;
    const flatParts = [];
    const familyCounts = {};
    const materialIds = {};
    const gradeCounts = {};
    const viewModules = usedModules.map(function (m, mi) {
      const parts = m.parts.map(function (c) {
        seq += 1;
        const mat = c.materialId && matMap[c.materialId] ? matMap[c.materialId] : null;
        const grades = mat && standardsByMaterial[mat.id] ? standardsByMaterial[mat.id] : [];
        const family = mat ? mat.family : '未绑定';
        const procSteps = (C && typeof C.effectiveProcessSteps === 'function')
          ? C.effectiveProcessSteps(c, mat)
          : (Array.isArray(c.process) ? c.process : []);
        const info = {
          id: c.id,
          index: seq,
          name: c.name || '未命名部件',
          role: c.role || '',
          layer: c.layer || '',
          connection: c.connection || '',
          qty: c.qty || 1,
          note: c.note || '',
          moduleId: m.id,
          moduleIndex: mi + 1,
          moduleName: m.name,
          moduleBucket: m.bucket,
          processText: procSteps.map(function (s) {
            if (!s) return '';
            if (typeof s === 'string') return s;
            return [s.step, s.method].filter(Boolean).join('·');
          }).filter(Boolean).join(' → '),
          materialId: mat ? mat.id : '',
          materialName: mat ? mat.name : '未绑定材料',
          family: family,
          marketPriceCNY: mat && mat.marketPriceCNY != null ? Number(mat.marketPriceCNY) : null,
          cnyCost: mat && C && typeof C.partCostCNY === 'function' ? C.partCostCNY(c, mat) : null,
          cnyBreakdown: mat && C && typeof C.partCostCNYBreakdown === 'function' ? C.partCostCNYBreakdown(c, mat) : null,
          gradeCount: grades.length,
          grades: grades,
          gradeText: gradeSummary(grades),
          mechText: mechSummary(grades),
          materialSummary: mat ? ((mat.pros && mat.pros[0]) || (mat.uses && mat.uses[0]) || (mat.compliance || '')) : '',
          material: mat
        };
        flatParts.push(info);
        if (mat) {
          materialIds[mat.id] = true;
          gradeCounts[mat.id] = grades.length;
          familyCounts[mat.family] = (familyCounts[mat.family] || 0) + 1;
        } else {
          familyCounts['未绑定'] = (familyCounts['未绑定'] || 0) + 1;
        }
        return info;
      });
      return {
        id: m.id,
        index: mi + 1,
        name: m.name,
        bucket: m.bucket,
        parts: parts,
        height: MODULE_HEAD + parts.length * ROW_H + MODULE_BOTTOM
      };
    });

    /* 两列瀑布流：高度均衡，保持分组阅读顺序 */
    const colY = [PRODUCT_TOP + PRODUCT_H + 46, PRODUCT_TOP + PRODUCT_H + 46];
    viewModules.forEach(function (m) {
      const col = colY[0] <= colY[1] ? 0 : 1;
      m.col = col;
      m.x = PAD + col * (COL_W + GAP);
      m.y = colY[col];
      colY[col] += m.height + GAP;
    });
    const MODULE_TOP = PRODUCT_TOP + PRODUCT_H + 46;
    let moduleHeight = Math.max(colY[0], colY[1]) - GAP + PAD;
    if (!viewModules.length) moduleHeight = MODULE_TOP + 96;

    /* 配件维度：每件一张结构卡，两列排布 */
    const partRows = Math.ceil(flatParts.length / 2);
    flatParts.forEach(function (p, i) {
      const col = i % 2;
      const row = Math.floor(i / 2);
      p.col = col;
      p.row = row;
      p.cardX = PAD + col * (COL_W + GAP);
      p.cardY = MODULE_TOP + row * (CARD_H + CARD_GAP);
    });
    const partHeight = flatParts.length ? MODULE_TOP + partRows * (CARD_H + CARD_GAP) - CARD_GAP + PAD : MODULE_TOP + 96;
    const height = mode === 'module' ? moduleHeight : partHeight;

    const familyList = FAMILY_ORDER.filter(function (f) { return familyCounts[f]; }).map(function (f) {
      return { family: f, count: familyCounts[f], style: styleFor(f) };
    });
    if (familyCounts['未绑定']) familyList.push({ family: '未绑定', count: familyCounts['未绑定'], style: UNKNOWN_STYLE });
    const distinctMaterials = Object.keys(materialIds).length;
    const totalGrades = Object.keys(materialIds).reduce(function (n, id) { return n + (gradeCounts[id] || 0); }, 0);
    const layers = [
      { key: 'system', label: '整机 / 系统', count: 1, note: '产品本体' },
      { key: 'module', label: '功能模块', count: viewModules.length, note: 'BOM 分组' },
      { key: 'part', label: '零部件', count: flatParts.length, note: '可点击查看材料' },
      { key: 'material', label: '材料与牌号', count: distinctMaterials, note: totalGrades ? totalGrades + ' 个牌号' : '待补充' }
    ];

    const stats = {
      moduleCount: viewModules.length,
      partCount: flatParts.length,
      materialCount: distinctMaterials,
      totalGrades: totalGrades
    };
    const svg = mode === 'module'
      ? renderSVG(product, viewModules, flatParts, familyList, layers, moduleHeight, MODULE_TOP, stats)
      : renderPartSVG(product, flatParts, familyList, layers, partHeight, MODULE_TOP, stats);

    return {
      width: W,
      height: height,
      mode: mode,
      partHeight: partHeight,
      moduleHeight: moduleHeight,
      modules: viewModules,
      parts: flatParts,
      layers: layers,
      families: familyList,
      stats: {
        moduleCount: viewModules.length,
        partCount: flatParts.length,
        materialCount: distinctMaterials,
        gradeCount: totalGrades
      },
      svg: svg
    };
  }

  function renderSVG(product, modules, flatParts, families, layers, height, MODULE_TOP, stats) {
    const title = (product.name || '产品') + ' 拆解图';
    let s = '<svg xmlns="http://www.w3.org/2000/svg" class="diagram-svg" id="diagram-svg" viewBox="0 0 ' + W + ' ' + height + '" role="img" aria-label="' + esc(title) + '" preserveAspectRatio="xMidYMin meet">';
    s += '<style>' +
      '.diagram-svg{font-family:-apple-system,BlinkMacSystemFont,"Segoe UI","PingFang SC","Hiragino Sans GB","Microsoft YaHei",sans-serif}' +
      '.dg-part{cursor:pointer}' +
      '.dg-part .dg-label{transition:stroke .15s ease,filter .15s ease}' +
      '.dg-part:hover .dg-label,.dg-part:focus .dg-label{stroke:#ff6b35;filter:url(#dg-shadow)}' +
      '.dg-part:hover .dg-name,.dg-part:focus .dg-name{fill:#c2410c}' +
      '.dg-part.unbound .dg-label{stroke-dasharray:4 3}' +
      '</style>';
    s += defs();
    s += '<rect x="0" y="0" width="' + W + '" height="' + height + '" fill="#fbfaf7"/>';
    /* 细网格背景 */
    s += '<pattern id="dg-grid" width="24" height="24" patternUnits="userSpaceOnUse"><path d="M24 0H0V24" fill="none" stroke="#0f172a" stroke-opacity="0.028" stroke-width="1"/></pattern>';
    s += '<rect x="0" y="0" width="' + W + '" height="' + height + '" fill="url(#dg-grid)"/>';

    /* 整机 / 系统层 */
    const px = PAD, py = PRODUCT_TOP, pw = W - PAD * 2;
    s += '<g class="dg-system">';
    s += '<rect x="' + px + '" y="' + py + '" width="' + pw + '" height="' + PRODUCT_H + '" rx="18" fill="#ffffff" stroke="#e7e2da" filter="url(#dg-shadow)"/>';
    s += '<rect x="' + px + '" y="' + (py + 14) + '" width="5" height="' + (PRODUCT_H - 28) + '" rx="2.5" fill="#ff6b35"/>';
    const imgX = px + 20, imgY = py + 12, imgW = 128, imgH = 80;
    s += '<rect x="' + imgX + '" y="' + imgY + '" width="' + imgW + '" height="' + imgH + '" rx="12" fill="#f4f1eb"/>';
    if (product.image) {
      s += '<image href="' + esc(product.image) + '" x="' + imgX + '" y="' + imgY + '" width="' + imgW + '" height="' + imgH + '" preserveAspectRatio="xMidYMid slice" clip-path="url(#dg-clip)"/>';
    } else {
      s += '<text x="' + (imgX + imgW / 2) + '" y="' + (imgY + imgH / 2 + 4) + '" text-anchor="middle" font-size="11" fill="#a8a29e">暂无整机图</text>';
    }
    const tx = px + 166;
    s += '<rect x="' + tx + '" y="' + (py + 16) + '" width="82" height="20" rx="10" fill="#fff1e8"/>';
    s += '<text x="' + (tx + 41) + '" y="' + (py + 30) + '" text-anchor="middle" font-size="10.5" font-weight="700" fill="#c2410c">整机 · 系统层</text>';
    s += '<text x="' + tx + '" y="' + (py + 60) + '" font-size="20" font-weight="800" fill="#1f2937">' + esc(trunc(product.name || '未命名产品', 30)) + '</text>';
    const subBits = [product.brand, product.subCategory || product.categoryName, product.market].filter(Boolean).join(' · ');
    s += '<text x="' + tx + '" y="' + (py + 82) + '" font-size="11.5" fill="#6b7280">' + esc(trunc(subBits || '拆解数据来自配件清单与材料库', 52)) + '</text>';
    /* 右侧统计 */
    const statData = [[stats.moduleCount, '功能模块'], [stats.partCount, '零部件'], [stats.materialCount, '材料种类'], [stats.totalGrades, '牌号数据']];
    const statW = 82;
    const statX0 = px + pw - 16 - statData.length * statW;
    statData.forEach(function (st, i) {
      const cx = statX0 + i * statW;
      if (i > 0) s += '<line x1="' + (cx - 2) + '" y1="' + (py + 26) + '" x2="' + (cx - 2) + '" y2="' + (py + 78) + '" stroke="#eeebe5"/>';
      s += '<text x="' + (cx + statW / 2) + '" y="' + (py + 42) + '" text-anchor="middle" font-size="19" font-weight="800" fill="#1f2937">' + st[0] + '</text>';
      s += '<text x="' + (cx + statW / 2) + '" y="' + (py + 61) + '" text-anchor="middle" font-size="10.5" fill="#6b7280">' + st[1] + '</text>';
    });
    s += '</g>';

    /* 展开提示线 */
    const sepY = py + PRODUCT_H + 23;
    s += '<line x1="' + (px + 70) + '" y1="' + sepY + '" x2="' + (px + pw / 2 - 96) + '" y2="' + sepY + '" stroke="#ddd6cc" stroke-dasharray="4 4"/>';
    s += '<line x1="' + (px + pw / 2 + 96) + '" y1="' + sepY + '" x2="' + (px + pw - 70) + '" y2="' + sepY + '" stroke="#ddd6cc" stroke-dasharray="4 4"/>';
    s += '<rect x="' + (W / 2 - 84) + '" y="' + (sepY - 11) + '" width="168" height="22" rx="11" fill="#ffffff" stroke="#e7e2da"/>';
    s += '<text x="' + (W / 2) + '" y="' + (sepY + 4) + '" text-anchor="middle" font-size="10.5" font-weight="600" fill="#7c6f64">按功能模块爆炸展开</text>';

    if (!modules.length) {
      s += '<rect x="' + (PAD + 80) + '" y="' + MODULE_TOP + '" width="' + (W - PAD * 2 - 160) + '" height="72" rx="14" fill="#ffffff" stroke="#e7e2da" stroke-dasharray="5 4"/>';
      s += '<text x="' + (W / 2) + '" y="' + (MODULE_TOP + 32) + '" text-anchor="middle" font-size="13" font-weight="600" fill="#6b7280">还没有部件，拆解图暂无法生成</text>';
      s += '<text x="' + (W / 2) + '" y="' + (MODULE_TOP + 52) + '" text-anchor="middle" font-size="11" fill="#9ca3af">在「结构拆解」里添加分组 / 部件，或导入 BOM 后会自动更新</text>';
      s += '</svg>';
      return s;
    }

    modules.forEach(function (m) {
      const x = m.x, y = m.y, w = COL_W;
      s += '<g class="dg-module" data-module="' + esc(m.id) + '">';
      s += '<rect x="' + x + '" y="' + y + '" width="' + w + '" height="' + m.height + '" rx="18" fill="#ffffff" stroke="#ebe7e0" filter="url(#dg-shadow)"/>';
      /* header */
      const num = ('0' + m.index).slice(-2);
      s += '<rect x="' + (x + 16) + '" y="' + (y + 16) + '" width="34" height="22" rx="8" fill="#fff1e8"/>';
      s += '<text x="' + (x + 33) + '" y="' + (y + 31) + '" text-anchor="middle" font-size="10.5" font-weight="800" fill="#c2410c">' + num + '</text>';
      s += '<text class="dg-module-name" x="' + (x + 60) + '" y="' + (y + 31) + '" font-size="14" font-weight="800" fill="#1f2937">' + esc(trunc(m.name, 20)) + '</text>';
      s += '<text x="' + (x + w - 16) + '" y="' + (y + 30) + '" text-anchor="end" font-size="10.5" fill="#8a8178">' + esc(m.bucket) + ' · ' + m.parts.length + ' 件</text>';
      s += '<line x1="' + (x + 16) + '" y1="' + (y + MODULE_HEAD) + '" x2="' + (x + w - 16) + '" y2="' + (y + MODULE_HEAD) + '" stroke="#f0ede8"/>';
      /* explosion axis */
      const gx = x + 88;
      const axisTop = y + MODULE_HEAD + 8;
      const axisBottom = y + MODULE_HEAD + m.parts.length * ROW_H - 14;
      s += '<line x1="' + gx + '" y1="' + axisTop + '" x2="' + gx + '" y2="' + axisBottom + '" stroke="#e5e0d8" stroke-width="1.2" stroke-dasharray="3 5"/>';
      m.parts.forEach(function (p, i) {
        const cy = y + MODULE_HEAD + i * ROW_H + ROW_H / 2;
        const st = styleFor(p.family);
        const action = p.materialId ? 'open-material' : 'diagram-part';
        const idAttr = p.materialId || p.id;
        const labelX = x + 158;
        const labelW = w - 158 - 16;
        const labelY = cy - 22;
        s += '<g class="dg-part' + (p.materialId ? '' : ' unbound') + '" data-action="' + action + '" data-id="' + esc(idAttr) + '" data-part="' + esc(p.id) + '" tabindex="0" role="button" aria-label="' + esc(p.name + '，' + p.materialName) + '">';
        s += '<title>' + esc(p.name + ' · ' + p.materialName + '（' + p.family + '）' + (p.cnyBreakdown ? ' · 人民币明细：' + cnyBreakdownShort(p.cnyBreakdown) : '') + (p.materialId ? ' · 点击查看牌号、力学性能与换材对比' : ' · 尚未绑定材料')) + '</title>';
        s += glyph(gx, cy, p, p.index);
        /* connector to label */
        s += '<line x1="' + (gx + 33) + '" y1="' + cy + '" x2="' + labelX + '" y2="' + cy + '" stroke="' + st.stroke + '" stroke-width="1" opacity="0.35"/>';
        s += '<circle cx="' + (labelX - 2) + '" cy="' + cy + '" r="2.4" fill="' + st.stroke + '" opacity="0.65"/>';
        s += '<rect class="dg-label" x="' + labelX + '" y="' + labelY + '" width="' + labelW + '" height="44" rx="11" fill="#ffffff" stroke="#e9e5de" stroke-width="1.1"/>';
        s += '<circle cx="' + (labelX + 20) + '" cy="' + cy + '" r="11" fill="#fff1e8"/>';
        s += '<text x="' + (labelX + 20) + '" y="' + (cy + 3.5) + '" text-anchor="middle" font-size="9.5" font-weight="800" fill="#c2410c">' + p.index + '</text>';
        s += '<text class="dg-name" x="' + (labelX + 38) + '" y="' + (cy - 4) + '" font-size="12.5" font-weight="700" fill="#1f2937">' + esc(trunc(p.name, 21)) + '</text>';
        s += '<circle cx="' + (labelX + 41) + '" cy="' + (cy + 10.5) + '" r="3" fill="' + st.stroke + '"/>';
        const matLabel = p.materialName + ' · ' + p.family + (p.marketPriceCNY != null ? ' · ' + cnyShort(p.marketPriceCNY) + '/kg' : '') +
          (p.cnyCost != null ? ' · 件≈' + cnyShort(p.cnyCost) : '');
        s += '<text x="' + (labelX + 49) + '" y="' + (cy + 14) + '" font-size="10.5" fill="#6b7280">' + esc(trunc(matLabel, 36)) + '</text>';
        if (Number(p.qty) > 1) s += '<text x="' + (labelX + labelW - 12) + '" y="' + (cy - 5) + '" text-anchor="end" font-size="10.5" font-weight="600" fill="#9ca3af">' + esc(TIMES + p.qty) + '</text>';
        if (p.materialId && p.gradeCount > 0) s += '<text x="' + (labelX + labelW - 12) + '" y="' + (cy + 14) + '" text-anchor="end" font-size="9.5" fill="#b45309">牌号 ' + p.gradeCount + '</text>';
        else if (!p.materialId) s += '<text x="' + (labelX + labelW - 12) + '" y="' + (cy + 14) + '" text-anchor="end" font-size="9.5" fill="#b45309">点击绑定</text>';
        s += '</g>';
      });
      s += '</g>';
    });
    s += '</svg>';
    return s;
  }

  /* 配件维度：每个配件独立一张结构卡，逐层展开 系统层 / 部件层 / 材料层 */
  function renderPartSVG(product, parts, families, layers, height, TOP, stats) {
    const title = (product.name || '产品') + ' 配件拆解图';
    let s = '<svg xmlns="http://www.w3.org/2000/svg" class="diagram-svg" id="diagram-svg" viewBox="0 0 ' + W + ' ' + height + '" role="img" aria-label="' + esc(title) + '" preserveAspectRatio="xMidYMin meet">';
    s += '<style>' +
      '.diagram-svg{font-family:-apple-system,BlinkMacSystemFont,"Segoe UI","PingFang SC","Hiragino Sans GB","Microsoft YaHei",sans-serif}' +
      '.dg-part{cursor:pointer}' +
      '.dg-part .dg-card-bg{transition:stroke .15s ease,filter .15s ease}' +
      '.dg-part:hover .dg-card-bg,.dg-part:focus .dg-card-bg{stroke:#ff6b35;filter:url(#dg-shadow)}' +
      '.dg-part:hover .dg-name,.dg-part:focus .dg-name{fill:#c2410c}' +
      '.dg-part.unbound .dg-card-bg{stroke-dasharray:5 4}' +
      '</style>';
    s += defs();
    s += '<rect x="0" y="0" width="' + W + '" height="' + height + '" fill="#fbfaf7"/>';
    s += '<pattern id="dg-grid" width="24" height="24" patternUnits="userSpaceOnUse"><path d="M24 0H0V24" fill="none" stroke="#0f172a" stroke-opacity="0.028" stroke-width="1"/></pattern>';
    s += '<rect x="0" y="0" width="' + W + '" height="' + height + '" fill="url(#dg-grid)"/>';

    /* 整机 / 系统层 */
    const px = PAD, py = PRODUCT_TOP, pw = W - PAD * 2;
    s += '<g class="dg-system">';
    s += '<rect x="' + px + '" y="' + py + '" width="' + pw + '" height="' + PRODUCT_H + '" rx="18" fill="#ffffff" stroke="#e7e2da" filter="url(#dg-shadow)"/>';
    s += '<rect x="' + px + '" y="' + (py + 14) + '" width="5" height="' + (PRODUCT_H - 28) + '" rx="2.5" fill="#ff6b35"/>';
    const imgX = px + 20, imgY = py + 12, imgW = 128, imgH = 80;
    s += '<rect x="' + imgX + '" y="' + imgY + '" width="' + imgW + '" height="' + imgH + '" rx="12" fill="#f4f1eb"/>';
    if (product.image) {
      s += '<image href="' + esc(product.image) + '" x="' + imgX + '" y="' + imgY + '" width="' + imgW + '" height="' + imgH + '" preserveAspectRatio="xMidYMid slice" clip-path="url(#dg-clip)"/>';
    } else {
      s += '<text x="' + (imgX + imgW / 2) + '" y="' + (imgY + imgH / 2 + 4) + '" text-anchor="middle" font-size="11" fill="#a8a29e">暂无整机图</text>';
    }
    const tx = px + 166;
    s += '<rect x="' + tx + '" y="' + (py + 16) + '" width="82" height="20" rx="10" fill="#fff1e8"/>';
    s += '<text x="' + (tx + 41) + '" y="' + (py + 30) + '" text-anchor="middle" font-size="10.5" font-weight="700" fill="#c2410c">整机 · 系统层</text>';
    s += '<text x="' + tx + '" y="' + (py + 60) + '" font-size="20" font-weight="800" fill="#1f2937">' + esc(trunc(product.name || '未命名产品', 30)) + '</text>';
    const subBits = [product.brand, product.subCategory || product.categoryName, product.market].filter(Boolean).join(' · ');
    s += '<text x="' + tx + '" y="' + (py + 82) + '" font-size="11.5" fill="#6b7280">' + esc(trunc(subBits || '拆解数据来自配件清单与材料库', 52)) + '</text>';
    const statData = [[stats.moduleCount, '功能模块'], [stats.partCount, '配件'], [stats.materialCount, '材料种类'], [stats.totalGrades, '牌号数据']];
    const statW = 82;
    const statX0 = px + pw - 16 - statData.length * statW;
    statData.forEach(function (st, i) {
      const cx = statX0 + i * statW;
      if (i > 0) s += '<line x1="' + (cx - 2) + '" y1="' + (py + 26) + '" x2="' + (cx - 2) + '" y2="' + (py + 78) + '" stroke="#eeebe5"/>';
      s += '<text x="' + (cx + statW / 2) + '" y="' + (py + 42) + '" text-anchor="middle" font-size="19" font-weight="800" fill="#1f2937">' + st[0] + '</text>';
      s += '<text x="' + (cx + statW / 2) + '" y="' + (py + 61) + '" text-anchor="middle" font-size="10.5" fill="#6b7280">' + st[1] + '</text>';
    });
    s += '</g>';

    /* 展开提示线 */
    const sepY = py + PRODUCT_H + 23;
    s += '<line x1="' + (px + 70) + '" y1="' + sepY + '" x2="' + (px + pw / 2 - 110) + '" y2="' + sepY + '" stroke="#ddd6cc" stroke-dasharray="4 4"/>';
    s += '<line x1="' + (px + pw / 2 + 110) + '" y1="' + sepY + '" x2="' + (px + pw - 70) + '" y2="' + sepY + '" stroke="#ddd6cc" stroke-dasharray="4 4"/>';
    s += '<rect x="' + (W / 2 - 100) + '" y="' + (sepY - 11) + '" width="200" height="22" rx="11" fill="#ffffff" stroke="#e7e2da"/>';
    s += '<text x="' + (W / 2) + '" y="' + (sepY + 4) + '" text-anchor="middle" font-size="10.5" font-weight="600" fill="#7c6f64">按配件逐个展开 · 每件一张结构卡</text>';

    if (!parts.length) {
      s += '<rect x="' + (PAD + 80) + '" y="' + TOP + '" width="' + (W - PAD * 2 - 160) + '" height="72" rx="14" fill="#ffffff" stroke="#e7e2da" stroke-dasharray="5 4"/>';
      s += '<text x="' + (W / 2) + '" y="' + (TOP + 32) + '" text-anchor="middle" font-size="13" font-weight="600" fill="#6b7280">还没有配件，拆解图暂无法生成</text>';
      s += '<text x="' + (W / 2) + '" y="' + (TOP + 52) + '" text-anchor="middle" font-size="11" fill="#9ca3af">在「结构拆解」里添加分组 / 部件，或导入 BOM 后会自动更新</text>';
      s += '</svg>';
      return s;
    }

    parts.forEach(function (p) {
      const x = p.cardX, y = p.cardY, w = COL_W;
      const st = styleFor(p.family);
      const action = p.materialId ? 'open-material' : 'diagram-part';
      const idAttr = p.materialId || p.id;
      const num = ('0' + p.index).slice(-2);
      const structNote = [p.layer ? '层：' + p.layer : '', p.connection ? '连接：' + p.connection : ''].filter(Boolean).join(' · ') || '结构层未标注';
      const gradeLine = p.materialId
        ? '牌号：' + (p.gradeText || '暂无牌号数据') + (p.mechText ? ' · ' + p.mechText : '')
        : '在右侧绑定材料后自动带出牌号与力学性能';
      const materialNote = p.materialId
        ? '材料说明：' + (p.materialSummary || '暂无材料说明')
        : '材料说明：待绑定材料';
      const matPriceLine = p.materialName + ' · ' + p.family +
        (p.marketPriceCNY != null ? ' · ' + cnyShort(p.marketPriceCNY) + '/kg' : '') +
        (p.cnyCost != null ? ' · 件≈' + cnyShort(p.cnyCost) : '');
      const priceDetailLine = p.cnyBreakdown
        ? '价格明细：' + cnyBreakdownShort(p.cnyBreakdown)
        : '价格明细：缺少件重或材料单价';
      const processLine = '工艺：' + (p.processText || '待补充');
      s += '<g class="dg-part dg-part-card' + (p.materialId ? '' : ' unbound') + '" data-action="' + action + '" data-id="' + esc(idAttr) + '" data-part="' + esc(p.id) + '" data-module="' + esc(p.moduleId) + '" tabindex="0" role="button" aria-label="' + esc(p.name + '，' + p.materialName) + '">';
      s += '<title>' + esc(p.name + ' · ' + p.materialName + '（' + p.family + '）' + (p.cnyBreakdown ? ' · 人民币明细：' + cnyBreakdownShort(p.cnyBreakdown) : '') + (p.materialId ? ' · 点击查看牌号、力学性能与换材对比' : ' · 尚未绑定材料')) + '</title>';
      s += '<rect class="dg-card-bg" x="' + x + '" y="' + y + '" width="' + w + '" height="' + CARD_H + '" rx="18" fill="#ffffff" stroke="#ebe7e0" filter="url(#dg-shadow)"/>';
      /* 卡片标题：序号 + 配件名 + 数量 */
      s += '<rect x="' + (x + 14) + '" y="' + (y + 11) + '" width="36" height="22" rx="8" fill="#fff1e8"/>';
      s += '<text x="' + (x + 32) + '" y="' + (y + 26) + '" text-anchor="middle" font-size="10.5" font-weight="800" fill="#c2410c">' + num + '</text>';
      s += '<text class="dg-name" x="' + (x + 58) + '" y="' + (y + 27) + '" font-size="14.5" font-weight="800" fill="#1f2937">' + esc(trunc(p.name, 19)) + '</text>';
      if (Number(p.qty) > 1) s += '<text x="' + (x + w - 14) + '" y="' + (y + 27) + '" text-anchor="end" font-size="11" font-weight="700" fill="#c2410c">' + esc(TIMES + p.qty) + '</text>';
      s += '<line x1="' + (x + 14) + '" y1="' + (y + 40) + '" x2="' + (x + w - 14) + '" y2="' + (y + 40) + '" stroke="#f0ede8"/>';

      /* 层间连接线 */
      s += '<line x1="' + (x + 43) + '" y1="' + (y + 68) + '" x2="' + (x + 43) + '" y2="' + (y + 94) + '" stroke="#ddd6cc" stroke-dasharray="3 4"/>';
      s += '<line x1="' + (x + 43) + '" y1="' + (y + 114) + '" x2="' + (x + 43) + '" y2="' + (y + 154) + '" stroke="#ddd6cc" stroke-dasharray="3 4"/>';
      const pill = function (ly, text) {
        return '<rect x="' + (x + 14) + '" y="' + (y + ly) + '" width="58" height="20" rx="7" fill="#fbf8f3" stroke="#eee8de"/>' +
          '<text x="' + (x + 43) + '" y="' + (y + ly + 13.5) + '" text-anchor="middle" font-size="10" font-weight="700" fill="#7c6f64">' + text + '</text>';
      };

      /* 系统层 */
      s += pill(48, '系统层');
      s += '<text x="' + (x + 82) + '" y="' + (y + 62) + '" font-size="11" fill="#374151">' + esc(trunc('所属模块：' + p.moduleName + ' · ' + p.moduleBucket, 26)) + '</text>';
      s += '<text x="' + (x + w - 14) + '" y="' + (y + 62) + '" text-anchor="end" font-size="10" fill="#8a8178">' + esc(structNote) + '</text>';

      /* 部件层 */
      s += pill(94, '部件层');
      s += glyph(x + 112, y + 122, p, p.index);
      s += '<line x1="' + (x + 146) + '" y1="' + (y + 122) + '" x2="' + (x + 160) + '" y2="' + (y + 122) + '" stroke="' + st.stroke + '" stroke-width="1" opacity="0.45"/>';
      s += '<circle cx="' + (x + 160) + '" cy="' + (y + 122) + '" r="2.4" fill="' + st.stroke + '" opacity="0.65"/>';
      s += '<text x="' + (x + 168) + '" y="' + (y + 112) + '" font-size="12" font-weight="700" fill="#1f2937">' + esc(trunc('标注：' + p.name + (Number(p.qty) > 1 ? ' ' + TIMES + p.qty : ''), 22)) + '</text>';
      s += '<text x="' + (x + 168) + '" y="' + (y + 131) + '" font-size="10.5" fill="#6b7280">' + esc(trunc('角色：' + (p.role || '未标注') + ' · ' + processLine, 34)) + '</text>';

      /* 材料层 */
      s += pill(154, '材料层');
      s += '<circle cx="' + (x + 88) + '" cy="' + (y + 169) + '" r="3.5" fill="' + st.stroke + '"/>';
      s += '<text x="' + (x + 98) + '" y="' + (y + 173) + '" font-size="12.5" font-weight="700" fill="#1f2937">' + esc(trunc(matPriceLine, 34)) + '</text>';
      if (p.materialId && p.gradeCount > 0) s += '<text x="' + (x + w - 14) + '" y="' + (y + 172) + '" text-anchor="end" font-size="10" font-weight="600" fill="#b45309">牌号 ' + p.gradeCount + '</text>';
      else if (!p.materialId) s += '<text x="' + (x + w - 14) + '" y="' + (y + 172) + '" text-anchor="end" font-size="10" fill="#b45309">点击绑定</text>';
      s += '<text x="' + (x + 84) + '" y="' + (y + 191) + '" font-size="10.5" fill="#4b5563">' + esc(trunc(gradeLine, 42)) + '</text>';
      s += '<text x="' + (x + 84) + '" y="' + (y + 207) + '" font-size="10.5" fill="#6b7280">' + esc(trunc(materialNote, 42)) + '</text>';
      s += '<text x="' + (x + 84) + '" y="' + (y + 223) + '" font-size="10.5" fill="#b45309">' + esc(trunc(priceDetailLine, 48)) + '</text>';
      s += '</g>';
    });
    s += '</svg>';
    return s;
  }

  return {
    build: build,
    render: function (product, materials, standardsByMaterial, options) { return build(product, materials, standardsByMaterial, options).svg; },
    familyStyles: FAMILY_STYLES,
    styleFor: styleFor
  };
});
