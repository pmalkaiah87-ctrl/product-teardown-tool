/* 拆解台 · 材料示例图 + 完整产品模型（纯 SVG，离线可用） */
(function (root) {
  'use strict';

  const FAMILY_COLORS = {
    '金属': ['#d5dce3', '#8d99a4'],
    '塑料': ['#efe9dd', '#c3b9a5'],
    '橡胶/弹性体': ['#6c7378', '#383e42'],
    '软性材料': ['#ead9c2', '#b3946f'],
    '板材': ['#e0c39a', '#a97d4a'],
    '表面处理': ['#8a919a', '#4b5158'],
    '包装': ['#ddc79a', '#a8865a'],
    '电子/磁材': ['#3f8f5f', '#1e4d34']
  };

  const MAT_COLORS = {
    'steel-q235': ['#cfd6dd', '#8a949e'],
    'steel-galv': ['#dde3e8', '#9aa5ae'],
    'steel-cr': ['#d8dee4', '#8f99a3'],
    'steel-ss304': ['#e6eaee', '#a8b2bb'],
    'steel-ss201': ['#e0e5e9', '#9ea8b1'],
    'al-6063': ['#dfe5ea', '#9aa6b1'],
    'al-6061': ['#e3e8ec', '#a2adb7'],
    'al-die': ['#d6dde3', '#8f9aa4'],
    'zinc-alloy': ['#c9d0d7', '#7f8992'],
    'iron-ht200': ['#b9c1c9', '#6e7780'],
    'spring-steel': ['#c6cdd4', '#7c868f'],
    'bearing-steel': ['#d2dae1', '#8d98a2'],
    'copper-motor': ['#d9945a', '#8f5426'],
    'silicon-steel': ['#b8c0c9', '#6f7982'],
    'abs': ['#efe9dc', '#c6bca8'],
    'pc': ['#d9e3ec', '#a9b7c5'],
    'pc-abs': ['#dfe0e2', '#b3b5b8'],
    'pp': ['#f0ece2', '#c9c1b2'],
    'pe': ['#eff2ee', '#c5cdc4'],
    'pvc': ['#e2e6e8', '#b2bcc1'],
    'pa6': ['#ece7da', '#c3bcaa'],
    'pom': ['#e4e6e1', '#b6bab4'],
    'pmma': ['#eaf6ff', '#b9d8ec'],
    'tpu': ['#dfe6df', '#aebfb0'],
    'tpr': ['#d6cec2', '#a99c88'],
    'silicone': ['#ded9d2', '#b0a89e'],
    'eva': ['#4b5157', '#2b2f33'],
    'pu-foam': ['#efe7d8', '#c9bda6'],
    'rubber-natural': ['#6d7276', '#3a3e42'],
    'felt': ['#d8cbb6', '#ab9a80'],
    'leather-pu': ['#9c7a5c', '#6a4f39'],
    'leather-real': ['#a97c50', '#6f4a2c'],
    'mdf': ['#d3b58c', '#a17c52'],
    'plywood': ['#dcc09a', '#a97f4f'],
    'particle-board': ['#cbb597', '#9b8363'],
    'wood-pine': ['#e3c79d', '#b58d5c'],
    'bamboo': ['#d6c192', '#a8894f'],
    'powder-coat': ['#5b636d', '#3a4048'],
    'galvanized': ['#c4ccd4', '#8c97a1'],
    'chrome-plate': ['#dfe6ec', '#a6b2be'],
    'primer': ['#7c848d', '#4f565e'],
    'corrugated': ['#d2b183', '#9c7d51'],
    'epe': ['#f4f1ea', '#d6cfbf'],
    'honeycomb': ['#e0d0ae', '#b09468'],
    'paper': ['#ece5d6', '#c8bda7'],
    'pcb': ['#3d8a5c', '#1c4a31'],
    'hall-sensor': ['#3a424b', '#1c2126'],
    'magnet-nd': ['#8b949d', '#545d66'],
    'silicone-oil': ['#e8f1fb', '#b9d3ea']
  };

  function familyColors(mat) {
    return MAT_COLORS[mat.id] || FAMILY_COLORS[mat.family] || ['#d9d9d9', '#9a9a9a'];
  }

  function patternFor(family, id) {
    switch (family) {
      case '金属': return '<path d="M0 10 H32 M0 22 H32" stroke="#ffffff" stroke-opacity=".35" stroke-width="1"/><path d="M0 16 H32" stroke="#000" stroke-opacity=".12" stroke-width="1"/>';
      case '塑料': return '<ellipse cx="10" cy="9" rx="11" ry="6" fill="#ffffff" opacity=".4"/><ellipse cx="24" cy="24" rx="9" ry="4" fill="#000" opacity=".07"/>';
      case '橡胶/弹性体': return '<circle cx="6" cy="6" r="1" fill="#000" opacity=".25"/><circle cx="16" cy="6" r="1" fill="#000" opacity=".25"/><circle cx="26" cy="6" r="1" fill="#000" opacity=".25"/><circle cx="11" cy="15" r="1" fill="#000" opacity=".25"/><circle cx="21" cy="15" r="1" fill="#000" opacity=".25"/><circle cx="6" cy="24" r="1" fill="#000" opacity=".25"/><circle cx="16" cy="24" r="1" fill="#000" opacity=".25"/><circle cx="26" cy="24" r="1" fill="#000" opacity=".25"/>';
      case '软性材料': return '<path d="M0 9 Q8 5 16 9 T32 9 M0 18 Q8 14 16 18 T32 18 M0 27 Q8 23 16 27 T32 27" fill="none" stroke="#000" stroke-opacity=".14" stroke-width="1.4"/>';
      case '板材': return '<path d="M0 7 Q10 4 20 7 T32 7 M0 13 Q10 10 20 13 T32 13 M0 19 Q10 16 20 19 T32 19 M0 25 Q10 22 20 25 T32 25" fill="none" stroke="#000" stroke-opacity=".16" stroke-width="1.2"/>';
      case '表面处理': return '<path d="M-4 8 L12 -8 M0 18 L20 -2 M8 28 L30 6 M18 34 L36 16" stroke="#fff" stroke-opacity=".3" stroke-width="1.6"/><path d="M-2 20 L18 0 M6 30 L28 8" stroke="#000" stroke-opacity=".1" stroke-width="1"/>';
      case '包装': return '<path d="M0 8 L4 4 L8 8 L12 4 L16 8 L20 4 L24 8 L28 4 L32 8 M0 20 L4 16 L8 20 L12 16 L16 20 L20 16 L24 20 L28 16 L32 20" fill="none" stroke="#000" stroke-opacity=".18" stroke-width="1.2"/>';
      case '电子/磁材': return '<path d="M4 4 H14 V10 H22 V16 H28 M8 28 V20 H16 V14" fill="none" stroke="#c9f7dd" stroke-opacity=".55" stroke-width="1"/><circle cx="26" cy="8" r="1.4" fill="#eafff3" opacity=".8"/><circle cx="10" cy="26" r="1.4" fill="#eafff3" opacity=".8"/>';
      default: return '';
    }
  }

  function swatchSVG(mat, size) {
    if (!mat) return '';
    const s = size || 28;
    const c = familyColors(mat);
    const gid = 'swg-' + mat.id.replace(/[^a-z0-9-]/gi, '');
    const pid = 'swp-' + mat.id.replace(/[^a-z0-9-]/gi, '');
    return '<svg class="swatch" width="' + s + '" height="' + s + '" viewBox="0 0 32 32" aria-hidden="true">' +
      '<defs><linearGradient id="' + gid + '" x1="0" y1="0" x2="1" y2="1">' +
      '<stop offset="0" stop-color="' + c[0] + '"/><stop offset="1" stop-color="' + c[1] + '"/>' +
      '</linearGradient><clipPath id="' + pid + '"><rect width="32" height="32" rx="7"/></clipPath></defs>' +
      '<g clip-path="url(#' + pid + ')">' +
      '<rect width="32" height="32" fill="url(#' + gid + ')"/>' +
      patternFor(mat.family, mat.id) +
      '</g>' +
      '<rect x=".5" y=".5" width="31" height="31" rx="6.5" fill="none" stroke="#000" stroke-opacity=".12"/>' +
      '</svg>';
  }

  const esc = function (s) { return window.TDCore ? window.TDCore.escHTML(s) : String(s); };

  /* 完整产品模型：按分组排布，每个部件用材料示例图着色；与基准档不同的部件高亮 */
  function productModelSVG(product, scheme, materials, opts) {
    opts = opts || {};
    const width = opts.width || 760;
    const matById = {};
    (materials || []).forEach(function (m) { matById[m.id] = m; });
    const base = opts.baseScheme || null;
    const baseMap = {};
    if (base) base.entries.forEach(function (e) { baseMap[e.componentId] = e.materialId; });

    const groups = product.components.filter(function (c) { return c.kind === 'group'; });
    const pad = 16;
    const colW = (width - pad * 3) / 2;
    const boxes = [];
    const colY = [pad, pad];

    groups.forEach(function (g) {
      const parts = product.components.filter(function (c) { return c.kind === 'part' && c.parentId === g.id; });
      const boxH = 30 + Math.max(1, parts.length) * 18 + 10;
      const col = colY[0] <= colY[1] ? 0 : 1;
      const x = pad + col * (colW + pad);
      const y = colY[col];
      colY[col] += boxH + 14;
      boxes.push({ group: g, parts: parts, x: x, y: y, w: colW, h: boxH });
    });

    const height = Math.max(colY[0], colY[1]) + 46;
    let svg = '<svg class="product-model" viewBox="0 0 ' + width + ' ' + height + '" width="100%" role="img" aria-label="产品模型">';
    svg += '<rect width="' + width + '" height="' + height + '" fill="#fbfaf7"/>';
    svg += '<defs><pattern id="pm-grid" width="20" height="20" patternUnits="userSpaceOnUse"><path d="M20 0H0V20" fill="none" stroke="#eeeae2" stroke-width="1"/></pattern></defs>';
    svg += '<rect width="' + width + '" height="' + height + '" fill="url(#pm-grid)"/>';

    boxes.forEach(function (b) {
      svg += '<rect x="' + b.x + '" y="' + b.y + '" width="' + b.w + '" height="' + b.h + '" rx="12" fill="#ffffff" stroke="#e4e0d8"/>';
      svg += '<text x="' + (b.x + 12) + '" y="' + (b.y + 20) + '" font-size="12.5" font-weight="700" fill="#2b2f36">' + esc(b.group.name) + '</text>';
      svg += '<text x="' + (b.x + b.w - 12) + '" y="' + (b.y + 20) + '" font-size="10.5" fill="#9aa0a6" text-anchor="end">' + b.parts.length + ' 件</text>';
      let ly = b.y + 40;
      b.parts.forEach(function (p) {
        const e = scheme.entries.filter(function (x) { return x.componentId === p.id; })[0];
        const mat = e ? matById[e.materialId] : null;
        const changed = base && e && baseMap[p.id] && baseMap[p.id] !== e.materialId;
        const c = mat ? familyColors(mat) : ['#e5e5e5', '#c8c8c8'];
        svg += '<rect class="part-rect" x="' + (b.x + 10) + '" y="' + (ly - 9) + '" width="11" height="11" rx="3" fill="' + c[1] + '" stroke="#000" stroke-opacity=".12"/>';
        if (changed) svg += '<rect x="' + (b.x + 8) + '" y="' + (ly - 11) + '" width="15" height="15" rx="4" fill="none" stroke="#ff6b35" stroke-width="1.6"/>';
        svg += '<text x="' + (b.x + 27) + '" y="' + (ly + 1) + '" font-size="11" fill="#3d434b">' + esc(truncate(p.name, 9)) + '</text>';
        if (mat) {
          svg += '<text x="' + (b.x + b.w - 10) + '" y="' + (ly + 1) + '" font-size="10" fill="#8a9098" text-anchor="end">' + esc(truncate(mat.name, 10)) + (e ? ' · ' + e.score : '') + '</text>';
        } else {
          svg += '<text x="' + (b.x + b.w - 10) + '" y="' + (ly + 1) + '" font-size="10" fill="#b0b5bb" text-anchor="end">未选材</text>';
        }
        ly += 18;
      });
    });

    const cost = scheme.cost;
    const summary = '单台成本 ' + (cost ? 'R$ ' + cost.unit : '—') +
      ' · 毛利率 ' + (cost ? cost.marginPct + '%' : '—') +
      ' · 净重 ' + (cost ? cost.weightKg + ' kg' : '—') +
      (opts.showDiff ? ' · 橙框 = 与入门档不同' : '');
    svg += '<text x="' + pad + '" y="' + (height - 18) + '" font-size="11" fill="#6b7280">' + esc(summary) + '</text>';
    svg += '</svg>';
    return svg;
  }

  function truncate(s, n) {
    s = String(s || '');
    return s.length > n ? s.slice(0, n - 1) + '…' : s;
  }

  /* 配件示意图（按角色/名称画线稿；有上传/URL 图片时改用图片） */
  function partIllustration(part, w) {
    const size = w || 96;
    const name = String((part && part.name) || '');
    const role = (part && part.role) || '';
    const s = 'fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"';
    let body = '';
    if (/纸箱|包装/.test(name) || role === '包装') {
      body = '<rect x="24" y="34" width="48" height="30" rx="3" ' + s + '/>' +
        '<path d="M24 46h48M48 34v30" ' + s + '/><path d="M24 34l6-8h48l-6 8" ' + s + '/>';
    } else if (/螺丝|螺栓|螺母|紧固|五金/.test(name) || role === '紧固件') {
      body = '<circle cx="38" cy="50" r="9" ' + s + '/><path d="M47 46l18-13 7 9-18 13z" ' + s + '/>' +
        '<path d="M60 40l9 6" ' + s + '/>';
    } else if (/泡棉|海绵|垫|软/.test(name) || role === '软性件') {
      body = '<rect x="22" y="40" width="52" height="24" rx="12" ' + s + '/>' +
        '<path d="M34 46c6-6 22-6 28 0" ' + s + '/>';
    } else if (/电机|马达|滚筒|轮|轴/.test(name)) {
      body = '<circle cx="42" cy="50" r="15" ' + s + '/><circle cx="42" cy="50" r="5" ' + s + '/>' +
        '<rect x="58" y="44" width="16" height="12" rx="3" ' + s + '/><path d="M66 44v-6M66 62v-6" ' + s + '/>';
    } else if (/主板|电子|传感|磁|电池|控制/.test(name) || role === '电子件') {
      body = '<rect x="26" y="34" width="44" height="30" rx="3" ' + s + '/>' +
        '<path d="M34 42h10M34 50h10M52 42h10M52 50h10" ' + s + '/>';
    } else if (/壳|面板|罩|外观|饰|盖/.test(name) || role === '外观件') {
      body = '<path d="M26 44c10-10 34-10 44 0v20H26z" ' + s + '/>' +
        '<path d="M34 52h28" ' + s + '/>';
    } else {
      body = '<rect x="18" y="43" width="60" height="14" rx="5" ' + s + '/>' +
        '<path d="M30 50h36M48 50v-10" ' + s + '/>';
    }
    return '<svg class="part-illu" width="' + size + '" height="' + Math.round(size * 0.75) + '" viewBox="0 0 96 72" aria-hidden="true">' + body + '</svg>';
  }

  function familyLegend() {
    return Object.keys(FAMILY_COLORS).map(function (f) {
      const c = FAMILY_COLORS[f];
      return '<span class="legend-item"><i style="background:linear-gradient(135deg,' + c[0] + ',' + c[1] + ')"></i>' + f + '</span>';
    }).join('');
  }

  window.TDModel = {
    swatchSVG: swatchSVG,
    productModelSVG: productModelSVG,
    partIllustration: partIllustration,
    familyLegend: familyLegend,
    FAMILY_COLORS: FAMILY_COLORS
  };
})(typeof window !== 'undefined' ? window : globalThis);
