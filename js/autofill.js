/* 拆解台 · 产品拆解助手引擎（纯函数，浏览器 / Node 双用）
 * 部件来自通义千问 VL 对产品图片的真实拆解（/api/analyze），不再使用模板 BOM 克隆。
 */
(function (root) {
  'use strict';

  const SUB_CATEGORIES = ['走步机', '动感单车', '铁架床', '置物架', '其他'];
  const ROLES = ['结构件', '功能件', '外观件', '软性件', '表面处理', '电子件', '紧固件', '包装'];
  const LAYERS = ['系统', '总成', '零件', '标准件', '包装'];
  const CONF = ['high', 'medium', 'low'];

  const CATEGORY_RULES = [
    { re: /走步机|跑步机|treadmill/i, sub: '走步机', cat: 'fitness', catName: '健身器材' },
    { re: /动感单车|单车|健身车|spin|bike/i, sub: '动感单车', cat: 'fitness', catName: '健身器材' },
    { re: /铁架床|床架|床\b|bed/i, sub: '铁架床', cat: 'furniture', catName: '家居家具' },
    { re: /置物架|货架|收纳架|shelf/i, sub: '置物架', cat: 'furniture', catName: '家居家具' }
  ];

  function core() { return root.TDCore || null; }

  function guessCategory(name) {
    const text = String(name || '');
    for (let i = 0; i < CATEGORY_RULES.length; i += 1) {
      if (CATEGORY_RULES[i].re.test(text)) {
        return { subCategory: CATEGORY_RULES[i].sub, category: CATEGORY_RULES[i].cat, categoryName: CATEGORY_RULES[i].catName, guessed: true };
      }
    }
    return { subCategory: '', category: 'other', categoryName: '其他', guessed: false };
  }

  /* 从 1688/电商页面粘贴的文本或 HTML 里抽字段 */
  function parsePastedText(text) {
    let raw = String(text || '').replace(/\r/g, '');
    if (/<[a-z][\s\S]*>/i.test(raw)) {
      raw = raw.replace(/<script[\s\S]*?<\/script>/gi, ' ').replace(/<style[\s\S]*?<\/style>/gi, ' ').replace(/<[^>]+>/g, '\n');
    }
    const lines = raw.split('\n').map(function (s) { return s.replace(/\s+/g, ' ').trim(); }).filter(Boolean);
    const out = { title: '', price: null, priceText: '', supplier: '', attrs: {}, url: '', raw: raw.slice(0, 1500) };
    const urlMatch = raw.match(/https?:\/\/[^\s"'<>]+/);
    if (urlMatch) out.url = urlMatch[0];
    const attrRe = /^([^:：]{2,14})[:：]\s*(.{1,120})$/;
    const titleLines = [];
    lines.forEach(function (line) {
      const price = line.match(/(?:价格|售价|单价|批发价|起批价|¥|￥)\s*[:：]?\s*([0-9][0-9,.]*)/i) || line.match(/^([0-9]+(?:\.[0-9]+)?)\s*(?:元|CNY|RMB)/i);
      if (price && out.price == null) {
        const n = Number(String(price[1]).replace(/,/g, ''));
        if (isFinite(n) && n > 0) { out.price = n; out.priceText = line.slice(0, 120); }
      }
      const supplier = line.match(/(?:供应商|厂家|公司|店铺|供应商名称)[:：]\s*(.{2,60})/);
      if (supplier && !out.supplier) out.supplier = supplier[1].trim();
      const attr = line.match(attrRe);
      if (attr && !/^(价格|售价|单价|供应商|厂家)/.test(attr[1]) && out.attrs[attr[1]] == null) {
        out.attrs[attr[1].trim()] = attr[2].trim();
      }
      if (!attr && line.length >= 6 && line.length <= 80) titleLines.push(line);
    });
    if (!out.title) {
      const sorted = titleLines.slice().sort(function (a, b) { return b.length - a.length; });
      out.title = (sorted[0] || '').slice(0, 80);
    }
    if (!out.supplier && out.attrs['供应商']) out.supplier = out.attrs['供应商'];
    return out;
  }

  function roleProfile(role) {
    const c = core();
    if (c && c.ROLE_PROFILES && c.ROLE_PROFILES[role]) return c.ROLE_PROFILES[role];
    return { strength: 4, light: 3, cost: 3, weather: 3, feel: 2, process: 3, eco: 2, safety: 3 };
  }

  function requirementFor(role) {
    const req = {};
    const profile = roleProfile(role);
    (core() ? core().DIM_KEYS : Object.keys(profile)).forEach(function (k) { req[k] = profile[k]; });
    return req;
  }

  function normalizeRole(role) {
    const r = String(role || '').trim();
    if (ROLES.indexOf(r) >= 0) return r;
    const t = String(role || '');
    if (/包装|纸箱|说明|标签|内衬/.test(t)) return '包装';
    if (/螺|栓|卡扣|铆|销|紧固/.test(t)) return '紧固件';
    if (/电子|电机|主板|控制|屏|传感|电路|遥控|电源/.test(t)) return '电子件';
    if (/表面|涂层|喷漆|电镀|抛光/.test(t)) return '表面处理';
    if (/软|垫|海绵|泡棉|皮革|布|绒/.test(t)) return '软性件';
    if (/外观|壳|罩|盖|饰/.test(t)) return '外观件';
    if (/框|架|管|梁|柱|板|杆|轴|轮|链|飞轮|铰链/.test(t)) return '结构件';
    return '结构件';
  }

  /* AI 材质建议 → 材料库匹配（复用导入模块的匹配逻辑） */
  function matchMaterialClient(text, materials) {
    const t = String(text || '').trim();
    if (!t) return { material: null, confidence: 'none', reason: '无材质建议' };
    if (root.TDImport && typeof root.TDImport.matchMaterial === 'function') {
      return root.TDImport.matchMaterial(t, materials || []);
    }
    const needle = t.toLowerCase().replace(/\s+/g, '');
    const list = materials || [];
    let hit = list.find(function (m) { return String(m.name || '').toLowerCase().replace(/\s+/g, '') === needle; });
    if (!hit) hit = list.find(function (m) { return String(m.name || '').toLowerCase().replace(/\s+/g, '').indexOf(needle) >= 0 || needle.indexOf(String(m.name || '').toLowerCase().replace(/\s+/g, '')) >= 0; });
    if (hit) return { material: hit, confidence: 'medium', reason: '名称包含匹配' };
    return { material: null, confidence: 'none', reason: '未找到可匹配材料' };
  }

  function validConf(c) { return CONF.indexOf(c) >= 0 ? c : 'low'; }
  function intIn(v, lo, hi, dft) { const n = parseInt(v, 10); return isFinite(n) ? Math.max(lo, Math.min(hi, n)) : dft; }

  /* 通义千问 VL 识图结果 → 草稿（无模板；部件来自 AI；材料匹配到材料库） */
  function buildDraftFromAI(state, input) {
    const ai = input.ai || {};
    const market = input.market || {};
    const materials = (state && state.materials) || [];
    const name = String(input.name || market.title || ai.title || '').trim() || '未命名产品';
    const guessed = guessCategory(name + ' ' + (market.title || '') + ' ' + (ai.subCategory || ''));
    const category = ai.category === 'fitness' || ai.category === 'furniture' ? ai.category : (guessed.guessed ? guessed.category : 'other');
    const categoryName = category === 'fitness' ? '健身器材' : category === 'furniture' ? '家居家具' : (ai.categoryName || '其他');
    const subCategory = input.subCategory || ai.subCategory || guessed.subCategory || '其他';

    const stamp = Date.now().toString(36) + Math.floor(Math.random() * 1296).toString(36);
    const specs = [];
    const specKeys = {};
    (Array.isArray(ai.specs) ? ai.specs : []).forEach(function (s) {
      if (!s || !s.key) return;
      const k = String(s.key).trim();
      if (!k || specKeys[k]) return;
      specKeys[k] = true;
      specs.push({ key: k, value: String(s.value == null ? '' : s.value), confidence: validConf(s.confidence), source: 'ai', evidence: String(s.evidence || '') });
    });
    Object.keys(market.attrs || {}).forEach(function (k) {
      const hit = specs.filter(function (s) { return s.key === k; })[0];
      if (hit) { hit.value = String(market.attrs[k]); hit.confidence = 'high'; hit.source = 'market'; }
      else { specKeys[k] = true; specs.push({ key: k, value: String(market.attrs[k]), confidence: 'high', source: 'market' }); }
    });

    const warnings = [];
    (Array.isArray(ai.warnings) ? ai.warnings : []).forEach(function (w) { if (w) warnings.push(String(w)); });
    if (market.mock || market.provider === 'mock') warnings.push('候选商品为 MOCK 示例数据，不代表真实商品；请改用真实链接/文本或图片后重新拆解');
    if (market.title && input.name && candidateMatchScore(input.name, market.title) < 50) warnings.push('候选标题与你填写的产品名称差异较大，请确认是否为同一产品');
    if (!input.image && !market.imageUrl) warnings.push('未提供产品图片：本次拆解没有视觉依据，部件来自名称/文本推断，请补图后重新拆解或人工核对');
    if (!market.title) warnings.push('没有抓到商品标题，名称使用了你输入的内容');
    if (market.price == null) warnings.push('没有抓到价格，价格带需要你手动补');
    if (!market.supplier) warnings.push('没有抓到供应商');

    const partsIn = (Array.isArray(ai.parts) ? ai.parts : []).filter(function (p) { return p && String(p.name || '').trim(); });
    const groups = {};
    const groupList = [];
    const components = [];
    let gi = 0;
    partsIn.forEach(function (p, idx) {
      const mod = String(p.module || '部件清单').trim() || '部件清单';
      if (!groups[mod]) {
        const gid = 'af-g-' + stamp + '-' + gi;
        gi += 1;
        groups[mod] = gid;
        groupList.push(mod);
        components.push({ id: gid, parentId: '', kind: 'group', name: mod, role: '', qty: 1, importance: 0, materialId: '', note: '', source: 'ai', confidence: 'medium' });
      }
      const role = normalizeRole(p.role);
      const mh = String(p.materialHint || p.material || '').trim();
      const matched = matchMaterialClient(mh, materials);
      const conn = String(p.connection || '').trim();
      const proc = Array.isArray(p.process) ? p.process.map(function (x) { return String(x).trim(); }).filter(Boolean) : [];
      components.push({
        id: 'af-p-' + stamp + '-' + idx,
        parentId: groups[mod],
        kind: 'part',
        name: String(p.name).trim(),
        module: mod,
        layer: LAYERS.indexOf(p.layer) >= 0 ? p.layer : '零件',
        role: role,
        qty: intIn(p.qty, 1, 999, 1),
        importance: intIn(p.importance, 1, 5, 3),
        materialId: matched.material ? matched.material.id : '',
        materialHint: mh,
        materialClass: String(p.materialClass || ''),
        materialMatch: matched.material ? matched.confidence : 'none',
        materialMatchReason: matched.reason || '',
        connection: conn,
        process: proc,
        evidence: String(p.evidence || ''),
        source: p.source || 'ai',
        confidence: validConf(p.confidence),
        requirement: requirementFor(role),
        weightKg: '',
        note: String(p.note || ''),
        confirmed: false
      });
    });

    if (!partsIn.length) warnings.push('通义千问 VL 没有返回部件：请补充清晰的整机/部件图片与产品名称后重试，或保存后在结构分解里手动添加');

    return {
      state: 'draft',
      name: name,
      category: category,
      categoryName: categoryName,
      subCategory: subCategory,
      specs: specs,
      components: components,
      modules: groupList,
      aiModel: ai.provider || ai.model || 'dashscope',
      aiMock: Boolean(ai.mock),
      image: input.image || market.imageUrl || '',
      market: {
        provider: market.provider || 'manual',
        url: market.url || '',
        offerId: market.offerId || '',
        title: market.title || '',
        price: market.price == null ? null : market.price,
        currency: market.currency || 'CNY',
        supplier: market.supplier || '',
        imageUrl: market.imageUrl || ''
      },
      warnings: warnings,
      fieldsConfirmed: false
    };
  }

  function toProduct(draft, stamp) {
    const s = stamp || (Date.now().toString(36) + Math.floor(Math.random() * 1296).toString(36));
    const specMap = {};
    (draft.specs || []).forEach(function (s2) { specMap[s2.key] = s2.value; });
    const notes = [];
    if (draft.market && draft.market.supplier) notes.push({ label: '供应商', value: draft.market.supplier });
    if (draft.market && draft.market.price != null) notes.push({ label: '1688 报价', value: draft.market.currency + ' ' + draft.market.price });
    if (draft.market && draft.market.url) notes.push({ label: '来源', value: draft.market.url });
    notes.push({ label: '生成方式', value: '产品拆解助手 · 通义千问 VL 识图拆解' + (draft.aiModel ? '（' + draft.aiModel + '）' : '') + (draft.aiMock ? ' · 示例数据' : '') });
    return {
      id: 'pr-af-' + s,
      name: draft.name,
      brand: '',
      category: draft.category,
      categoryName: draft.categoryName,
      subCategory: draft.subCategory,
      market: '巴西',
      priceBand: draft.priceBand || '',
      launchYear: 2026,
      positioning: '产品拆解助手生成，待核对',
      targetUser: '',
      competitors: [],
      specs: specMap,
      marketNotes: notes,
      constraints: [],
      functions: [],
      components: draft.components,
      image: draft.image || '',
      source: draft.market,
      fieldMeta: {
        name: 'high',
        specs: (draft.specs || []).reduce(function (m, x) { m[x.key] = x.confidence; return m; }, {}),
        components: 'ai'
      }
    };
  }

  /* 草稿的可确认字段清单（名称/价格带/供应商/每个规格） */
  function makeFields(draft) {
    const fields = [
      { key: 'name', label: '产品名称', value: draft.name, confidence: 'high', source: 'input', confirmed: false },
      { key: 'priceBand', label: '价格带（BRL，可后补）', value: draft.priceBand || '', confidence: 'low', source: 'manual', confirmed: false },
      { key: 'supplier', label: '供应商', value: (draft.market && draft.market.supplier) || '', confidence: draft.market && draft.market.supplier ? 'high' : 'low', source: draft.market && draft.market.supplier ? 'market' : 'manual', confirmed: false }
    ];
    (draft.specs || []).forEach(function (s) {
      fields.push({ key: 'spec:' + s.key, label: s.key, value: s.value, confidence: s.confidence, source: s.source, confirmed: false });
    });
    return fields;
  }

  function applyFields(draft, fields) {
    (fields || []).forEach(function (f) {
      if (f.key === 'name') draft.name = f.value;
      else if (f.key === 'supplier') draft.market.supplier = f.value;
      else if (f.key === 'priceBand') draft.priceBand = f.value;
      else if (f.key.indexOf('spec:') === 0) {
        const k = f.key.slice(5);
        const spec = (draft.specs || []).filter(function (s) { return s.key === k; })[0];
        if (spec) spec.value = f.value;
      }
    });
    return draft;
  }

  /* 链接抓取结果 → 可粘贴文本（回填到文本框，便于用户修改后重新解析） */
  function formatLinkText(info) {
    const i = info || {};
    const lines = [];
    if (i.title) lines.push(String(i.title));
    if (i.price != null) lines.push('价格: ' + i.price + ' ' + (i.currency || 'CNY'));
    if (i.supplier) lines.push('供应商: ' + i.supplier);
    const params = i.params || i.attrs || {};
    Object.keys(params).forEach(function (k) { if (params[k] != null && params[k] !== '') lines.push(k + ': ' + params[k]); });
    if (i.url) lines.push('链接: ' + i.url);
    return lines.join('\n').slice(0, 4000);
  }

  /* 链接抓取结果 → market 入参 */
  function linkToMarket(info) {
    const i = info || {};
    return {
      provider: i.provider || (i.platform === '1688' ? '1688-link' : 'link'),
      url: i.url || '',
      offerId: i.offerId || '',
      title: i.title || '',
      price: i.price == null ? null : i.price,
      priceText: i.price == null ? '' : String(i.price),
      currency: i.currency || 'CNY',
      supplier: i.supplier || '',
      attrs: i.params || i.attrs || {},
      imageUrl: i.image || i.imageUrl || '',
      mock: !!i.mock
    };
  }

  /* 搜索候选 → market 入参（不覆盖用户已填写的名称/图片/文本） */
  function candidateToMarket(c, provider, mock) {
    const i = c || {};
    return {
      provider: (mock || i.mock) ? 'mock' : (i.provider || provider || 'search'),
      url: i.url || '',
      offerId: i.offerId || '',
      title: i.title || '',
      price: i.price == null ? null : i.price,
      priceText: i.price == null ? '' : String(i.price),
      currency: i.currency || 'CNY',
      supplier: i.supplier || '',
      attrs: i.attrs || i.params || {},
      imageUrl: i.image || i.imageUrl || '',
      mock: !!(mock || i.mock)
    };
  }

  /* 查询词与候选标题的粗略匹配度（0-100），用于提示候选是否跑题 */
  function candidateMatchScore(query, title) {
    function norm(s) {
      return String(s == null ? '' : s).toLowerCase().replace(/\s+/g, '').replace(/[，。、；：:,.!?？!()（）【】\[\]·\-_/|]/g, '');
    }
    const q = norm(query);
    const t = norm(title);
    if (!q || !t) return 0;
    if (t.indexOf(q) >= 0) return 100;
    let best = 0;
    const grams = [];
    for (let i = 0; i < q.length - 1; i += 1) grams.push(q.slice(i, i + 2));
    if (grams.length) {
      let hit = 0;
      const seen = {};
      grams.forEach(function (g) { if (!seen[g]) { seen[g] = 1; if (t.indexOf(g) >= 0) hit += 1; } });
      best = Math.max(best, Math.round(hit / Object.keys(seen).length * 100));
    }
    const tokens = String(query || '').toLowerCase().split(/[\s,，。、；:：/|]+/).map(norm).filter(function (x) { return x.length >= 2; });
    if (tokens.length) {
      const hits = tokens.filter(function (tok) { return t.indexOf(tok) >= 0; }).length;
      best = Math.max(best, Math.round(hits / tokens.length * 100));
    }
    return Math.min(100, best);
  }

  root.TD_AUTOFILL = {
    SUB_CATEGORIES: SUB_CATEGORIES,
    ROLES: ROLES,
    guessCategory: guessCategory,
    parsePastedText: parsePastedText,
    normalizeRole: normalizeRole,
    matchMaterial: matchMaterialClient,
    buildDraftFromAI: buildDraftFromAI,
    makeFields: makeFields,
    applyFields: applyFields,
    toProduct: toProduct,
    requirementFor: requirementFor,
    formatLinkText: formatLinkText,
    linkToMarket: linkToMarket,
    candidateToMarket: candidateToMarket,
    candidateMatchScore: candidateMatchScore
  };
})(typeof window !== 'undefined' ? window : globalThis);
