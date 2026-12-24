/* 拆解台 · 视图层：所有页面返回 HTML 字符串，事件由 app.js 统一代理 */
(function (root) {
  'use strict';
  const C = root.TDCore;
  const esc = C.escHTML;
  const FAMILIES = ['金属', '塑料', '橡胶/弹性体', '软性材料', '板材', '表面处理', '包装', '电子/磁材'];

  function scoreClass(score) {
    if (score == null) return 'na';
    if (score >= 85) return 'good';
    if (score >= 70) return 'ok';
    if (score >= 55) return 'warn';
    return 'bad';
  }

  function getProduct(state, id) {
    for (let i = 0; i < state.products.length; i += 1) if (state.products[i].id === id) return state.products[i];
    return null;
  }

  function matMap(materials) {
    const map = {};
    (materials || []).forEach(function (m) { map[m.id] = m; });
    return map;
  }

  function partCount(product) {
    return (product.components || []).filter(function (c) { return c.kind === 'part'; }).length;
  }

  function scoreChip(score) {
    return '<span class="score-chip ' + scoreClass(score) + '">' + (score == null ? '—' : score) + '</span>';
  }

  function indexBar(label, value) {
    const v = Math.max(0, Math.min(100, value || 0));
    return '<div class="index-row"><span class="index-label">' + esc(label) + '</span>' +
      '<div class="index-bar"><span style="width:' + v + '%"></span></div>' +
      '<b class="index-val">' + v + '</b></div>';
  }

  function materialOptions(materials, selectedId, extra) {
    const byFam = {};
    (materials || []).forEach(function (m) {
      if (!byFam[m.family]) byFam[m.family] = [];
      byFam[m.family].push(m);
    });
    return Object.keys(byFam).map(function (fam) {
      return '<optgroup label="' + esc(fam) + '">' + byFam[fam].map(function (m) {
        const sel = m.id === selectedId ? ' selected' : '';
        return '<option value="' + m.id + '"' + sel + '>' + esc(m.name) + '（成本' + C.COST_TIER_LABEL[m.costTier] + '）</option>';
      }).join('') + '</optgroup>';
    }).join('');
  }

  function materialName(state, id) {
    for (let i = 0; i < state.materials.length; i += 1) if (state.materials[i].id === id) return state.materials[i].name;
    return '未绑定材料';
  }

  /* ============== 侧边栏 / 总览 / 品类 ============== */
  function sidebar(state, ui, route) {
    const activeCat = route.name === 'category' ? route.id : '';
    const activeProduct = route.name === 'product' ? route.id : '';
    const activeTool = route.name === 'materials' ? 'materials' : route.name === 'channels' ? 'channels' : route.name === 'import' ? 'import' : route.name === 'autofill' ? 'autofill' : '';
    const cats = (root.TD_SEED && root.TD_SEED.categories) || [];
    const groups = cats.map(function (c) {
      const ps = state.products.filter(function (p) { return p.category === c.id; });
      const open = ui.sidebarOpen[c.id] !== false;
      const items = open ? ps.map(function (p) {
        return '<a class="side-product' + (activeProduct === p.id ? ' on' : '') + '" href="#/product/' + p.id + '">' + esc(p.name) + '</a>';
      }).join('') : '';
      return '<div class="side-group">' +
        '<div class="side-group-head" data-action="toggle-side-group" data-id="' + c.id + '"><span class="twisty">' + (open ? '▾' : '▸') + '</span>' + esc(c.name) + '<em>' + ps.length + '</em></div>' +
        '<a class="side-cat' + (activeCat === c.id ? ' on' : '') + '" href="#/category/' + c.id + '">查看品类</a>' + items + '</div>';
    }).join('');

    return '<aside class="sidebar">' +
      '<div class="side-head"><span>导航</span><button class="side-toggle" data-action="toggle-sidebar" title="收起侧边栏">«</button></div>' +
      '<a class="side-link' + (route.name === 'products' ? ' on' : '') + '" href="#/products">总览</a>' +
      '<div class="side-section">产品品类</div>' + groups +
      '<div class="side-section">工具</div>' +
      '<a class="side-link' + (activeTool === 'materials' ? ' on' : '') + '" href="#/materials">材料库</a>' +
      '<a class="side-link' + (activeTool === 'channels' ? ' on' : '') + '" href="#/channels">渠道毛利</a>' +
      '<a class="side-link' + (activeTool === 'import' ? ' on' : '') + '" href="#/import">导入 BOM</a>' +
      '<a class="side-link' + (activeTool === 'autofill' ? ' on' : '') + '" href="#/autofill">产品拆解</a>' +
      '</aside>';
  }

  function statCard(label, value, hint) {
    return '<div class="stat-card"><span>' + esc(label) + '</span><b>' + esc(String(value)) + '</b><em>' + esc(hint) + '</em></div>';
  }

  function productsPage(state, ui) {
    const cats = (root.TD_SEED && root.TD_SEED.categories) || [];
    const parts = state.products.reduce(function (n, p) { return n + partCount(p); }, 0);
    const schemes = Object.keys(state.schemeSets || {}).length;
    const stats = '<div class="stat-grid">' +
      statCard('产品', state.products.length, '覆盖 ' + cats.length + ' 个品类') +
      statCard('材料', state.materials.length, '8 维定性评分') +
      statCard('配件', parts, '含分组与包装') +
      statCard('已生成方案', schemes, '按产品保存') +
      '</div>';
    const rows = cats.map(function (c) {
      const ps = state.products.filter(function (p) { return p.category === c.id; });
      const pcount = ps.reduce(function (n, p) { return n + partCount(p); }, 0);
      return '<a class="cat-row" href="#/category/' + c.id + '">' +
        '<span><b>' + esc(c.name) + '</b><em>' + ps.length + ' 款产品</em></span>' +
        '<span class="muted">' + pcount + ' 个配件</span><span class="arrow">→</span></a>';
    }).join('');
    return '<div class="page-head"><div><h1>总览</h1><p class="sub">先拆结构，再定材料，最后按档位出选配。左侧选品类或产品，右侧看明细。</p></div>' +
      '<div class="actions"><button class="btn primary" data-action="new-product">+ 新增产品</button><button class="btn ghost" data-action="reset-demo">恢复示例数据</button></div></div>' +
      stats +
      '<div class="two-col">' +
      '<section class="panel"><h3>产品品类</h3><div class="cat-list">' + rows + '</div></section>' +
      '<section class="panel"><h3>工具</h3><div class="quick-links">' +
      '<a class="quick-link" href="#/import"><b>导入 BOM</b><span>CSV / XLSX，自动匹配材料与成本</span></a>' +
      '<a class="quick-link" href="#/materials"><b>材料库</b><span>49 种材料的评分、优缺点与替代关系</span></a>' +
      '<a class="quick-link" href="#/channels"><b>渠道毛利</b><span>汇率与平台佣金自动套用，按国家/平台汇总</span></a>' +
      '</div></section></div>';
  }

  function categoryPage(state, ui, catId) {
    const cats = (root.TD_SEED && root.TD_SEED.categories) || [];
    const cat = cats.filter(function (c) { return c.id === catId; })[0];
    const list = state.products.filter(function (p) { return p.category === catId; });
    const rows = list.map(function (p) {
      return '<a class="prod-row" href="#/product/' + p.id + '">' +
        '<span class="prod-thumb">' + (p.image ? '<img src="' + esc(p.image) + '" alt="" loading="lazy">' : '') + '</span>' +
        '<span class="prod-main"><b>' + esc(p.name) + '</b><em>' + esc(p.positioning || p.subCategory || '') + '</em></span>' +
        '<span class="muted small">' + esc(p.priceBand || '价格待补充') + '</span>' +
        '<span class="muted small">' + partCount(p) + ' 个配件</span>' +
        '<span class="arrow">→</span></a>';
    }).join('');
    return '<div class="crumbs"><a href="#/products">总览</a><span>/</span><span>' + esc(cat ? cat.name : catId) + '</span></div>' +
      '<div class="page-head"><div><h1>' + esc(cat ? cat.name : catId) + '</h1><p class="sub">共 ' + list.length + ' 款产品，点开看拆解与选配。</p></div>' +
      '<div class="actions"><button class="btn primary" data-action="new-product">+ 新增产品</button><a class="btn" href="#/vs/' + catId + '">同品类逐层对比</a></div></div>' +
      (list.length ? '<section class="panel"><div class="prod-list">' + rows + '</div></section>' : '<div class="empty big"><p>这个品类下还没有产品。</p></div>');
  }

  /* ============== 产品详情 / 拆解 ============== */
  function treeRow(state, ui, product, comp, depth) {
    const kids = product.components.filter(function (x) { return (x.parentId || '') === comp.id; });
    if (comp.kind === 'group') {
      const open = ui.expanded[comp.id] !== false;
      let html = '<div class="tree-row group' + (open ? ' open' : '') + '" style="padding-left:' + (8 + depth * 16) + 'px" data-action="toggle-node" data-id="' + comp.id + '">' +
        '<span class="twisty">' + (open ? '▾' : '▸') + '</span>' +
        '<span class="node-name">' + esc(comp.name) + '</span>' +
        '<span class="chip ghost">分组 · ' + kids.length + '</span>' +
        '</div>';
      if (open) {
        html += kids.map(function (k) { return treeRow(state, ui, product, k, depth + 1); }).join('');
      }
      return html;
    }
    const mat = ui.matById[comp.materialId];
    const score = mat ? C.scoreMaterial(C.normalizeRequirement(comp.requirement, comp.role), mat.properties, null).score : null;
    const cny = mat ? C.partCostCNY(comp, mat) : null;
    const cnyLabel = cny != null ? fmtCNY(cny) : (mat && mat.marketPriceCNY != null ? fmtCNY(mat.marketPriceCNY) + '/kg' : '');
    const cnyTitle = cnyBreakdownTitle(comp, mat) || (cny != null ? '按国内市面参考价估算的部件材料成本（含 1.4 制造系数）' : '材料国内市面参考价（元/千克）');
    const sel = ui.selectedPart === comp.id;
    return '<div class="tree-row part' + (sel ? ' selected' : '') + '" style="padding-left:' + (8 + depth * 16 + 18) + 'px" data-action="select-part" data-id="' + comp.id + '">' +
      '<span class="dot"></span>' +
      '<span class="node-name">' + esc(comp.name) + '</span>' +
      '<span class="chip role">' + esc(comp.role) + '</span>' +
      '<span class="mat-name' + (mat ? '' : ' empty') + '">' + (mat ? esc(mat.name) : '未绑定') + '</span>' +
      (cnyLabel ? '<span class="tree-price" title="' + esc(cnyTitle) + '">' + cnyLabel + '</span>' : '') +
      scoreChip(score) +
      '</div>';
  }

  function partDrawer(state, ui, product) {
    if (!ui.selectedPart) {
      return '<div class="empty-detail"><div class="empty-icon">◧</div><h3>选择一个配件</h3>' +
        '<p class="muted">从左侧拆解树点选部件，查看材料匹配度、需求权重与替代材料。也可以先用「+ 顶层部件」搭一棵自己的 BOM。</p></div>';
    }
    const part = product.components.filter(function (c) { return c.id === ui.selectedPart; })[0];
    if (!part) return '<div class="empty-detail"><p>部件已删除。</p></div>';
    const mat = ui.matById[part.materialId];
    const req = C.normalizeRequirement(part.requirement, part.role);
    const cand = C.candidateMaterials(state.materials, part);
    const score = mat ? C.scoreMaterial(req, mat.properties, null).score : null;
    const desc = mat ? C.describe(req, mat, null) : null;
    const alts = C.rankMaterials(cand, req, null).slice(0, 5);

    const roleOpts = root.TD_SEED.roles.map(function (r) {
      return '<option value="' + r + '"' + (r === part.role ? ' selected' : '') + '>' + r + '</option>';
    }).join('');
    const impOpts = [1, 2, 3, 4, 5].map(function (n) {
      return '<option value="' + n + '"' + (n === part.importance ? ' selected' : '') + '>' + n + ' · ' + ['', '边缘', '次要', '一般', '重要', '核心'][n] + '</option>';
    }).join('');
    const curLayer = part.layer || (part.role === '包装' ? '包装' : '零件');
    const layerOpts = C.LAYERS.map(function (l) {
      return '<option value="' + l + '"' + (l === curLayer ? ' selected' : '') + '>' + l + '</option>';
    }).join('');
    const connOpts = ['', '焊接', '螺栓', '卡扣', '铆接', '胶接', '卡箍', '无'].map(function (c) {
      return '<option value="' + esc(c) + '"' + ((part.connection || '') === c ? ' selected' : '') + '>' + (c || '—') + '</option>';
    }).join('');
    const autoProc = typeof C.isAutoProcess === 'function' ? C.isAutoProcess(part, mat) : false;
    const manualProc = !autoProc;
    const procList = C.effectiveProcessSteps(part, mat);
    const procRows = procList.map(function (s) {
      return procRowHTML(s.step, s.method, s.note);
    }).join('');
    const sliders = C.DIMS.map(function (d) {
      return '<div class="req-row"><label>' + d.label + '</label>' +
        '<input type="range" min="1" max="5" step="1" data-req="' + d.key + '" value="' + req[d.key] + '">' +
        '<output data-out="' + d.key + '">' + req[d.key] + '</output></div>';
    }).join('');

    const altBtns = alts.map(function (a) {
      const on = mat && a.material.id === mat.id;
      return '<button type="button" class="alt' + (on ? ' on' : '') + '" data-action="use-material" data-mat="' + a.material.id + '" title="' + esc(a.material.name) + '">' +
        (window.TDModel ? window.TDModel.swatchSVG(a.material, 18) : '') +
        '<span>' + esc(a.material.name) + '</span><b>' + a.score + '</b></button>';
    }).join('');

    return '<div class="panel-head"><h3>部件详情</h3><span class="chip ghost">' + esc(part.role) + '</span></div>' +
      '<form class="form" data-form="part">' +
      '<div class="part-media">' +
      (part.image ? '<img class="part-photo" src="' + esc(part.image) + '" alt="">' : (window.TDModel ? window.TDModel.partIllustration(part, 88) : '')) +
      '<div class="part-media-side">' +
      '<label class="field"><span>示例图链接</span><div class="inline-field"><input id="part-image-url" placeholder="https://…" value="' + esc(part.image && part.image.indexOf('data:') === 0 ? '' : (part.image || '')) + '">' +
      '<button type="button" class="btn small" data-action="save-part-image" data-id="' + part.id + '">用链接</button>' +
      '<button type="button" class="btn small ghost" data-action="clear-part-image" data-id="' + part.id + '">清除</button></div></label>' +
      '<label class="field"><span>或上传本地图片</span><input type="file" accept="image/*" data-upload="part" data-id="' + part.id + '"></label>' +
      (mat ? (function () {
        const r = C.partCostRange(part, mat);
        const rc = C.partCostRangeCNY(part, mat);
        let s = '';
        if (r) s += '<p class="muted small">巴西采购成本区间：R$ ' + r.low + ' – ' + r.high + '（按 ' + esc(mat.name) + '）</p>';
        if (rc) s += '<p class="muted small">国内市面材料参考：' + fmtCNY(rc.low) + ' – ' + fmtCNY(rc.high) + '（含 1.4 制造系数）</p>';
        if (mat.marketPriceCNY != null) s += '<p class="muted small price-note">材料市面参考价：' + fmtCNY(mat.marketPriceCNY) + '/kg（人民币，参考）</p>';
        const bd = cnyBreakdownHTML(part, mat);
        s += bd || '<p class="muted small price-note">缺少件重或材料单价，暂时无法拆分人民币明细。</p>';
        return s;
      })() : '') +
      '</div></div>' +
      '<label class="field"><span>部件名称</span><input id="edit-part-name" type="text" value="' + esc(part.name) + '"></label>' +
      '<div class="field-row">' +
      '<label class="field"><span>角色</span><select id="edit-part-role">' + roleOpts + '</select></label>' +
      '<label class="field"><span>数量</span><input id="edit-part-qty" type="number" min="1" max="999" value="' + (part.qty || 1) + '"></label>' +
      '</div>' +
      '<label class="field"><span>重要度</span><select id="edit-part-imp">' + impOpts + '</select></label>' +
      '<div class="field-row">' +
      '<label class="field"><span>层类型</span><select id="edit-part-layer">' + layerOpts + '</select></label>' +
      '<label class="field"><span>连接方式</span><select id="edit-part-conn">' + connOpts + '</select></label>' +
      '</div>' +
      '<label class="field"><span>材料</span><div class="mat-pick"><select id="edit-part-material">' + materialOptions(cand, part.materialId) + '</select><span class="mat-swatch-preview">' + (mat && window.TDModel ? window.TDModel.swatchSVG(mat, 28) : '') + '</span></div></label>' +
      '<div id="live-score" class="live-score ' + scoreClass(score) + '"><b>' + (score == null ? '—' : score) + '</b><span>' + (desc ? esc(desc.text) : '未绑定材料，先选一个看匹配度') + '</span></div>' +
      '<div class="field" style="margin-top:6px"><span class="lbl">需求权重（1-5，决定材料排序）</span>' + sliders + '</div>' +
      '<div class="field" style="margin-top:6px"><span class="lbl">替代材料（按当前需求排序）</span><div class="alts">' + altBtns + '</div>' +
      '<div id="mat-compare" aria-live="polite">' + materialCompareHTML(state, part, part.materialId) + '</div></div>' +
      '<div class="field" style="margin-top:6px"><div class="proc-label-row"><span class="lbl">工艺链（下料 → 成型 → 连接 → 表面 → 装配 → 检验）</span>' +
      '<span class="proc-label-actions"><button type="button" class="btn small ghost" data-action="open-process-search">工艺查询</button>' +
      '<button type="button" class="btn small ghost" data-action="prod-view" data-view="flow" data-scroll="1">查看自动工艺流程</button></span></div>' +
      '<div id="proc-rows" class="proc-rows" data-auto-mat="' + esc(part.materialId || '') + '">' + (procRows || '<p class="muted small">还没有工艺步骤</p>') + '</div>' +
      (!manualProc && procList.length ? '<p class="muted small proc-auto-hint">当前工艺链按部件特征自动生成，与「工艺流程」保持一致；保存部件后写入工艺链。</p>' : '') +
      '<button type="button" class="btn small ghost" data-action="step-add">+ 添加工艺步骤</button></div>' +
      '<label class="field"><span>备注</span><textarea id="edit-part-note" rows="2">' + esc(part.note || '') + '</textarea></label>' +
      '<div class="form-actions">' +
      '<button type="button" class="btn primary" data-action="save-part" data-id="' + part.id + '">保存</button>' +
      '<button type="button" class="btn" data-action="add-child" data-id="' + part.id + '">+ 子配件</button>' +
      '<button type="button" class="btn danger ghost" data-action="delete-part" data-id="' + part.id + '">删除</button>' +
      '</div></form>';
  }

  function mcBullets(items, cls) {
    if (!items || !items.length) return '<p class="muted small">—</p>';
    return '<ul class="' + cls + '">' + items.map(function (x) { return '<li>' + esc(x) + '</li>'; }).join('') + '</ul>';
  }

  function mcColumn(m, tag, cls) {
    const cost = C.COST_TIER_LABEL[m.costTier] || '—';
    return '<div class="mc-col ' + cls + '">' +
      '<div class="mc-col-head"><span class="mc-tag">' + esc(tag) + '</span>' +
      (window.TDModel ? window.TDModel.swatchSVG(m, 20) : '') +
      '<b>' + esc(m.name) + '</b></div>' +
      '<div class="mc-meta"><span>成本档 ' + esc(cost) + '</span><span>重量感 ' + esc(m.weightFeel || '—') + '</span>' +
      (m.marketPriceCNY != null ? '<span class="mc-price">市面参考 ' + fmtCNY(m.marketPriceCNY) + '/kg</span>' : '') + '</div>' +
      '<div class="mc-list-title">优点</div>' + mcBullets(m.pros, 'mc-points pro') +
      '<div class="mc-list-title">风险</div>' + mcBullets(m.cons, 'mc-points con') +
      '</div>';
  }

  function mcBarCell(v) {
    if (v == null) return '<span class="mc-cell"><span class="mc-bar"></span><span class="mc-val">—</span></span>';
    return '<span class="mc-cell"><span class="mc-bar"><i style="width:' + (v * 20) + '%"></i></span><span class="mc-val">' + v + '</span></span>';
  }

  /* 材料替换对比：同一需求权重下并排展示替换前后的优缺点、匹配分与 8 维能力差
   * opts.title / fromId / shiftSuffix / foot / singleFoot / actions 供工坊、BOM 导入、AI 草稿与新增部件复用 */
  function materialCompareHTML(state, part, candidateId, reqOverride, opts) {
    const o = opts || {};
    const title = o.title || '替换对比';
    const fromId = o.fromId != null ? o.fromId : (part ? part.materialId : '');
    const from = state.materials.filter(function (m) { return m.id === fromId; })[0];
    const to = state.materials.filter(function (m) { return m.id === candidateId; })[0];
    const req = C.normalizeRequirement(o.reqOverride || reqOverride || (part && part.requirement), part && part.role);
    const actions = o.actions || '';
    if (!from) {
      return '<div class="mat-compare">' +
        '<div class="mc-head"><b>' + esc(title) + '</b><span class="mc-note">' + esc(o.emptyNote || '当前部件还没有绑定材料') + '</span></div>' +
        (to ? mcColumn(to, '候选材料', 'mc-to') : '<p class="muted small">从上方选择材料后查看匹配情况与优缺点。</p>') +
        actions +
        '</div>';
    }
    if (!to || to.id === from.id) {
      return '<div class="mat-compare">' +
        '<div class="mc-head"><b>' + esc(title) + '</b><span class="mc-note">当前：' + esc(from.name) + '</span></div>' +
        '<div class="mc-single">' + mcColumn(from, '当前材料', 'mc-from') + '</div>' +
        '<p class="mc-foot muted small">' + esc(o.singleFoot || '从上方切换「材料」或点下方替代材料，可立即对比替换前后的匹配分、8 维能力与各自优缺点；点「保存」后生效。') + '</p>' + actions + '</div>';
    }
    const cmp = C.compareMaterials(req, from, to, o.mult || null);
    const scoreCls = cmp.delta > 0 ? 'mc-up' : cmp.delta < 0 ? 'mc-down' : 'mc-same';
    const scoreText = cmp.delta > 0 ? '+' + cmp.delta : (cmp.delta < 0 ? String(cmp.delta) : '持平');
    const ups = cmp.dims.filter(function (d) { return d.delta > 0; });
    const downs = cmp.dims.filter(function (d) { return d.delta < 0; });
    const upsText = ups.map(function (d) { return d.label + ' +' + d.delta; }).join('、');
    const downsText = downs.map(function (d) { return d.label + ' ' + d.delta; }).join('、');
    const trend = cmp.delta > 0 ? '按当前需求权重，替换后综合匹配分提升'
      : (cmp.delta < 0 ? '按当前需求权重，替换后综合匹配分下降' : '按当前需求权重，替换后综合匹配分持平');
    const moneyDelta = function (d) {
      if (d === 0) return '持平';
      return (d > 0 ? '+' : '−') + fmtCNY(Math.abs(d));
    };
    const costCls = function (d) { return d > 0 ? 'mc-down' : d < 0 ? 'mc-up' : 'mc-same'; };
    const unitA = from.marketPriceCNY;
    const unitB = to.marketPriceCNY;
    const partCostA = part ? C.partCostCNY(part, from) : null;
    const partCostB = part ? C.partCostCNY(part, to) : null;
    const bdA = part ? cnyBreakdownOf(part, from) : null;
    const bdB = part ? cnyBreakdownOf(part, to) : null;
    let costHTML = '';
    if (unitA != null && unitB != null) {
      const d = Math.round((Number(unitB) - Number(unitA)) * 10) / 10;
      costHTML += '<div class="mc-cost-line"><span>材料市面参考价：' + fmtCNY(unitA) + '/kg → ' + fmtCNY(unitB) + '/kg</span>' +
        '<em class="' + costCls(d) + '">' + (d === 0 ? '持平' : moneyDelta(d) + '/kg') + '</em></div>';
    }
    if (partCostA != null && partCostB != null) {
      const d = Math.round((partCostB - partCostA) * 10) / 10;
      costHTML += '<div class="mc-cost-line"><span>部件材料参考成本：' + fmtCNY(partCostA) + ' → ' + fmtCNY(partCostB) + '</span>' +
        '<em class="' + costCls(d) + '">' + moneyDelta(d) + '</em></div>';
    }
    if (bdA || bdB) {
      costHTML += '<div class="mc-breakdown">' +
        (bdA ? '<div class="mc-bd-row"><span class="mc-bd-tag">替换前</span><span>' + esc(cnyFormulaShort(bdA)) + '</span></div>' : '') +
        (bdB ? '<div class="mc-bd-row"><span class="mc-bd-tag">替换后</span><span>' + esc(cnyFormulaShort(bdB)) + '</span></div>' : '') +
        '</div>';
    }
    const dimRows = cmp.dims.map(function (d) {
      const dCls = d.delta > 0 ? 'mc-up' : d.delta < 0 ? 'mc-down' : 'mc-same';
      const dTxt = d.delta > 0 ? '+' + d.delta : (d.delta < 0 ? String(d.delta) : '—');
      return '<div class="mc-dim-row">' +
        '<span class="mc-dim-label" title="' + esc(d.hint) + '">' + esc(d.label) + '<small>权重 ' + d.weight + '</small></span>' +
        mcBarCell(d.from) + mcBarCell(d.to) +
        '<span class="mc-delta ' + dCls + '">' + dTxt + '</span></div>';
    }).join('');
    return '<div class="mat-compare">' +
      '<div class="mc-head"><b>' + esc(title) + '</b><span class="mc-score">匹配分 ' + cmp.fromScore + ' → ' + cmp.toScore + ' <em class="' + scoreCls + '">' + scoreText + '</em></span></div>' +
      '<div class="mc-shift">' + trend + esc(o.shiftSuffix || '；点「保存」后替换生效。') + '</div>' + actions +
      '<div class="mc-cols">' + mcColumn(from, '替换前', 'mc-from') + mcColumn(to, '替换后', 'mc-to') + '</div>' +
      costHTML +
      '<div class="mc-change"><span class="mc-up">提升：' + (ups.length ? esc(upsText) : '无') + '</span>' +
      '<span class="mc-down">变弱：' + (downs.length ? esc(downsText) : '无') + '</span></div>' +
      '<div class="mc-dim-title"><span>8 维能力对比</span><small>1-5 分 · 右侧为变化</small></div>' +
      '<div class="mc-dims">' + dimRows + '</div>' +
      '<p class="mc-foot muted small">' + esc(o.foot || '对比基于当前需求权重；能力分越高越能满足该维度。保存前都只是预览。') + '</p>' +
      '</div>';
  }

  function procRowHTML(step, method, note) {
    const lib = C.PROCESS_LIBRARY;
    const stepOpts = lib.map(function (s) {
      return '<option value="' + esc(s.step) + '"' + (s.step === step ? ' selected' : '') + '>' + esc(s.step) + '</option>';
    }).join('');
    const cur = lib.filter(function (s) { return s.step === step; })[0] || lib[0];
    const methodOpts = (cur.methods || []).map(function (m) {
      return '<option value="' + esc(m) + '"' + (m === method ? ' selected' : '') + '>' + esc(m) + '</option>';
    }).join('');
    return '<div class="proc-row">' +
      '<select class="proc-step" data-proc-step>' + stepOpts + '</select>' +
      '<select class="proc-method" data-proc-method>' + methodOpts + '</select>' +
      '<input class="proc-note" data-proc-note placeholder="备注（可选）" value="' + esc(note || '') + '">' +
      '<button type="button" class="btn small ghost proc-info" data-action="open-process" data-step="' + esc(step) + '" data-method="' + esc(method || '') + '" title="查看该工艺说明与来源" aria-label="查看该工艺说明与来源">?</button>' +
      '<button type="button" class="btn small ghost danger" data-action="step-del">删</button></div>';
  }

  /* ---------- 工艺链知识库查询 ---------- */
  function processDb() {
    return window.TD_PROCESSES || { steps: [], disclaimer: '' };
  }

  function processFind(step, method) {
    const db = processDb();
    for (let i = 0; i < db.steps.length; i += 1) {
      const s = db.steps[i];
      if (s.step !== step) continue;
      const methods = s.methods || [];
      const entry = methods.filter(function (m) { return m.method === method; })[0] || (methods.length === 1 ? methods[0] : null);
      if (entry) return { stepInfo: s, entry: entry };
    }
    return null;
  }

  function processStdUrl(code) {
    return 'https://openstd.samr.gov.cn/bzgk/gb/std_list?p.p1=0&p.p90=circulation_date&p.p91=desc&p.p2=' + encodeURIComponent(code || '');
  }

  function processSearchUrl(step, method, engine) {
    const q = (step || '') + ' ' + (method || '') + ' 工艺 原理 缺陷 标准';
    return engine === 'baidu'
      ? 'https://www.baidu.com/s?wd=' + encodeURIComponent(q)
      : 'https://cn.bing.com/search?q=' + encodeURIComponent(q);
  }

  function processSearch(query) {
    const q = String(query || '').trim().toLowerCase();
    if (!q) return [];
    const terms = q.split(/\s+/).filter(Boolean);
    const out = [];
    (processDb().steps || []).forEach(function (s) {
      (s.methods || []).forEach(function (m) {
        const hay = [s.step, s.summary, m.method, m.summary, m.principle, m.applicable, m.cost,
          (m.watchouts || []).join(' '), (m.standards || []).map(function (x) { return (x.code || '') + ' ' + (x.name || ''); }).join(' ')].join(' ').toLowerCase();
        if (terms.every(function (t) { return hay.indexOf(t) >= 0; })) out.push({ stepInfo: s, entry: m });
      });
    });
    return out;
  }

  function processSourcesHTML(stepInfo, entry) {
    const parts = [];
    (entry.standards || []).forEach(function (st) {
      parts.push('<a class="proc-source" href="' + esc(processStdUrl(st.code)) + '" target="_blank" rel="noopener noreferrer"><span class="proc-src-type">标准检索</span><span>' + esc(st.code + ' ' + st.name) + ' ↗</span></a>');
    });
    const term = stepInfo.step + ' ' + (entry.method || '');
    parts.push('<a class="proc-source" href="' + esc(processSearchUrl(stepInfo.step, entry.method, 'bing')) + '" target="_blank" rel="noopener noreferrer"><span class="proc-src-type">网上查询</span><span>必应搜索：' + esc(term) + ' 工艺 ↗</span></a>');
    parts.push('<a class="proc-source" href="' + esc(processSearchUrl(stepInfo.step, entry.method, 'baidu')) + '" target="_blank" rel="noopener noreferrer"><span class="proc-src-type">网上查询</span><span>百度搜索：' + esc(term) + ' 工艺 ↗</span></a>');
    return '<div class="proc-sources">' + parts.join('') + '</div>';
  }

  function processEntryCard(stepInfo, entry) {
    const db = processDb();
    return '<div class="proc-entry">' +
      '<div class="proc-entry-head"><span class="chip cat">' + esc(stepInfo.step) + '</span><h2>' + esc(entry.method) + '</h2></div>' +
      '<p class="proc-lead">' + esc(entry.summary) + '</p>' +
      '<h4>工序定位</h4><p class="muted small">' + esc(stepInfo.summary) + '</p>' +
      '<h4>工艺原理</h4><p>' + esc(entry.principle) + '</p>' +
      '<h4>适用材料 / 场景</h4><p class="muted small">' + esc(entry.applicable) + '</p>' +
      '<h4>关注要点</h4><ul class="proc-watchouts">' + (entry.watchouts || []).map(function (x) { return '<li>' + esc(x) + '</li>'; }).join('') + '</ul>' +
      '<h4>成本与效率</h4><p class="muted small">' + esc(entry.cost) + '</p>' +
      '<h4>来源与在线查询</h4>' + processSourcesHTML(stepInfo, entry) +
      '<p class="proc-disclaimer muted small">' + esc(db.disclaimer) + '</p></div>';
  }

  function processDirectoryHTML(open) {
    const db = processDb();
    const html = (db.steps || []).map(function (s) {
      const methods = (s.methods || []).map(function (m) {
        return '<button type="button" class="proc-chip link" data-action="open-process" data-step="' + esc(s.step) + '" data-method="' + esc(m.method) + '">' + esc(m.method) + '</button>';
      }).join('');
      return '<div class="proc-dir-step"><div class="proc-dir-step-head"><b>' + esc(s.step) + '</b><span class="muted small">' + esc(s.summary) + '</span></div>' +
        '<div class="proc-dir-methods">' + methods + '</div></div>';
    }).join('');
    return open
      ? '<div class="proc-dir">' + html + '</div>'
      : '<details class="proc-dir"><summary>浏览全部工艺（' + (db.steps || []).length + ' 道工序）</summary>' + html + '</details>';
  }

  function processDrawer(proc) {
    const db = processDb();
    proc = proc || {};
    const q = String(proc.query || '').trim();
    const selected = !q && proc.step ? processFind(proc.step, proc.method) : null;
    const results = q ? processSearch(q) : [];
    let body = '';
    if (q) {
      body = '<div class="proc-result-bar">搜索「' + esc(q) + '」：找到 ' + results.length + ' 条</div>' +
        (results.length
          ? '<div class="proc-results">' + results.map(function (r) {
            return '<button type="button" class="proc-result" data-action="open-process" data-step="' + esc(r.stepInfo.step) + '" data-method="' + esc(r.entry.method) + '"><b>' + esc(r.stepInfo.step + ' · ' + r.entry.method) + '</b><span>' + esc(r.entry.summary) + '</span></button>';
          }).join('') + '</div>'
          : '<div class="empty small"><p>没有匹配的工艺，试试「焊接」「注塑」「喷塑」「检验」等关键词。</p></div>') +
        processDirectoryHTML(false);
    } else if (selected) {
      body = processEntryCard(selected.stepInfo, selected.entry) + processDirectoryHTML(false);
    } else {
      body = '<p class="muted small">可按工序或关键词查询。点击条目查看工艺说明、关注要点、成本因素、相关标准与在线搜索链接。</p>' + processDirectoryHTML(true);
    }
    return '<div class="drawer-head"><div class="drawer-title"><div><span class="chip cat">工艺知识</span><h2>' +
      (selected ? esc(selected.stepInfo.step + ' · ' + selected.entry.method) : '工艺链查询') + '</h2></div></div>' +
      '<button class="icon-btn" data-action="close-drawer" aria-label="关闭">✕</button></div>' +
      '<div class="drawer-body"><div class="proc-search"><input id="proc-search-input" type="search" placeholder="搜索工艺、材料或问题，例如：焊接、注塑、毛刺" value="' + esc(q) + '">' +
      (q ? '<button type="button" class="btn small ghost" data-action="clear-process-search">清空</button>' : '') + '</div>' +
      body + '</div>';
  }

  function productPage(state, ui, id) {
    const p = getProduct(state, id);
    if (!p) return '<div class="empty big"><p>产品不存在。</p><a class="btn primary" href="#/products">回产品库</a></div>';
    ui.matById = matMap(state.materials);
    const roots = p.components.filter(function (c) { return !c.parentId; });
    const tree = roots.length ? roots.map(function (c) { return treeRow(state, ui, p, c, 0); }).join('') :
      '<div class="empty small"><p>还没有配件，先加一个顶层部件。</p></div>';

    const specs = Object.keys(p.specs || {}).map(function (k) {
      return '<div class="spec"><span>' + esc(k) + '</span><b>' + esc(p.specs[k]) + '</b></div>';
    }).join('');
    const notes = (p.marketNotes || []).map(function (n) {
      return '<li><b>' + esc(n.label) + '</b>' + esc(n.value) + '</li>';
    }).join('');

    return '<div class="crumbs"><a href="#/products">产品库</a><span>/</span><span>' + esc(p.name) + '</span></div>' +
      '<div class="page-head"><div><h1>' + esc(p.name) + '</h1>' +
      '<p class="sub">' + esc(p.brand || '') + ' · ' + esc(p.market || '') + ' · ' + esc(p.priceBand || '') + ' · ' + esc(p.positioning || '') + '</p></div>' +
      '<div class="actions">' +
      '<a class="btn primary" href="#/workshop/' + p.id + '">选配工坊</a>' +
      '<button class="btn" data-action="prod-view" data-view="diagram" data-scroll="1">拆解图</button>' +
      '<a class="btn" href="#/model/' + p.id + '">产品模型</a>' +
      '<a class="btn" href="#/report/' + p.id + '">报告</a>' +
      '<button class="btn ghost" data-action="edit-product" data-id="' + p.id + '">编辑</button>' +
      '<button class="btn danger ghost" data-action="delete-product" data-id="' + p.id + '">删除</button>' +
      '</div></div>' +
      '<section class="panel hero-panel">' +
      '<div class="hero-media">' + (p.image ? '<img src="' + esc(p.image) + '" alt="' + esc(p.name) + '">' : '<span class="muted">还没有整机图，右侧可上传或粘贴图片链接</span>') + '</div>' +
      '<div class="hero-side"><h3>整机图与材料成本</h3>' +
      (function () {
        const set = state.schemeSets && state.schemeSets[p.id];
        let sc = set && set.schemes ? (set.schemes.filter(function (s) { return s.tier === 'standard'; })[0] || set.schemes[0]) : null;
        if (!sc) {
          const gen = C.generateSchemeSet(p, state.materials, { scenario: 'home', budget: 60, constraints: [] });
          sc = gen.schemes[1] || gen.schemes[0];
        }
        const r = sc ? C.schemeCostRange(p, sc, state.materials) : null;
        const rc = sc ? C.schemeCostRangeCNY(p, sc, state.materials) : null;
        return (r ? '<p class="hero-cost"><span>标准档材料成本区间（巴西采购）</span><b>R$ ' + r.low + ' – ' + r.high + '</b><span class="muted small">±20% 估算，不含人工 / 物流 / 税费</span></p>' : '') +
          (rc ? '<p class="hero-cost hero-cny"><span>国内市面材料参考（人民币）</span><b>' + fmtCNY(rc.low) + ' – ' + fmtCNY(rc.high) + '</b><span class="muted small">已估算 ' + rc.priced + ' / ' + rc.total + ' 件；不含加工 / 物流 / 税费</span></p>' : '');
      })() +
      '<label class="field"><span>图片链接</span><div class="inline-field"><input id="prod-image-url" placeholder="https://…" value="' + esc(p.image && p.image.indexOf('data:') === 0 ? '' : (p.image || '')) + '"><button class="btn small" data-action="save-product-image" data-id="' + p.id + '">用链接</button></div></label>' +
      '<label class="field"><span>或上传本地图片</span><input type="file" accept="image/*" data-upload="product" data-id="' + p.id + '"></label>' +
      '<p class="muted small">上传会压缩到 900px 内、存本机浏览器；导出 JSON 会带上。</p>' +
      '</div></section>' +
      '<div class="info-grid">' +
      '<section class="panel info"><h3>关键规格</h3><div class="specs">' + (specs || '<p class="muted">暂无规格</p>') + '</div></section>' +
      '<section class="panel info"><h3>市场与合规备注</h3><ul class="notes">' + (notes || '<li class="muted">暂无备注</li>') + '</ul></section>' +
      '</div>' +
      channelPanel(state, p) +
      '<div class="view-tabs">' + viewTabs(ui.prodView || 'structure') + '</div>' +
      (ui.prodView === 'diagram' ? diagramPanel(state, ui, p) :
        ui.prodView === 'function' ? functionPanel(state, ui, p) :
        ui.prodView === 'process' ? processPanel(state, ui, p) :
        ui.prodView === 'flow' ? flowPanel(state, ui, p) :
          ui.prodView === 'checklist' ? checklistPanel(state, ui, p) :
            ui.prodView === 'wizard' ? wizardPanel(state, ui, p) :
              structurePanel(state, ui, p, tree));
  }

  function structurePanel(state, ui, p, tree) {
    return '<div class="workspace">' +
      '<section class="panel tree-panel"><div class="panel-head"><h3>配件拆解</h3>' +
      '<button class="btn small" data-action="add-part" data-parent="">+ 顶层部件</button></div>' +
      '<div class="tree">' + tree + '</div>' +
      '<p class="tree-hint muted small">点分组展开/收起；点部件在右侧编辑。匹配分 = 需求权重 × 材料能力的加权匹配度（0-100）。</p>' +
      '</section>' +
      '<aside class="panel detail-panel">' + partDrawer(state, ui, p) + '</aside>' +
      '</div>';
  }

  function diagramPanel(state, ui, p) {
    const D = root.TDDiagram;
    if (!D) return '<div class="empty big"><p>拆解图模块未加载。</p></div>';
    const mode = ui && ui.diagramMode === 'module' ? 'module' : 'part';
    const dg = D.build(p, state.materials, root.TD_STANDARDS_BY_MATERIAL || {}, { mode: mode });
    const layers = dg.layers.map(function (l) {
      return '<div class="dg-layer"><span class="dg-layer-label">' + esc(l.label) + '</span><b>' + l.count + '</b><em>' + esc(l.note || '') + '</em></div>';
    }).join('<span class="dg-layer-arrow" aria-hidden="true">→</span>');
    const legend = dg.families.map(function (f) {
      return '<span class="dg-legend-item"><i style="background:' + f.style.stroke + '"></i>' + esc(f.family) + ' <em>' + f.count + '</em></span>';
    }).join('');
    const sub = mode === 'module'
      ? '按功能模块分组爆炸展开，可切换到配件视图'
      : '按配件逐个展开：每个配件一张结构卡，逐层展示系统层、部件层与材料层';
    const hint = mode === 'module'
      ? '点击任意零部件或其标注，查看对应材料的牌号、力学性能与换材对比。当前为「按功能模块」视图，可切换为「按配件逐个展开」。'
      : '点击任意配件卡，查看对应材料的牌号、力学性能与换材对比。每张卡按 系统层 → 部件层 → 材料层 展开；拆解图会随产品清单与材料绑定自动更新，部署时同步导出每个产品一张 SVG。';
    return '<section class="panel diagram-panel">' +
      '<div class="panel-head diagram-head">' +
      '<div><h3>产品拆解图</h3><p class="muted small">' + sub + '</p></div>' +
      '<div class="actions"><div class="dg-modes" role="group" aria-label="拆解图组织方式">' +
      '<button class="btn small' + (mode === 'part' ? ' primary' : '') + '" data-action="diagram-mode" data-mode="part">按配件逐个展开</button>' +
      '<button class="btn small' + (mode === 'module' ? ' primary' : '') + '" data-action="diagram-mode" data-mode="module">按功能模块</button>' +
      '</div><span class="dg-auto-badge"><i></i>默认自动生成</span>' +
      '<button class="btn small primary" data-action="diagram-download" data-id="' + esc(p.id) + '">下载 SVG</button></div></div>' +
      '<div class="dg-layer-flow" aria-label="结构分层">' + layers + '</div>' +
      (legend ? '<div class="dg-legend" aria-label="材料族图例">' + legend + '</div>' : '') +
      '<div class="diagram-scroll">' + dg.svg + '</div>' +
      '<p class="muted small diagram-hint">' + hint + '</p>' +
      '</section>';
  }

  function viewTabs(current) {
    const tabs = [
      { key: 'diagram', label: '拆解图' },
      { key: 'structure', label: '结构拆解' },
      { key: 'function', label: '功能拆解' },
      { key: 'process', label: '材料工艺' },
      { key: 'flow', label: '工艺流程' },
      { key: 'checklist', label: '拆解检查表' },
      { key: 'wizard', label: '拆解向导' }
    ];
    return tabs.map(function (t) {
      return '<button class="view-tab' + (current === t.key ? ' on' : '') + '" data-action="prod-view" data-view="' + t.key + '">' + t.label + '</button>';
    }).join('');
  }

  function functionPanel(state, ui, p) {
    const fns = p.functions || [];
    const cards = fns.map(function (fn) {
      const parts = (fn.parts || []).map(function (pid) {
        const c = p.components.filter(function (x) { return x.id === pid; })[0];
        if (!c) return '';
        const m = ui.matById[c.materialId];
        const cost = Math.round(C.partCost(p, pid, state.materials));
        const cny = m ? C.partCostCNY(c, m) : null;
        const bd = cnyBreakdownOf(c, m);
        return '<span class="fn-part" title="' + esc(cnyBreakdownTitle(c, m)) + '"><b>' + esc(c.name) + '</b><em>' + esc(m ? m.name : '未绑定') + '</em><i>R$ ' + (isFinite(cost) ? cost : 0) + (cny != null ? ' · ' + fmtCNY(cny) : '') + '</i>' +
          (bd ? '<small class="fn-part-bd">' + esc(cnyFormulaCompact(bd)) + '</small>' : '') + '</span>';
      }).join('');
      const total = C.functionCost(p, fn, state.materials);
      const totalCNY = C.functionCostCNY(p, fn, state.materials);
      return '<article class="fn-card">' +
        '<div class="fn-head"><h3>' + esc(fn.name) + '</h3><span class="fn-cost">R$ ' + total + (totalCNY != null ? ' · ' + fmtCNY(totalCNY) : '') + '</span></div>' +
        '<p class="fn-meta">' + esc(fn.metric || '未填指标') + (fn.target ? ' · 目标 ' + esc(fn.target) : '') + '</p>' +
        (fn.principle ? '<p class="fn-principle">' + esc(fn.principle) + '</p>' : '') +
        '<div class="fn-parts">' + (parts || '<span class="muted small">未关联部件</span>') + '</div>' +
        '<div class="fn-actions"><button class="btn small ghost" data-action="fn-edit" data-id="' + esc(fn.id) + '">编辑</button>' +
        '<button class="btn small ghost danger" data-action="fn-del" data-id="' + esc(fn.id) + '">删除</button></div>' +
        '</article>';
    }).join('');
    const roll = C.moduleRollup(p, state.materials);
    const rollBars = roll.modules.map(function (m) {
      return '<div class="roll-row"><span class="roll-name">' + esc(m.name) + '</span>' +
        '<div class="roll-bar"><i style="width:' + Math.min(100, m.pct) + '%"></i></div>' +
        '<b>R$ ' + m.cost + '</b><em>' + m.pct + '%</em></div>';
    }).join('') + (roll.unassigned ? '<div class="roll-row muted"><span class="roll-name">未归属部件（' + roll.unassignedParts.length + '）</span><div class="roll-bar"><i style="width:' + (roll.total ? Math.round(roll.unassigned / roll.total * 100) : 0) + '%"></i></div><b>R$ ' + roll.unassigned + '</b><em>' + (roll.total ? Math.round(roll.unassigned / roll.total * 1000) / 10 : 0) + '%</em></div>' : '');
    const rollup = '<section class="panel rollup"><div class="panel-head"><h3>模块级成本 roll-up</h3>' +
      '<span class="muted small">材料成本合计 <b>R$ ' + roll.total + '</b>' + (roll.modules.length && roll.modules[0].derived ? '（按分组估算，建议先建功能）' : '') + '</span></div>' +
      (rollBars || '<p class="muted small">还没有模块可汇总。</p>') + '</section>';
    return rollup +
      '<div class="fn-toolbar"><button class="btn small primary" data-action="fn-new">+ 新增功能</button>' +
      '<button class="btn small ghost" data-action="fn-auto">从分组生成功能</button>' +
      '<span class="muted small">功能 = 指标 + 实现部件 + 设计原理；成本按当前绑定材料估算。</span></div>' +
      (cards ? '<div class="fn-grid">' + cards + '</div>' : '<div class="empty big"><p>还没有功能拆解。先「从分组生成功能」，再补指标与原理。</p></div>');
  }

  function processPanel(state, ui, p) {
    const parts = p.components.filter(function (c) { return c.kind === 'part'; });
    const rows = parts.map(function (c) {
      const m = ui.matById[c.materialId];
      const autoProc = typeof C.isAutoProcess === 'function' ? C.isAutoProcess(c, m) : false;
      const manualProc = !autoProc;
      const stepList = C.effectiveProcessSteps(c, m);
      const steps = stepList.map(function (s) {
        return '<button type="button" class="proc-chip link" data-action="open-process" data-step="' + esc(s.step) + '" data-method="' + esc(s.method || '') + '" title="查看工艺说明与来源">' +
          esc(s.step) + (s.method ? ' · ' + esc(s.method) : '') + '</button>';
      }).join('');
      const cost = Math.round(C.partCost(p, c.id, state.materials));
      const cny = m ? C.partCostCNY(c, m) : null;
      const bd = cnyBreakdownOf(c, m);
      return '<tr data-action="proc-edit" data-id="' + esc(c.id) + '" tabindex="0">' +
        '<td><b>' + esc(c.name) + '</b></td>' +
        '<td>' + esc(m ? m.name : '—') + '</td>' +
        '<td>' + esc(c.layer || (c.role === '包装' ? '包装' : '零件')) + '</td>' +
        '<td>' + esc(c.connection || '—') + '</td>' +
        '<td class="proc-chain">' + (steps || '<span class="muted small">未录入</span>') + (!manualProc && stepList.length ? ' <span class="chip est" title="未手工录入，按部件特征自动推断，与工艺流程一致">自动匹配</span>' : '') + '</td>' +
        '<td>R$ ' + cost + '</td><td title="' + esc(cnyBreakdownTitle(c, m)) + '">' + (cny != null ? fmtCNY(cny) : '—') +
        (bd ? '<div class="cny-mini">' + esc(cnyFormulaCompact(bd)) + '</div>' : '') + '</td></tr>';
    }).join('');
    return '<div class="fn-toolbar"><span class="muted small">工艺链与「工艺流程」同源：优先用已录入工艺链，未录入时按部件特征自动推断。点工艺标签查看工序说明与来源链接；点行在「结构拆解」里编辑该部件。</span>' +
      '<button type="button" class="btn small ghost" data-action="open-process-search">工艺查询手册</button></div>' +
      '<section class="panel"><div class="table-wrap"><table class="data-table proc-table"><thead><tr><th>部件</th><th>材料</th><th>层</th><th>连接</th><th>工艺链</th><th>材料成本</th><th>市面参考（¥）</th></tr></thead><tbody>' + (rows || '<tr><td colspan="7" class="muted">还没有部件</td></tr>') + '</tbody></table></div></section>';
  }

  function fmtFlowNum(n) {
    return (Math.round((Number(n) || 0) * 1000) / 1000).toString();
  }

  function fmtFlowRange(low, high, suffix) {
    const a = Math.round((Number(low) || 0) * 1000) / 1000;
    const b = Math.round((Number(high) || 0) * 1000) / 1000;
    return (a === b ? fmtFlowNum(a) : fmtFlowNum(a) + '–' + fmtFlowNum(b)) + (suffix || '');
  }

  function flowPanel(state, ui, p) {
    const parts = p.components.filter(function (c) { return c.kind === 'part'; });
    const editMode = !!(ui.flowEdit && ui.flowEdit.productId === p.id);
    const dis = editMode ? '' : ' disabled';
    let totalHoursLow = 0;
    let totalHoursHigh = 0;
    let totalLaborLow = 0;
    let totalLaborHigh = 0;
    let hasAnyActual = false;
    let rateMin = null;
    let rateMax = null;
    let rateActualCount = 0;
    const cards = parts.map(function (c, idx) {
      const m = ui.matById[c.materialId];
      const r = C.autoProcessRoute(c, m);
      if (r.hasActual) hasAnyActual = true;
      if (r.laborRateActual) rateActualCount += 1;
      if (rateMin == null || r.laborRateLow < rateMin) rateMin = r.laborRateLow;
      if (rateMax == null || r.laborRateHigh > rateMax) rateMax = r.laborRateHigh;
      totalHoursLow += r.productHoursLow;
      totalHoursHigh += r.productHoursHigh;
      totalLaborLow += r.laborCostLow * r.qty;
      totalLaborHigh += r.laborCostHigh * r.qty;
      const stepRows = r.steps.map(function (s) {
        const ref = s.reference || { equipment: s.equipment, hoursLow: s.hoursLow, hoursHigh: s.hoursHigh, yieldLow: s.yieldLow, yieldHigh: s.yieldHigh, rateLow: s.rateLow, rateHigh: s.rateHigh, skill: s.skill };
        const a = s.actual || {};
        const eqVal = a.equipment ? s.equipment : ref.equipment;
        const stepActual = a.equipment || a.hours || a.yield;
        const rateTip = s.skill + ' · 参考人工费率 ¥' + fmtFlowRange(s.rateLow, s.rateHigh) + '/h';
        return '<tr' + (stepActual ? ' class="is-actual"' : '') + '>' +
          '<td>' + esc(s.step) + '</td>' +
          '<td><button type="button" class="proc-chip link" data-action="open-process" data-step="' + esc(s.step) + '" data-method="' + esc(s.method) + '" title="查看工艺说明与来源 · ' + esc(rateTip) + '">' + esc(s.method) + '</button></td>' +
          '<td><input type="text" class="flow-input flow-equip' + (a.equipment ? ' actual' : '') + '" data-flow-field="equipment" data-part="' + esc(c.id) + '" data-step="' + esc(s.step) + '" data-method="' + esc(s.method) + '" value="' + esc(eqVal) + '"' + dis + ' title="可编辑为实际设备；清空或恢复为参考设备" aria-label="' + esc(s.step + ' ' + s.method + ' 设备') + '"></td>' +
          '<td><input type="number" step="0.001" min="0" class="flow-input flow-num' + (a.hours ? ' actual' : '') + '" data-flow-field="hours" data-part="' + esc(c.id) + '" data-step="' + esc(s.step) + '" data-method="' + esc(s.method) + '" value="' + (a.hours ? esc(fmtFlowNum(s.hoursLow)) : '') + '" placeholder="' + esc(fmtFlowRange(ref.hoursLow, ref.hoursHigh)) + '"' + dis + ' title="填入实际工时（h/件），清空恢复参考 ' + esc(fmtFlowRange(ref.hoursLow, ref.hoursHigh)) + ' h/件" aria-label="' + esc(s.step + ' ' + s.method + ' 工时') + '"></td>' +
          '<td><input type="number" step="0.1" min="0" max="100" class="flow-input flow-num' + (a.yield ? ' actual' : '') + '" data-flow-field="yield" data-part="' + esc(c.id) + '" data-step="' + esc(s.step) + '" data-method="' + esc(s.method) + '" value="' + (a.yield ? esc(fmtFlowNum(s.yieldLow)) : '') + '" placeholder="' + esc(fmtFlowRange(ref.yieldLow, ref.yieldHigh)) + '"' + dis + ' title="填入实际良率（%），清空恢复参考 ' + esc(fmtFlowRange(ref.yieldLow, ref.yieldHigh)) + '%" aria-label="' + esc(s.step + ' ' + s.method + ' 良率') + '"></td>' +
          '</tr>';
      }).join('');
      const careHtml = '<div class="flow-care">' +
        '<div class="flow-care-col"><h4>关键控制点 / 注意事项</h4><ul>' +
        (r.controls || []).map(function (c) {
          return '<li><b>' + esc(c.step + ' · ' + c.method) + '</b>：' + esc(c.text) + '</li>';
        }).join('') + '</ul></div>' +
        '<div class="flow-care-col risk"><h4>成本 / 产能风险</h4><ul>' +
        (r.risks || []).map(function (x) { return '<li>' + esc(x) + '</li>'; }).join('') +
        '</ul></div></div>';
      const rateVal = r.laborRateActual && c.laborRateOverride != null ? String(c.laborRateOverride) : '';
      const ratePlaceholder = fmtFlowRange(r.laborRateLow, r.laborRateHigh);
      const rateHtml = editMode
        ? '<span class="flow-rate-edit">人工费率 <input type="number" step="0.1" min="0" class="flow-input flow-num flow-rate-input" data-flow-rate data-part="' + esc(c.id) + '" value="' + esc(rateVal) + '" placeholder="' + esc(ratePlaceholder) + '" title="填入实际人工费率（¥/h），清空恢复按实际工艺难度分级的参考 ¥' + esc(ratePlaceholder) + '/h（' + esc(r.laborSkill) + '）" aria-label="' + esc(c.name + ' 人工费率') + '"><b> ¥/h</b></span>'
        : '<span class="flow-rate-chip">人工费率 <b>¥' + esc(fmtFlowRange(r.laborRateLow, r.laborRateHigh, '/h')) + '</b>（' + esc(r.laborRateActual ? '实际值' : r.laborSkill) + '参考）</span>';
      return '<article class="flow-card' + (editMode ? ' is-editing' : '') + '" data-flow-part="' + esc(c.id) + '">' +
        '<div class="flow-head"><div class="flow-title"><span class="flow-idx">' + String(idx + 1).padStart(2, '0') + '</span>' +
        '<b>' + esc(c.name) + '</b><span class="chip">' + esc(c.role || '未定角色') + '</span>' +
        '<span class="chip ghost">' + esc(m ? m.name + (m.family ? ' · ' + m.family : '') : '未绑定材料') + '</span>' +
        '<span class="chip ghost">复杂度 ×' + esc(r.complexity.factor) + ' · ' + esc(r.complexity.level) + '</span>' +
        '<span class="chip ' + (r.hasActual ? 'actual' : 'est') + '">' + (r.hasActual ? '含实际值' : '参考估算') + '</span></div>' +
        '<div class="flow-head-actions">' +
        (!editMode && r.hasActual ? '<button type="button" class="btn small ghost" data-action="flow-reset" data-part="' + esc(c.id) + '">恢复参考</button>' : '') +
        '<button type="button" class="btn small ghost" data-action="proc-edit" data-id="' + esc(c.id) + '">编辑部件</button></div></div>' +
        '<p class="flow-basis muted small" title="复杂度依据：' + esc(r.complexity.basis.join(' · ')) + '">自动依据：' + esc(r.basis.join(' · ')) + '</p>' +
        '<div class="table-wrap"><table class="data-table flow-table"><thead><tr><th>工序</th><th>工艺方法</th><th>设备（可编辑）</th><th>工时（h/件）</th><th>良率（%）</th></tr></thead><tbody>' + stepRows + '</tbody></table></div>' +
        '<div class="flow-summary">' +
        '<span>单件' + (r.hasActual ? '' : '参考') + '工时 <b>' + esc(fmtFlowRange(r.unitHoursLow, r.unitHoursHigh, ' h/件')) + '</b></span>' +
        '<span>每台 ×' + r.qty + ' <b>' + esc(fmtFlowRange(r.productHoursLow, r.productHoursHigh, ' h/台')) + '</b></span>' +
        '<span>累计' + (r.hasActual ? '' : '参考') + '良率 <b>' + esc(fmtFlowRange(r.yieldLow, r.yieldHigh, '%')) + '</b></span>' +
        '<span>' + (r.hasActual ? '' : '参考') + '投料系数 <b>' + esc(fmtFlowRange(r.inputFactorLow, r.inputFactorHigh, ' 倍')) + '</b></span>' +
        '<span>' + (r.hasActual ? '' : '参考') + '产能（单工位 8h 班） <b>' + (r.capacityLow != null ? esc(r.capacityLow + '–' + r.capacityHigh + ' 件/班') : '—') + '</b></span>' +
        rateHtml +
        '<span>' + (r.hasActual ? '' : '参考') + '人工成本 <b>' + (r.laborCostHigh > 0 ? esc('¥' + fmtFlowRange(r.laborCostLow, r.laborCostHigh, '/件')) : '—') + '</b></span>' +
        '</div>' +
        careHtml +
        '</article>';
    }).join('');
    const rateText = rateMin == null
      ? '¥' + C.PROCESS_LABOR_RATE_CNY + '/h'
      : (Math.abs(rateMax - rateMin) < 0.01 ? '¥' + fmtFlowNum(rateMin) + '/h' : '¥' + fmtFlowNum(rateMin) + '–' + fmtFlowNum(rateMax) + '/h');
    return '<section class="panel flow-panel' + (editMode ? ' is-editing' : '') + '">' +
      '<div class="panel-head"><div><h3>生产工艺流程（自动生成）</h3>' +
      '<p class="muted small">按部件制造复杂度（角色、材料族、层级、件重、重要度、连接方式）分级估算工时与良率，按实际工艺难度分级估算人工费率；点「修改」后可编辑，点「保存」后生效并重算产能与人工成本。</p></div>' +
      '<div class="flow-head-right">' +
      '<span class="chip ' + (editMode ? 'est' : (hasAnyActual ? 'actual' : 'est')) + '">' + (editMode ? '编辑中 · 未保存' : (hasAnyActual ? '含实际值 · 其余参考' : '全部为估算参考区间')) + '</span>' +
      '<div class="flow-edit-bar">' +
      '<button type="button" class="btn small' + (editMode ? ' ghost' : '') + '" data-action="flow-edit"' + (editMode ? ' disabled' : '') + '>修改</button>' +
      '<button type="button" class="btn small' + (editMode ? '' : ' ghost') + '" data-action="flow-save"' + (editMode ? '' : ' disabled') + '>保存</button>' +
      '</div></div></div>' +
      '<div class="flow-overview">' +
      '<span>部件 <b>' + parts.length + ' 件</b></span>' +
      '<span>单台' + (hasAnyActual ? '' : '参考') + '工时合计 <b>' + esc(fmtFlowRange(totalHoursLow, totalHoursHigh, ' h/台')) + '</b></span>' +
      '<span>单台' + (hasAnyActual ? '' : '参考') + '人工成本合计 <b>' + esc('¥' + fmtFlowRange(totalLaborLow, totalLaborHigh, '/台')) + '</b></span>' +
      '<span>人工费率口径 <b>' + esc(rateText) + '（' + (rateActualCount ? '含实际费率，' : '') + '按实际工艺难度分级）</b></span>' +
      '</div>' +
      '<p class="muted small flow-edit-hint">' + (editMode
        ? '编辑模式：可修改各部件设备、工时、良率与人工费率；点右上「保存」后生效并重算产能与人工成本，未保存的改动不计入汇总。清空输入框可恢复该字段的参考值。'
        : '点右上「修改」后可编辑各部件设备、工时、良率与人工费率；点「保存」后生效并重算产能与人工成本。') + '</p>' +
      (cards ? '<div class="flow-grid">' + cards + '</div>' : '<div class="empty big"><p>还没有部件，先在「结构拆解」添加部件。</p></div>') +
      '<p class="flow-disclaimer muted small">' + esc(C.PROCESS_ROUTE_DISCLAIMER) + '</p>' +
      '</section>';
  }

  function checklistPanel(state, ui, p) {
    const list = p.checklist || [];
    const prog = C.checklistProgress(p);
    const items = list.map(function (it, i) {
      return '<div class="ck-item' + (it.done ? ' done' : '') + '">' +
        '<label><input type="checkbox" data-action="checklist-toggle" data-index="' + i + '"' + (it.done ? ' checked' : '') + '><span>' + esc(it.item) + '</span></label>' +
        '<button class="btn small ghost danger" data-action="checklist-del" data-index="' + i + '">删</button></div>';
    }).join('');
    return '<section class="panel"><div class="panel-head"><h3>拆解检查表</h3>' +
      '<div class="ck-progress"><span>' + prog.done + ' / ' + prog.total + '</span><div class="ck-bar"><i style="width:' + prog.pct + '%"></i></div><b>' + prog.pct + '%</b></div></div>' +
      '<div class="ck-list">' + (items || '<p class="muted small">还没有检查项，点「套用模板」或手动添加。</p>') + '</div>' +
      '<div class="ck-add"><input id="ck-input" placeholder="新增检查项，例如：断开电源并验电"><button class="btn small" data-action="checklist-add">添加</button>' +
      '<button class="btn small ghost" data-action="checklist-template">套用模板</button></div>' +
      '</section>';
  }

  /* ============== 拆解向导（四步提问） ============== */
  const WIZARD_STEPS = [
    { key: 's1', title: '① 功能与指标', desc: '先问“它解决什么问题”：把整机拆成几个功能模块，给每个模块写清指标与目标值。',
      questions: [
        { id: 'problem', label: '这个产品替用户解决什么问题？目标用户与使用场景是什么？', ph: '例：小户型居家快走，公寓用户，日均 20–40 分钟' },
        { id: 'metrics', label: '整机最关键的 2–3 个性能指标与目标值？', ph: '例：跑带速度 1–12 km/h、承重 100 kg、噪音 ≤ 55 dB' },
        { id: 'modules', label: '整机可以拆成哪几个功能模块？各由哪些部件实现？', ph: '例：行走与减震 = 跑带 + 跑板 + 滚筒 + 减震垫' },
        { id: 'tradeoff', label: '这些指标之间有什么互相打架的地方？', ph: '例：更轻↔更稳；更便宜↔更静音' }
      ] },
    { key: 's2', title: '② 结构与连接', desc: '再看“怎么组成”：结构层（系统 / 总成 / 零件 / 标准件 / 包装）、连接方式、承力路径。',
      questions: [
        { id: 'layers', label: '整机拆到哪一层？哪些算系统 / 总成 / 零件 / 标准件？', ph: '例：机架 = 总成；主框架钢管 = 零件；轴承 = 标准件' },
        { id: 'connection', label: '主要连接方式是什么？哪些连接影响拆装与维修？', ph: '例：焊接为主，折叠铰链用螺栓；控制器用卡扣便于维修' },
        { id: 'loadpath', label: '承力路径怎么走？关键承载件是哪些？', ph: '例：体重 → 跑板 → 底座横梁 → 机架 → 脚垫' },
        { id: 'assembly', label: '拆装顺序与需要什么工具？', ph: '例：内六角 + 十字批 + 撬棒；先外罩后传动再机架' }
      ] },
    { key: 's3', title: '③ 材料与工艺', desc: '再看“用什么做”：关键件的选材理由、工艺链、表面处理、替代材料。',
      questions: [
        { id: 'material', label: '关键件分别用什么材料？为什么选它而不是替代材料？', ph: '例：主框架 Q235 钢管：承重够、成本低；缺点是重、需喷塑防锈' },
        { id: 'process', label: '这些材料怎么加工成零件？工艺链是什么？', ph: '例：下料激光切割 → 折弯 → 焊接 → 喷塑 → 总装' },
        { id: 'surface', label: '表面处理与防锈 / 环保 / 法规要求是什么？', ph: '例：喷塑耐盐雾；巴西 ANATEL / INMETRO 按 NCM 核实' },
        { id: 'alternatives', label: '如果换材料（降本或提质），要改哪些工艺？', ph: '例：钢管换铝合金：减重但焊接改铆接，成本上升' }
      ] },
    { key: 's4', title: '④ 成本与取舍', desc: '最后算“值不值”：模块成本占比、成本大头、竞品差距、按档位的取舍。',
      questions: [
        { id: 'costhead', label: '成本最高的 2–3 个模块是什么？为什么贵？', ph: '例：驱动与安全 R$ 300，电机 + 控制板是核心成本' },
        { id: 'margin', label: '哪些地方有降本空间？风险是什么？', ph: '例：入门档铝换钢降本，但重量与耐候变差' },
        { id: 'gap', label: '和同品类竞品相比，成本 / 配置差在哪？', ph: '例：竞品跑带用 PVC，我们用 TPR；竞品少一个减震层' },
        { id: 'tier', label: '入门 / 标准 / 旗舰三档分别要保什么、减什么？', ph: '例：保承重与电机；入门减外观与包装，旗舰升级减震与铝件' }
      ] }
  ];

  function wizardStepData(p, key) {
    const w = (p.wizard && p.wizard[key]) || {};
    return { fields: w.fields || {}, done: !!w.done };
  }

  function wizardPanel(state, ui, p) {
    const stepIdx = Math.min(WIZARD_STEPS.length - 1, Math.max(0, Number(ui.wizardStep) || 0));
    const step = WIZARD_STEPS[stepIdx];
    const sd = wizardStepData(p, step.key);
    const doneCount = WIZARD_STEPS.filter(function (s) { return wizardStepData(p, s.key).done; }).length;
    const tabs = WIZARD_STEPS.map(function (s, i) {
      const done = wizardStepData(p, s.key).done;
      return '<button class="wz-tab' + (i === stepIdx ? ' on' : '') + (done ? ' done' : '') + '" data-action="wizard-step" data-step="' + i + '">' + (done ? '✓ ' : '') + s.title + '</button>';
    }).join('');
    const qs = step.questions.map(function (q) {
      return '<label class="field"><span>' + esc(q.label) + '</span>' +
        '<textarea rows="3" data-wz="' + q.id + '" placeholder="' + esc(q.ph || '') + '">' + esc(sd.fields[q.id] || '') + '</textarea></label>';
    }).join('');
    const roll = C.moduleRollup(p, state.materials);
    const parts = p.components.filter(function (c) { return c.kind === 'part'; });
    let hint = '';
    if (step.key === 's1') {
      hint = '<div class="wz-hint"><b>当前数据</b><span>功能模块 ' + roll.modules.length + ' 个，材料成本 R$ ' + roll.total + '；成本 top：' + (roll.modules.slice(0, 2).map(function (m) { return esc(m.name) + ' R$ ' + m.cost; }).join(' / ') || '—') + '</span>' +
        '<button class="btn small ghost" data-action="fn-auto">从分组生成功能骨架</button></div>';
    } else if (step.key === 's2') {
      const noLayer = parts.filter(function (c) { return !c.layer; }).length;
      const noConn = parts.filter(function (c) { return !c.connection; }).length;
      hint = '<div class="wz-hint"><b>当前数据</b><span>部件 ' + parts.length + ' 个；未填结构层 ' + noLayer + ' 个，未填连接方式 ' + noConn + ' 个（到「结构拆解」里补）。</span></div>';
    } else if (step.key === 's3') {
      const noProc = parts.filter(function (c) { return !(c.process && c.process.length); }).length;
      const top = parts.map(function (c) { return { n: c.name, c: Math.round(C.partCost(p, c.id, state.materials)) }; })
        .sort(function (a, b) { return b.c - a.c; }).slice(0, 3).map(function (x) { return esc(x.n) + ' R$ ' + x.c; }).join(' / ');
      hint = '<div class="wz-hint"><b>当前数据</b><span>未录入工艺链部件 ' + noProc + ' / ' + parts.length + ' 个；材料成本最高的部件：' + (top || '—') + '</span></div>';
    } else {
      hint = '<div class="wz-hint"><b>当前数据</b><span>各模块成本：' + (roll.modules.map(function (m) { return esc(m.name) + ' R$ ' + m.cost + '（' + m.pct + '%）'; }).join(' / ') || '—') + (roll.unassigned ? '；未归属 R$ ' + roll.unassigned : '') + '</span>' +
        '<a class="btn small ghost" href="#/vs/' + p.category + '">和同品类比一比 →</a></div>';
    }
    return '<section class="panel wizard">' +
      '<div class="panel-head"><h3>拆解向导 · 四步提问</h3><div class="ck-progress"><span>' + doneCount + ' / ' + WIZARD_STEPS.length + '</span><div class="ck-bar"><i style="width:' + Math.round(doneCount / WIZARD_STEPS.length * 100) + '%"></i></div><b>' + Math.round(doneCount / WIZARD_STEPS.length * 100) + '%</b></div></div>' +
      '<div class="wz-tabs">' + tabs + '</div>' +
      '<p class="wz-desc">' + esc(step.desc) + '</p>' +
      '<div class="wz-questions">' + qs + '</div>' + hint +
      '<div class="wz-actions">' +
      (stepIdx > 0 ? '<button class="btn ghost" data-action="wizard-step" data-step="' + (stepIdx - 1) + '">上一页</button>' : '') +
      '<button class="btn primary" data-action="wizard-save-step" data-step="' + stepIdx + '">' + (stepIdx === WIZARD_STEPS.length - 1 ? '保存并完成向导' : '保存并进入下一步') + '</button>' +
      (stepIdx < WIZARD_STEPS.length - 1 ? '<button class="btn ghost" data-action="wizard-step" data-step="' + (stepIdx + 1) + '">跳过 →</button>' : '') +
      '</div></section>';
  }

  /* ============== 竞品同功能模块逐层对比 ============== */
  function vsProductCell(cell, baseCost) {
    if (!cell) return '<div class="vs-empty">无此模块</div>';
    const delta = baseCost != null ? cell.cost - baseCost : null;
    const seen = {};
    const parts = cell.parts.filter(function (p) { if (seen[p.id]) return false; seen[p.id] = true; return true; });
    const mats = {};
    parts.forEach(function (p) { const k = p.material + (p.family ? '（' + p.family + '）' : ''); mats[k] = (mats[k] || 0) + 1; });
    const proc = {};
    parts.forEach(function (p) { (p.process || []).forEach(function (s) { proc[s] = (proc[s] || 0) + 1; }); });
    const metrics = cell.mods.map(function (m) { return m.metric ? m.metric + (m.target ? ' → ' + m.target : '') : ''; }).filter(Boolean);
    return '<div class="vs-cell">' +
      '<div class="vs-cost"><b>R$ ' + cell.cost + '</b><em>占 ' + cell.pct + '%</em>' +
      (delta != null && delta !== 0 ? '<span class="vs-delta ' + (delta > 0 ? 'up' : 'down') + '">' + (delta > 0 ? '+' : '') + 'R$ ' + delta + ' vs 基准</span>' : '') + '</div>' +
      '<div class="vs-layer"><span class="vs-tag">功能层</span><p>' + (metrics.join(' / ') || '未填指标') + '</p></div>' +
      '<div class="vs-layer"><span class="vs-tag">结构层</span><div class="vs-chips">' + parts.map(function (p) {
        return '<span class="vs-chip">' + esc(p.name) + '<i>' + esc(p.layer) + (p.connection ? ' · ' + esc(p.connection) : '') + '</i></span>';
      }).join('') + '</div></div>' +
      '<div class="vs-layer"><span class="vs-tag">材料工艺</span><div class="vs-chips">' + Object.keys(mats).map(function (k) {
        return '<span class="vs-chip">' + esc(k) + '<i>×' + mats[k] + '</i></span>';
      }).join('') + '</div>' +
      (Object.keys(proc).length ? '<div class="vs-chips vs-proc">' + Object.keys(proc).map(function (s) { return '<span class="vs-chip">' + esc(s) + '</span>'; }).join('') + '</div>' : '') +
      '</div></div>';
  }

  function vsPage(state, ui, catId) {
    const cats = (root.TD_SEED && root.TD_SEED.categories) || [];
    const cat = cats.filter(function (c) { return c.id === catId; })[0];
    const list = state.products.filter(function (p) { return p.category === catId; });
    if (!list.length) return '<div class="empty big"><p>这个品类下还没有产品。</p><a class="btn primary" href="#/products">回总览</a></div>';
    let picked = (ui.vsSelected || []).filter(function (id) { return list.some(function (p) { return p.id === id; }); });
    if (picked.length < 2) picked = list.slice(0, 3).map(function (p) { return p.id; });
    ui.vsSelected = picked;
    const products = picked.map(function (id) { return list.filter(function (p) { return p.id === id; })[0]; });
    const data = C.vsProducts(products, state.materials);
    const chips = list.map(function (p) {
      const on = picked.indexOf(p.id) >= 0;
      return '<button class="chip filter' + (on ? ' on' : '') + '" data-action="vs-toggle" data-id="' + p.id + '">' + esc(p.name) + '</button>';
    }).join('');
    const summary = '<div class="vs-summary">' + data.products.map(function (e) {
      return '<div class="vs-sum-card"><b>' + esc(e.product.name) + '</b><span>材料成本 R$ ' + e.total + ' · 模块 ' + e.mods.length + ' 个</span></div>';
    }).join('') + '</div>';
    const mods = data.buckets.map(function (b) {
      const base = b.byProduct[products[0].id];
      const cols = products.map(function (p) {
        return '<div class="vs-col"><div class="vs-col-head"><b>' + esc(p.name) + '</b></div>' +
          vsProductCell(b.byProduct[p.id], base ? base.cost : null) + '</div>';
      }).join('');
      return '<section class="panel vs-module"><div class="vs-module-head"><h3>' + esc(b.label) + '</h3>' +
        '<span class="muted small">' + Object.keys(b.byProduct).length + ' / ' + products.length + ' 个产品有该模块</span></div>' +
        '<div class="vs-grid" style="grid-template-columns:repeat(' + products.length + ',minmax(0,1fr))">' + cols + '</div></section>';
    }).join('');
    return '<div class="crumbs"><a href="#/products">总览</a><span>/</span><a href="#/category/' + catId + '">' + esc(cat ? cat.name : catId) + '</a><span>/</span><span>模块对比</span></div>' +
      '<div class="page-head"><div><h1>竞品同功能模块逐层对比 · ' + esc(cat ? cat.name : catId) + '</h1>' +
      '<p class="sub">同一品类最多选 3 个产品；模块按功能对齐，每个模块从功能层 → 结构层 → 材料工艺层逐层展开，成本按当前绑定材料估算。</p></div>' +
      '<div class="actions"><a class="btn ghost" href="#/category/' + catId + '">回品类</a></div></div>' +
      '<section class="panel"><h3>选择对比产品（2–3 个）</h3><div class="filter-bar vs-picker">' + chips + '</div></section>' +
      summary + (mods || '<div class="empty big"><p>这些产品还没有可对比的模块。</p></div>');
  }

  function functionModal(state, product, fn) {
    const isNew = !fn;
    const v = fn || { name: '', metric: '', target: '', principle: '', parts: [] };
    const parts = product.components.filter(function (c) { return c.kind === 'part'; });
    const partList = parts.map(function (c) {
      const checked = (v.parts || []).indexOf(c.id) >= 0;
      return '<label class="fn-check"><input type="checkbox" data-fn-part="' + esc(c.id) + '"' + (checked ? ' checked' : '') + '><span>' + esc(c.name) + '</span><em>' + esc(c.role) + '</em></label>';
    }).join('');
    return '<div class="modal-head"><h3>' + (isNew ? '新增功能' : '编辑功能') + '</h3><button class="icon-btn" data-action="close-modal">×</button></div>' +
      '<form class="form" data-fn-id="' + (fn ? esc(fn.id) : '') + '">' +
      '<div class="field-row"><label class="field"><span>功能名</span><input id="fn-name" value="' + esc(v.name) + '" placeholder="例如：行走与减震"></label>' +
      '<label class="field"><span>指标</span><input id="fn-metric" value="' + esc(v.metric) + '" placeholder="例如：跑带速度"></label></div>' +
      '<div class="field-row"><label class="field"><span>目标值</span><input id="fn-target" value="' + esc(v.target) + '" placeholder="例如：1–12 km/h"></label></div>' +
      '<label class="field"><span>设计原理 / 取舍</span><textarea id="fn-principle" rows="2">' + esc(v.principle) + '</textarea></label>' +
      '<div class="field"><span>实现部件</span><div class="fn-check-grid">' + partList + '</div></div>' +
      '<div class="form-actions"><button type="button" class="btn" data-action="close-modal">取消</button>' +
      '<button type="button" class="btn primary" data-action="fn-save">保存</button></div>' +
      '</form>';
  }

  /* ============== 材料库 ============== */
  function materialsPage(state, ui) {
    const fams = ['all'].concat(FAMILIES.filter(function (f) {
      return state.materials.some(function (m) { return m.family === f; });
    }));
    const chips = fams.map(function (f) {
      const label = f === 'all' ? '全部' : f;
      return '<button class="chip filter ' + (ui.family === f ? 'on' : '') + '" data-action="filter-family" data-family="' + esc(f) + '">' + esc(label) + '</button>';
    }).join('');
    const viewChips = ['table', 'gallery'].map(function (v) {
      return '<button class="chip filter ' + ((ui.matView || 'table') === v ? 'on' : '') + '" data-action="mat-view" data-view="' + v + '">' + (v === 'table' ? '表格' : '图鉴') + '</button>';
    }).join('');
    const list = state.materials.filter(function (m) { return ui.family === 'all' || m.family === ui.family; });
    const sw = function (m, s) { return window.TDModel ? window.TDModel.swatchSVG(m, s || 26) : ''; };
    let body;
    if ((ui.matView || 'table') === 'gallery') {
      body = '<div class="mat-gallery">' + list.map(function (m) {
        return '<button class="mat-card" data-action="open-material" data-id="' + m.id + '">' +
          '<div class="mat-card-art">' + sw(m, 54) + '</div>' +
          '<b>' + esc(m.name) + '</b><span class="muted small">' + esc(m.family) + ' · ' + esc(m.weightFeel) + '</span>' +
          '<span class="mat-card-stats"><i class="mini" style="--v:' + m.properties.strength + '"></i>强度 ' + m.properties.strength +
          ' · 成本 ' + m.properties.cost + '</span>' +
          '<span class="mat-card-price">市面参考 ' + (m.marketPriceCNY != null ? fmtCNY(m.marketPriceCNY) + '/kg' : '—') + '</span></button>';
      }).join('') + '</div>';
    } else {
      const rows = list.map(function (m) {
        return '<tr data-action="open-material" data-id="' + m.id + '" tabindex="0">' +
          '<td><div class="mat-cell">' + sw(m, 28) + '<div><b>' + esc(m.name) + '</b><div class="muted small">' + esc(m.family) + '</div></div></div></td>' +
          '<td><span class="price-tag">' + (m.marketPriceCNY != null ? fmtCNY(m.marketPriceCNY) + '/kg' : '—') + '</span></td>' +
          '<td>' + esc(C.COST_TIER_LABEL[m.costTier]) + '</td>' +
          '<td>' + esc(m.weightFeel) + '</td>' +
          '<td><span class="mini" style="--v:' + m.properties.strength + '"></span></td>' +
          '<td><span class="mini" style="--v:' + m.properties.cost + '"></span></td>' +
          '<td><span class="mini" style="--v:' + m.properties.weather + '"></span></td>' +
          '<td><span class="mini" style="--v:' + m.properties.feel + '"></span></td>' +
          '<td class="muted small">' + esc((m.pros || [])[0] || '') + '</td>' +
          '</tr>';
      }).join('');
      body = '<section class="panel"><table class="data-table"><thead><tr><th>材料</th><th>市面参考价（¥/kg）</th><th>成本档</th><th>重量感</th><th>强度</th><th>成本</th><th>耐候</th><th>质感</th><th>一句话</th></tr></thead>' +
        '<tbody>' + rows + '</tbody></table></section>';
    }
    return '<div class="page-head"><div><h1>材料库</h1><p class="sub">' + state.materials.length + ' 种材料，8 维定性评分（1-5）与国内市面参考价（人民币/千克）。点任意一行看示例图、雷达图、优缺点与替代关系。</p></div></div>' +
      '<div class="filter-bar">' + chips + '<span class="spacer"></span>' + viewChips + '</div>' + body;
  }

  /* ============== 选配工坊 ============== */
  function constraintChecks(product, active) {
    return (product.constraints || []).map(function (c) {
      const checked = active.indexOf(c.id) >= 0 ? ' checked' : '';
      return '<label class="check"><input type="checkbox" name="ws-constraint" value="' + c.id + '"' + checked + '><span>' + esc(c.label) + '</span>' +
        (c.type === 'minCapability' ? '<i class="tag">硬约束</i>' : '') + '</label>';
    }).join('');
  }

  function schemeCard(state, product, scheme, matById) {
    const rows = scheme.entries.map(function (e) {
      const part = product.components.filter(function (c) { return c.id === e.componentId; })[0];
      if (!part) return '';
      const cand = C.candidateMaterials(state.materials, part);
      const m = matById[e.materialId];
      const cny = m ? C.partCostCNY(part, m) : null;
      const bd = cnyBreakdownOf(part, m);
      return '<tr><td>' + esc(part.name) + '</td>' +
        '<td><select class="inline-select" data-action="swap-material" data-component="' + e.componentId + '" data-tier="' + scheme.tier + '">' + materialOptions(cand, e.materialId) + '</select></td>' +
        '<td>' + scoreChip(e.score) + '</td>' +
        '<td class="scheme-cny-cell" title="' + esc(cnyBreakdownTitle(part, m) || (cny != null ? '按国内市面参考价估算的部件材料成本' : '材料国内市面参考价（元/千克）')) + '">' + (cny != null ? fmtCNY(cny) : (m && m.marketPriceCNY != null ? fmtCNY(m.marketPriceCNY) + '/kg' : '—')) +
        (bd ? '<span class="cny-mini">' + esc(cnyFormulaCompact(bd)) + '</span>' : '') + '</td></tr>';
    }).join('');
    const risks = (scheme.risks || []).map(function (r) { return '<li class="risk">' + esc(r.text) + '</li>'; }).join('');
    const assumes = (scheme.assumptions || []).map(function (a) { return '<li class="assume">' + esc(a.label) + '：' + esc(a.note) + '</li>'; }).join('');
    const warns = (scheme.notes || []).map(function (n) { return '<li class="risk">' + esc(n.text) + '</li>'; }).join('');
    const cny = C.schemeCostRangeCNY(product, scheme, state.materials);
    return '<article class="scheme-card tier-' + scheme.tier + '">' +
      '<div class="scheme-head"><h3>' + esc(scheme.tierName) + '</h3><span class="chip ghost">' + esc(scheme.scenarioName) + '</span></div>' +
      '<div class="scheme-cost">' + (scheme.cost && scheme.cost.unit
        ? '单台成本 <b>R$ ' + scheme.cost.unit + '</b><span>毛利 ' + (scheme.cost.marginPct == null ? '—' : scheme.cost.marginPct + '%') + '</span>'
        : '成本数据缺失') + '</div>' +
      (cny ? '<div class="scheme-cny">国内材料参考 <b>' + fmtCNY(cny.low) + ' – ' + fmtCNY(cny.high) + '</b><span>' + cny.priced + '/' + cny.total + ' 件估算</span></div>' : '') +
      '<div class="indexes">' + indexBar('成本', scheme.summary.costIndex) + indexBar('重量', scheme.summary.weightIndex) +
      indexBar('质感', scheme.summary.feelIndex) + indexBar('强度', scheme.summary.strengthIndex) + '</div>' +
      '<table class="scheme-table"><thead><tr><th>部件</th><th>材料</th><th>分</th><th>参考¥</th></tr></thead><tbody>' + rows + '</tbody></table>' +
      (risks ? '<ul class="risk-list">' + risks + '</ul>' : '') +
      (warns ? '<ul class="risk-list">' + warns + '</ul>' : '') +
      (assumes ? '<details class="assume-box"><summary>设计假设（' + (scheme.assumptions || []).length + '）</summary><ul>' + assumes + '</ul></details>' : '') +
      '</article>';
  }

  function workshopPage(state, ui, id) {
    const p = getProduct(state, id);
    if (!p) return '<div class="empty big"><p>产品不存在。</p><a class="btn primary" href="#/products">回产品库</a></div>';
    const set = state.schemeSets[id];
    const matById = matMap(state.materials);
    const scenario = set ? set.scenario : 'home';
    const budget = set ? set.budget : 60;
    const active = set ? set.constraints : (p.constraints || []).filter(function (c) { return c.type === 'minCapability'; }).map(function (c) { return c.id; });

    const scenarios = C.SCENARIOS.map(function (s) {
      return '<option value="' + s.id + '"' + (s.id === scenario ? ' selected' : '') + '>' + s.name + ' — ' + s.desc + '</option>';
    }).join('');

    let swapCompare = '';
    const sw = ui && ui.schemeSwap;
    if (set && sw && sw.productId === p.id) {
      const scheme = set.schemes.filter(function (s) { return s.tier === sw.tier; })[0];
      const sp = p.components.filter(function (c) { return c.id === sw.componentId; })[0];
      if (scheme && sp) {
        const entry = (scheme.entries || []).filter(function (e) { return e.componentId === sw.componentId; })[0];
        const scenario = (C.SCENARIOS || []).filter(function (s) { return s.id === scheme.scenario; })[0];
        swapCompare = '<div class="scheme-compare panel">' + materialCompareHTML(state, sp, sw.toId, null, {
          fromId: sw.fromId,
          reqOverride: entry && entry.requirement,
          mult: scenario && scenario.mult,
          shiftSuffix: '（已生效，可撤销恢复）',
          foot: '对比基于当前需求权重与替换后的方案状态；能力分越高越能满足该维度。',
          actions: '<div class="mc-actions"><button type="button" class="btn small ghost" data-action="undo-scheme-swap">↩ 撤销替换</button></div>'
        }) + '</div>';
      }
    }
    const result = set ? '<div class="scheme-grid">' + set.schemes.map(function (s) { return schemeCard(state, p, s, matById); }).join('') + '</div>' + swapCompare :
      '<div class="empty big"><p>还没有生成方案。选好场景、预算和约束后，点「生成三档方案」。</p></div>';

    return '<div class="crumbs"><a href="#/products">产品库</a><span>/</span><a href="#/product/' + p.id + '">' + esc(p.name) + '</a><span>/</span><span>选配工坊</span></div>' +
      '<div class="page-head"><div><h1>选配工坊 · ' + esc(p.name) + '</h1>' +
      '<p class="sub">同一份 BOM，按档位（成本上限）与场景（权重偏移）生成入门/标准/旗舰三套材料方案；改材料会即时重算指数与风险。</p></div>' +
      '<div class="actions"><a class="btn" href="#/product/' + p.id + '">回拆解</a><a class="btn ghost" href="#/compare/' + p.id + '">方案对比</a><a class="btn ghost" href="#/model/' + p.id + '">产品模型</a><a class="btn" href="#/report/' + p.id + '">看报告</a></div></div>' +
      '<section class="panel controls"><div class="control-grid">' +
      '<label class="field"><span>场景</span><select id="ws-scenario">' + scenarios + '</select></label>' +
      '<label class="field"><span>成本预算 <b id="ws-budget-val">' + budget + '</b> / 100</span><input id="ws-budget" type="range" min="0" max="100" step="5" value="' + budget + '"></label>' +
      '<div class="field"><span>约束条件</span><div class="checks">' + constraintChecks(p, active) + '</div></div>' +
      '</div><div class="controls-foot"><span class="muted small">成本预算越低，非关键件越容易被换成低档材料；硬约束会在生成后校验并报风险。</span>' +
      '<button class="btn primary" data-action="gen-schemes" data-id="' + p.id + '">生成三档方案</button></div></section>' +
      result;
  }

  /* ============== 报告 ============== */
  function reportPage(state, ui, id) {
    const p = getProduct(state, id);
    if (!p) return '<div class="empty big"><p>产品不存在。</p><a class="btn primary" href="#/products">回产品库</a></div>';
    const set = state.schemeSets[id];
    if (!set) {
      return '<div class="crumbs"><a href="#/products">产品库</a><span>/</span><a href="#/product/' + p.id + '">' + esc(p.name) + '</a><span>/</span><span>报告</span></div>' +
        '<div class="empty big"><p>还没有方案可导出。先去选配工坊生成三档方案。</p><a class="btn primary" href="#/workshop/' + p.id + '">去生成方案</a></div>';
    }
    return '<div class="crumbs"><a href="#/products">产品库</a><span>/</span><a href="#/product/' + p.id + '">' + esc(p.name) + '</a><span>/</span><span>报告</span></div>' +
      '<div class="page-head"><div><h1>拆解报告 · ' + esc(p.name) + '</h1>' +
      '<p class="sub">预览与导出共用同一份 HTML；打印时只输出报告本身。导出 HTML 后可直接发给客户或存档。</p></div>' +
      '<div class="actions">' +
      '<button class="btn primary" data-action="print-report" data-id="' + p.id + '">打印 / PDF</button>' +
      '<button class="btn" data-action="export-report" data-id="' + p.id + '">导出 HTML</button>' +
      '<button class="btn" data-action="export-csv" data-id="' + p.id + '">导出 CSV</button>' +
      '<a class="btn ghost" href="#/compare/' + p.id + '">方案对比</a>' +
      '<a class="btn ghost" href="#/model/' + p.id + '">产品模型</a>' +
      '<a class="btn ghost" href="#/workshop/' + p.id + '">调整方案</a>' +
      '</div></div>' +
      '<div class="report-wrap"><iframe id="report-frame" class="report-frame" title="报告预览"></iframe></div>';
  }

  /* ============== 材料抽屉 ============== */
  function radarSvg(mat) {
    const cx = 120;
    const cy = 116;
    const R = 74;
    const ringPolys = [0.25, 0.5, 0.75, 1].map(function (f) {
      return '<polygon points="' + C.DIMS.map(function (d, i) {
        const a = (-90 + i * 45) * Math.PI / 180;
        return (cx + Math.cos(a) * R * f).toFixed(1) + ',' + (cy + Math.sin(a) * R * f).toFixed(1);
      }).join(' ') + '" fill="none" stroke="#e5e7eb" stroke-width="1"/>';
    }).join('');
    const axes = C.DIMS.map(function (d, i) {
      const a = (-90 + i * 45) * Math.PI / 180;
      return '<line x1="' + cx + '" y1="' + cy + '" x2="' + (cx + Math.cos(a) * R).toFixed(1) + '" y2="' + (cy + Math.sin(a) * R).toFixed(1) + '" stroke="#e5e7eb"/>';
    }).join('');
    const pts = C.DIMS.map(function (d, i) {
      const a = (-90 + i * 45) * Math.PI / 180;
      const r = (mat.properties[d.key] / 5) * R;
      return { x: cx + Math.cos(a) * r, y: cy + Math.sin(a) * r };
    });
    const poly = '<polygon points="' + pts.map(function (p) { return p.x.toFixed(1) + ',' + p.y.toFixed(1); }).join(' ') + '" fill="rgba(255,107,53,.18)" stroke="#ff6b35" stroke-width="2"/>';
    const dots = pts.map(function (p) { return '<circle cx="' + p.x.toFixed(1) + '" cy="' + p.y.toFixed(1) + '" r="2.6" fill="#ff6b35"/>'; }).join('');
    const labels = C.DIMS.map(function (d, i) {
      const a = (-90 + i * 45) * Math.PI / 180;
      const lx = cx + Math.cos(a) * (R + 16);
      const ly = cy + Math.sin(a) * (R + 16);
      return '<text x="' + lx.toFixed(1) + '" y="' + ly.toFixed(1) + '" text-anchor="middle" dominant-baseline="middle" font-size="9.5" fill="#6b7280">' + esc(d.label) + '</text>';
    }).join('');
    return '<svg class="radar" viewBox="0 0 240 232" role="img" aria-label="材料八维雷达图">' + ringPolys + axes + poly + dots + labels + '</svg>';
  }

  function standardsBlock(m) {
    const list = (root.TD_STANDARDS_BY_MATERIAL || {})[m.id];
    if (!list || !list.length) return '';
    const cards = list.map(function (g) {
      const props = (g.properties || []).map(function (p) {
        let range;
        if (p.typical != null) range = '典型值 ≈ ' + p.typical;
        else if (p.min != null && p.max != null) range = p.min + '–' + p.max;
        else if (p.min != null) range = '≥ ' + p.min;
        else range = '≤ ' + p.max;
        return '<div class="std-prop"><span>' + esc(p.label) + (p.condition ? '（' + esc(p.condition) + '）' : '') + '</span><b>' + esc(range + ' ' + p.unit) + '</b></div>';
      }).join('');
      const evidence = (g.evidence || []).map(function (e) {
        return '<a href="' + esc(e.url) + '" target="_blank" rel="noopener noreferrer">' + esc(e.title) + '</a>';
      }).join(' · ');
      const basisChip = g.basisLabel ? '<span class="chip ghost" title="数据依据类型">' + esc(g.basisLabel) + '</span>' : '';
      const standardLink = g.standard
        ? '<a class="chip link" href="' + esc(g.standard.openstdUrl) + '" target="_blank" rel="noopener noreferrer" title="在国家标准全文公开系统检索">' + esc(g.standard.code) + ' ↗</a>'
        : '<span class="chip ghost" title="公开物性表/供应商资料">企业物性表</span>';
      const standardMeta = g.standard
        ? esc(g.standard.title) + ' · ' + esc(g.standard.status)
        : '公开物性表（非国家标准限值）';
      return '<div class="std-item">' +
        '<div class="std-head"><b>' + esc(g.name) + '</b>' + basisChip + standardLink + '</div>' +
        '<div class="std-meta">' + standardMeta + (g.condition ? ' · ' + esc(g.condition) : '') + '</div>' +
        '<div class="std-props">' + props + '</div>' +
        (g.note ? '<p class="muted small std-note">' + esc(g.note) + '</p>' : '') +
        (evidence ? '<div class="std-evidence">依据：' + evidence + '</div>' : '') +
        '</div>';
    }).join('');
    const meta = root.TD_STANDARDS && root.TD_STANDARDS.meta;
    return '<h4>牌号与力学性能<span class="muted small">（国家标准 / 公开解读 / 行业资料）</span></h4><div class="std-list">' + cards + '</div>' +
      (meta && meta.disclaimer ? '<p class="muted small std-disclaimer">' + esc(meta.disclaimer) + '</p>' : '');
  }

  /* 拆解图部件材料抽屉：带入部件上下文时，展示换材对比与候选材料 */
  function drawerCompareHTML(state, ctx, m) {
    if (!ctx || !ctx.partId) return '';
    const product = state.products.filter(function (p) { return p.id === ctx.productId; })[0];
    const part = product && (product.components || []).filter(function (c) { return c.id === ctx.partId; })[0];
    if (!part) return '';
    const req = C.normalizeRequirement(part.requirement, part.role);
    const cands = C.rankMaterials(C.candidateMaterials(state.materials, part).filter(function (c) { return c.id !== m.id; }), req, null).slice(0, 6);
    const candBtns = cands.map(function (a) {
      return '<button type="button" class="alt" data-action="open-material" data-id="' + esc(a.material.id) + '" data-part="' + esc(part.id) + '" title="点击对比：' + esc(a.material.name) + '">' +
        (window.TDModel ? window.TDModel.swatchSVG(a.material, 18) : '') +
        '<span>' + esc(a.material.name) + '</span><b>' + a.score + '</b></button>';
    }).join('');
    const undo = ctx.undo && ctx.undo.partId === part.id ? ctx.undo : null;
    let actions = '';
    if (part.materialId && m.id !== part.materialId) {
      actions = '<div class="mc-actions"><button type="button" class="btn small primary" data-action="diagram-apply-material" data-id="' + esc(m.id) + '" data-part="' + esc(part.id) + '">应用替换到该部件</button>' +
        '<button type="button" class="btn small ghost" data-action="diagram-open-part" data-id="' + esc(part.id) + '">在结构拆解中编辑</button></div>';
    } else if (undo && undo.fromId && part.materialId === m.id) {
      actions = '<div class="mc-actions"><button type="button" class="btn small ghost" data-action="undo-diagram-material" data-part="' + esc(part.id) + '">↩ 撤销替换，恢复 ' + esc(materialName(state, undo.fromId)) + '</button></div>';
    } else {
      actions = '<div class="mc-actions"><button type="button" class="btn small ghost" data-action="diagram-open-part" data-id="' + esc(part.id) + '">在结构拆解中编辑</button></div>';
    }
    return '<div class="drawer-compare">' +
      (candBtns ? '<div class="dc-cands"><span class="lbl">候选材料（点击对比）</span><div class="alts">' + candBtns + '</div></div>' : '') +
      materialCompareHTML(state, part, m.id, null, {
        title: '换材对比 · ' + part.name,
        fromId: part.materialId || '',
        shiftSuffix: '；点「应用替换到该部件」后立即更新拆解图。',
        singleFoot: '点上方候选材料开始对比：并排查看优缺点、匹配分变化与 8 维能力差；应用后立即更新拆解图。',
        actions: actions
      }) + '</div>';
  }

  function materialDrawer(state, m, ctx) {
    if (!m) return '';
    const bars = C.DIMS.map(function (d) {
      return '<div class="bar-row"><span>' + d.label + '</span><div class="bar"><i style="width:' + (m.properties[d.key] / 5 * 100) + '%"></i></div><b>' + m.properties[d.key] + '</b></div>';
    }).join('');
    const subs = (m.subs || []).map(function (id) {
      return '<button class="chip link" data-action="open-material" data-id="' + id + '">' + esc(materialName(state, id)) + '</button>';
    }).join('');
    return '<div class="drawer-head"><div class="drawer-title"><span class="mat-swatch-big">' + (window.TDModel ? window.TDModel.swatchSVG(m, 44) : '') + '</span>' +
      '<div><span class="chip cat">' + esc(m.family) + '</span><h2>' + esc(m.name) + '</h2></div></div>' +
      '<button class="icon-btn" data-action="close-drawer" aria-label="关闭">✕</button></div>' +
      '<div class="drawer-body">' + drawerCompareHTML(state, ctx, m) + '<div class="radar-wrap">' + radarSvg(m) + '</div>' +
      '<div class="meta-chips"><span class="chip ghost">成本档：' + C.COST_TIER_LABEL[m.costTier] + '</span><span class="chip ghost">重量感：' + esc(m.weightFeel) + '</span>' +
      '<span class="chip price">市面参考：' + (m.marketPriceCNY != null ? fmtCNY(m.marketPriceCNY) + '/kg' : '—') + '</span></div>' +
      '<p class="muted small price-note">市面参考价：国内公开市价估算（2026，人民币/千克，批量采购示意，不含加工、运费、税费），仅作对比参考。</p>' +
      '<div class="bars">' + bars + '</div>' +
      standardsBlock(m) +
      '<div class="two-col"><div><h4>优点</h4><ul>' + (m.pros || []).map(function (s) { return '<li>' + esc(s) + '</li>'; }).join('') + '</ul></div>' +
      '<div><h4>风险</h4><ul>' + (m.cons || []).map(function (s) { return '<li>' + esc(s) + '</li>'; }).join('') + '</ul></div></div>' +
      '<h4>工艺</h4><p class="muted small">' + (m.processes || []).map(esc).join('、') + '</p>' +
      '<h4>典型用途</h4><p class="muted small">' + (m.uses || []).map(esc).join('、') + '</p>' +
      '<h4>替代材料</h4><div class="chips">' + (subs || '<span class="muted small">—</span>') + '</div>' +
      '<h4>合规提示</h4><p class="muted small">' + esc(m.compliance || '—') + '</p>' +
      '</div>';
  }

  /* ============== 弹窗 ============== */
  function productModal(state, product) {
    const cats = root.TD_SEED.categories;
    const catOpts = cats.map(function (c) {
      return '<option value="' + c.id + '"' + (product && product.category === c.id ? ' selected' : '') + '>' + c.name + '</option>';
    }).join('');
    const v = product || {};
    return '<div class="modal-head"><h2>' + (product ? '编辑产品' : '新增产品') + '</h2><button class="icon-btn" data-action="close-modal">✕</button></div>' +
      '<form class="form" data-form="product">' +
      '<label class="field"><span>产品名称</span><input id="m-name" required value="' + esc(v.name || '') + '" placeholder="例如：折叠走步机 WP-300"></label>' +
      '<div class="field-row"><label class="field"><span>品牌</span><input id="m-brand" value="' + esc(v.brand || '') + '"></label>' +
      '<label class="field"><span>品类</span><select id="m-category">' + catOpts + '</select></label></div>' +
      '<div class="field-row"><label class="field"><span>子品类</span><input id="m-sub" value="' + esc(v.subCategory || '') + '" placeholder="走步机 / 动感单车 / 铁架床"></label>' +
      '<label class="field"><span>价格带</span><input id="m-price" value="' + esc(v.priceBand || '') + '" placeholder="R$ xxx – xxx"></label></div>' +
      '<label class="field"><span>一句话定位</span><input id="m-position" value="' + esc(v.positioning || '') + '"></label>' +
      '<label class="field"><span>目标用户</span><input id="m-target" value="' + esc(v.targetUser || '') + '"></label>' +
      '<label class="field"><span>竞品（逗号分隔）</span><input id="m-competitors" value="' + esc((v.competitors || []).join('，')) + '"></label>' +
      '<div class="form-actions"><button type="button" class="btn primary" data-action="save-product" data-id="' + esc(v.id || '') + '">保存</button>' +
      '<button type="button" class="btn" data-action="close-modal">取消</button></div></form>';
  }

  function partModal(state, parent, ui) {
    const roleOpts = root.TD_SEED.roles.map(function (r) {
      return '<option value="' + r + '">' + r + '</option>';
    }).join('');
    const defaultRole = root.TD_SEED.roles[0] || '结构件';
    const npScaffold = { role: defaultRole, requirement: C.ROLE_PROFILES[defaultRole], materialId: '' };
    return '<div class="modal-head"><h2>新增子配件</h2><button class="icon-btn" data-action="close-modal">✕</button></div>' +
      '<form class="form" data-form="part-new">' +
      '<p class="muted small">加到：' + esc(parent ? parent.name : '顶层') + '</p>' +
      '<label class="field"><span>名称</span><input id="np-name" required placeholder="例如：防滑脚垫"></label>' +
      '<div class="field-row"><label class="field"><span>角色</span><select id="np-role">' + roleOpts + '</select></label>' +
      '<label class="field"><span>数量</span><input id="np-qty" type="number" min="1" value="1"></label></div>' +
      '<label class="field"><span>重要度</span><select id="np-imp">' +
      '<option value="1">1 · 边缘</option><option value="2">2 · 次要</option><option value="3" selected>3 · 一般</option><option value="4">4 · 重要</option><option value="5">5 · 核心</option></select></label>' +
      '<label class="field"><span>初始材料（可稍后改）</span><select id="np-material"><option value="">暂不绑定</option>' + materialOptions(state.materials, '') + '</select></label>' +
      '<div id="np-compare" aria-live="polite">' + materialCompareHTML(state, npScaffold, '', null, {
        title: '材料预览',
        fromId: '',
        emptyNote: '选择初始材料后显示优缺点与 8 维能力',
        singleFoot: '选择另一种材料可对比替换差异；添加后可在部件详情里继续替换对比。'
      }) + '</div>' +
      '<div class="form-actions"><button type="button" class="btn primary" data-action="save-new-part" data-parent="' + esc(parent ? parent.id : '') + '">添加</button>' +
      '<button type="button" class="btn" data-action="close-modal">取消</button></div></form>';
  }

  /* ============== 方案对比 ============== */
  function comparePage(state, ui, id) {
    const p = getProduct(state, id);
    if (!p) return '<div class="empty big"><p>产品不存在。</p><a class="btn primary" href="#/products">回产品库</a></div>';
    const crumbs = '<div class="crumbs"><a href="#/products">产品库</a><span>/</span><a href="#/product/' + p.id + '">' + esc(p.name) + '</a><span>/</span><span>方案对比</span></div>';
    const set = state.schemeSets[id];
    if (!set) {
      return crumbs + '<div class="empty big"><p>还没有方案可对比。先去选配工坊生成三档方案。</p><a class="btn primary" href="#/workshop/' + p.id + '">去生成方案</a></div>';
    }
    const matById = matMap(state.materials);
    const schemes = set.schemes || [];
    const base = schemes[0];
    const parts = p.components.filter(function (c) { return c.kind === 'part'; });
    const baseMat = function (componentId) {
      const e = (base.entries || []).filter(function (x) { return x.componentId === componentId; })[0];
      return e ? e.materialId : '';
    };
    const head = '<tr><th>部件</th>' + schemes.map(function (s) { return '<th>' + esc(s.tierName) + '</th>'; }).join('') + '</tr>';
    const rows = parts.map(function (part) {
      const bm = baseMat(part.id);
      const cells = schemes.map(function (s) {
        const e = (s.entries || []).filter(function (x) { return x.componentId === part.id; })[0];
        if (!e) return '<td class="cmp-empty">—</td>';
        const m = matById[e.materialId];
        const diff = s !== base && e.materialId !== bm;
        const cny = m ? C.partCostCNY(part, m) : null;
        const bd = cnyBreakdownOf(part, m);
        return '<td class="cmp-cell' + (diff ? ' diff' : '') + '"><span class="cmp-inner"><span class="cmp-mat">' + esc(m ? m.name : e.materialId) + '</span>' + scoreChip(e.score) + '</span>' +
          (cny != null ? '<span class="cmp-price" title="' + esc(cnyBreakdownTitle(part, m)) + '">' + fmtCNY(cny) + '/件</span>' : (m && m.marketPriceCNY != null ? '<span class="cmp-price">' + fmtCNY(m.marketPriceCNY) + '/kg</span>' : '')) +
          (bd && cny != null ? '<span class="cmp-bd">' + esc(cnyFormulaCompact(bd)) + '</span>' : '') + '</td>';
      }).join('');
      return '<tr><td class="cmp-part">' + esc(part.name) + '</td>' + cells + '</tr>';
    }).join('');
    const row = function (label, fn) {
      return '<tr class="totals-row"><td>' + label + '</td>' + schemes.map(fn).join('') + '</tr>';
    };
    const totals = row('单台成本', function (s) { return '<td>' + (s.cost && s.cost.unit ? 'R$ ' + s.cost.unit : '—') + '</td>'; }) +
      row('国内材料参考（¥）', function (s) {
        let sum = 0;
        let any = false;
        (s.entries || []).forEach(function (e) {
          const part = p.components.filter(function (c) { return c.id === e.componentId; })[0];
          const m = matById[e.materialId];
          const v = part && m ? C.partCostCNY(part, m) : null;
          if (v != null) { sum += v; any = true; }
        });
        return '<td>' + (any ? fmtCNY(Math.round(sum * 10) / 10) : '—') + '</td>';
      }) +
      row('毛利率', function (s) { return '<td>' + (s.cost && s.cost.marginPct != null ? s.cost.marginPct + '%' : '—') + '</td>'; }) +
      row('净重', function (s) { return '<td>' + (s.cost ? s.cost.weightKg + ' kg' : '—') + '</td>'; }) +
      row('风险项', function (s) { return '<td>' + (s.risks || []).length + '</td>'; });
    const stdScheme = schemes.filter(function (s) { return s.tier === 'standard'; })[0] || schemes[0];
    const chRows = C.channelRows([p], C.normalizeSettings(state.settings), function () { return stdScheme.cost.unit; });
    const chBlock = chRows.length ? '<section class="panel channel-summary"><h3>渠道毛利（按人民币汇总后折 BRL；出厂价优先，未填用标准档材料成本）</h3>' +
      '<div class="table-wrap"><table class="data-table"><thead><tr><th>渠道</th><th>售价</th><th>佣金+服务费</th><th>广告售后 10%</th><th>物流成本</th><th>成本</th><th>毛利</th><th>毛利率</th></tr></thead><tbody>' +
      chRows.map(function (r) {
        return '<tr><td><b>' + esc((r.channel.country || '') + ' · ' + (r.channel.platform || '') + ' · ' + (r.channel.name || '')) + '</b></td>' +
          '<td class="num">R$ ' + fmtNum(r.priceBRL) + '</td>' +
          '<td class="num">R$ ' + fmtNum(r.commissionBRL + r.fixedBRL) + '</td>' +
          '<td class="num">R$ ' + fmtNum(r.adBRL) + '</td>' +
          '<td class="num">R$ ' + fmtNum(r.logisticsBRL) + '<div class="muted small">' + (r.logisticsSource === 'warehouse' ? '到仓成本（不扣出厂价）' : (r.logisticsSource === 'freight' ? '海运费（扣出厂价）' : '未填')) + '</div></td>' +
          '<td class="num">R$ ' + fmtNum(r.costBRL) + '</td>' +
          '<td class="num">' + (r.profitBRL == null ? '—' : 'R$ ' + fmtNum(r.profitBRL)) + '</td>' +
          '<td class="num"><span class="score-chip ' + channelMarginClass(r) + '">' + (r.marginPct == null || Math.abs(r.marginPct) > 999 ? '—' : r.marginPct + '%') + '</span></td></tr>';
      }).join('') + '</tbody></table></div></section>' : '';
    return crumbs +
      '<div class="page-head"><div><h1>方案对比 · ' + esc(p.name) + '</h1>' +
      '<p class="sub">逐件看三档方案的选材与匹配分差异；橙色 = 与「' + esc(base.tierName) + '」不同。成本 = 材料单价 × 件重 × 数量，含 1.4 制造系数。</p></div>' +
      '<div class="actions"><a class="btn" href="#/workshop/' + p.id + '">回工坊</a><a class="btn ghost" href="#/vs/' + p.category + '">竞品模块对比</a><a class="btn ghost" href="#/model/' + p.id + '">产品模型</a><a class="btn" href="#/report/' + p.id + '">看报告</a></div></div>' +
      '<div class="panel compare-wrap"><table class="compare-table"><thead>' + head + '</thead><tbody>' + rows + totals + '</tbody></table></div>' + chBlock;
  }

  /* ============== BOM 导入 ============== */
  const CONF_LABEL = { high: '高置信', medium: '中置信', low: '低置信', none: '未匹配' };
  const CONF_CLASS = { high: 'ok', medium: 'warn', low: 'warn', none: 'bad' };

  function importMaterialOptions(materials, selectedId) {
    const fams = {};
    (materials || []).forEach(function (m) { (fams[m.family] = fams[m.family] || []).push(m); });
    let out = '<option value="">未匹配 / 暂不绑定</option>';
    Object.keys(fams).forEach(function (f) {
      out += '<optgroup label="' + esc(f) + '">' + fams[f].map(function (m) {
        return '<option value="' + m.id + '"' + (m.id === selectedId ? ' selected' : '') + '>' + esc(m.name) + '</option>';
      }).join('') + '</optgroup>';
    });
    return out;
  }

  function importPage(state, ui, plan) {
    const crumbs = '<div class="crumbs"><a href="#/products">产品库</a><span>/</span><span>导入 BOM</span></div>';
    if (!plan) {
      return crumbs +
        '<div class="page-head"><div><h1>导入 BOM</h1>' +
        '<p class="sub">支持 Excel（.xlsx）与 CSV。先预览校验、逐件确认材料匹配，再写入产品库；导入后会按「件重（kg）」自动估算单台成本。</p></div>' +
        '<div class="actions"><button class="btn ghost" data-action="download-template">下载 CSV 模板</button><a class="btn" href="#/products">回产品库</a></div></div>' +
        '<section class="panel import-drop" id="import-drop">' +
        '<div class="drop-icon">⇪</div><h3>把 BOM 文件拖进来，或选择文件</h3>' +
        '<p class="muted small">推荐列：分组、部件名称、角色、数量、重要度、材料、件重(kg)、备注。材料可写「Q235 冷轧钢管」「冷轧钢」等名称或别名，系统自动匹配。</p>' +
        '<div class="actions"><button class="btn primary" data-action="import-bom">选择文件</button></div>' +
        '<input id="bom-import" type="file" accept=".csv,.xlsx,text/csv,application/vnd.openxmlformats-officedocument.spreadsheetml.sheet" hidden>' +
        '</section>';
    }

    const matById = matMap(state.materials);
    const confirmed = plan.rows.filter(function (r) { return r.confirmed; }).length;
    const rows = plan.rows.map(function (r, i) {
      const m = matById[r.matchedId];
      let score = '—';
      if (m) score = C.scoreMaterial(C.normalizeRequirement(null, r.role), m.properties, null).score;
      let cost = '—';
      if (m && r.weightKg != null && m.pricePerKg) cost = 'R$ ' + Math.round(m.pricePerKg * r.weightKg * 1.4 * r.qty);
      const bd = m && r.weightKg != null ? cnyBreakdownOf({ weightKg: r.weightKg, qty: r.qty, role: r.role }, m) : null;
      const errClass = r.errors.length ? ' has-error' : '';
      return '<tr class="' + errClass.trim() + '">' +
        '<td class="muted small">' + r.line + '</td>' +
        '<td>' + esc(r.group) + '</td>' +
        '<td><b>' + esc(r.name || '（空）') + '</b>' + (r.note ? '<div class="muted small">' + esc(r.note) + '</div>' : '') + (r.errors.length ? '<div class="row-error">' + esc(r.errors.join('；')) + '</div>' : '') + '</td>' +
        '<td>' + esc(r.role) + (r.roleInferred ? ' <i class="tag">推断</i>' : '') + '</td>' +
        '<td>' + r.qty + '</td>' +
        '<td><select class="inline-select import-select" data-action="import-material" data-row="' + i + '">' + importMaterialOptions(state.materials, r.matchedId) + '</select>' +
        (r.reason ? '<div class="muted small" title="' + esc(r.reason) + '">' + esc(r.reason) + '</div>' : '') + '</td>' +
        '<td>' + score + '</td>' +
        '<td>' + (r.weightKg != null ? r.weightKg : '—') + '</td>' +
        '<td>' + cost + (bd ? '<div class="muted small" title="' + esc(cnyBreakdownTitle({ weightKg: r.weightKg, qty: r.qty, role: r.role }, m)) + '">' + fmtCNY(bd.cost) + ' · ' + esc(cnyFormulaCompact(bd)) + '</div>' : '') + '</td>' +
        '<td><span class="score-chip ' + (CONF_CLASS[r.confidence] || '') + '">' + (CONF_LABEL[r.confidence] || '') + '</span></td>' +
        '<td><input type="checkbox" class="import-check" data-action="import-confirm" data-row="' + i + '"' + (r.confirmed ? ' checked' : '') + '></td>' +
        '</tr>';
    }).join('');

    const errorList = plan.errors.length ? '<ul class="risk-list">' + plan.errors.map(function (e) { return '<li class="risk">' + esc(e) + '</li>'; }).join('') + '</ul>' : '';
    const canCommit = plan.rows.length > 0 && plan.rows.every(function (r) { return r.confirmed && !r.errors.length && r.matchedId; });

    return crumbs +
      '<div class="page-head"><div><h1>导入预览</h1>' +
      '<p class="sub">共 ' + plan.stats.total + ' 行 · 已匹配 ' + plan.stats.matched + ' 行 · 已确认 ' + confirmed + ' 行。逐行核对材料匹配，勾选「确认」后再导入；未匹配行请手动选择材料。</p></div>' +
      '<div class="actions"><button class="btn ghost" data-action="import-reset">重新选择文件</button></div></div>' +
      '<section class="panel import-meta"><div class="control-grid">' +
      '<label class="field"><span>新产品名称</span><input id="imp-name" value="' + esc(plan.fileName || '导入的产品') + '"></label>' +
      '<label class="field"><span>品类</span><select id="imp-category">' + root.TD_SEED.categories.map(function (c) { return '<option value="' + c.id + '">' + esc(c.name) + '</option>'; }).join('') + '</select></label>' +
      '<label class="field"><span>价格带（用于毛利率）</span><input id="imp-price" placeholder="例如 R$ 899 – 1,299"></label>' +
      '</div></section>' +
      errorList +
      '<section class="panel import-table-wrap"><table class="data-table import-table"><thead><tr>' +
      '<th>行</th><th>分组</th><th>部件</th><th>角色</th><th>数量</th><th>材料匹配</th><th>分</th><th>件重 kg</th><th>成本</th><th>置信</th><th>确认</th>' +
      '</tr></thead><tbody>' + rows + '</tbody></table></section>' +
      (function () {
        const sw = ui && ui.importSwap;
        if (!sw || !plan.rows[sw.row]) return '';
        const row = plan.rows[sw.row];
        if (row.matchedId !== sw.toId) return '';
        return '<div class="import-compare">' + materialCompareHTML(state, {
          role: row.role,
          requirement: C.ROLE_PROFILES[row.role],
          materialId: sw.fromId
        }, sw.toId, null, {
          fromId: sw.fromId,
          emptyNote: '导入行之前没有匹配材料',
          shiftSuffix: '（已应用到导入行，可撤销恢复）',
          foot: '对比基于该部件角色默认需求权重；确认导入前可撤销。',
          singleFoot: sw.toId
            ? '导入行当前材料未变化；重新选择材料即可对比，或点「撤销替换」恢复上次匹配。'
            : '导入行的材料匹配已清空；点「撤销替换」可恢复原匹配。',
          actions: '<div class="mc-actions"><button type="button" class="btn small ghost" data-action="undo-import-swap">↩ ' + (sw.fromId ? '撤销替换' : '撤销选择') + '</button></div>'
        }) + '</div>';
      })() +
      '<div class="import-foot"><span class="muted small">已确认 ' + confirmed + ' / ' + plan.stats.total + '；勾选即视为「材料匹配正确、可落库」。</span>' +
      '<div class="actions"><button class="btn ghost" data-action="import-confirm-all">全部确认（有匹配的行）</button>' +
      '<button class="btn primary" data-action="import-commit"' + (canCommit ? '' : ' disabled') + '>确认导入</button></div></div>';
  }

  /* ============== 产品模型 ============== */
  function modelPage(state, ui, id) {
    const p = getProduct(state, id);
    const crumb = '<div class="crumbs"><a href="#/products">产品库</a><span>/</span><a href="#/product/' + (p ? p.id : '') + '">' + esc(p ? p.name : '') + '</a><span>/</span><span>产品模型</span></div>';
    if (!p) return '<div class="empty big"><p>产品不存在。</p><a class="btn primary" href="#/products">回产品库</a></div>';
    const set = state.schemeSets[id];
    if (!set || !set.schemes || !set.schemes.length) {
      return crumb + '<div class="empty big"><p>还没有方案可生成模型。先去选配工坊生成三档方案。</p><a class="btn primary" href="#/workshop/' + p.id + '">去生成方案</a></div>';
    }
    const tiers = set.schemes.map(function (s) { return s.tier; });
    const tier = tiers.indexOf(ui.modelTier) >= 0 ? ui.modelTier : (tiers.indexOf('standard') >= 0 ? 'standard' : tiers[0]);
    const scheme = set.schemes.filter(function (s) { return s.tier === tier; })[0];
    const base = set.schemes[0];
    const svg = window.TDModel.productModelSVG(p, scheme, state.materials, {
      baseScheme: tier === 'entry' ? null : base,
      showDiff: tier !== 'entry'
    });
    const tabs = set.schemes.map(function (s) {
      return '<button class="chip filter ' + (s.tier === tier ? 'on' : '') + '" data-action="model-tier" data-tier="' + s.tier + '">' + esc(s.tierName) + '</button>';
    }).join('');
    const channels = Array.isArray(p.channels) ? p.channels : [];
    const selCh = channels.filter(function (c) { return c.id === ui.modelChannel; })[0] || channels[0] || null;
    const chCost = selCh ? C.channelCost(p, selCh, state.settings, scheme.cost.unit) : null;
    const chBar = channels.length ? '<div class="model-channel-bar"><label class="field"><span>渠道</span><select data-action="model-channel" id="md-channel">' +
      channels.map(function (c) {
        return '<option value="' + esc(c.id) + '"' + (selCh && c.id === selCh.id ? ' selected' : '') + '>' + esc((c.country || '') + ' · ' + (c.platform || '') + ' · ' + (c.name || '')) + '</option>';
      }).join('') + '</select></label>' +
      (chCost ? '<span class="muted">售价 R$ ' + Math.round(chCost.priceBRL) + ' · 毛利 R$ ' + Math.round(chCost.margin) + '（' + (chCost.marginPct == null ? '—' : chCost.marginPct) + '%）</span>' : '<span class="muted small">该渠道还没填售价</span>') +
      '<span class="muted small">出厂价优先，未填用本档材料成本</span></div>' : '';
    return crumb +
      '<div class="page-head"><div><h1>产品模型 · ' + esc(p.name) + '</h1>' +
      '<p class="sub">按分组还原整机：每个方块是一个部件，颜色取自材料示例图；橙框 = 与入门档选材不同。切换档位看整机材料配置的变化。</p></div>' +
      '<div class="actions"><a class="btn" href="#/compare/' + p.id + '">逐件对比</a><a class="btn ghost" href="#/workshop/' + p.id + '">调整方案</a><a class="btn" href="#/report/' + p.id + '">看报告</a></div></div>' +
      '<div class="model-toolbar">' + tabs + '</div>' + chBar +
      (p.image ? '<div class="model-hero"><img src="' + esc(p.image) + '" alt="' + esc(p.name) + '"></div>' : '') +
      '<section class="panel model-panel"><div class="model-canvas">' + svg + '</div><aside class="model-legend">' + window.TDModel.familyLegend() + '</aside></section>';
  }

  /* ============== 渠道售价 / 出厂价 / 海运费 ============== */
  function standardCost(state, product) {
    const set = state.schemeSets && state.schemeSets[product.id];
    if (set && Array.isArray(set.schemes)) {
      const s = set.schemes.filter(function (x) { return x.tier === 'standard'; })[0];
      if (s && s.cost) return s.cost.unit;
    }
    if (!state.materials || !state.materials.length) return 0;
    const gen = C.generateSchemeSet(product, state.materials, { scenario: 'home', budget: 60, constraints: [] });
    const s = gen.schemes.filter(function (x) { return x.tier === 'standard'; })[0];
    return s && s.cost ? s.cost.unit : 0;
  }

  function currencyOptions(sel) {
    return C.CURRENCIES.map(function (c) {
      return '<option value="' + c + '"' + (c === (sel || 'BRL') ? ' selected' : '') + '>' + c + '</option>';
    }).join('');
  }

  function platformOptions(sel) {
    const opts = (C.CHANNEL_PRESETS || []).map(function (preset) {
      return '<option value="' + esc(preset.platform) + '"' + (preset.platform === sel ? ' selected' : '') + '>' + esc(preset.platform) + '</option>';
    }).join('');
    return opts + '<option value="自定义"' + (sel === '自定义' ? ' selected' : '') + '>自定义</option>';
  }

  function channelMarginClass(cost) {
    if (!cost || cost.marginPct == null) return 'na';
    return cost.marginPct >= 25 ? 'good' : cost.marginPct >= 10 ? 'ok' : cost.marginPct >= 0 ? 'warn' : 'bad';
  }

  function fmtNum(n) {
    return Number(n || 0).toLocaleString('en-US', { maximumFractionDigits: 0 });
  }

  function fmtCNY(n) {
    if (n == null || !isFinite(Number(n))) return '—';
    const v = Math.round(Number(n) * 10) / 10;
    return '¥' + v.toLocaleString('zh-CN', { maximumFractionDigits: 1, minimumFractionDigits: 0 });
  }

  function fmtWeight(n) {
    if (n == null || !isFinite(Number(n))) return '—';
    const v = Math.round(Number(n) * 100) / 100;
    return v.toLocaleString('zh-CN', { maximumFractionDigits: 2, minimumFractionDigits: 0 }) + ' kg';
  }

  function fmtUnitCNY(n) {
    if (n == null || !isFinite(Number(n))) return '—';
    const v = Math.round(Number(n) * 100) / 100;
    return '¥' + v.toLocaleString('zh-CN', { maximumFractionDigits: 2, minimumFractionDigits: 0 });
  }

  function cnyBreakdownOf(part, mat) {
    return mat && C.partCostCNYBreakdown ? C.partCostCNYBreakdown(part, mat) : null;
  }

  function cnyFormulaShort(bd) {
    if (!bd) return '';
    return fmtWeight(bd.weightKg) + ' × ' + bd.qty + ' 件 × ' + fmtUnitCNY(bd.unitPrice) + '/kg × ' + bd.processMultiplier + ' = ' + fmtCNY(bd.cost);
  }

  function cnyFormulaCompact(bd) {
    if (!bd) return '';
    return fmtWeight(bd.weightKg).replace(' kg', 'kg') + ' × ' + bd.qty + ' 件 × ' + fmtUnitCNY(bd.unitPrice) + '/kg × ' + bd.processMultiplier;
  }

  function cnyBreakdownTitle(part, mat) {
    const bd = cnyBreakdownOf(part, mat);
    return bd ? '人民币明细：' + cnyFormulaShort(bd) + '（国内市面参考，含 ' + bd.processMultiplier + ' 制造系数）' : '';
  }

  function cnyBreakdownHTML(part, mat) {
    const bd = cnyBreakdownOf(part, mat);
    if (!bd) return '';
    return '<div class="cny-breakdown">' +
      '<div class="cny-bd-head"><b>人民币参考价明细</b><span>国内市面参考 · 含 ' + bd.processMultiplier + ' 制造系数</span></div>' +
      '<div class="cny-bd-grid">' +
        '<div><i>件重</i><b>' + fmtWeight(bd.weightKg) + '</b></div>' +
        '<div><i>数量</i><b>' + bd.qty + ' 件</b></div>' +
        '<div><i>材料单价</i><b>' + fmtUnitCNY(bd.unitPrice) + '/kg</b></div>' +
        '<div><i>工艺系数</i><b>' + bd.processMultiplier + '</b></div>' +
      '</div>' +
      '<div class="cny-bd-formula">' + fmtWeight(bd.weightKg) + ' × ' + bd.qty + ' 件 × ' + fmtUnitCNY(bd.unitPrice) + '/kg × ' + bd.processMultiplier + ' = <strong>' + fmtCNY(bd.cost) + '</strong></div>' +
      '<div class="cny-bd-sub">材料费 ' + fmtCNY(bd.materialCostCNY) + '（' + fmtWeight(bd.totalWeightKg) + ' × ' + fmtUnitCNY(bd.unitPrice) + '/kg）</div>' +
      '</div>';
  }

  function presetChannels() {
    return (C.CHANNEL_PRESETS || []).map(function (preset) {
      return { preset: preset.key, country: preset.country, platform: preset.platform, name: preset.name, currency: preset.currency, price: '', freightCNY: 0, warehouseCostCNY: 0, warehouseCurrency: 'CNY' };
    });
  }

  function feeText(cost) {
    if (!cost || cost.feeLabel == null) return '—';
    return cost.feeLabel;
  }

  function channelPanel(state, p) {
    const settings = C.normalizeSettings(state.settings);
    const base = standardCost(state, p);
    const channels = Array.isArray(p.channels) && p.channels.length ? p.channels : presetChannels();
    const rows = channels.map(function (ch, i) {
      const cost = C.channelCost(p, ch, settings, base);
      const priced = Number(ch.price) > 0;
      return '<tr>' +
        '<td><select class="cell-input" data-ch="' + i + '" data-field="platform">' + platformOptions(ch.platform) + '</select></td>' +
        '<td><input class="cell-input" data-ch="' + i + '" data-field="name" value="' + esc(ch.name || '') + '"></td>' +
        '<td><select class="cell-input" data-ch="' + i + '" data-field="currency">' + currencyOptions(ch.currency) + '</select></td>' +
        '<td><input class="cell-input num" data-ch="' + i + '" data-field="price" type="number" min="0" step="0.01" value="' + (ch.price == null ? '' : ch.price) + '" placeholder="填售价"></td>' +
        '<td class="fee-cell"><div>' + (priced ? feeText(cost) : '填售价后自动套用') + '</div><div class="muted small">' + (priced ? '佣金 R$ ' + cost.commissionBRL + ' + 服务费 R$ ' + cost.fixedBRL : '') + '</div></td>' +
        '<td><input class="cell-input num" data-ch="' + i + '" data-field="freightCNY" type="number" min="0" step="0.01" value="' + (ch.freightCNY == null ? '' : ch.freightCNY) + '" placeholder="0"></td>' +
        '<td><div class="inline-field warehouse-cell"><input class="cell-input num" data-ch="' + i + '" data-field="warehouseCostCNY" type="number" min="0" step="0.01" value="' + (ch.warehouseCostCNY == null ? '' : ch.warehouseCostCNY) + '" placeholder="0" title="到仓成本金额（按右侧币种填写）">' +
        '<select class="cell-input" data-ch="' + i + '" data-field="warehouseCurrency" title="到仓成本币种">' + currencyOptions(ch.warehouseCurrency || 'CNY') + '</select></div></td>' +
        '<td class="num" title="广告与售后：售价 × 10%">' + (priced ? 'R$ ' + fmtNum(cost.adBRL) : '—') + '</td>' +
        '<td class="num"><span class="score-chip ' + channelMarginClass(cost) + '">' + (priced && cost.marginPct != null && Math.abs(cost.marginPct) <= 999 ? cost.marginPct + '%' : '—') + '</span><div class="muted small" title="' + (priced ? '毛利 R$ ' + fmtNum(cost.profitBRL) : '待填售价') + (cost.logisticsSource === 'warehouse' ? ' · 用到仓成本（不扣出厂价）' : (cost.logisticsSource === 'freight' ? ' · 用海运费（扣出厂价）' : ' · 未填物流')) + '">' + (priced ? 'R$ ' + fmtNum(cost.profitBRL) : '待填售价') + (cost.logisticsSource === 'warehouse' ? ' · 用到仓成本（不扣出厂价）' : (cost.logisticsSource === 'freight' ? ' · 用海运费（扣出厂价）' : ' · 未填物流')) + '</div></td>' +
        '<td><button class="btn small ghost danger" data-action="del-channel" data-index="' + i + '">删</button></td>' +
        '</tr>';
    }).join('');

    return '<section class="panel channel-panel">' +
      '<div class="panel-head"><h3>售价与渠道</h3><span class="muted small">佣金/服务费按平台售价区间自动套用（BRL）；成本与毛利按人民币汇总后折算雷亚尔</span></div>' +
      '<div class="cost-grid">' +
      '<label class="field"><span>出厂价（人民币/台）</span><input id="co-factory" type="number" min="0" step="0.01" value="' + (p.factoryPriceCNY || p.factoryPrice || '') + '" placeholder="未填则用材料成本（折人民币）"></label>' +
      '<div class="cost-actions"><button class="btn" data-action="add-channel">+ 新增渠道</button><button class="btn primary" data-action="save-cost" data-id="' + p.id + '">保存</button></div>' +
      '</div>' +
      '<div class="table-wrap"><table class="data-table channel-table"><thead><tr><th>平台</th><th>渠道名</th><th>币种</th><th>售价</th><th>佣金 + 服务费</th><th>海运费(¥)</th><th>到仓成本（含币种）</th><th>广告售后 10%</th><th>毛利</th><th></th></tr></thead><tbody>' + rows + '</tbody></table></div>' +
      '<p class="muted small">毛利 = 售价 − 佣金 − 服务费 − 广告售后 − 物流成本，再视口径扣出厂价：<b>填了海运费</b> → 扣出厂价 + 海运费；<b>只填到仓成本</b> → 不扣出厂价（到仓成本已含出厂价与物流）；<b>两者都填</b> → 以海运费为准，到仓成本忽略。到仓成本可按 CNY / USD / BRL 等币种填写，按实时汇率折人民币。费率表见「渠道毛利」页。</p>' +
      '</section>';
  }

  function channelsPage(state, ui) {
    const settings = C.normalizeSettings(state.settings);
    const rows = C.channelRows(state.products, settings, function (p) { return standardCost(state, p); });
    const byChannel = {};
    rows.forEach(function (r) {
      const key = [r.channel.country || '', r.channel.platform || '', r.channel.name || ''].join(' · ');
      if (!byChannel[key]) byChannel[key] = { key: key, count: 0, sumPct: 0, sumMargin: 0, priced: 0 };
      const g = byChannel[key];
      g.count += 1;
      g.sumMargin += r.margin || 0;
      if (r.marginPct != null) { g.sumPct += r.marginPct; g.priced += 1; }
    });
    const summary = Object.keys(byChannel).map(function (k) { return byChannel[k]; }).sort(function (a, b) {
      return (b.priced ? b.sumPct / b.priced : -999) - (a.priced ? a.sumPct / a.priced : -999);
    });
    const summaryRows = summary.length ? summary.map(function (g) {
      const avg = g.priced ? Math.round(g.sumPct / g.priced) : null;
      return '<tr><td><b>' + esc(g.key || '未命名渠道') + '</b></td><td class="num">' + g.count + '</td><td class="num">' + (avg == null ? '—' : avg + '%') + '</td><td class="num">R$ ' + Math.round(g.sumMargin) + '</td></tr>';
    }).join('') : '<tr><td colspan="4" class="muted">暂无渠道数据：进入任一产品页的「售价与渠道」，填售价并保存。</td></tr>';
    const sorted = rows.slice().sort(function (a, b) {
      return (b.marginPct == null ? -999 : b.marginPct) - (a.marginPct == null ? -999 : a.marginPct);
    });
    const detailRows = sorted.length ? sorted.map(function (r) {
      return '<tr><td><b>' + esc(r.product.name) + '</b></td>' +
        '<td>' + esc((r.channel.country || '') + ' · ' + (r.channel.platform || '') + ' · ' + (r.channel.name || '')) + '</td>' +
        '<td class="num">' + esc(r.channel.currency || 'BRL') + ' ' + (r.channel.price || '—') + '</td>' +
        '<td class="num">R$ ' + fmtNum(r.priceBRL) + '</td>' +
        '<td class="num">R$ ' + fmtNum(r.commissionBRL + r.fixedBRL) + '</td>' +
        '<td class="num">R$ ' + fmtNum(r.adBRL) + '</td>' +
        '<td class="num">R$ ' + fmtNum(r.logisticsBRL) + '<div class="muted small">' + (r.logisticsSource === 'warehouse' ? '到仓成本（不扣出厂价）' : (r.logisticsSource === 'freight' ? '海运费（扣出厂价）' : '未填')) + '</div></td>' +
        '<td class="num">R$ ' + fmtNum(r.costBRL) + '</td>' +
        '<td class="num"><span class="score-chip ' + channelMarginClass(r) + '">' + (r.marginPct == null || Math.abs(r.marginPct) > 999 ? '—' : r.marginPct + '%') + '</span><div class="muted small">R$ ' + fmtNum(r.profitBRL) + '</div></td></tr>';
    }).join('') : '<tr><td colspan="9" class="muted">暂无渠道</td></tr>';
    const fxRows = ['USD', 'ARS', 'CLP', 'MXN'].map(function (cur) {
      return '<div class="fx-row"><span>' + cur + ' → BRL</span><b>' + (settings.fx[cur] == null ? '—' : settings.fx[cur]) + '</b></div>';
    }).join('');
    const cnyBrl = settings.fx.CNY != null ? settings.fx.CNY : (settings.fx.BRL ? 1 / settings.fx.BRL : null);
    const updated = settings.fxAt ? new Date(settings.fxAt).toLocaleString('zh-CN') : '未获取';
    const feeRows = Object.keys(C.PLATFORM_FEES).map(function (platform) {
      const cfg = C.PLATFORM_FEES[platform];
      return '<tr><td><b>' + esc(platform) + '</b></td><td>' + cfg.tiers.map(function (t) { return esc(t.label); }).join('<br>') + '</td>' +
        '<td class="muted small">' + esc(cfg.source) + '</td></tr>';
    }).join('');
    return '<div class="crumbs"><a href="#/products">产品库</a><span>/</span><span>渠道毛利</span></div>' +
      '<div class="page-head"><div><h1>渠道毛利</h1><p class="sub">汇率以人民币为基准自动获取；售价用 BRL 填，成本与毛利按人民币汇总后折算雷亚尔。</p></div>' +
      '<div class="actions"><button class="btn" data-action="refresh-fx">刷新汇率</button></div></div>' +
      '<div class="info-grid">' +
      '<section class="panel"><h3>实时汇率（1 单位外币 = ? BRL）</h3><div class="fx-list">' + fxRows + '</div>' +
      '<p class="muted small">1 CNY ≈ ' + (cnyBrl == null ? '—' : cnyBrl.toFixed(3)) + ' BRL · 数据源：' + esc(settings.fxSource || '内置兜底') + ' · 更新于 ' + esc(updated) + '</p></section>' +
      '<section class="panel"><h3>毛利公式</h3><p class="muted">口径一（填了海运费）：毛利 = 售价 − 出厂价 − 佣金 − 服务费 − 广告售后（售价 × 10%）− 海运费。<br>口径二（只填到仓成本）：毛利 = 售价 − 佣金 − 服务费 − 广告售后 − 到仓成本（到仓成本已含出厂价与物流，<b>不再扣出厂价</b>）。<br>两者都填：<b>以海运费为准</b>，到仓成本忽略。</p>' +
      '<p class="muted small">售价按当地币种填；平台佣金与固定服务费按售价（BRL）区间自动套用；出厂价、海运费用人民币，到仓成本可按 CNY / USD / BRL 等币种填、按实时汇率折人民币；成本与毛利先在人民币口径汇总，再按实时汇率折算 R$ 展示。费率为参考值，以平台后台为准。</p></section>' +
      '</div>' +
      '<section class="panel"><h3>平台费率（按售价区间自动套用）</h3><div class="table-wrap"><table class="data-table"><thead><tr><th>平台</th><th>售价区间 → 佣金 + 固定服务费</th><th>来源</th></tr></thead><tbody>' + feeRows + '</tbody></table></div></section>' +
      '<section class="panel"><h3>按渠道汇总</h3><div class="table-wrap"><table class="data-table"><thead><tr><th>渠道</th><th>产品数</th><th>平均毛利率</th><th>合计毛利</th></tr></thead><tbody>' + summaryRows + '</tbody></table></div></section>' +
      '<section class="panel"><h3>逐产品明细</h3><div class="table-wrap"><table class="data-table"><thead><tr><th>产品</th><th>渠道</th><th>当地售价</th><th>售价 BRL</th><th>佣金+服务费</th><th>广告售后</th><th>物流成本</th><th>成本</th><th>毛利率</th></tr></thead><tbody>' + detailRows + '</tbody></table></div></section>';
  }

  function confChip(conf) {
    const map = { high: ['高置信', 'good'], medium: ['中置信', 'ok'], low: ['低置信', 'warn'] };
    const x = map[conf] || map.low;
    return '<span class="score-chip ' + x[1] + '">' + x[0] + '</span>';
  }

  function afDraftStats(draft) {
    const fields = draft.fields || [];
    const parts = (draft.components || []).filter(function (c) { return c.kind === 'part'; });
    const fieldsDone = fields.filter(function (f) { return f.confirmed; }).length;
    const partsDone = parts.filter(function (c) { return c.confirmed; }).length;
    const total = fields.length + parts.length;
    const done = fieldsDone + partsDone;
    return {
      fieldsTotal: fields.length, fieldsDone: fieldsDone,
      partsTotal: parts.length, partsDone: partsDone,
      total: total, done: done,
      allFields: fieldsDone === fields.length, allParts: partsDone === parts.length,
      allOk: total > 0 ? done === total : true
    };
  }

  function autofillPage(state, ui) {
    const a = ui.auto || {};
    const draft = a.draft || null;
    const busy = ui.afBusy || null;
    const error = a.error || '';
    const stats = draft ? afDraftStats(draft) : null;
    const hasImg = !!a.image;
    const hasText = !!(a.name || a.pasted);
    const hasLink = !!(a.link || '').trim();
    const candidates = Array.isArray(a.candidates) ? a.candidates : [];
    const hasCandidates = candidates.length > 0;
    const canAnalyze = hasImg || hasText;
    let active = 1;
    const done = [false, false, false, false];
    if (busy) { active = 2; done[0] = true; }
    else if (draft) {
      active = stats.allOk ? 4 : 3;
      done[0] = true; done[1] = true; done[2] = stats.allOk;
    } else if (hasImg || hasText || hasLink) { active = 2; done[0] = true; }
    const stepDefs = [
      { title: '准备素材', desc: '上传产品图，或填写名称/粘贴页面文本；也可以粘贴商品链接自动抓取。' },
      { title: 'AI 识图拆解', desc: '通义千问 VL 识图拆解部件、层级、材料建议与依据。' },
      { title: '校对与确认', desc: '逐项校对字段与 BOM，勾选确认后才可生成产品。' },
      { title: '生成产品', desc: '写入产品库，进入拆解工作台继续分析。' }
    ];
    const stepsHtml = stepDefs.map(function (s, i) {
      const state = done[i] ? 'done' : (i + 1 === active ? 'active' : 'todo');
      const stateLabel = state === 'done' ? '已完成 ✓' : (state === 'active' ? '进行中' : '待开始');
      return '<div class="af-step ' + state + '" id="af-step-' + (i + 1) + '">' +
        '<div class="af-step-top"><span class="af-step-num">' + (state === 'done' ? '✓' : (i + 1)) + '</span><b>' + s.title + '</b>' +
        '<span class="af-step-state" id="af-step-state-' + (i + 1) + '">' + stateLabel + '</span></div>' +
        '<p>' + s.desc + '</p></div>';
    }).join('');
    let nextText = '';
    if (busy) nextText = '正在处理中，请稍候…完成后会自动进入下一步。';
    else if (draft) {
      if (stats.allOk) nextText = '第 4 步：全部确认完成，点击「生成产品」写入产品库并进入拆解工作台。';
      else nextText = '第 3 步：还有 ' + (stats.total - stats.done) + ' 项未确认（字段 ' + (stats.fieldsTotal - stats.fieldsDone) + ' 项、部件 ' + (stats.partsTotal - stats.partsDone) + ' 项），全部确认后才能生成产品。';
    } else if (hasCandidates) nextText = '第 2 步：从下方候选商品中选择一个并确认拆解；也可以继续修改名称/图片/文本后直接点「AI 识图拆解」。';
    else if (hasImg || hasText || hasLink) nextText = '第 2 步：点击「AI 识图拆解」生成草稿；填写了商品链接时，可先点「抓取链接」自动抓取后再拆解。';
    else nextText = '第 1 步：先上传产品图片；没有图片时，填写产品名称或粘贴页面文本也可以开始拆解。';
    const elapsed = busy && busy.startedAt ? Math.max(0, Math.floor((Date.now() - busy.startedAt) / 1000)) : 0;
    const busyHtml = busy ? '<div class="af-busy" id="af-busy" role="status" aria-live="polite">' +
      '<span class="af-spinner" aria-hidden="true"></span>' +
      '<div class="af-busy-main"><b>' + esc(busy.label || '正在处理…') + '</b>' +
      '<div class="muted small">' + esc(busy.detail || '') + '</div>' +
      '<div class="muted small">模型通常需要 30–60 秒；Render 免费实例休眠后首次可能更久，处理中请不要重复点击。</div></div>' +
      '<span class="af-elapsed" id="af-elapsed">已用时 ' + elapsed + ' 秒</span></div>' : '';
    const errorHtml = error ? '<div class="af-error" role="alert"><b>操作失败：</b>' + esc(error) +
      '<div class="muted small">请检查后端地址、网络连接或产品图片后重试；已填写的输入内容不会丢失。</div></div>' : '';
    const guide = '<section class="panel af-guide" id="af-guide">' +
      '<div class="af-guide-head"><h3>拆解流程</h3><span class="af-progress-text" id="af-progress-text">当前第 ' + active + ' / 4 步</span></div>' +
      '<div class="af-stepper">' + stepsHtml + '</div>' +
      '<div class="af-progress-bar"><i id="af-progress-fill" style="width:' + Math.round(active / 4 * 100) + '%"></i></div>' +
      '<p class="af-guide-next" id="af-guide-text">' + nextText + '</p>' + busyHtml + errorHtml + '</section>';
    const subOpts = (window.TD_AUTOFILL ? window.TD_AUTOFILL.SUB_CATEGORIES : ['走步机', '动感单车', '铁架床', '置物架', '其他']).map(function (k) {
      return '<option value="' + esc(k) + '"' + (a.sub === k ? ' selected' : '') + '>' + esc(k) + '</option>';
    }).join('');
    const head = '<div class="crumbs"><a href="#/products">总览</a><span>/</span><span>产品拆解</span></div>' +
      '<div class="page-head"><div><h1>产品拆解助手</h1>' +
      '<p class="sub">产品拆解：图片 + 名称 → 通义千问 VL 识图拆解（/api/analyze）：部件、层级、材料建议与依据都来自模型识别；逐项确认后才落库。</p></div>' +
      '<div class="actions">' + (draft ? '<button class="btn ghost" data-action="af-reset">重新开始</button>' : '') + '</div></div>';

    const dis = busy ? ' disabled' : '';
    const analyzeLabel = busy && (busy.kind === 'analyze' || busy.kind === 'parse') ? '识图拆解中…' : 'AI 识图拆解（通义千问 VL）';
    const linkLabel = busy && busy.kind === 'link' ? '抓取中…' : '抓取链接';
    const fetchLabel = busy && busy.kind === 'fetch' ? '搜索中…' : '搜索候选商品';
    const statusText = busy ? '正在拆解…' : (canAnalyze ? '可以开始拆解 ✓' : (hasLink ? '可先抓取链接' : '还需补充素材'));
    const ready = '<div class="af-ready" id="af-ready">' +
      '<span class="af-ready-chip ' + (hasImg ? 'good' : '') + '" id="af-chip-img">图片 ' + (hasImg ? '已上传 ✓' : '未上传') + '</span>' +
      '<span class="af-ready-chip ' + (hasText ? 'good' : '') + '" id="af-chip-text">名称/页面文本 ' + (hasText ? '已填写 ✓' : '未填写') + '</span>' +
      '<span class="af-ready-chip ' + (hasLink ? 'good' : '') + '" id="af-chip-link">商品链接 ' + (hasLink ? '已填写 ✓' : '未填写') + '</span>' +
      '<span class="af-ready-chip ' + (a.apiBase ? 'good' : '') + '" id="af-chip-api">后端：' + (a.apiBase ? '自定义' : '默认公网') + '</span>' +
      '<span class="af-ready-chip ' + (canAnalyze || hasLink ? 'good' : 'warn') + '" id="af-chip-state">' + statusText + '</span></div>';
    const inputPanel = '<section class="panel af-panel" id="af-input">' +
      '<h3><span class="af-step-no">1</span> 准备素材</h3>' +
      '<div class="af-grid">' +
      '<div class="af-media">' + (a.image ? '<img src="' + esc(a.image) + '" alt="产品图">' : '<div class="ph">产品图片</div>') +
      '<label class="file-btn' + (busy ? ' disabled' : '') + '"><input type="file" accept="image/*" data-upload="autofill" hidden' + dis + '>上传图片</label></div>' +
      '<div class="af-fields">' +
      '<label class="field"><span>粘贴商品链接（支持 1688；需先填后端地址）</span><div class="inline-field"><input id="af-link" placeholder="https://detail.1688.com/offer/123456789.html" value="' + esc(a.link || '') + '"' + dis + '><button class="btn primary" data-action="af-link"' + dis + '>' + linkLabel + '</button></div></label>' +
      '<label class="field"><span>产品名称</span><input id="af-name" placeholder="例如：家用折叠走步机" value="' + esc(a.name || '') + '"' + dis + '></label>' +
      '<div class="field-row"><label class="field"><span>品类</span><select id="af-sub"' + dis + '><option value="">自动识别</option>' + subOpts + '</select></label>' +
      '<label class="field"><span>后端地址（留空用默认公网后端）</span><input id="af-api" placeholder="默认 ' + esc(C.DEFAULT_API) + '" value="' + esc(a.apiBase || '') + '"' + dis + '></label></div>' +
      '<label class="field"><span>粘贴 1688 / 电商页面文本（可选；作为模型参考，抓取链接后自动填入）</span><textarea id="af-paste" rows="4" placeholder="把 1688 商品页的标题、价格、供应商、属性表复制到这里"' + dis + '>' + esc(a.pasted || '') + '</textarea></label>' +
      ready +
      '<div class="form-actions"><button class="btn primary" data-action="af-analyze"' + dis + '>' + analyzeLabel + '</button>' +
      '<button class="btn ghost" data-action="af-fetch"' + dis + '>' + fetchLabel + '</button>' +
      '<span class="muted small">产品拆解：上传图片后点「AI 识图拆解」；没有图片时只能凭名称/文本推断，会给出警告。</span></div>' +
      '</div></div></section>';

    let candidatePanel = '';
    if (hasCandidates || a.searchNote) {
      const query = String(a.name || '').trim();
      const mockFlag = !!(a.searchMock || a.searchProvider === 'mock' || candidates.some(function (c) { return c && c.mock; }));
      const cards = candidates.map(function (c, idx) {
        const attrs = c.attrs || c.params || {};
        const attrChips = Object.keys(attrs).filter(function (k) { return attrs[k] != null && attrs[k] !== ''; }).slice(0, 6).map(function (k) {
          return '<span class="chip ghost">' + esc(k) + '：' + esc(attrs[k]) + '</span>';
        }).join('');
        const score = window.TD_AUTOFILL && window.TD_AUTOFILL.candidateMatchScore ? window.TD_AUTOFILL.candidateMatchScore(query, c.title || '') : null;
        const mismatch = score != null && score < 50;
        const img = c.image || c.imageUrl || '';
        const price = c.price != null ? '<span class="af-cand-price">' + esc(c.currency || 'CNY') + ' ' + esc(String(c.price)) + '</span>' : '';
        const supplier = c.supplier ? '<span class="muted small">供应商：' + esc(c.supplier) + '</span>' : '';
        const link = c.url ? '<a class="af-cand-link" href="' + esc(c.url) + '" target="_blank" rel="noopener">查看商品页 ↗</a>' : '';
        return '<div class="af-cand' + (a.selected === idx ? ' selected' : '') + '">' +
          (img ? '<div class="af-cand-img"><img src="' + esc(img) + '" alt="候选商品图" loading="lazy"></div>' : '') +
          '<div class="af-cand-main"><div class="af-cand-title">' + esc(c.title || '（无标题）') + '</div>' +
          '<div class="af-cand-meta">' + price + supplier + link + '</div>' +
          (attrChips ? '<div class="af-cand-attrs">' + attrChips + '</div>' : '') +
          '<div class="af-cand-score ' + (mismatch ? 'warn' : 'good') + '">' +
          (score != null ? '名称匹配度 ' + score + '%' : '') +
          (mismatch ? ' ⚠ 与查询词差异较大，请确认是同一产品' : '') + '</div>' +
          '<div class="muted small">选用后保留你已填写的名称、图片与文本；空文本会填入候选信息，候选标题与参数作为拆解参考。</div>' +
          '<div class="af-cand-actions"><button type="button" class="btn' + (a.selected === idx ? ' primary' : '') + ' small" data-action="af-use-candidate" data-idx="' + idx + '"' + dis + '>' +
          (a.selected === idx ? '重新拆解此候选' : '使用此候选并拆解') + '</button></div>' +
          '</div></div>';
      }).join('');
      const mockBanner = mockFlag ? '<div class="af-warn-banner" role="alert"><b>MOCK 示例数据：</b>当前候选来自后端 MOCK 联调数据，不是真实商品，供应商与价格均为样例；请改用真实链接/文本/图片，或配置真实商品搜索源后再使用。</div>' : '';
      const note = a.searchNote ? '<p class="af-search-note muted small">' + esc(a.searchNote) + '</p>' : '';
      const headLine = hasCandidates ? '<p class="muted small">查询词：<b>' + esc(query || '（未填写）') + '</b> · 来源：' + esc(a.searchProvider || (mockFlag ? 'mock' : 'search')) + ' · 共 ' + candidates.length + ' 个候选；选定并确认后才会发起拆解。</p>' : '';
      candidatePanel = '<section class="panel af-panel" id="af-candidates">' +
        '<h3><span class="af-step-no">2</span> 搜索候选商品</h3>' + mockBanner + headLine +
        (cards ? '<div class="af-cand-list">' + cards + '</div>' : '') + note + '</section>';
    }

    let draftPanel = '';
    if (draft) {
      const allOk = stats.allOk;
      const fieldRows = (draft.fields || []).map(function (f) {
        return '<tr><td>' + esc(f.label) + '</td>' +
          '<td><input class="mini-input" data-field="' + esc(f.key) + '" value="' + esc(f.value) + '"></td>' +
          '<td>' + confChip(f.confidence) + '<span class="muted small"> ' + esc(f.source) + '</span></td>' +
          '<td><input type="checkbox" data-action="af-field" data-key="' + esc(f.key) + '"' + (f.confirmed ? ' checked' : '') + '></td></tr>';
      }).join('');
      const partRows = (draft.components || []).filter(function (c) { return c.kind === 'part'; }).map(function (c) {
        const hint = c.materialHint ? '<div class="muted small">AI 建议：' + esc(c.materialHint) + '（' + esc(c.materialMatch === 'none' ? '未匹配到材料库' : (c.materialMatch || '')) + '）</div>' : '';
        const extra = [c.connection ? '连接：' + c.connection : '', (c.process || []).length ? '工艺：' + c.process.join(' / ') : ''].filter(Boolean).join(' · ');
        return '<tr><td><b>' + esc(c.name) + '</b></td>' +
          '<td>' + esc(c.module || '') + '<span class="muted small"> · ' + esc(c.layer || '零件') + ' · ×' + (c.qty || 1) + '</span></td>' +
          '<td>' + esc(c.role) + '</td>' +
          '<td><select class="mini-input" data-action="af-part-material" data-id="' + c.id + '">' + materialOptions(state.materials, c.materialId) + '</select>' + hint + '</td>' +
          '<td><span class="small">' + esc(c.evidence || '—') + '</span>' + (extra ? '<div class="muted small">' + esc(extra) + '</div>' : '') + '</td>' +
          '<td>' + confChip(c.confidence) + '</td>' +
          '<td><input type="checkbox" data-action="af-part-confirm" data-id="' + c.id + '"' + (c.confirmed ? ' checked' : '') + '></td></tr>';
      }).join('');
      const warn = (draft.warnings || []).length ? '<ul class="risk-list">' + draft.warnings.map(function (w) { return '<li class="risk">' + esc(w) + '</li>'; }).join('') + '</ul>' : '';
      const m = draft.market || {};
      const src = '<p class="muted small">模型：' + esc(draft.aiModel || 'dashscope') + (draft.aiMock ? '（示例数据）' : '') +
        ' · 来源：' + esc(m.provider || 'manual') +
        (m.price != null ? ' · 报价：' + esc(m.currency) + ' ' + esc(String(m.price)) : '') +
        (m.supplier ? ' · 供应商：' + esc(m.supplier) : '') +
        ' · 部件：' + (draft.components || []).filter(function (c) { return c.kind === 'part'; }).length + ' 个' +
        ((draft.modules || []).length ? ' / 模块：' + esc((draft.modules || []).join('、')) : '') + '</p>';

      const confirmPct = stats.total ? Math.round(stats.done / stats.total * 100) : 0;
      const confirmBar = '<div class="af-confirm-progress" id="af-confirm-progress">' +
        '<div class="af-confirm-head"><b>确认进度</b><span>' + stats.done + ' / ' + stats.total + ' 项已确认</span></div>' +
        '<div class="af-progress-bar small"><i style="width:' + confirmPct + '%"></i></div>' +
        '<div class="af-confirm-chips">' +
        '<span class="af-ready-chip ' + (stats.allFields ? 'good' : '') + '">字段 ' + stats.fieldsDone + '/' + stats.fieldsTotal + '</span>' +
        '<span class="af-ready-chip ' + (stats.allParts ? 'good' : '') + '">部件 ' + stats.partsDone + '/' + stats.partsTotal + '</span>' +
        '<span class="af-ready-chip ' + (allOk ? 'good' : 'warn') + '">' + (allOk ? '全部确认完成 ✓' : '还有 ' + (stats.total - stats.done) + ' 项待确认') + '</span>' +
        '</div>' +
        '<p class="af-confirm-hint">' + (allOk ? '已全部确认，点击下方「生成产品」写入产品库并进入拆解工作台。' : '逐项校对字段与 BOM，勾选右侧确认框；全部确认后才能生成产品。') + '</p></div>';
      draftPanel = '<section class="panel af-panel" id="af-draft">' +
        '<h3><span class="af-step-no">3</span> 校对与确认</h3>' + confirmBar + src + warn +
        '<div class="af-grid-2">' +
        '<div><h4>字段</h4><div class="table-wrap"><table class="data-table"><thead><tr><th>字段</th><th>值</th><th>置信度</th><th>确认</th></tr></thead><tbody>' + fieldRows + '</tbody></table></div></div>' +
        '<div><h4>BOM（AI 识图拆解）</h4><div class="table-wrap"><table class="data-table"><thead><tr><th>部件</th><th>模块 / 层 / 数量</th><th>角色</th><th>材料（AI 建议）</th><th>依据</th><th>置信度</th><th>确认</th></tr></thead><tbody>' + partRows + '</tbody></table></div></div>' +
        '</div>' +
        (function () {
          const sw = ui && ui.afSwap;
          if (!sw) return '';
          const c = (draft.components || []).filter(function (x) { return x.id === sw.id; })[0];
          if (!c || c.materialId !== sw.toId) return '';
          return '<div class="af-compare">' + materialCompareHTML(state, c, sw.toId, null, {
            fromId: sw.fromId,
            emptyNote: '该 AI 部件之前没有匹配材料',
            shiftSuffix: '（已应用到 AI 草稿，可撤销恢复）',
            foot: '对比基于该部件角色默认需求权重；确认生成产品前可撤销。',
            actions: '<div class="mc-actions"><button type="button" class="btn small ghost" data-action="undo-af-swap">↩ ' + (sw.fromId ? '撤销替换' : '撤销选择') + '</button></div>'
          }) + '</div>';
        })() +
        '<div class="form-actions"><button class="btn" data-action="af-confirm-all">全部确认</button>' +
        '<button class="btn primary" data-action="af-save"' + (allOk ? '' : ' disabled') + '>生成产品</button>' +
        '<span class="muted small">未全部确认前不能生成</span></div></section>';
    }

    return head + guide + inputPanel + candidatePanel + draftPanel;
  }

  root.TDViews = {
    sidebar: sidebar,
    productsPage: productsPage,
    categoryPage: categoryPage,
    autofillPage: autofillPage,
    productPage: productPage,
    materialsPage: materialsPage,
    workshopPage: workshopPage,
    reportPage: reportPage,
    comparePage: comparePage,
    vsPage: vsPage,
    channelsPage: channelsPage,
    importPage: importPage,
    modelPage: modelPage,
    materialDrawer: materialDrawer,
    processDrawer: processDrawer,
    productModal: productModal,
    partModal: partModal,
    functionModal: functionModal,
    procRowHTML: procRowHTML,
    materialOptions: materialOptions,
    scoreClass: scoreClass,
    materialCompareHTML: materialCompareHTML
  };
})(window);
