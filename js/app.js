/* 拆解台 · 应用层：状态、路由、事件代理 */
(function () {
  'use strict';
  const C = window.TDCore;
  const S = window.TDStore;
  const V = window.TDViews;
  const app = document.getElementById('app');
  const drawerEl = document.getElementById('drawer');
  const modalEl = document.getElementById('modal');
  const toastEl = document.getElementById('toast');

  let state = null;
  const ui = {
    cat: 'all',
    family: 'all',
    matView: 'table',
    modelTier: 'standard',
    modelChannel: '',
    sidebarCollapsed: false,
    sidebarOpen: {},
    selectedPart: null,
    prodView: 'structure',
    diagramMode: 'part',
    wizardStep: 0,
    vsSelected: null,
    expanded: {},
    matById: {},
    drawerMat: null,
    drawerProc: null,
    drawerCtx: null,
    drawerUndo: null,
    modal: null,
    importPlan: null,
    importFileName: '',
    schemeSwap: null,
    importSwap: null,
    afSwap: null,
    afBusy: null,
    afRunId: 0,
    npSwap: null,
    npLastMaterial: '',
    flowEdit: null,
    auto: { name: '', sub: '', image: '', pasted: '', link: '', apiBase: '', market: null, draft: null, error: '' },
    route: { name: 'products' },
    lastRouteKey: ''
  };

  function seedState() {
    return {
      products: S.clone(window.TD_SEED.products),
      materials: S.clone(window.TD_MATERIALS),
      schemeSets: {},
      settings: S.clone(C.DEFAULT_SETTINGS)
    };
  }

  function persist() { S.saveAll(state); }

  /* 统一功能模型：每个产品都有 functions 数组，每个功能补齐 id/name/metric/target/principle/parts */
  function normalizeStateFunctions() {
    let changed = false;
    state.products.forEach(function (p) {
      if (!Array.isArray(p.functions)) { p.functions = []; changed = true; }
      const next = C.normalizeFunctions(p, state.materials);
      if (JSON.stringify(next) !== JSON.stringify(p.functions)) { p.functions = next; changed = true; }
    });
    return changed;
  }

  /* 统一工艺模型：升级/导入时为未录入工艺链的部件补齐自动工艺链，保证「材料工艺」与「工艺流程」一致 */
  function normalizeStateProcesses() {
    return C.fillAutoProcesses(state.products, state.materials);
  }

  function getProduct(id) {
    for (let i = 0; i < state.products.length; i += 1) if (state.products[i].id === id) return state.products[i];
    return null;
  }

  function currentProduct() {
    return ui.route.id ? getProduct(ui.route.id) : null;
  }

  function val(id) {
    const el = document.getElementById(id);
    return el ? el.value.trim() : '';
  }

  function numVal(id, dft) {
    const n = Number(val(id));
    return isFinite(n) ? n : dft;
  }

  function toast(message) {
    toastEl.textContent = message;
    toastEl.classList.add('show');
    clearTimeout(toastEl._timer);
    toastEl._timer = setTimeout(function () { toastEl.classList.remove('show'); }, 2200);
  }

  /* ---------- 路由 ---------- */
  function parseRoute() {
    const raw = location.hash.replace(/^#/, '');
    const seg = raw.split('/').filter(Boolean);
    if (seg[0] === 'product' && seg[1]) return { name: 'product', id: seg[1] };
    if (seg[0] === 'materials') return { name: 'materials' };
    if (seg[0] === 'workshop' && seg[1]) return { name: 'workshop', id: seg[1] };
    if (seg[0] === 'report' && seg[1]) return { name: 'report', id: seg[1] };
    if (seg[0] === 'compare' && seg[1]) return { name: 'compare', id: seg[1] };
    if (seg[0] === 'category' && seg[1]) return { name: 'category', id: seg[1] };
    if (seg[0] === 'vs' && seg[1]) return { name: 'vs', id: seg[1] };
    if (seg[0] === 'model' && seg[1]) return { name: 'model', id: seg[1] };
    if (seg[0] === 'import') return { name: 'import' };
    if (seg[0] === 'autofill') return { name: 'autofill' };
    if (seg[0] === 'channels') return { name: 'channels' };
    return { name: 'products' };
  }

  function routeKey(r) { return r.name + ':' + (r.id || ''); }

  function render() {
    const route = parseRoute();
    const isNewRoute = routeKey(route) !== ui.lastRouteKey;
    ui.route = route;
    ui.lastRouteKey = routeKey(route);
    if (ui.flowEdit && (route.name !== 'product' || route.id !== ui.flowEdit.productId || ui.prodView !== 'flow')) ui.flowEdit = null;

    let html = '';
    if (route.name === 'product') html = V.productPage(state, ui, route.id);
    else if (route.name === 'materials') html = V.materialsPage(state, ui);
    else if (route.name === 'workshop') html = V.workshopPage(state, ui, route.id);
    else if (route.name === 'report') html = V.reportPage(state, ui, route.id);
    else if (route.name === 'compare') html = V.comparePage(state, ui, route.id);
    else if (route.name === 'model') html = V.modelPage(state, ui, route.id);
    else if (route.name === 'category') html = V.categoryPage(state, ui, route.id);
    else if (route.name === 'vs') html = V.vsPage(state, ui, route.id);
    else if (route.name === 'channels') html = V.channelsPage(state, ui);
    else if (route.name === 'import') html = V.importPage(state, ui, ui.importPlan);
    else if (route.name === 'autofill') html = V.autofillPage(state, ui);
    else html = V.productsPage(state, ui);

    const y = window.scrollY;
    const collapsed = !!ui.sidebarCollapsed;
    app.innerHTML = '<div class="app-shell' + (collapsed ? ' collapsed' : '') + '">' +
      V.sidebar(state, ui, route) +
      '<div class="content">' +
      (collapsed ? '<button class="side-expand" data-action="toggle-sidebar" title="展开侧边栏">☰ 展开导航</button>' : '') +
      html + '</div></div>';
    window.scrollTo(0, isNewRoute ? 0 : y);

    if (route.name === 'report') {
      const p = getProduct(route.id);
      const set = state.schemeSets[route.id];
      const frame = document.getElementById('report-frame');
      if (p && set && frame) frame.srcdoc = C.standaloneReport(p, set, state.materials);
    }
    renderDrawer();
  }

  /* ---------- 抽屉 / 弹窗 ---------- */
  function renderDrawer() {
    if (ui.drawerProc) {
      drawerEl.innerHTML = '<div class="drawer-panel">' + V.processDrawer(ui.drawerProc) + '</div>';
      drawerEl.classList.add('open');
      return;
    }
    if (!ui.drawerMat) {
      drawerEl.classList.remove('open');
      drawerEl.innerHTML = '';
      return;
    }
    const m = state.materials.filter(function (x) { return x.id === ui.drawerMat; })[0];
    if (!m) { ui.drawerMat = null; drawerEl.classList.remove('open'); return; }
    let ctx = ui.drawerCtx;
    if (ctx) {
      const prod = getProduct(ctx.productId);
      const part = prod && (prod.components || []).filter(function (c) { return c.id === ctx.partId; })[0];
      if (!prod || !part) { ui.drawerCtx = null; ui.drawerUndo = null; ctx = null; }
    }
    const drawerCtx = ctx ? Object.assign({}, ctx, { undo: ui.drawerUndo }) : null;
    drawerEl.innerHTML = '<div class="drawer-panel">' + V.materialDrawer(state, m, drawerCtx) + '</div>';
    drawerEl.classList.add('open');
  }

  function openPartModal(parentId) {
    const product = currentProduct();
    const parent = product && parentId ? product.components.filter(function (c) { return c.id === parentId; })[0] : null;
    ui.npSwap = null;
    ui.npLastMaterial = '';
    ui.modal = { kind: 'part', parentId: parentId || '' };
    modalEl.innerHTML = '<div class="modal-card">' + V.partModal(state, parent, ui) + '</div>';
    modalEl.classList.add('open');
  }

  function openProductModal(product) {
    ui.modal = { kind: 'product', product: product || null };
    modalEl.innerHTML = '<div class="modal-card">' + V.productModal(state, product || null) + '</div>';
    modalEl.classList.add('open');
  }

  function closeModal() {
    ui.modal = null;
    ui.npSwap = null;
    ui.npLastMaterial = '';
    modalEl.classList.remove('open');
    modalEl.innerHTML = '';
  }

  /* ---------- 部件操作 ---------- */
  function refreshPartPreview() {
    const scoreEl = document.getElementById('live-score');
    if (!scoreEl) return;
    const sel = document.getElementById('edit-part-material');
    const mat = sel ? state.materials.filter(function (m) { return m.id === sel.value; })[0] : null;
    const req = {};
    document.querySelectorAll('[data-req]').forEach(function (inp) { req[inp.getAttribute('data-req')] = Number(inp.value); });
    const compareHost = document.getElementById('mat-compare');
    const product = currentProduct();
    const part = product && product.components.filter(function (c) { return c.id === ui.selectedPart; })[0];
    if (compareHost && part && V.materialCompareHTML) {
      compareHost.innerHTML = V.materialCompareHTML(state, part, sel ? sel.value : '', req);
    }
    if (!mat) {
      scoreEl.className = 'live-score na';
      scoreEl.innerHTML = '<b>—</b><span>未绑定材料，先选一个看匹配度</span>';
      return;
    }
    const score = C.scoreMaterial(req, mat.properties, null).score;
    const desc = C.describe(req, mat, null);
    scoreEl.className = 'live-score ' + V.scoreClass(score);
    scoreEl.innerHTML = '<b>' + score + '</b><span>' + C.escHTML(desc.text) + '</span>';
    document.querySelectorAll('.alt').forEach(function (b) {
      b.classList.toggle('on', b.getAttribute('data-mat') === sel.value);
    });
  }

  /* 自动工艺链跟随材料刷新：仅当当前工艺链仍是自动推导（未被手工改动）时更新 */
  function procKey(steps) {
    return (Array.isArray(steps) ? steps : [])
      .filter(function (s) { return s && s.step && s.method && s.method !== '无'; })
      .map(function (s) { return s.step + '|' + s.method + '|' + (s.note || ''); })
      .join('>');
  }

  function domProcKey() {
    return Array.from(document.querySelectorAll('#proc-rows .proc-row')).map(function (row) {
      const step = row.querySelector('[data-proc-step]');
      const method = row.querySelector('[data-proc-method]');
      const note = row.querySelector('[data-proc-note]');
      return (step ? step.value : '') + '|' + (method ? method.value : '') + '|' + (note ? note.value : '');
    }).filter(function (s) {
      const a = s.split('|');
      return a[0] && a[1] && a[1] !== '无';
    }).join('>');
  }

  function refreshAutoProcessRowsAfterMaterialChange() {
    const product = currentProduct();
    if (!product) return;
    const part = product.components.filter(function (c) { return c.id === ui.selectedPart; })[0];
    if (!part) return;
    const rows = document.getElementById('proc-rows');
    if (!rows) return;
    const autoMatId = rows.getAttribute('data-auto-mat') || part.materialId || '';
    const baseMat = state.materials.filter(function (m) { return m.id === autoMatId; })[0];
    if (typeof C.isAutoProcess === 'function' && !C.isAutoProcess(part, baseMat)) return;
    const oldAuto = C.effectiveProcessSteps(Object.assign({}, part, { process: [] }), baseMat);
    if (domProcKey() !== procKey(oldAuto)) return;
    const newMatId = val('edit-part-material');
    const newMat = state.materials.filter(function (m) { return m.id === newMatId; })[0];
    const draft = Object.assign({}, part, {
      name: val('edit-part-name') || part.name,
      role: val('edit-part-role') || part.role,
      qty: numVal('edit-part-qty', 1),
      layer: val('edit-part-layer') || '零件',
      connection: val('edit-part-conn'),
      materialId: newMatId,
      process: []
    });
    const next = C.effectiveProcessSteps(draft, newMat);
    rows.innerHTML = next.map(function (s) { return V.procRowHTML(s.step, s.method, s.note); }).join('') ||
      '<p class="muted small">还没有工艺步骤</p>';
    rows.setAttribute('data-auto-mat', newMatId || '');
    const panel = rows.closest('.detail-panel') || document;
    const hint = panel.querySelector('.proc-auto-hint');
    if (next.length && !hint) {
      rows.insertAdjacentHTML('afterend', '<p class="muted small proc-auto-hint">当前工艺链按部件特征自动生成，与「工艺流程」保持一致；保存部件后写入工艺链。</p>');
    } else if (!next.length && hint) {
      hint.remove();
    }
  }

  /* 新增子配件弹窗：初始材料选择 / 切换时的材料预览与替换对比 */
  function refreshNewPartPreview() {
    const host = document.getElementById('np-compare');
    const roleSel = document.getElementById('np-role');
    const matSel = document.getElementById('np-material');
    if (!host || !roleSel || !matSel) return;
    const role = roleSel.value || '功能件';
    const req = C.ROLE_PROFILES[role] || C.ROLE_PROFILES['功能件'];
    const sw = ui.npSwap || { fromId: ui.npLastMaterial || '', toId: matSel.value || '' };
    const fromId = sw.fromId || '';
    const toId = sw.toId || '';
    const changed = toId !== fromId;
    const opts = {
      title: '材料预览',
      fromId: fromId,
      emptyNote: '尚未选择初始材料',
      shiftSuffix: '（尚未添加，可撤销恢复原选择）',
      singleFoot: '选择另一种材料可对比替换差异；添加后可在部件详情里继续替换对比。'
    };
    if (changed) {
      opts.actions = '<div class="mc-actions"><button type="button" class="btn small ghost" data-action="undo-np-swap">↩ ' +
        (fromId ? '撤销替换' : '撤销选择') + '</button></div>';
    }
    host.innerHTML = V.materialCompareHTML(state, {
      role: role,
      requirement: req,
      materialId: fromId
    }, toId, null, opts);
  }

  function savePart() {
    const product = currentProduct();
    if (!product) return;
    refreshAutoProcessRowsAfterMaterialChange();
    const part = product.components.filter(function (c) { return c.id === ui.selectedPart; })[0];
    if (!part) return;
    part.name = val('edit-part-name') || part.name;
    part.role = val('edit-part-role') || part.role;
    part.qty = numVal('edit-part-qty', 1);
    part.importance = numVal('edit-part-imp', 3);
    part.materialId = val('edit-part-material');
    part.note = val('edit-part-note');
    part.layer = val('edit-part-layer') || '零件';
    part.connection = val('edit-part-conn') || '';
    part.process = [];
    document.querySelectorAll('#proc-rows .proc-row').forEach(function (row) {
      const step = row.querySelector('[data-proc-step]');
      const method = row.querySelector('[data-proc-method]');
      const note = row.querySelector('[data-proc-note]');
      if (step) part.process.push({ step: step.value, method: method ? method.value : '', note: note ? note.value : '' });
    });
    part.requirement = {};
    document.querySelectorAll('[data-req]').forEach(function (inp) {
      part.requirement[inp.getAttribute('data-req')] = Number(inp.value);
    });
    persist();
    toast('已保存：' + part.name);
    render();
  }

  /* 工艺流程：点「修改」进入编辑态，点「保存」后一次性校验写入并重算 */
  function beginFlowEdit() {
    const product = currentProduct();
    if (!product) return;
    ui.flowEdit = { productId: product.id };
    render();
  }

  function saveFlowEdit() {
    const product = currentProduct();
    if (!product || !ui.flowEdit || ui.flowEdit.productId !== product.id) return;
    const cards = Array.prototype.slice.call(document.querySelectorAll('.flow-card[data-flow-part]'));
    const updates = [];
    let error = '';
    cards.forEach(function (card) {
      const partId = card.getAttribute('data-flow-part');
      const part = product.components.filter(function (c) { return c.id === partId; })[0];
      if (!part) return;
      const mat = state.materials.filter(function (m) { return m.id === part.materialId; })[0];
      const base = C.autoProcessRoute(Object.assign({}, part, { flowOverrides: {}, laborRateOverride: null }), mat);
      const overrides = {};
      card.querySelectorAll('[data-flow-field]').forEach(function (inp) {
        const field = inp.getAttribute('data-flow-field');
        const step = inp.getAttribute('data-step') || '';
        const method = inp.getAttribute('data-method') || '';
        const key = step + '|' + method;
        const baseStep = base.steps.filter(function (s) { return s.step === step && s.method === method; })[0];
        const raw = String(inp.value == null ? '' : inp.value).trim();
        if (!raw) return;
        const cur = Object.assign({}, overrides[key] || {});
        if (field === 'equipment') {
          if (baseStep && raw === baseStep.equipment) delete cur.equipment;
          else cur.equipment = raw;
        } else if (field === 'hours') {
          const n = Number(raw);
          if (!isFinite(n) || n < 0) { error = part.name + ' 的 ' + step + '·' + method + ' 工时需为不小于 0 的数字'; return; }
          cur.hours = Math.round(n * 10000) / 10000;
        } else if (field === 'yield') {
          const n = Number(raw);
          if (!isFinite(n) || n < 0 || n > 100) { error = part.name + ' 的 ' + step + '·' + method + ' 良率需在 0–100 之间'; return; }
          cur.yield = Math.round(n * 100) / 100;
        }
        if (Object.keys(cur).length) overrides[key] = cur;
        else delete overrides[key];
      });
      const rateInput = card.querySelector('[data-flow-rate]');
      let rateOverride = null;
      if (rateInput) {
        const rawRate = String(rateInput.value == null ? '' : rateInput.value).trim();
        if (rawRate) {
          const nr = Number(rawRate);
          if (!isFinite(nr) || nr <= 0) error = part.name + ' 的人工费率需为大于 0 的数字';
          else rateOverride = Math.round(nr * 100) / 100;
        }
      }
      updates.push({ part: part, overrides: overrides, rateOverride: rateOverride });
    });
    if (error) { toast(error); return; }
    updates.forEach(function (u) {
      if (Object.keys(u.overrides).length) u.part.flowOverrides = u.overrides;
      else delete u.part.flowOverrides;
      if (u.rateOverride != null) u.part.laborRateOverride = u.rateOverride;
      else delete u.part.laborRateOverride;
    });
    ui.flowEdit = null;
    persist();
    render();
    toast('已保存实际值，已重算产能与人工成本');
  }

  function removePart(id) {
    const product = currentProduct();
    if (!product) return;
    const targets = {};
    targets[id] = true;
    let changed = true;
    while (changed) {
      changed = false;
      product.components.forEach(function (c) {
        if (c.parentId && targets[c.parentId] && !targets[c.id]) { targets[c.id] = true; changed = true; }
      });
    }
    product.components = product.components.filter(function (c) { return !targets[c.id]; });
    if (targets[ui.selectedPart]) ui.selectedPart = null;
    persist();
    render();
    toast('已删除配件');
  }

  function addNewPart(parentId) {
    const product = currentProduct();
    if (!product) return;
    const name = val('np-name');
    if (!name) { toast('先填配件名称'); return; }
    const role = val('np-role') || '功能件';
    const materialId = val('np-material');
    const requirement = {};
    const profile = C.ROLE_PROFILES[role] || C.ROLE_PROFILES['功能件'];
    C.DIM_KEYS.forEach(function (k) { requirement[k] = profile[k]; });
    const part = {
      id: 'c-' + Date.now().toString(36) + '-' + Math.floor(Math.random() * 1000),
      parentId: parentId || '',
      kind: 'part',
      name: name,
      role: role,
      qty: Math.max(1, numVal('np-qty', 1)),
      importance: Math.max(1, Math.min(5, numVal('np-imp', 3))),
      materialId: materialId,
      requirement: requirement,
      note: ''
    };
    product.components.push(part);
    C.fillAutoProcesses([product], state.materials);
    if (parentId) ui.expanded[parentId] = true;
    ui.selectedPart = part.id;
    persist();
    closeModal();
    render();
    toast('已添加：' + name);
  }

  /* ---------- 产品操作 ---------- */
  function saveProduct(editingId) {
    const name = val('m-name');
    if (!name) { toast('产品名不能为空'); return; }
    const category = val('m-category');
    const cat = window.TD_SEED.categories.filter(function (c) { return c.id === category; })[0];
    const data = {
      name: name,
      brand: val('m-brand'),
      category: category,
      categoryName: cat ? cat.name : category,
      subCategory: val('m-sub'),
      priceBand: val('m-price'),
      positioning: val('m-position'),
      targetUser: val('m-target'),
      competitors: val('m-competitors').split(/[,，]/).map(function (s) { return s.trim(); }).filter(Boolean)
    };
    let product;
    if (editingId) {
      product = getProduct(editingId);
      if (!product) return;
      Object.keys(data).forEach(function (k) { product[k] = data[k]; });
    } else {
      product = Object.assign({
        id: 'pr-' + Date.now().toString(36),
        market: '巴西',
        launchYear: 2026,
        specs: {},
        marketNotes: [],
        constraints: [],
        functions: [],
        components: []
      }, data);
      state.products.push(product);
    }
    persist();
    closeModal();
    if (!editingId) location.hash = '#/product/' + product.id;
    else render();
    toast('已保存：' + product.name);
  }

  function deleteProduct(id) {
    const p = getProduct(id);
    if (!p) return;
    if (!window.confirm('确定删除「' + p.name + '」？其配件与已生成方案会一起删除。')) return;
    state.products = state.products.filter(function (x) { return x.id !== id; });
    delete state.schemeSets[id];
    persist();
    location.hash = '#/products';
    render();
    toast('已删除产品');
  }

  /* ---------- 方案操作 ---------- */
  function generateSchemes() {
    const product = currentProduct();
    if (!product) return;
    const scenario = val('ws-scenario') || 'home';
    const budget = numVal('ws-budget', 60);
    const constraints = [];
    document.querySelectorAll('input[name="ws-constraint"]:checked').forEach(function (i) { constraints.push(i.value); });
    state.schemeSets[product.id] = C.generateSchemeSet(product, state.materials, {
      scenario: scenario,
      budget: budget,
      constraints: constraints
    });
    ui.schemeSwap = null;
    persist();
    render();
    toast('已生成入门 / 标准 / 旗舰三档方案');
  }

  function swapMaterial(componentId, tier, materialId, undo) {
    const product = currentProduct();
    if (!product || !state.schemeSets[product.id]) return;
    const scheme = state.schemeSets[product.id].schemes.filter(function (s) { return s.tier === tier; })[0];
    if (!scheme) return;
    const entry = (scheme.entries || []).filter(function (e) { return e.componentId === componentId; })[0];
    const prevId = entry ? entry.materialId : '';
    C.swapSchemeMaterial(product, scheme, state.materials, componentId, materialId);
    ui.schemeSwap = (!undo && prevId && materialId && prevId !== materialId) ? {
      productId: product.id, tier: tier, componentId: componentId, fromId: prevId, toId: materialId
    } : null;
    persist();
    render();
    if (undo) toast('已撤销替换');
  }

  function safeName(name) {
    return String(name || 'product').replace(/[\\/:*?"<>|\s]+/g, '_');
  }

  function exportReport() {
    const product = currentProduct();
    const set = state.schemeSets[product.id];
    if (!product || !set) return;
    S.download(safeName(product.name) + '-拆解报告.html', C.standaloneReport(product, set, state.materials), 'text/html;charset=utf-8');
    toast('已导出 HTML 报告');
  }

  function exportCSV() {
    const product = currentProduct();
    const set = state.schemeSets[product.id];
    if (!product || !set) return;
    const schemes = set.schemes;
    const parts = product.components.filter(function (c) { return c.kind === 'part'; });
    const header = ['部件', '角色', '数量'].concat(schemes.map(function (s) { return s.tierName; }));
    const rows = [header];
    parts.forEach(function (p) {
      const row = [p.name, p.role, p.qty || 1];
      schemes.forEach(function (s) {
        const e = s.entries.filter(function (x) { return x.componentId === p.id; })[0];
        if (!e) { row.push('—'); return; }
        const mat = state.materials.filter(function (m) { return m.id === e.materialId; })[0];
        row.push((mat ? mat.name : e.materialId) + '（' + e.score + ' 分）');
      });
      rows.push(row);
    });
    S.download(safeName(product.name) + '-BOM对比.csv', '\ufeff' + C.toCSV(rows), 'text/csv;charset=utf-8');
    toast('已导出 CSV（可被 Excel 打开）');
  }

  function printReport() {
    const frame = document.getElementById('report-frame');
    if (!frame || !frame.contentWindow) { toast('报告还没准备好'); return; }
    frame.contentWindow.focus();
    frame.contentWindow.print();
  }

  /* ---------- 导入导出 ---------- */
  function exportJSON() {
    S.download('teardown-export-' + new Date().toISOString().slice(0, 10) + '.json', S.exportJSON(state), 'application/json;charset=utf-8');
    toast('已导出 JSON 备份');
  }

  function importJSON(file) {
    const reader = new FileReader();
    reader.onload = function () {
      try {
        const data = S.parseJSON(String(reader.result || ''));
        if (!window.confirm('导入会覆盖当前产品、材料与方案，确定继续？')) return;
        state = { products: data.products, materials: data.materials, schemeSets: data.schemeSets, settings: C.normalizeSettings(data.settings || C.DEFAULT_SETTINGS) };
        C.applyEconomics(state.materials, state.products);
        normalizeStateFunctions();
        normalizeStateProcesses();
        persist();
        ui.selectedPart = null;
        ui.expanded = {};
        location.hash = '#/products';
        render();
        toast('导入成功');
      } catch (e) {
        window.alert('导入失败：' + e.message);
      }
    };
    reader.readAsText(file);
  }

  /* ---------- 功能 / 检查表 ---------- */
  const CHECKLIST_TEMPLATE = [
    '断电 / 泄压，确认设备不带电',
    '准备工具：内六角、十字批、撬棒、卡簧钳',
    '拆前拍照，记录螺丝位置与走线',
    '按由外到内、由上到下的顺序拆解',
    '零件分袋编号，易损件单独放',
    '复装后空载试运行并记录异常'
  ];

  function openFunctionModal(fn) {
    const product = currentProduct();
    if (!product) return;
    ui.modal = { kind: 'function', fn: fn || null };
    modalEl.innerHTML = '<div class="modal-card">' + V.functionModal(state, product, fn) + '</div>';
    modalEl.classList.add('open');
  }

  function saveFunction() {
    const product = currentProduct();
    if (!product) return;
    const form = modalEl.querySelector('form');
    const id = form ? form.getAttribute('data-fn-id') : '';
    const name = val('fn-name');
    if (!name) { toast('功能名不能为空'); return; }
    const parts = [];
    modalEl.querySelectorAll('[data-fn-part]').forEach(function (cb) { if (cb.checked) parts.push(cb.getAttribute('data-fn-part')); });
    const data = { name: name, metric: val('fn-metric'), target: val('fn-target'), principle: val('fn-principle'), parts: parts };
    product.functions = product.functions || [];
    if (id) {
      const fn = product.functions.filter(function (f) { return f.id === id; })[0];
      if (fn) Object.assign(fn, data);
    } else {
      data.id = 'fn-' + Date.now().toString(36);
      product.functions.push(data);
    }
    product.functions = C.normalizeFunctions(product, state.materials);
    persist();
    closeModal();
    render();
    toast('已保存功能：' + name);
  }

  /* ---------- BOM 导入 ---------- */
  function downloadTemplate() {
    S.download('BOM模板.csv', window.TDImport.templateCSV(), 'text/csv;charset=utf-8');
    toast('已下载 CSV 模板');
  }

  function updateImportRow(index, patch) {
    if (!ui.importPlan || !ui.importPlan.rows[index]) return;
    Object.assign(ui.importPlan.rows[index], patch);
    render();
  }

  async function loadBOMFile(file) {
    if (!file) return;
    toast('正在解析 ' + file.name + ' …');
    try {
      const matrix = await window.TDImport.parseFile(file);
      const plan = window.TDImport.planImport(matrix, state.materials, C.ROLE_PROFILES);
      plan.fileName = file.name.replace(/\.(csv|xlsx)$/i, '');
      ui.importPlan = plan;
      ui.importSwap = null;
      ui.importFileName = file.name;
      if (location.hash !== '#/import') location.hash = '#/import';
      else render();
      if (plan.errors.length) toast('已解析 ' + plan.rows.length + ' 行，有 ' + plan.errors.length + ' 个问题待处理');
      else toast('已解析 ' + plan.rows.length + ' 行，请逐件确认材料匹配');
    } catch (e) {
      toast('解析失败：' + e.message);
    }
  }

  function commitImport() {
    const plan = ui.importPlan;
    if (!plan) return;
    const name = val('imp-name');
    if (!name) { toast('先填产品名称'); return; }
    const bad = plan.rows.filter(function (r) { return r.errors.length || !r.matchedId || !r.confirmed; });
    if (bad.length) { toast('还有 ' + bad.length + ' 行未确认或未匹配'); return; }
    const catId = val('imp-category') || 'fitness';
    const cat = window.TD_SEED.categories.filter(function (c) { return c.id === catId; })[0];
    const stamp = Date.now().toString(36);
    const groupBy = {};
    const groups = plan.groups.map(function (g, i) {
      const gid = 'g-imp-' + stamp + '-' + i;
      groupBy[g] = gid;
      return { id: gid, parentId: '', kind: 'group', name: g };
    });
    const parts = plan.rows.map(function (r, i) {
      const profile = C.ROLE_PROFILES[r.role] || C.ROLE_PROFILES['结构件'];
      const req = {};
      C.DIM_KEYS.forEach(function (k) { req[k] = profile[k]; });
      return {
        id: 'p-imp-' + stamp + '-' + i,
        parentId: groupBy[r.group] || '',
        kind: 'part',
        name: r.name,
        role: r.role,
        qty: r.qty,
        importance: r.importance,
        materialId: r.matchedId,
        requirement: req,
        weightKg: r.weightKg,
        note: r.note,
        source: 'import'
      };
    });
    const product = {
      id: 'pr-' + stamp,
      name: name,
      brand: '',
      category: catId,
      categoryName: cat ? cat.name : catId,
      subCategory: '导入',
      market: '',
      priceBand: val('imp-price'),
      positioning: '由 BOM 导入',
      targetUser: '',
      competitors: [],
      specs: {},
      marketNotes: [],
      constraints: [],
      functions: [],
      components: groups.concat(parts)
    };
    state.products.push(product);
    C.fillAutoProcesses([product], state.materials);
    persist();
    ui.importPlan = null;
    ui.importFileName = '';
    location.hash = '#/product/' + product.id;
    toast('已导入：' + product.name);
  }

  /* ---------- 汇率与图片 ---------- */
  function fetchRates(silent) {
    const urls = [
      'https://api.frankfurter.app/latest?from=CNY&to=BRL,USD,ARS,CLP,MXN',
      'https://open.er-api.com/v6/latest/CNY'
    ];
    function tryNext(i) {
      if (i >= urls.length) {
        if (!silent) toast('汇率获取失败，沿用上次数值');
        return;
      }
      fetch(urls[i], { cache: 'no-store' }).then(function (r) {
        if (!r.ok) throw new Error('HTTP ' + r.status);
        return r.json();
      }).then(function (data) {
        const rates = data && (data.rates || data.conversion_rates);
        if (!rates || !rates.BRL) throw new Error('缺少 BRL');
        state.settings = C.applyLiveRates(rates, state.settings);
        state.settings.fxSource = i === 0 ? 'frankfurter.app（ECB 参考汇率）' : 'open.er-api.com';
        persist();
        render();
        if (!silent) toast('汇率已更新：1 CNY ≈ ' + Number(rates.BRL).toFixed(3) + ' BRL');
      }).catch(function () { tryNext(i + 1); });
    }
    tryNext(0);
  }

  function compressImage(file, maxSide, quality, done) {
    const reader = new FileReader();
    reader.onload = function () {
      const img = new Image();
      img.onload = function () {
        let w = img.width;
        let h = img.height;
        const scale = Math.min(1, maxSide / Math.max(w, h));
        w = Math.round(w * scale);
        h = Math.round(h * scale);
        const canvas = document.createElement('canvas');
        canvas.width = w;
        canvas.height = h;
        const ctx = canvas.getContext('2d');
        ctx.fillStyle = '#fff';
        ctx.fillRect(0, 0, w, h);
        ctx.drawImage(img, 0, 0, w, h);
        done(canvas.toDataURL('image/jpeg', quality));
      };
      img.onerror = function () { toast('图片读取失败'); };
      img.src = String(reader.result || '');
    };
    reader.onerror = function () { toast('图片读取失败'); };
    reader.readAsDataURL(file);
  }

  function handleImageUpload(input) {
    const file = input.files && input.files[0];
    if (!file) return;
    const kind = input.getAttribute('data-upload') || '';
    compressImage(file, kind === 'autofill' ? 900 : kind === 'product' ? 900 : 420, 0.78, function (dataUrl) {
      if (kind === 'autofill') {
        afReadInputs();
        ui.auto.image = dataUrl;
        render();
        toast('产品图已上传，可用于检索/生成');
        return;
      }
      if (kind === 'product') {
        const p = getProduct(input.getAttribute('data-id'));
        if (p) {
          p.image = dataUrl;
          persist();
          render();
          toast('产品图片已上传（存本机浏览器）');
        }
        return;
      }
      const p = currentProduct();
      const part = p && p.components.filter(function (c) { return c.id === input.getAttribute('data-id'); })[0];
      if (part) {
        part.image = dataUrl;
        persist();
        render();
        toast('配件图片已上传');
      }
    });
    input.value = '';
  }

  /* ---------- 产品拆解助手 ---------- */
  function afEnsure() {
    if (!ui.auto) ui.auto = { name: '', sub: '', image: '', pasted: '', link: '', apiBase: '', market: null, draft: null, error: '', candidates: [], selected: -1, searchNote: '', searchMock: false, searchProvider: '' };
    if (typeof ui.auto.error !== 'string') ui.auto.error = '';
    if (!Array.isArray(ui.auto.candidates)) ui.auto.candidates = [];
    if (typeof ui.auto.selected !== 'number') ui.auto.selected = -1;
    if (typeof ui.auto.searchNote !== 'string') ui.auto.searchNote = '';
    if (typeof ui.auto.searchMock !== 'boolean') ui.auto.searchMock = false;
    if (typeof ui.auto.searchProvider !== 'string') ui.auto.searchProvider = '';
    return ui.auto;
  }

  let afTimer = null;
  function afStopTimer() {
    if (afTimer) { clearInterval(afTimer); afTimer = null; }
  }

  function afStartBusy(label, detail, kind) {
    afStopTimer();
    const a = afEnsure();
    a.error = '';
    ui.afBusy = { label: label, detail: detail, kind: kind || 'analyze', startedAt: Date.now() };
    afTimer = setInterval(function () {
      const el = document.getElementById('af-elapsed');
      if (!el || !ui.afBusy) return;
      const sec = Math.max(0, Math.floor((Date.now() - ui.afBusy.startedAt) / 1000));
      el.textContent = '已用时 ' + sec + ' 秒';
    }, 500);
    render();
  }

  function afStopBusy() {
    afStopTimer();
    ui.afBusy = null;
  }

  function afRefreshInputUi() {
    if (ui.route.name !== 'autofill') return;
    const a = afEnsure();
    const busy = !!ui.afBusy;
    const hasImg = !!a.image;
    const hasText = !!(a.name || a.pasted);
    const hasLink = !!(a.link || '').trim();
    const canAnalyze = hasImg || hasText;
    function chip(id, text, cls) {
      const el = document.getElementById(id);
      if (!el) return;
      el.textContent = text;
      el.classList.remove('good', 'warn');
      if (cls) el.classList.add(cls);
    }
    chip('af-chip-img', '图片 ' + (hasImg ? '已上传 ✓' : '未上传'), hasImg ? 'good' : '');
    chip('af-chip-text', '名称/页面文本 ' + (hasText ? '已填写 ✓' : '未填写'), hasText ? 'good' : '');
    chip('af-chip-link', '商品链接 ' + (hasLink ? '已填写 ✓' : '未填写'), hasLink ? 'good' : '');
    chip('af-chip-api', '后端：' + (a.apiBase ? '自定义' : '默认公网'), a.apiBase ? 'good' : '');
    chip('af-chip-state', busy ? '正在拆解…' : (canAnalyze ? '可以开始拆解 ✓' : (hasLink ? '可先抓取链接' : '还需补充素材')), (canAnalyze || hasLink || busy) ? 'good' : 'warn');
    if (busy || a.draft) return;
    const active = (hasImg || hasText || hasLink) ? 2 : 1;
    for (let n = 1; n <= 4; n += 1) {
      const el = document.getElementById('af-step-' + n);
      if (!el) continue;
      el.classList.remove('active', 'done', 'todo');
      const isDone = n < active;
      el.classList.add(isDone ? 'done' : (n === active ? 'active' : 'todo'));
      const num = el.querySelector('.af-step-num');
      if (num) num.textContent = isDone ? '✓' : String(n);
      const st = document.getElementById('af-step-state-' + n);
      if (st) st.textContent = isDone ? '已完成 ✓' : (n === active ? '进行中' : '待开始');
    }
    const fill = document.getElementById('af-progress-fill');
    if (fill) fill.style.width = Math.round(active / 4 * 100) + '%';
    const txt = document.getElementById('af-progress-text');
    if (txt) txt.textContent = '当前第 ' + active + ' / 4 步';
    const guide = document.getElementById('af-guide-text');
    if (guide) {
      if (active === 2 && (a.candidates || []).length) guide.textContent = '第 2 步：从下方候选商品中选择一个并确认拆解；也可继续修改名称/图片后直接点「AI 识图拆解」。';
      else guide.textContent = active === 2 ? '第 2 步：点击「AI 识图拆解」生成草稿；填写了商品链接时，可先点「抓取链接」自动抓取后再拆解。' : '第 1 步：先上传产品图片；没有图片时，填写产品名称或粘贴页面文本也可以开始拆解。';
    }
  }

  function afReadInputs() {
    const a = afEnsure();
    const n = document.getElementById('af-name');
    if (n) a.name = n.value.trim();
    const s = document.getElementById('af-sub');
    if (s) a.sub = s.value;
    const api = document.getElementById('af-api');
    if (api) { a.apiBase = api.value.trim(); S.setPref('apiBase', a.apiBase); }
    const p = document.getElementById('af-paste');
    if (p) a.pasted = p.value;
    const l = document.getElementById('af-link');
    if (l) a.link = l.value.trim();
    return a;
  }

  function afRenderDraft(ai) {
    const a = afEnsure();
    const draft = window.TD_AUTOFILL.buildDraftFromAI(state, {
      name: a.name,
      subCategory: a.sub,
      image: a.image,
      market: a.market || {},
      ai: ai || {}
    });
    draft.fields = window.TD_AUTOFILL.makeFields(draft);
    a.draft = draft;
    a.error = '';
    ui.afSwap = null;
    render();
  }

  async function afRunAnalyze() {
    const a = afReadInputs();
    const base = String(a.apiBase || S.getPref('apiBase', '') || C.DEFAULT_API).replace(/\/+$/, '');
    if (!base) { toast('先填后端地址（默认公网后端已预置）'); return false; }
    const img = a.image || (a.market && a.market.imageUrl) || '';
    if (!img && !a.name && !a.pasted) { toast('先上传产品图片（或至少填写名称/粘贴页面文本）'); return false; }
    const runId = ++ui.afRunId;
    afStartBusy('正在识图拆解…', '通义千问 VL 正在读取图片与参数，拆解部件、层级、材料建议与依据。', 'analyze');
    try {
      const pasted = a.pasted ? window.TD_AUTOFILL.parsePastedText(a.pasted) : {};
      const marketAttrs = (a.market && a.market.attrs) || {};
      const params = Object.assign({}, Object.keys(marketAttrs).length ? marketAttrs : (pasted.attrs || {}));
      const resp = await fetch(base + '/api/analyze', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name: a.name || (a.market && a.market.title) || '',
          title: (a.market && a.market.title) || pasted.title || '',
          image: img,
          params: params
        })
      });
      const data = await resp.json().catch(function () { return {}; });
      if (runId !== ui.afRunId) return false;
      if (!resp.ok || data.error) throw new Error(data.error || ('HTTP ' + resp.status));
      afStopBusy();
      afRenderDraft(data);
      toast((data.mock ? '已用示例拆解生成草稿（后端 MOCK=1）' : '已识图拆解并生成草稿') + '：' + ((data.parts || []).length) + ' 个部件，请逐项确认');
      return true;
    } catch (e) {
      if (runId !== ui.afRunId) return false;
      afStopBusy();
      a.error = e.message || String(e);
      render();
      toast('识图拆解失败：' + a.error);
      return false;
    }
  }

  function afParse() {
    const a = afReadInputs();
    if (!a.pasted) { toast('先把 1688 页面文本粘贴进来'); return; }
    try {
      const parsed = window.TD_AUTOFILL.parsePastedText(a.pasted);
      parsed.provider = 'paste';
      if (!a.name && parsed.title) a.name = parsed.title.slice(0, 80);
      a.market = parsed;
      a.error = '';
      render();
      afRunAnalyze();
    } catch (e) { toast('解析失败：' + e.message); }
  }

  async function afFetch() {
    const a = afReadInputs();
    const base = String(a.apiBase || S.getPref('apiBase', '') || C.DEFAULT_API).replace(/\/+$/, '');
    if (!base) { toast('先填后端地址'); return; }
    const q = String(a.name || '').trim();
    if (!q) { toast('先填写产品名称，再搜索候选商品'); return; }
    const runId = ++ui.afRunId;
    afStartBusy('正在搜索候选商品…', '正在请求后端检索候选商品；完成后会列出候选，由你确认后再拆解。', 'fetch');
    try {
      const resp = await fetch(base + '/api/search', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ q: q, image: a.image || '' })
      });
      if (runId !== ui.afRunId) return;
      const data = await resp.json().catch(function () { return {}; });
      if (runId !== ui.afRunId) return;
      if (!resp.ok || data.ok === false || data.error) throw new Error(data.error || ('HTTP ' + resp.status));
      afStopBusy();
      const list = Array.isArray(data.candidates) ? data.candidates : [];
      a.candidates = list;
      a.selected = -1;
      a.searchMock = !!(data.mock || data.provider === 'mock' || list.some(function (c) { return c && c.mock; }));
      a.searchProvider = data.provider || '';
      a.searchNote = list.length ? (data.warning || '') : (data.warning || '没有搜索到候选商品，可改用「抓取链接」、粘贴页面文本或直接上传图片/填写名称拆解。');
      a.error = '';
      render();
      if (!list.length) { toast('没有搜索到候选商品'); return; }
      toast((a.searchMock ? '已返回 MOCK 示例候选（仅联调）' : '搜索到 ' + list.length + ' 个候选商品') + '，请先确认后再拆解');
    } catch (e) {
      if (runId !== ui.afRunId) return;
      afStopBusy();
      a.error = e.message || String(e);
      a.candidates = [];
      a.selected = -1;
      a.searchNote = '';
      render();
      toast('搜索候选商品失败：' + a.error);
    }
  }

  async function afUseCandidate(idx) {
    const a = afEnsure();
    const c = (a.candidates || [])[idx];
    if (!c) return;
    a.selected = idx;
    a.market = window.TD_AUTOFILL.candidateToMarket(c, a.searchProvider, a.searchMock || c.mock);
    if (!a.image && (c.image || c.imageUrl)) a.image = c.image || c.imageUrl;
    if (!a.link && c.url) a.link = c.url;
    if (!a.pasted) a.pasted = window.TD_AUTOFILL.formatLinkText(c);
    a.error = '';
    render();
    toast((a.searchMock || c.mock ? '已选用 MOCK 示例候选（仅联调）' : '已选用候选') + '：' + String(c.title || '').slice(0, 18) + '…，开始拆解');
    await afRunAnalyze();
  }

  async function afLink() {
    const a = afReadInputs();
    const base = String(a.apiBase || S.getPref('apiBase', '') || C.DEFAULT_API).replace(/\/+$/, '');
    const url = String(a.link || '').trim();
    if (!url) { toast('先粘贴商品链接'); return; }
    if (!base) { toast('抓取链接需要后端地址（本地 server/server.mjs 或已部署后端）'); return; }
    const runId = ++ui.afRunId;
    afStartBusy('正在抓取商品链接…', '正在读取页面标题、主图、价格与参数；完成后会自动继续 AI 识图拆解。', 'link');
    try {
      const resp = await fetch(base + '/api/link', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ url: url })
      });
      const data = await resp.json().catch(function () { return {}; });
      if (runId !== ui.afRunId) return;
      if (!resp.ok || data.ok === false) throw new Error(data.error || ('HTTP ' + resp.status));
      a.link = data.url || url;
      a.name = String(data.title || a.name || '').trim().slice(0, 80);
      if (data.image) a.image = data.image;
      a.sub = '';
      a.pasted = window.TD_AUTOFILL.formatLinkText(data);
      a.market = window.TD_AUTOFILL.linkToMarket(data);
      afStopBusy();
      render();
      const ok = await afRunAnalyze();
      if (ok) toast('已抓取链接并识图拆解（' + (data.platform === '1688' ? '1688' : '网页') + '）：' + String(data.title || '').slice(0, 18) + '…');
    } catch (e) {
      if (runId !== ui.afRunId) return;
      afStopBusy();
      a.error = e.message || String(e);
      render();
      toast('抓取链接失败：' + a.error);
    }
  }

  function afPart(id) {
    const d = afEnsure().draft;
    if (!d) return null;
    return (d.components || []).filter(function (c) { return c.id === id && c.kind === 'part'; })[0] || null;
  }

  function afConfirmAll() {
    const d = afEnsure().draft;
    if (!d) return;
    (d.fields || []).forEach(function (f) { f.confirmed = true; });
    (d.components || []).forEach(function (c) { if (c.kind === 'part') c.confirmed = true; });
    render();
  }

  function afSave() {
    const a = afEnsure();
    const d = a.draft;
    if (!d) return;
    const badF = (d.fields || []).filter(function (f) { return !f.confirmed; });
    const badP = (d.components || []).filter(function (c) { return c.kind === 'part' && !c.confirmed; });
    if (badF.length || badP.length) { toast('还有 ' + (badF.length + badP.length) + ' 项未确认'); return; }
    window.TD_AUTOFILL.applyFields(d, d.fields);
    const product = window.TD_AUTOFILL.toProduct(d);
    state.products.push(product);
    C.fillAutoProcesses([product], state.materials);
    persist();
    a.draft = null;
    a.error = '';
    a.candidates = [];
    a.selected = -1;
    a.searchNote = '';
    a.searchMock = false;
    a.searchProvider = '';
    ui.afSwap = null;
    a.market = null;
    a.pasted = '';
    location.hash = '#/product/' + product.id;
    toast('已生成产品：' + product.name);
  }

  function afReset() {
    ui.afRunId = (ui.afRunId || 0) + 1;
    afStopBusy();
    const base = afEnsure().apiBase;
    ui.auto = { name: '', sub: '', image: '', pasted: '', link: '', apiBase: base, market: null, draft: null, error: '', candidates: [], selected: -1, searchNote: '', searchMock: false, searchProvider: '' };
    ui.afSwap = null;
    render();
  }

  /* ---------- P1：拆解向导 / 竞品对比 ---------- */
  function saveWizardStep() {
    const product = currentProduct();
    if (!product) return;
    const stepIdx = Math.min(3, Math.max(0, Number(ui.wizardStep) || 0));
    const key = ['s1', 's2', 's3', 's4'][stepIdx];
    const fields = {};
    document.querySelectorAll('[data-wz]').forEach(function (ta) {
      fields[ta.getAttribute('data-wz')] = ta.value.trim();
    });
    product.wizard = product.wizard || {};
    product.wizard[key] = { fields: fields, done: true };
    persist();
    ui.wizardStep = Math.min(3, stepIdx + 1);
    render();
    toast(stepIdx === 3 ? '拆解向导已完成' : '已保存第 ' + (stepIdx + 1) + ' 步');
  }

  function toggleVs(id) {
    let sel = (ui.vsSelected || []).slice();
    if (sel.indexOf(id) >= 0) {
      if (sel.length <= 2) { toast('至少保留 2 个产品'); return; }
      sel = sel.filter(function (x) { return x !== id; });
    } else {
      sel.push(id);
      if (sel.length > 3) sel.shift();
    }
    ui.vsSelected = sel;
    render();
  }

  /* ---------- 事件 ---------- */
  document.addEventListener('click', function (e) {
    const target = e.target;
    if (target === modalEl) { closeModal(); return; }
    if (target === drawerEl) { ui.drawerMat = null; ui.drawerProc = null; ui.drawerCtx = null; ui.drawerUndo = null; renderDrawer(); return; }
    const el = target.closest('[data-action]');
    if (!el) return;
    const action = el.getAttribute('data-action');
    const id = el.getAttribute('data-id');
    const product = currentProduct();

    switch (action) {
      case 'filter-cat': ui.cat = el.getAttribute('data-cat'); render(); break;
      case 'filter-family': ui.family = el.getAttribute('data-family'); render(); break;
      case 'toggle-sidebar':
        ui.sidebarCollapsed = !ui.sidebarCollapsed;
        S.setPref('sidebarCollapsed', ui.sidebarCollapsed);
        render();
        break;
      case 'toggle-side-group':
        ui.sidebarOpen[id] = !(ui.sidebarOpen[id] !== false);
        render();
        break;
      case 'mat-view': ui.matView = el.getAttribute('data-view'); render(); break;
      case 'model-tier': ui.modelTier = el.getAttribute('data-tier'); render(); break;
      case 'diagram-mode': {
        ui.diagramMode = el.getAttribute('data-mode') === 'module' ? 'module' : 'part';
        render();
        break;
      }
      case 'prod-view': {
        ui.prodView = el.getAttribute('data-view');
        render();
        if (el.getAttribute('data-scroll') === '1') {
          const tabsEl = document.querySelector('.view-tabs');
          if (tabsEl && tabsEl.scrollIntoView) tabsEl.scrollIntoView({ behavior: 'smooth', block: 'start' });
        }
        break;
      }
      case 'wizard-step': ui.wizardStep = Number(el.getAttribute('data-step')) || 0; render(); break;
      case 'wizard-save-step': saveWizardStep(); break;
      case 'vs-toggle': toggleVs(el.getAttribute('data-id')); break;
      case 'fn-new': openFunctionModal(null); break;
      case 'fn-edit': openFunctionModal(product ? (product.functions || []).filter(function (f) { return f.id === id; })[0] || null : null); break;
      case 'fn-save': saveFunction(); break;
      case 'fn-del':
        if (product && window.confirm('删除这个功能？')) {
          product.functions = (product.functions || []).filter(function (f) { return f.id !== id; });
          persist();
          render();
          toast('已删除功能');
        }
        break;
      case 'fn-auto':
        if (!product) break;
        if ((product.functions || []).length && !window.confirm('已有功能，生成会覆盖，继续？')) break;
        product.functions = C.suggestFunctions(product, state.materials);
        persist();
        render();
        toast('已按分组生成 ' + product.functions.length + ' 个功能');
        break;
      case 'open-process': {
        const row = el.closest && el.closest('.proc-row');
        let step = el.getAttribute('data-step') || '';
        let method = el.getAttribute('data-method') || '';
        if (row) {
          const stepSel = row.querySelector('.proc-step');
          const methodSel = row.querySelector('.proc-method');
          if (stepSel) step = stepSel.value;
          if (methodSel) method = methodSel.value;
        }
        ui.drawerProc = { step: step, method: method, query: '' };
        ui.drawerMat = null;
        ui.drawerCtx = null;
        ui.drawerUndo = null;
        renderDrawer();
        break;
      }
      case 'open-process-search':
        ui.drawerProc = { step: '', method: '', query: '' };
        ui.drawerMat = null;
        ui.drawerCtx = null;
        ui.drawerUndo = null;
        renderDrawer();
        break;
      case 'clear-process-search':
        ui.drawerProc = Object.assign({}, ui.drawerProc || {}, { query: '' });
        renderDrawer();
        break;
      case 'proc-edit':
        ui.selectedPart = id;
        ui.prodView = 'structure';
        render();
        break;
      case 'flow-edit':
        beginFlowEdit();
        break;
      case 'flow-save':
        saveFlowEdit();
        break;
      case 'flow-reset': {
        const product = currentProduct();
        const part = product && product.components.filter(function (c) { return c.id === el.getAttribute('data-part'); })[0];
        if (part) {
          delete part.flowOverrides;
          delete part.laborRateOverride;
          persist();
          render();
          toast('已恢复参考区间');
        }
        break;
      }
      case 'step-add': {
        const rows = document.getElementById('proc-rows');
        if (!rows) break;
        const hint = rows.querySelector('p.muted');
        if (hint) hint.remove();
        rows.insertAdjacentHTML('beforeend', V.procRowHTML('下料', '激光切割', ''));
        break;
      }
      case 'step-del': {
        const row = el.closest('.proc-row');
        if (row) row.remove();
        break;
      }
      case 'checklist-add': {
        if (!product) break;
        const input = document.getElementById('ck-input');
        const text = input ? input.value.trim() : '';
        if (!text) { toast('先填检查项'); break; }
        product.checklist = product.checklist || [];
        product.checklist.push({ id: 'ck-' + Date.now().toString(36), item: text, done: false });
        persist();
        render();
        toast('已添加检查项');
        break;
      }
      case 'checklist-del':
        if (product) {
          const idx = String(el.getAttribute('data-index'));
          product.checklist = (product.checklist || []).filter(function (x, i) { return String(i) !== idx; });
          persist();
          render();
        }
        break;
      case 'checklist-template':
        if (product) {
          if ((product.checklist || []).length && !window.confirm('已有检查项，套用模板会覆盖，继续？')) break;
          const stamp = Date.now().toString(36);
          product.checklist = CHECKLIST_TEMPLATE.map(function (t, i) { return { id: 'ck-' + stamp + '-' + i, item: t, done: false }; });
          persist();
          render();
          toast('已套用拆解检查模板');
        }
        break;
      case 'import-bom': {
        const bom = document.getElementById('bom-import');
        if (bom) bom.click();
        break;
      }
      case 'download-template': downloadTemplate(); break;
      case 'import-reset': ui.importPlan = null; ui.importSwap = null; render(); break;
      case 'undo-import-swap': {
        const sw = ui.importSwap;
        if (sw && ui.importPlan && ui.importPlan.rows[sw.row]) {
          ui.importSwap = null;
          updateImportRow(sw.row, { matchedId: sw.fromId, confidence: sw.prevConfidence, reason: sw.prevReason });
          toast('已撤销替换');
        }
        break;
      }
      case 'import-confirm-all':
        (ui.importPlan ? ui.importPlan.rows : []).forEach(function (r) {
          if (r.matchedId && !r.errors.length) r.confirmed = true;
        });
        render();
        break;
      case 'import-commit': commitImport(); break;
      case 'af-analyze': afRunAnalyze(); break;
      case 'af-parse': afParse(); break;
      case 'af-link': afLink(); break;
      case 'af-fetch': afFetch(); break;
      case 'af-use-candidate': afUseCandidate(Number(el.getAttribute('data-idx'))); break;
      case 'af-confirm-all': afConfirmAll(); break;
      case 'af-save': afSave(); break;
      case 'af-reset': afReset(); break;
      case 'undo-af-swap': {
        const sw = ui.afSwap;
        const c = sw && afPart(sw.id);
        if (c && sw) {
          c.materialId = sw.fromId || '';
          ui.afSwap = null;
          render();
          toast(sw.fromId ? '已撤销替换' : '已撤销选择');
        }
        break;
      }
      case 'undo-np-swap': {
        const sw = ui.npSwap;
        const sel = document.getElementById('np-material');
        if (sel && sw) {
          const back = sw.fromId || '';
          sel.value = back;
          ui.npLastMaterial = back;
          ui.npSwap = null;
          refreshNewPartPreview();
          toast(back ? '已撤销替换' : '已撤销选择');
        }
        break;
      }
      case 'save-cost': {
        const product = getProduct(el.getAttribute('data-id'));
        if (!product) break;
        product.factoryPriceCNY = numVal('co-factory', 0) || 0;
        const byIndex = {};
        document.querySelectorAll('[data-ch]').forEach(function (inp) {
          const i = Number(inp.getAttribute('data-ch'));
          const f = inp.getAttribute('data-field');
          byIndex[i] = byIndex[i] || {};
          byIndex[i][f] = inp.value;
        });
        const list = product.channels || [];
        Object.keys(byIndex).forEach(function (k) {
          const i = Number(k);
          const ch = list[i] || { id: 'ch-' + Date.now().toString(36) + '-' + i };
          const raw = byIndex[k];
          ch.country = raw.country || ch.country || '巴西';
          ch.platform = raw.platform || ch.platform || '自定义';
          ch.name = raw.name || '';
          ch.currency = raw.currency || 'BRL';
          ch.price = Math.min(Math.max(0, Number(raw.price) || 0), 1e7);
          ch.freightCNY = Math.min(Math.max(0, Number(raw.freightCNY) || 0), 1e6);
          ch.warehouseCostCNY = Math.min(Math.max(0, Number(raw.warehouseCostCNY) || 0), 1e6);
          ch.warehouseCurrency = raw.warehouseCurrency || 'CNY';
          list[i] = ch;
        });
        product.channels = list;
        persist();
        render();
        toast('已保存，渠道毛利与模型已重算');
        break;
      }
      case 'add-channel': {
        const product = currentProduct();
        if (!product) break;
        product.channels = product.channels || [];
        product.channels.push({
          id: 'ch-' + Date.now().toString(36),
          country: '巴西',
          platform: 'Mercado Livre',
          name: '自营',
          currency: 'BRL',
          price: 0,
          freightCNY: 0,
          warehouseCostCNY: 0,
          warehouseCurrency: 'CNY'
        });
        persist();
        render();
        break;
      }
      case 'del-channel': {
        const product = currentProduct();
        const idx = Number(el.getAttribute('data-index'));
        if (product && product.channels && product.channels[idx]) {
          product.channels.splice(idx, 1);
          persist();
          render();
        }
        break;
      }
      case 'refresh-fx': {
        fetchRates(false);
        break;
      }
      case 'save-product-image': {
        const product = getProduct(el.getAttribute('data-id'));
        if (!product) break;
        product.image = val('prod-image-url');
        persist();
        render();
        toast(product.image ? '已更新产品图片' : '已清除产品图片');
        break;
      }
      case 'save-part-image': {
        const product = currentProduct();
        if (!product) break;
        const part = product.components.filter(function (c) { return c.id === el.getAttribute('data-id'); })[0];
        if (!part) break;
        part.image = val('part-image-url');
        persist();
        render();
        toast('已更新配件图片');
        break;
      }
      case 'clear-part-image': {
        const product = currentProduct();
        if (!product) break;
        const part = product.components.filter(function (c) { return c.id === el.getAttribute('data-id'); })[0];
        if (!part) break;
        part.image = '';
        persist();
        render();
        toast('已清除配件图片');
        break;
      }
      case 'toggle-node':
        ui.expanded[id] = !(ui.expanded[id] !== false);
        render();
        break;
      case 'select-part':
        ui.selectedPart = id;
        render();
        break;
      case 'add-part':
      case 'add-child':
        openPartModal(el.getAttribute('data-parent') || id || '');
        break;
      case 'save-part': savePart(); break;
      case 'delete-part':
        if (window.confirm('删除这个配件及其子配件？')) removePart(id);
        break;
      case 'use-material': {
        const sel = document.getElementById('edit-part-material');
        if (sel) { sel.value = el.getAttribute('data-mat'); refreshPartPreview(); refreshAutoProcessRowsAfterMaterialChange(); }
        break;
      }
      case 'new-product': openProductModal(null); break;
      case 'edit-product': openProductModal(getProduct(id)); break;
      case 'save-product': saveProduct(id); break;
      case 'delete-product': deleteProduct(id); break;
      case 'save-new-part': addNewPart(el.getAttribute('data-parent')); break;
      case 'close-modal': closeModal(); break;
      case 'open-material': {
        const inDrawer = !!(el.closest && el.closest('.drawer-panel'));
        const partId = el.getAttribute('data-part') || '';
        ui.drawerProc = null;
        if (partId) {
          const prod = currentProduct();
          const part = prod && (prod.components || []).filter(function (c) { return c.id === partId; })[0];
          if (product && part) {
            if (!ui.drawerCtx || ui.drawerCtx.partId !== partId) ui.drawerUndo = null;
            ui.drawerCtx = { productId: prod.id, partId: partId };
          }
        } else if (!inDrawer) {
          ui.drawerCtx = null;
          ui.drawerUndo = null;
        }
        ui.drawerMat = id;
        renderDrawer();
        break;
      }
      case 'diagram-apply-material': {
        const prod = currentProduct();
        const part = prod && (prod.components || []).filter(function (c) { return c.id === el.getAttribute('data-part'); })[0];
        const mat = state.materials.filter(function (m) { return m.id === id; })[0];
        if (prod && part && mat && part.materialId !== id) {
          const prev = part.materialId || '';
          const prevMat = state.materials.filter(function (m) { return m.id === prev; })[0];
          if (typeof C.syncAutoProcessOnMaterialChange === 'function') {
            C.syncAutoProcessOnMaterialChange(part, prevMat, mat);
          }
          part.materialId = id;
          ui.drawerCtx = { productId: prod.id, partId: part.id };
          ui.drawerUndo = { productId: prod.id, partId: part.id, fromId: prev, toId: id };
          persist();
          render();
          toast('已替换为 ' + mat.name);
        }
        break;
      }
      case 'undo-diagram-material': {
        const prod = currentProduct();
        const part = prod && (prod.components || []).filter(function (c) { return c.id === el.getAttribute('data-part'); })[0];
        const undo = ui.drawerUndo;
        if (prod && part && undo && undo.partId === part.id) {
          const curMat = state.materials.filter(function (m) { return m.id === part.materialId; })[0];
          const restoreMat = state.materials.filter(function (m) { return m.id === undo.fromId; })[0];
          if (typeof C.syncAutoProcessOnMaterialChange === 'function') {
            C.syncAutoProcessOnMaterialChange(part, curMat, restoreMat);
          }
          part.materialId = undo.fromId;
          const name = (state.materials.filter(function (m) { return m.id === undo.fromId; })[0] || {}).name || '原材';
          ui.drawerUndo = null;
          persist();
          render();
          toast('已撤销替换，恢复 ' + name);
        }
        break;
      }
      case 'diagram-open-part': {
        const prod = currentProduct();
        const part = prod && (prod.components || []).filter(function (c) { return c.id === id; })[0];
        if (prod && part) {
          ui.selectedPart = part.id;
          ui.prodView = 'structure';
          ui.drawerMat = null;
          ui.drawerProc = null;
          ui.drawerCtx = null;
          ui.drawerUndo = null;
          render();
          renderDrawer();
        }
        break;
      }
      case 'diagram-part': {
        ui.selectedPart = id;
        ui.prodView = 'structure';
        render();
        toast('该部件尚未绑定材料，请在右侧选择材料');
        break;
      }
      case 'diagram-download': {
        const svg = document.getElementById('diagram-svg');
        if (!svg) break;
        const xml = '<?xml version="1.0" encoding="UTF-8"?>\n' + new XMLSerializer().serializeToString(svg);
        const blob = new Blob([xml], { type: 'image/svg+xml;charset=utf-8' });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        const pname = (product ? (product.name || product.id) : 'product').replace(/[\\/:*?"<>|]/g, '_');
        a.href = url;
        a.download = pname + '-拆解图.svg';
        document.body.appendChild(a);
        a.click();
        a.remove();
        setTimeout(function () { URL.revokeObjectURL(url); }, 1500);
        toast('已导出拆解图 SVG');
        break;
      }
      case 'close-drawer':
        ui.drawerMat = null;
        ui.drawerProc = null;
        ui.drawerCtx = null;
        ui.drawerUndo = null;
        renderDrawer();
        break;
      case 'gen-schemes': generateSchemes(); break;
      case 'undo-scheme-swap': {
        const sw = ui.schemeSwap;
        if (sw) swapMaterial(sw.componentId, sw.tier, sw.fromId, true);
        break;
      }
      case 'print-report': printReport(); break;
      case 'export-report': exportReport(); break;
      case 'export-csv': exportCSV(); break;
      case 'export-json': exportJSON(); break;
      case 'import-json': {
        const input = document.getElementById('file-import');
        if (input) input.click();
        break;
      }
      case 'reset-demo':
        if (!window.confirm('恢复示例数据会覆盖当前所有改动，确定？')) return;
        S.reset();
        state = seedState();
        C.applyEconomics(state.materials, state.products);
        normalizeStateFunctions();
        normalizeStateProcesses();
        persist();
        ui.selectedPart = null;
        ui.expanded = {};
        ui.drawerMat = null;
        ui.drawerProc = null;
        ui.drawerCtx = null;
        ui.drawerUndo = null;
        ui.schemeSwap = null;
        ui.importSwap = null;
        ui.afSwap = null;
        ui.cat = 'all';
        ui.family = 'all';
        location.hash = '#/products';
        render();
        toast('已恢复示例数据');
        break;
      default:
        break;
    }
  });

  document.addEventListener('change', function (e) {
    if (e.target.closest && (e.target.closest('[data-flow-field]') || e.target.closest('[data-flow-rate]'))) return;
    const stepSel = e.target.closest && e.target.closest('[data-proc-step]');
    if (stepSel) {
      const row = stepSel.closest('.proc-row');
      const methodSel = row && row.querySelector('[data-proc-method]');
      if (methodSel) {
        const lib = C.PROCESS_LIBRARY.filter(function (s) { return s.step === stepSel.value; })[0];
        methodSel.innerHTML = ((lib && lib.methods) || []).map(function (m) {
          return '<option value="' + m + '">' + m + '</option>';
        }).join('');
      }
      return;
    }
    const el = e.target.closest('[data-action]');
    if (!el) {
      if (e.target.id === 'ws-budget') {
        const label = document.getElementById('ws-budget-val');
        if (label) label.textContent = e.target.value;
      }
      if (e.target.id === 'edit-part-material') {
        refreshPartPreview();
        refreshAutoProcessRowsAfterMaterialChange();
      }
      if (e.target.id === 'np-role') refreshNewPartPreview();
      if (e.target.id === 'np-material') {
        const prev = ui.npLastMaterial || '';
        const to = e.target.value || '';
        ui.npSwap = prev !== to ? { fromId: prev, toId: to } : null;
        ui.npLastMaterial = to;
        refreshNewPartPreview();
      }
      const field = e.target.getAttribute && e.target.getAttribute('data-field');
      if (field === 'platform') {
        const idx = e.target.getAttribute('data-ch');
        const preset = (C.CHANNEL_PRESETS || []).filter(function (x) { return x.platform === e.target.value; })[0];
        const fee = idx != null ? document.querySelector('[data-ch="' + idx + '"][data-field="feePct"]') : null;
        if (preset && fee) fee.value = preset.feePct;
      }
      if (e.target.type === 'file' && e.target.getAttribute('data-upload')) {
        handleImageUpload(e.target);
      }
      return;
    }
    const action = el.getAttribute('data-action');
    if (action === 'af-field') {
      const d = afEnsure().draft;
      if (d) {
        (d.fields || []).forEach(function (f) { if (f.key === el.getAttribute('data-key')) f.confirmed = !!el.checked; });
        render();
      }
      return;
    }
    if (action === 'af-part-confirm') {
      const c = afPart(el.getAttribute('data-id'));
      if (c) { c.confirmed = !!el.checked; render(); }
      return;
    }
    if (action === 'af-part-material') {
      const c = afPart(el.getAttribute('data-id'));
      if (c) {
        const fromId = c.materialId || '';
        const toId = el.value || '';
        c.materialId = toId;
        ui.afSwap = (fromId !== toId) ? { id: c.id, fromId: fromId, toId: toId } : null;
        render();
      }
      return;
    }
    if (action === 'import-material') {
      const rowIdx = Number(el.getAttribute('data-row'));
      const row = ui.importPlan && ui.importPlan.rows[rowIdx];
      if (row) {
        const fromId = row.matchedId || '';
        const toId = el.value || '';
        ui.importSwap = (fromId !== toId) ? {
          row: rowIdx, fromId: fromId, toId: toId, prevConfidence: row.confidence, prevReason: row.reason
        } : null;
        updateImportRow(rowIdx, {
          matchedId: toId,
          confidence: toId ? 'high' : 'none',
          reason: toId ? '手动选择' : '未匹配'
        });
      }
      return;
    }
    if (action === 'import-confirm') {
      updateImportRow(Number(el.getAttribute('data-row')), { confirmed: !!el.checked });
      return;
    }
    if (action === 'checklist-toggle') {
      const idx = Number(el.getAttribute('data-index'));
      const product = currentProduct();
      if (product && product.checklist && product.checklist[idx]) {
        product.checklist[idx].done = !!el.checked;
        persist();
        render();
      }
      return;
    }
    if (action === 'model-channel') {
      ui.modelChannel = el.value;
      render();
      return;
    }
    if (action === 'swap-material') {
      swapMaterial(el.getAttribute('data-component'), el.getAttribute('data-tier'), el.value);
    } else if (action === 'ws-budget') {
      const label = document.getElementById('ws-budget-val');
      if (label) label.textContent = el.value;
    }
  });

  document.addEventListener('change', function (e) {
    if (e.target && e.target.id === 'bom-import') {
      const file = e.target.files && e.target.files[0];
      loadBOMFile(file);
      e.target.value = '';
    }
  });

  document.addEventListener('dragover', function (e) {
    if (ui.route.name === 'import' && e.target.closest && e.target.closest('#import-drop')) e.preventDefault();
  });

  document.addEventListener('drop', function (e) {
    const zone = e.target.closest && e.target.closest('#import-drop');
    if (!zone) return;
    e.preventDefault();
    const file = e.dataTransfer && e.dataTransfer.files && e.dataTransfer.files[0];
    loadBOMFile(file);
  });

  document.addEventListener('input', function (e) {
    if (e.target.id === 'af-name' || e.target.id === 'af-sub' || e.target.id === 'af-api' || e.target.id === 'af-paste' || e.target.id === 'af-link') {
      afReadInputs();
      afRefreshInputUi();
      return;
    }
    if (e.target.id === 'proc-search-input') {
      ui.drawerProc = Object.assign({}, ui.drawerProc || {}, { query: e.target.value });
      renderDrawer();
      const inp = document.getElementById('proc-search-input');
      if (inp) {
        inp.focus();
        inp.setSelectionRange(inp.value.length, inp.value.length);
      }
      return;
    }
    const req = e.target.getAttribute && e.target.getAttribute('data-req');
    if (req) {
      const out = e.target.parentElement.querySelector('output');
      if (out) out.textContent = e.target.value;
      refreshPartPreview();
      return;
    }
    const fk = e.target.getAttribute && e.target.getAttribute('data-field');
    if (fk && ui.auto && ui.auto.draft) {
      (ui.auto.draft.fields || []).forEach(function (f) { if (f.key === fk) f.value = e.target.value; });
      return;
    }
    if (e.target.id === 'ws-budget') {
      const label = document.getElementById('ws-budget-val');
      if (label) label.textContent = e.target.value;
    }
  });

  document.addEventListener('submit', function (e) { e.preventDefault(); });

  document.addEventListener('keydown', function (e) {
    if (e.key === 'Escape') {
      if (ui.modal) closeModal();
      if (ui.drawerMat || ui.drawerProc) { ui.drawerMat = null; ui.drawerProc = null; renderDrawer(); }
    }
  });

  document.getElementById('file-import').addEventListener('change', function (e) {
    const file = e.target.files && e.target.files[0];
    if (file) importJSON(file);
    e.target.value = '';
  });

  /* ---------- 启动 ---------- */
  (function init() {
    const loaded = S.load();
    if (Array.isArray(loaded.products) && Array.isArray(loaded.materials)) {
      state = { products: loaded.products, materials: loaded.materials, schemeSets: loaded.schemeSets || {} };
    } else {
      state = seedState();
      persist();
    }
    state.settings = C.normalizeSettings(state.settings || loaded.settings || C.DEFAULT_SETTINGS);
    const imgs = window.TD_IMAGES || {};
    state.products.forEach(function (p) { if (!p.image && imgs[p.id]) p.image = imgs[p.id]; });
    C.applyEconomics(state.materials, state.products);
    const funcsChanged = normalizeStateFunctions();
    const procsChanged = normalizeStateProcesses();
    if (funcsChanged || procsChanged) persist();
    Object.keys(state.schemeSets || {}).forEach(function (pid) {
      const p = getProduct(pid);
      const set = state.schemeSets[pid];
      if (!p || !set || !Array.isArray(set.schemes)) return;
      set.schemes.forEach(function (s) { s.cost = C.evaluateCost(p, s, state.materials); });
    });
    window.addEventListener('hashchange', render);
    ui.sidebarCollapsed = !!S.getPref('sidebarCollapsed', false);
    render();
    const today = new Date().toISOString().slice(0, 10);
    const stale = !state.settings.fxAt || String(state.settings.fxAt).slice(0, 10) !== today;
    if (stale && location.protocol !== 'file:') fetchRates(true);
    if (!S.storageAvailable) {
      toast('本地存储不可用：改动只保存在内存里，刷新会丢，记得导出 JSON。');
    }
    document.body.classList.add('ready');
  })();
})();
