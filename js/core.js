/* 拆解台 · 核心算法层（浏览器 / Node 双用，无第三方依赖） */
(function (root, factory) {
  'use strict';
  const api = factory();
  if (typeof module === 'object' && module.exports) module.exports = api;
  if (root) root.TDCore = api;
})(typeof globalThis !== 'undefined' ? globalThis : this, function () {
  'use strict';

  const DIMS = [
    { key: 'strength', label: '强度', hint: '承重与抗变形' },
    { key: 'light', label: '轻量', hint: '重量与便携' },
    { key: 'cost', label: '成本', hint: '材料与加工成本' },
    { key: 'weather', label: '耐候', hint: '防锈 / 抗湿 / 抗 UV' },
    { key: 'feel', label: '质感', hint: '外观与触感档次' },
    { key: 'process', label: '易加工', hint: '成型 / 焊接 / 装配' },
    { key: 'eco', label: '环保', hint: '可回收与碳足迹' },
    { key: 'safety', label: '法规安全', hint: '认证与有害物质' }
  ];
  const DIM_KEYS = DIMS.map(function (d) { return d.key; });

  const SCENARIOS = [
    { id: 'home', name: '家用日常', desc: '均衡配置，成本与耐用兼顾', mult: {} },
    { id: 'value', name: '性价比优先', desc: '成本敏感，压材料与加工成本', mult: { cost: 1.5, feel: 0.9 } },
    { id: 'gift', name: '送礼体面', desc: '外观质感与安全认证优先', mult: { feel: 1.6, safety: 1.2 } },
    { id: 'pro', name: '专业耐用', desc: '强度与安全优先', mult: { strength: 1.4, safety: 1.3 } },
    { id: 'humid', name: '潮湿 / 沿海', desc: '巴西沿海高湿，耐候优先', mult: { weather: 1.6, strength: 1.15 } }
  ];

  const TIERS = [
    { id: 'entry', name: '入门', maxTier: 1, desc: '成本优先，允许非承载件降级' },
    { id: 'standard', name: '标准', maxTier: 2, desc: '主力款，关键件用中档材料' },
    { id: 'flagship', name: '旗舰', maxTier: 3, desc: '卖点优先，可用高档材料' }
  ];

  /* 部件角色 → 需求画像默认值（1-5） */
  const ROLE_PROFILES = {
    '结构件': { strength: 5, cost: 4, weather: 3, process: 3, safety: 3, feel: 2, light: 3, eco: 2 },
    '功能件': { strength: 3, cost: 3, weather: 3, process: 4, safety: 4, feel: 2, light: 3, eco: 2 },
    '外观件': { feel: 5, cost: 4, weather: 3, process: 4, safety: 3, strength: 2, light: 3, eco: 2 },
    '软性件': { feel: 4, cost: 4, strength: 2, weather: 3, safety: 3, process: 3, light: 3, eco: 2 },
    '表面处理': { weather: 5, cost: 3, feel: 3, safety: 4, strength: 2, process: 3, light: 4, eco: 2 },
    '电子件': { safety: 5, cost: 3, process: 3, strength: 2, weather: 3, feel: 2, light: 4, eco: 2 },
    '紧固件': { strength: 4, cost: 4, weather: 4, safety: 3, process: 3, feel: 2, light: 4, eco: 2 },
    '包装': { cost: 5, eco: 3, safety: 3, strength: 2, light: 4, process: 4, feel: 1, weather: 2 }
  };

  const COST_TIER_LABEL = { 1: '低', 2: '中', 3: '高' };
  /* 默认产品拆解助手后端（Render 免费实例；留空即用它） */
  const DEFAULT_API = 'https://teardown-api-0q60.onrender.com';
  const COST_POINTS = { 1: 25, 2: 55, 3: 85 };
  const WEIGHT_POINTS = { '轻': 33, '中': 66, '重': 100 };
  /* 材料成本 → 单台制造成本（加工 + 装配 + 物流损耗的粗略系数；可在报告里覆盖说明） */
  const PROCESS_MULTIPLIER = 1.4;

  /* 部件角色 → 可用材料族；部件自带 families 时优先（族外材料不参与选配） */
  const ROLE_FAMILIES = {
    '结构件': ['金属', '板材', '塑料'],
    '功能件': ['金属', '塑料', '橡胶/弹性体', '电子/磁材'],
    '外观件': ['塑料', '金属', '板材'],
    '软性件': ['软性材料', '橡胶/弹性体', '塑料'],
    '表面处理': ['表面处理'],
    '电子件': ['电子/磁材', '塑料'],
    '紧固件': ['金属'],
    '包装': ['包装']
  };

  function familiesFor(part) {
    if (part && Array.isArray(part.families) && part.families.length) return part.families;
    return ROLE_FAMILIES[(part && part.role) || ''] || null;
  }

  /* 过滤到允许的材料：part.candidates 白名单优先，其次按材料族；为空则退回全体，避免无解 */
  function candidateMaterials(materials, part) {
    const list = materials || [];
    if (part && Array.isArray(part.candidates) && part.candidates.length) {
      const picked = list.filter(function (m) { return part.candidates.indexOf(m.id) >= 0; });
      if (picked.length) return picked;
    }
    const fam = familiesFor(part);
    if (!fam) return list.slice();
    const out = list.filter(function (m) { return fam.indexOf(m.family) >= 0; });
    return out.length ? out : list.slice();
  }

  function clamp(v, lo, hi) { return Math.max(lo, Math.min(hi, v)); }
  function num(v, dft) { const n = Number(v); return isFinite(n) ? n : dft; }
  function round1(v) { return Math.round(v * 10) / 10; }
  function costPoints(tier) { return COST_POINTS[tier] || 55; }
  function weightPoints(feel) { return WEIGHT_POINTS[feel] || 66; }

  /* 需求画像：缺失维度用角色默认值填充并夹到 1-5 */
  function normalizeRequirement(req, role) {
    const base = ROLE_PROFILES[role] || ROLE_PROFILES['功能件'];
    const out = {};
    DIM_KEYS.forEach(function (k) {
      const v = req && req[k] != null ? req[k] : undefined;
      out[k] = clamp(num(v, base[k] == null ? 3 : base[k]), 1, 5);
    });
    return out;
  }

  function withMultiplier(req, mult) {
    const out = {};
    DIM_KEYS.forEach(function (k) {
      out[k] = clamp(num(req[k], 1) * num(mult && mult[k], 1), 0.5, 9);
    });
    return out;
  }

  /* 单材料匹配分：0-100，加权能力占加权满分的比例 */
  function scoreMaterial(requirement, properties, mult) {
    const req = withMultiplier(requirement || {}, mult || {});
    let sumW = 0;
    let sum = 0;
    const breakdown = DIMS.map(function (d) {
      const w = req[d.key] || 1;
      const cap = clamp(num(properties && properties[d.key], 1), 1, 5);
      sumW += w;
      sum += w * cap;
      return { key: d.key, label: d.label, weight: round1(w), cap: cap };
    });
    return {
      score: sumW ? Math.round((100 * sum) / (sumW * 5)) : 0,
      breakdown: breakdown
    };
  }

  /* 排序：得分高优先；同分时成本档低优先 */
  function rankMaterials(materials, requirement, mult, opts) {
    const filter = (opts && opts.maxTier) ? function (m) { return m.costTier <= opts.maxTier; } : function () { return true; };
    const list = [];
    (materials || []).forEach(function (m) {
      if (!filter(m)) return;
      const s = scoreMaterial(requirement, m.properties, mult);
      list.push({ material: m, score: s.score, breakdown: s.breakdown });
    });
    list.sort(function (a, b) {
      return (b.score - a.score) || (a.material.costTier - b.material.costTier);
    });
    return list;
  }

  /* 可解释理由：首要要求 + 最大短板 */
  function describe(requirement, material, mult) {
    const s = scoreMaterial(requirement, material.properties, mult);
    const byWeight = s.breakdown.slice().sort(function (a, b) { return b.weight - a.weight; });
    const top = byWeight[0];
    const gaps = s.breakdown.map(function (b) {
      return { key: b.key, label: b.label, weight: b.weight, cap: b.cap, gap: b.weight * (5 - b.cap) };
    }).sort(function (a, b) { return b.gap - a.gap; });
    const worst = gaps[0];
    const band = s.score >= 85 ? '匹配度高' : s.score >= 70 ? '匹配度中上' : s.score >= 55 ? '勉强可用' : '匹配度偏低';
    let text = top.label + '是首要要求（权重 ' + round1(top.weight) + '），' + material.name + ' 该项 ' + top.cap + '/5，' + band;
    if (worst && worst.cap <= 2 && worst.gap > 1) {
      text += '；最大短板是' + worst.label + ' ' + worst.cap + '/5';
    } else if (worst && worst.gap > 2) {
      text += '；' + worst.label + '（' + worst.cap + '/5）是相对弱项';
    }
    return { score: s.score, text: text, top: top ? top.key : '', worst: worst ? worst.key : '' };
  }

  /* 替换前后对比：保留同一需求画像，给出匹配分与 8 个维度的逐项变化 */
  function compareMaterials(requirement, fromMaterial, toMaterial, mult) {
    const req = withMultiplier(requirement || {}, mult || {});
    const a = scoreMaterial(requirement || {}, (fromMaterial && fromMaterial.properties) || null, mult);
    const b = scoreMaterial(requirement || {}, (toMaterial && toMaterial.properties) || null, mult);
    const dims = DIMS.map(function (d) {
      const av = fromMaterial ? clamp(num(fromMaterial.properties && fromMaterial.properties[d.key], 1), 1, 5) : null;
      const bv = toMaterial ? clamp(num(toMaterial.properties && toMaterial.properties[d.key], 1), 1, 5) : null;
      return {
        key: d.key,
        label: d.label,
        hint: d.hint || '',
        weight: round1(req[d.key] || 1),
        from: av,
        to: bv,
        delta: (av == null || bv == null) ? null : (bv - av)
      };
    });
    return { fromScore: a.score, toScore: b.score, delta: b.score - a.score, dims: dims };
  }

  /* 约束对需求画像的加权影响（只作用于匹配角色） */
  function withConstraintEffects(req, constraints, activeIds, part) {
    const out = {};
    DIM_KEYS.forEach(function (k) { out[k] = num(req[k], 1); });
    const active = activeIds || [];
    (constraints || []).forEach(function (c) {
      if (active.indexOf(c.id) < 0) return;
      if (!c.effect || !c.roles || c.roles.indexOf(part.role) < 0) return;
      Object.keys(c.effect).forEach(function (k) {
        out[k] = clamp(num(out[k], 1) + c.effect[k], 1, 5);
      });
    });
    return out;
  }

  /* 约束校验：只对 minCapability 类做硬校验，其它记为设计假设 */
  function evaluateConstraints(product, scheme, materials, activeIds) {
    const active = activeIds || [];
    const matById = {};
    (materials || []).forEach(function (m) { matById[m.id] = m; });
    const partById = {};
    ((product && product.components) || []).forEach(function (p) { partById[p.id] = p; });
    const risks = [];
    const assumptions = [];
    (product && product.constraints ? product.constraints : []).forEach(function (c) {
      if (active.indexOf(c.id) < 0) return;
      if (c.type === 'minCapability' && c.dim && c.min) {
        (scheme.entries || []).forEach(function (e) {
          const part = partById[e.componentId];
          const mat = matById[e.materialId];
          if (!part || !mat) return;
          if ((c.roles || []).indexOf(part.role) < 0) return;
          const cap = num(mat.properties && mat.properties[c.dim], 0);
          if (cap < c.min) {
            risks.push({
              level: 'high',
              text: c.label + '：' + part.name + ' 选用的 ' + mat.name + ' 在「' + dimLabel(c.dim) + '」只有 ' + cap + '/5，低于要求的 ' + c.min + '/5'
            });
          }
        });
      } else if (c.note) {
        assumptions.push({ id: c.id, label: c.label, note: c.note });
      }
    });
    return { risks: risks, assumptions: assumptions };
  }

  function dimLabel(key) {
    for (let i = 0; i < DIMS.length; i += 1) if (DIMS[i].key === key) return DIMS[i].label;
    return key;
  }

  /* 生成单套方案（tier + scenario + budget + constraints） */
  function buildScheme(product, materials, opts) {
    const options = opts || {};
    let tier = TIERS[1];
    for (let i = 0; i < TIERS.length; i += 1) if (TIERS[i].id === options.tier) tier = TIERS[i];
    let scenario = SCENARIOS[0];
    for (let i = 0; i < SCENARIOS.length; i += 1) if (SCENARIOS[i].id === options.scenario) scenario = SCENARIOS[i];
    const active = options.constraints || [];
    const parts = ((product && product.components) || []).filter(function (c) { return c.kind !== 'group'; });
    if (!parts.length) throw new Error('产品没有可评分的配件');

    const totalImp = parts.reduce(function (s, p) { return s + (p.importance || 1); }, 0);

    const plan = {};
    parts.forEach(function (p) {
      const base = normalizeRequirement(p.requirement, p.role);
      const req = withConstraintEffects(base, product.constraints, active, p);
      /* 先按材料族过滤，再套成本档；族内没有低档材料时放宽档位，绝不跨族 */
      const famCand = candidateMaterials(materials || [], p);
      const eligible = famCand.filter(function (m) { return m.costTier <= tier.maxTier; });
      const ranked = rankMaterials(eligible.length ? eligible : famCand, req, scenario.mult);
      /* 族内没有该档材料时放宽档位，但绝不跨族；用 relaxed 标记以便在方案里明示 */
      plan[p.id] = { part: p, req: req, ranked: ranked, relaxed: eligible.length === 0 && famCand.length > 0 };
    });

    const order = parts.slice().sort(function (a, b) { return (b.importance || 1) - (a.importance || 1); });
    const budget = clamp(num(options.budget, 60), 0, 100);
    const capPoints = budget * totalImp;
    let spent = 0;
    const picked = {};
    const notes = [];

    order.forEach(function (p, idx) {
      const entry = plan[p.id];
      const rest = order.slice(idx + 1);
      const reserve = rest.reduce(function (s, x) { return s + 25 * (x.importance || 1); }, 0);
      const allowance = capPoints - spent - reserve;
      const imp = p.importance || 1;
      let pick = null;
      for (let i = 0; i < entry.ranked.length; i += 1) {
        if (costPoints(entry.ranked[i].material.costTier) * imp <= allowance) { pick = entry.ranked[i]; break; }
      }
      if (!pick) {
        const cheap = entry.ranked.slice().sort(function (a, b) {
          return (costPoints(a.material.costTier) - costPoints(b.material.costTier)) || (b.score - a.score);
        })[0];
        pick = cheap;
        notes.push({
          level: 'warn',
          text: p.name + '：受预算约束，已换成成本档「' + COST_TIER_LABEL[pick.material.costTier] + '」的 ' + pick.material.name + '（匹配分 ' + pick.score + '）'
        });
      }
      spent += costPoints(pick.material.costTier) * imp;
      picked[p.id] = pick;
      if (plan[p.id].relaxed) {
        notes.push({
          level: 'info',
          text: p.name + '：材料族内没有低档材料，已放宽到「' + COST_TIER_LABEL[pick.material.costTier] + '」档的 ' + pick.material.name + '（匹配分 ' + pick.score + '）'
        });
      }
    });

    const entries = parts.map(function (p) {
      const pick = picked[p.id];
      const req = plan[p.id].req;
      const desc = describe(req, pick.material, scenario.mult);
      return {
        componentId: p.id,
        materialId: pick.material.id,
        score: desc.score,
        text: desc.text,
        requirement: req
      };
    });

    const scheme = {
      id: 'sc-' + (product.id || 'p') + '-' + tier.id,
      productId: product.id,
      tier: tier.id,
      tierName: tier.name,
      scenario: scenario.id,
      scenarioName: scenario.name,
      budget: budget,
      constraints: active,
      entries: entries,
      notes: notes,
      summary: {},
      risks: [],
      assumptions: []
    };
    return summarize(product, scheme, materials);
  }

  /* 汇总指数 + 约束校验 */
  function summarize(product, scheme, materials) {
    const matById = {};
    (materials || []).forEach(function (m) { matById[m.id] = m; });
    const parts = ((product && product.components) || []).filter(function (c) { return c.kind !== 'group'; });
    const partById = {};
    parts.forEach(function (p) { partById[p.id] = p; });
    const totalImp = parts.reduce(function (s, p) { return s + (p.importance || 1); }, 0) || 1;
    let cost = 0;
    let weight = 0;
    let feel = 0;
    let strength = 0;
    (scheme.entries || []).forEach(function (e) {
      const p = partById[e.componentId];
      const m = matById[e.materialId];
      if (!p || !m) return;
      const imp = p.importance || 1;
      cost += costPoints(m.costTier) * imp;
      weight += weightPoints(m.weightFeel) * imp;
      feel += ((m.properties.feel || 1) / 5) * 100 * imp;
      strength += ((m.properties.strength || 1) / 5) * 100 * imp;
    });
    scheme.summary = {
      costIndex: Math.round(cost / totalImp),
      weightIndex: Math.round(weight / totalImp),
      feelIndex: Math.round(feel / totalImp),
      strengthIndex: Math.round(strength / totalImp)
    };
    const check = evaluateConstraints(product, scheme, materials, scheme.constraints || []);
    const risks = check.risks || [];
    scheme.risks = risks.slice(0, 5);
    if (risks.length > 5) {
      scheme.risks.push({ level: 'info', text: '另有 ' + (risks.length - 5) + ' 项同类型约束风险，详见报告或逐项复核' });
    }
    scheme.assumptions = check.assumptions;
    scheme.cost = evaluateCost(product, scheme, materials);
    return scheme;
  }

  /* 三档一次生成 */
  function generateSchemeSet(product, materials, opts) {
    const base = opts || {};
    const list = TIERS.map(function (t) {
      return buildScheme(product, materials, {
        tier: t.id,
        scenario: base.scenario || 'home',
        budget: base.budget == null ? 60 : base.budget,
        constraints: base.constraints || []
      });
    });
    return {
      productId: product.id,
      scenario: base.scenario || 'home',
      budget: base.budget == null ? 60 : base.budget,
      constraints: base.constraints || [],
      generatedAt: new Date().toISOString(),
      schemes: list
    };
  }

  /* 替换方案中的单个部件材料后重算 */
  function swapSchemeMaterial(product, scheme, materials, componentId, materialId) {
    let found = false;
    let target = null;
    for (let i = 0; i < materials.length; i += 1) if (materials[i].id === materialId) target = materials[i];
    if (!target) return scheme;
    scheme.entries.forEach(function (e) {
      if (e.componentId !== componentId) return;
      e.materialId = materialId;
      const part = product.components.filter(function (p) { return p.id === componentId; })[0];
      const desc = describe(normalizeRequirement(part && part.requirement, part && part.role), target, null);
      e.score = desc.score;
      e.text = desc.text;
      found = true;
    });
    if (!found) return scheme;
    return summarize(product, scheme, materials);
  }

  /* ---------- 成本与毛利（单价数据来自 data.economics.js，缺省返回 0） ---------- */
  function economics() {
    return globalThis.TD_ECON || { materials: {}, parts: {} };
  }

  /* 把价格 / 密度 / 件重合并进内存数据（导入的 JSON 缺这些字段时也能算成本） */
  function applyEconomics(materials, products) {
    const eco = economics();
    const byId = {};
    (materials || []).forEach(function (m) { byId[m.id] = m; });
    (materials || []).forEach(function (m) {
      const e = eco.materials[m.id];
      if (!e) return;
      if (m.pricePerKg == null) m.pricePerKg = e.pricePerKg;
      if (m.density == null) m.density = e.density;
      if (m.marketPriceCNY == null) m.marketPriceCNY = e.marketPriceCNY;
    });
    (products || []).forEach(function (p) {
      (p.components || []).forEach(function (c) {
        const w = eco.parts[c.id];
        if (w != null && c.weightKg == null) c.weightKg = w;
        if (c.weightKg != null && c.baseDensity == null) {
          const m = byId[c.materialId];
          c.baseDensity = (m && m.density) || 1;
        }
      });
    });
    return { materials: materials, products: products };
  }

  function defaultDensity(material) {
    return (material && material.density) || 1.5;
  }

  /* 换材料后的件重：按密度比缩放；表面处理按涂层重量固定 */
  function entryWeightKg(part, material) {
    if (!part.weightKg) return 0;
    if ((part.role || '') === '表面处理') return part.weightKg;
    const base = part.baseDensity || defaultDensity(material);
    return part.weightKg * ((material.density || base) / base);
  }

  /* "R$ 899 – 1,299" → 1099 */
  function parsePriceBand(band) {
    const nums = String(band || '').replace(/R\$/g, '').match(/\d[\d.,]*/g) || [];
    const values = nums.map(function (s) { return Number(s.replace(/\./g, '').replace(/,/g, '')); })
      .filter(function (n) { return isFinite(n) && n > 0; });
    if (!values.length) return 0;
    return Math.round(values.reduce(function (a, b) { return a + b; }, 0) / values.length);
  }

  function evaluateCost(product, scheme, materials) {
    const matById = {};
    (materials || []).forEach(function (m) { matById[m.id] = m; });
    const partById = {};
    ((product && product.components) || []).forEach(function (p) { partById[p.id] = p; });
    let materialCost = 0;
    let totalWeight = 0;
    (scheme.entries || []).forEach(function (e) {
      const p = partById[e.componentId];
      const m = matById[e.materialId];
      if (!p || !m || !m.pricePerKg) return;
      const w = entryWeightKg(p, m) * (p.qty || 1);
      totalWeight += w;
      materialCost += w * m.pricePerKg;
    });
    const unitCost = materialCost * PROCESS_MULTIPLIER;
    const price = (product && (product.targetPrice || parsePriceBand(product.priceBand))) || 0;
    const margin = price ? price - unitCost : null;
    return {
      material: Math.round(materialCost),
      unit: Math.round(unitCost),
      price: price || null,
      margin: margin == null ? null : Math.round(margin),
      marginPct: margin == null || !price ? null : Math.round((margin / price) * 100),
      weightKg: Math.round(totalWeight * 10) / 10
    };
  }

  /* ---------- 渠道售价 / 汇率 / 平台费率 / 成本区间 ---------- */
  const CURRENCIES = ['BRL', 'USD', 'ARS', 'CLP', 'MXN', 'CNY'];
  const DEFAULT_SETTINGS = {
    fx: { BRL: 1, CNY: 0.78, USD: 7.2, ARS: 0.006, CLP: 0.0075, MXN: 0.38 },
    fxAt: '',
    fxSource: '内置兜底',
    adPct: 10
  };

  /* 平台佣金 + 固定服务费：按售价（BRL）区间自动套用；费率是参考值，以平台后台为准 */
  const PLATFORM_FEES = {
    'Mercado Livre': {
      source: 'Mercado Livre 2026：Clássico 10–14% / Premium 15–19%，固定费自 2025-03 按售价分档',
      tiers: [
        { max: 12.5, pct: 50, fixed: 0, label: '≤ R$12.50：50% 佣金' },
        { max: 29, pct: 13, fixed: 6.25, label: 'R$12.50–29：13% + R$6.25' },
        { max: 50, pct: 13, fixed: 6.5, label: 'R$29–50：13% + R$6.50' },
        { max: 79, pct: 13, fixed: 6.75, label: 'R$50–79：13% + R$6.75' },
        { max: Infinity, pct: 13, fixed: 0, label: '≥ R$79：13%，无固定费' }
      ]
    },
    'Amazon': {
      source: 'Amazon BR 2026：类目佣金 10–15%，最低 R$1/2；家居 15% 至 R$200 后 10%（按家居口径预置）',
      tiers: [
        { max: 200, pct: 15, fixed: 2, label: '≤ R$200：15% + 最低 R$2' },
        { max: Infinity, pct: 10, fixed: 2, label: '> R$200：10% + 最低 R$2' }
      ]
    },
    'Shopee': {
      source: 'Shopee BR 2026-10-01 起（CNPJ）：按售价分四档，含交易与免运成本',
      tiers: [
        { max: 79.99, pct: 20, fixed: 4.5, label: '≤ R$79.99：20% + R$4.50' },
        { max: 99.99, pct: 14, fixed: 16, label: 'R$80–99.99：14% + R$16' },
        { max: 199.99, pct: 14, fixed: 20, label: 'R$100–199.99：14% + R$20' },
        { max: Infinity, pct: 14, fixed: 26, label: '≥ R$200：14% + R$26' }
      ]
    },
    'Magalu': {
      source: 'Magalu 2026：新卖家佣金降至 9.9%，按件固定服务费 R$5.50（原 18% + R$5.00）',
      tiers: [{ max: Infinity, pct: 9.9, fixed: 5.5, label: '统一 9.9% + R$5.50' }]
    },
    'TikTok Shop': {
      source: 'TikTok Shop BR 2026-07-15 起：50 雷分两档',
      tiers: [
        { max: 50, pct: 10, fixed: 4, label: '< R$50：10% + R$4' },
        { max: Infinity, pct: 6, fixed: 6, label: '≥ R$50：6% + R$6' }
      ]
    }
  };

  const CHANNEL_PRESETS = [
    { key: 'ml', country: '巴西', platform: 'Mercado Livre', name: '自营', currency: 'BRL' },
    { key: 'amz', country: '巴西', platform: 'Amazon', name: '自营', currency: 'BRL' },
    { key: 'shopee', country: '巴西', platform: 'Shopee', name: '自营', currency: 'BRL' },
    { key: 'magalu', country: '巴西', platform: 'Magalu', name: '自营', currency: 'BRL' },
    { key: 'tiktok', country: '巴西', platform: 'TikTok Shop', name: '自营', currency: 'BRL' }
  ];

  function normalizeSettings(s) {
    const rawAd = s && s.adPct != null ? Number(s.adPct) : DEFAULT_SETTINGS.adPct;
    const out = {
      fx: Object.assign({}, DEFAULT_SETTINGS.fx),
      fxAt: (s && s.fxAt) || '',
      fxSource: (s && s.fxSource) || DEFAULT_SETTINGS.fxSource,
      adPct: isFinite(rawAd) && rawAd >= 0 ? rawAd : DEFAULT_SETTINGS.adPct
    };
    if (s && s.fx) {
      Object.keys(s.fx).forEach(function (k) {
        const v = Number(s.fx[k]);
        if (isFinite(v) && v > 0) out.fx[k] = v;
      });
    }
    return out;
  }

  /* 实时汇率：传入以 CNY 为基准的 rates（1 CNY = rates[cur]），换算成「每 1 单位外币 = X BRL」 */
  function applyLiveRates(rates, prev) {
    const out = normalizeSettings(prev);
    if (!rates || !rates.BRL) return out;
    Object.keys(rates).forEach(function (cur) {
      const r = Number(rates[cur]);
      if (isFinite(r) && r > 0) out.fx[cur] = Math.round((rates.BRL / r) * 10000) / 10000;
    });
    out.fx.BRL = 1;
    if (rates.CNY) out.fx.CNY = Math.round((rates.BRL / rates.CNY) * 10000) / 10000;
    else out.fx.CNY = Math.round(rates.BRL * 10000) / 10000;
    out.fxAt = new Date().toISOString();
    out.fxSource = (prev && prev.fxSource) || '实时汇率';
    return out;
  }

  /* 平台费率：按售价 BRL 落到区间，返回 { pct, fixed, label } */
  function platformFee(platform, priceBRL) {
    const cfg = PLATFORM_FEES[platform];
    if (!cfg) return { pct: 0, fixed: 0, label: '未配置平台费率' };
    const price = Number(priceBRL) || 0;
    const tier = cfg.tiers.filter(function (t) { return price < t.max; })[0] || cfg.tiers[cfg.tiers.length - 1];
    return { pct: tier.pct, fixed: tier.fixed, label: tier.label, source: cfg.source };
  }

  function productWeightKg(product) {
    let w = 0;
    ((product && product.components) || []).forEach(function (p) {
      if (p.kind === 'part') w += (Number(p.weightKg) || 0) * (Number(p.qty) || 1);
    });
    return Math.round(w * 10) / 10;
  }

  /* 单渠道成本与毛利：人民币汇总，再折算雷亚尔展示
   * 毛利CNY = 售价CNY − 出厂价CNY − 售价×佣金率 − 固定服务费 − 海运费CNY − 售价×广告售后%
   * 平台佣金/服务费按 BRL 售价区间套用后折回 CNY。 */
  function channelCost(product, channel, settings, fallbackCostBRL) {
    const st = normalizeSettings(settings);
    const fx = st.fx[channel.currency || 'BRL'] || 1;
    const brlPerCNY = st.fx.CNY || 0.78;
    const priceBRL = Math.round((Number(channel.price) || 0) * fx * 100) / 100;
    const fee = platformFee(channel.platform, priceBRL);
    const commissionBRL = Math.round(priceBRL * fee.pct) / 100;
    const fixedBRL = Math.round((fee.fixed || 0) * 100) / 100;
    const adPct = Number(st.adPct) || 0;
    const adBRL = Math.round(priceBRL * adPct) / 100;
    const freightCNY = Math.min(1e6, Math.max(0, Math.round((Number(channel.freightCNY) || 0) * 100) / 100));
    const warehouseCurrency = channel.warehouseCurrency || 'CNY';
    const warehouseAmount = Math.min(1e6, Math.max(0, Number(channel.warehouseCostCNY) || 0));
    const cnyPerUnit = warehouseCurrency === 'CNY' ? 1 : (brlPerCNY > 0 ? (Number(st.fx[warehouseCurrency]) || 0) / brlPerCNY : 0);
    const warehouseCNY = Math.max(0, Math.round(warehouseAmount * cnyPerUnit * 100) / 100);
    /* 海运费不确定：填了用海运费，没填用到仓成本 */
    /* 两种物流口径：
     * 1) 填了海运费 → 成本含出厂价 + 海运费（海运费优先）
     * 2) 只填到仓成本 → 到仓成本已含出厂价与物流，不再扣出厂价
     * 两者都填 → 以海运费为准，到仓成本忽略（界面会标明）
     */
    const useFreight = freightCNY > 0;
    const useWarehouse = !useFreight && warehouseCNY > 0;
    const logisticsCNY = useFreight ? freightCNY : (useWarehouse ? warehouseCNY : 0);
    const logisticsSource = useFreight ? 'freight' : (useWarehouse ? 'warehouse' : 'none');
    const factoryDeducted = !useWarehouse;
    const factoryCNY = Number(product && product.factoryPriceCNY) > 0
      ? Number(product.factoryPriceCNY)
      : (Number(fallbackCostBRL) > 0 ? Math.round((Number(fallbackCostBRL) / brlPerCNY) * 100) / 100 : 0);
    const priceCNY = Math.round((priceBRL / brlPerCNY) * 100) / 100;
    const commissionCNY = Math.round((commissionBRL / brlPerCNY) * 100) / 100;
    const fixedCNY = Math.round((fixedBRL / brlPerCNY) * 100) / 100;
    const adCNY = Math.round((adBRL / brlPerCNY) * 100) / 100;
    const costCNY = Math.round(((factoryDeducted ? factoryCNY : 0) + commissionCNY + fixedCNY + logisticsCNY + adCNY) * 100) / 100;
    const profitCNY = Math.round((priceCNY - costCNY) * 100) / 100;
    return {
      priceBRL: priceBRL,
      priceCNY: priceCNY,
      factoryCNY: factoryCNY,
      commissionBRL: commissionBRL,
      commissionCNY: commissionCNY,
      fixedBRL: fixedBRL,
      fixedCNY: fixedCNY,
      freightCNY: freightCNY,
      freightBRL: Math.round(logisticsCNY * brlPerCNY * 100) / 100,
      warehouseCNY: warehouseCNY,
      warehouseBRL: Math.round(warehouseCNY * brlPerCNY * 100) / 100,
      warehouseCurrency: warehouseCurrency,
      warehouseAmount: warehouseAmount,
      warehouseRate: cnyPerUnit,
      logisticsCNY: logisticsCNY,
      logisticsBRL: Math.round(logisticsCNY * brlPerCNY * 100) / 100,
      logisticsSource: logisticsSource,
      factoryDeducted: factoryDeducted,
      adBRL: adBRL,
      adCNY: adCNY,
      costCNY: costCNY,
      costBRL: Math.round(costCNY * brlPerCNY * 100) / 100,
      profitCNY: profitCNY,
      profitBRL: Math.round(profitCNY * brlPerCNY * 100) / 100,
      margin: Math.round(profitCNY * brlPerCNY * 100) / 100,
      marginPct: priceCNY > 0 ? Math.round((profitCNY / priceCNY) * 100) : null,
      feePct: fee.pct,
      feeLabel: fee.label,
      weightKg: Number(product && product.weightKg) > 0 ? Number(product.weightKg) : productWeightKg(product),
      routeName: ''
    };
  }

  /* 单件材料成本区间（估算 ±20% / +25%） */
  function partCostRange(part, material) {
    if (!part || !material || !material.pricePerKg) return null;
    const w = entryWeightKg(part, material) * (Number(part.qty) || 1);
    const mid = w * material.pricePerKg * PROCESS_MULTIPLIER;
    return { low: Math.round(mid * 0.8), mid: Math.round(mid), high: Math.round(mid * 1.25) };
  }

  /* 国内市面参考价口径：material.marketPriceCNY 元/kg × 件重 × 数量 × 工艺系数 */
  function partCostCNY(part, material) {
    if (!part || !material || material.marketPriceCNY == null) return null;
    const price = Number(material.marketPriceCNY);
    if (!isFinite(price) || price <= 0) return null;
    const w = entryWeightKg(part, material);
    if (!w) return null;
    return Math.round(w * (Number(part.qty) || 1) * price * PROCESS_MULTIPLIER * 100) / 100;
  }

  /* 部件人民币参考价明细：把件重、数量、材料单价与制造系数拆开，便于核对口径 */
  function partCostCNYBreakdown(part, material) {
    if (!part || !material || material.marketPriceCNY == null) return null;
    const price = Number(material.marketPriceCNY);
    if (!isFinite(price) || price <= 0) return null;
    const weightKg = entryWeightKg(part, material);
    if (!weightKg) return null;
    const qty = Number(part.qty) || 1;
    const totalWeightKg = Math.round(weightKg * qty * 1000) / 1000;
    const materialCostCNY = Math.round(weightKg * qty * price * 100) / 100;
    const cost = Math.round(weightKg * qty * price * PROCESS_MULTIPLIER * 100) / 100;
    return {
      unitPrice: price,
      weightKg: Math.round(weightKg * 1000) / 1000,
      qty: qty,
      totalWeightKg: totalWeightKg,
      materialCostCNY: materialCostCNY,
      processMultiplier: PROCESS_MULTIPLIER,
      cost: cost
    };
  }

  function partCostRangeCNY(part, material) {
    const mid = partCostCNY(part, material);
    if (mid == null) return null;
    return { low: Math.round(mid * 0.8 * 10) / 10, mid: mid, high: Math.round(mid * 1.25 * 10) / 10 };
  }

  /* 拆解方法论：层类型 / 连接方式 / 工艺库 */
  const LAYERS = ['系统', '总成', '零件', '标准件', '包装'];
  const CONNECTIONS = ['焊接', '螺栓', '卡扣', '铆接', '胶接', '卡箍', '无'];
  const PROCESS_LIBRARY = [
    { step: '下料', methods: ['激光切割', '锯切', '冲压', '裁切'] },
    { step: '成型', methods: ['折弯', '冲压', '注塑', '挤出', '压铸', '发泡'] },
    { step: '连接', methods: ['焊接', '螺栓', '铆接', '卡扣', '胶接', '缝制'] },
    { step: '表面', methods: ['喷塑', '电镀', '阳极氧化', '喷涂', '无'] },
    { step: '装配', methods: ['预装', '总装', '调试'] },
    { step: '检验', methods: ['全检', '抽检', '老化测试'] }
  ];

  /* 工艺流程参考参数：设备、单件工时（h/件）与良率（%）均为参考区间估算，用于成本与产能初筛 */
  const PROCESS_LABOR_RATE_CNY = 45;
  const PROCESS_ROUTE_DISCLAIMER = '设备、工时、良率与人工成本均为基于通用工艺经验的估算参考区间，并已按部件制造复杂度（角色、材料族、层级、件重、重要度、连接方式）与工序难度做分级估算，不代表实际产线报价或承诺产能；实际值受设备型号、自动化程度、批量、模具、熟练度与现场管理影响，需以供应商报价和试产实测校准。参考人工费率按工序难度分级（约 ¥32–65/h），不含设备折旧、能耗、管理费与不良材料损失。';
  const PROCESS_PARAMS = {
    '激光切割': { equip: '光纤激光切割机', hours: [0.02, 0.06], yield: [98, 99.5], rate: [52, 65], skill: '精密/高技能' },
    '锯切': { equip: '圆盘锯 / 带锯机', hours: [0.015, 0.04], yield: [97, 99], rate: [38, 45], skill: '熟练操作' },
    '冲压': { equip: '冲床 + 模具', hours: [0.008, 0.025], yield: [96, 99], rate: [40, 48], skill: '熟练操作' },
    '裁切': { equip: '裁断机 / 裁切工位', hours: [0.01, 0.03], yield: [98, 99.5], rate: [32, 38], skill: '基础操作' },
    '折弯': { equip: '数控折弯机', hours: [0.02, 0.05], yield: [97, 99], rate: [43, 50], skill: '熟练操作' },
    '注塑': { equip: '注塑机 + 模具', hours: [0.01, 0.04], yield: [95, 98.5], rate: [40, 47], skill: '熟练操作' },
    '挤出': { equip: '挤出机 / 挤出生线', hours: [0.01, 0.03], yield: [95, 98], rate: [38, 45], skill: '熟练操作' },
    '压铸': { equip: '压铸机 + 模具', hours: [0.015, 0.05], yield: [93, 97], rate: [46, 55], skill: '技术工种' },
    '发泡': { equip: '发泡成型机', hours: [0.02, 0.06], yield: [93, 97], rate: [36, 43], skill: '熟练操作' },
    '焊接': { equip: '焊机 / 焊接机械手', hours: [0.05, 0.15], yield: [94, 98], rate: [48, 58], skill: '技术工种' },
    '螺栓': { equip: '电动螺丝刀 / 装配工位', hours: [0.01, 0.03], yield: [98, 99.5], rate: [36, 42], skill: '基础操作' },
    '铆接': { equip: '铆接机 / 铆枪', hours: [0.015, 0.04], yield: [97, 99], rate: [40, 46], skill: '熟练操作' },
    '卡扣': { equip: '装配工位', hours: [0.008, 0.02], yield: [98, 99.5], rate: [32, 38], skill: '基础操作' },
    '胶接': { equip: '点胶机 / 涂胶工位', hours: [0.02, 0.05], yield: [95, 98.5], rate: [36, 42], skill: '熟练操作' },
    '缝制': { equip: '工业缝纫机', hours: [0.03, 0.08], yield: [96, 99], rate: [35, 42], skill: '熟练操作' },
    '喷塑': { equip: '喷塑线 + 固化炉', hours: [0.02, 0.05], yield: [94, 98], rate: [40, 46], skill: '熟练操作' },
    '电镀': { equip: '电镀线', hours: [0.02, 0.06], yield: [93, 97], rate: [43, 52], skill: '技术工种' },
    '阳极氧化': { equip: '阳极氧化线', hours: [0.02, 0.06], yield: [94, 98], rate: [44, 52], skill: '技术工种' },
    '喷涂': { equip: '喷漆房', hours: [0.02, 0.05], yield: [93, 97.5], rate: [38, 45], skill: '熟练操作' },
    '无': { equip: '—', hours: [0, 0], yield: [100, 100], rate: [32, 36], skill: '基础操作' },
    '预装': { equip: '装配工位', hours: [0.02, 0.06], yield: [97, 99], rate: [36, 42], skill: '基础操作' },
    '总装': { equip: '总装工位', hours: [0.04, 0.12], yield: [96, 99], rate: [38, 45], skill: '熟练操作' },
    '调试': { equip: '调试 / 测试台', hours: [0.03, 0.08], yield: [95, 98], rate: [48, 58], skill: '技术工种' },
    '全检': { equip: '检验工位 + 检具', hours: [0.01, 0.03], yield: [99, 100], rate: [34, 40], skill: '基础操作' },
    '抽检': { equip: '抽检工位', hours: [0.003, 0.01], yield: [99, 100], rate: [32, 36], skill: '基础操作' },
    '老化测试': { equip: '老化测试台', hours: [0.05, 0.2], yield: [97, 99.5], rate: [38, 45], skill: '熟练操作' }
  };

  /* 各工艺方法的通用生产关注点与风险提示（通识整理，需按实际产线校准） */
  const PROCESS_CARE = {
    '激光切割': {
      control: '首件确认功率、速度与焦点，检查切口挂渣、毛刺与热影响区，孔位用检具校验。',
      risk: '薄板易热变形，割嘴/镜片损耗与辅助气体持续消耗；厚板降速拉长节拍，排料不佳会抬高材料损耗。'
    },
    '锯切': {
      control: '确认锯片规格、送料定位与夹紧，首件测量长度与角度，并清理毛刺。',
      risk: '锯片磨损和换型调机占机时；切口偏斜或长度超差会批次返工，型材利用率低会抬高材料成本。'
    },
    '冲压': {
      control: '首件确认模具间隙、定位与冲裁毛刺，按批次抽检尺寸，防止压伤与漏冲。',
      risk: '模具磨损、换模与调试占机时，小批量摊销高；毛刺/压伤需返工，模具状态不佳可能连批不良并停线修模。'
    },
    '裁切': {
      control: '确认裁切尺寸、叠层厚度与定位基准，首件核对尺寸与切口平整度。',
      risk: '多层叠裁层间滑移会造成尺寸偏差与换刀停机；软性或卷料回弹会导致裁片尺寸波动、返工补裁。'
    },
    '折弯': {
      control: '核对折弯线、方向与顺序，首件用检具确认角度与回弹补偿，检查压痕与开裂。',
      risk: '折弯顺序错误或回弹补偿不足会造成批量角度超差而返工；换模与调机占机时，小批量单件摊销偏高。'
    },
    '注塑': {
      control: '首件确认模温、注塑压力/保压、冷却时间及缩水/飞边，关键尺寸与外观按封样检验。',
      risk: '换模、调机与试模占用注塑机产能，小批量首件损耗高；缩水、熔接痕、缺胶等不良会带来返工与回料比例上升。'
    },
    '挤出': {
      control: '监控挤出温度、螺杆转速与牵引速度，首件核对截面尺寸、直线度与表面外观。',
      risk: '开机过渡料与换型清扫造成材料/工时损失；牵引速度与冷却不足会尺寸波动，批量不良需停机返工。'
    },
    '压铸': {
      control: '首件检查模温、压射压力、脱模剂及气孔/缩孔，关键尺寸和外观封样确认。',
      risk: '压铸机节拍长、换模调机成本高；气孔/缩孔/变形等不良需打磨返工或报废，小批量单件成本明显上升。'
    },
    '发泡': {
      control: '首件确认配方计量、模温/料温、熟化时间与泡孔密度/塌泡，尺寸与硬度按样件确认。',
      risk: '熟化与废品率受温湿度、配比影响，返工困难；模具/产线节拍较长，换型清模与首件废料会摊高小批量成本。'
    },
    '焊接': {
      control: '首件确认电流/气压、焊点位置与熔深，检查虚焊、烧穿、变形与焊渣，必要时做破坏性抽检。',
      risk: '焊接返工需打磨/补焊甚至报废，返工工时和二次表面处理成本高；焊接工位工时上限通常是金属结构件瓶颈，可用夹具或多工位缓解。'
    },
    '螺栓': {
      control: '确认扭矩、防松措施与紧固顺序，首件复核贴合、滑丝与漏装。',
      risk: '漏装或扭矩不足会引发总装返工与售后风险；人工锁付节拍随件数线性增长，多件时会占用装配产能。'
    },
    '铆接': {
      control: '确认铆钉规格、孔径配合与铆接高度/平面度，首件检查铆接强度与外观。',
      risk: '铆接不良需拆解重做并报废铆钉，返工可能破坏工件；铆枪/工位节拍与换模影响产能，需防漏铆与防错。'
    },
    '卡扣': {
      control: '确认卡扣配合尺寸、装配方向与到位手感/卡紧力，首件检查歪斜、断裂与漏装。',
      risk: '配合公差不当会造成装配困难或脱扣，批量返工需整件拆装；人工按压节拍受限，疲劳误差可能带来漏装风险。'
    },
    '胶接': {
      control: '确认表面清洁、胶种/配比、涂胶量与压合/固化时间，首件检查剥离或剪切强度。',
      risk: '固化等待、失效胶或未固化会导致返工且难以无损拆解；胶水有效期与点胶设备维护影响节拍，表面处理不到位会整批开胶。'
    },
    '缝制': {
      control: '确认针距、线张力、缝线规格与缝份，首件检查起皱、跳针与断线。',
      risk: '缝制不良需拆线返工并损伤面料；缝纫工位效率受工序拆分与工人熟练度影响，换线调机影响产能。'
    },
    '喷塑': {
      control: '确认前处理除油除锈、膜厚、固化温度/时间与色差，首件检查附着力、流挂与漏喷。',
      risk: '前处理或固化不到位会造成附着力差和批量返喷；涂装线挂具容量与颜色切换增加换型损耗，外协排期会影响交期。'
    },
    '电镀': {
      control: '确认前处理、镀液成分/温度/电流密度、镀层厚度与外观，首件做附着力与盐雾抽检。',
      risk: '电镀外协与环保管控影响交付节拍，批量起订和排期可能成为瓶颈；镀层不良需退镀重镀，成本与报废风险高。'
    },
    '阳极氧化': {
      control: '确认脱脂/碱蚀/氧化/封孔槽液与温度、氧化时间、膜厚与色差，首件检查附着力与封孔质量。',
      risk: '氧化膜厚、色差或封孔不良需退膜返工，槽液维护与排期影响交期；颜色批次切换和挂具装载量限制产能，外协起订量会拉高小批量成本。'
    },
    '喷涂': {
      control: '确认前处理、漆膜厚度、喷涂压力/距离、流平与烘烤条件，首件检查色差、橘皮与附着力。',
      risk: '开漆调色与清洗换色产生首件损耗，小批量换色成本高；流挂、颗粒、色差需打磨返喷，返工率会推高人工与材料成本。'
    },
    '无': {
      control: '无需表面处理时确认材料本身外观与防腐要求是否满足，保留来料检验记录。',
      risk: '省去表面处理可降本，但若使用环境有潮湿或耐候要求，后期锈蚀或外观不良可能导致售后更换，反而推高总成本。'
    },
    '预装': {
      control: '确认零件齐套、装配顺序与定位防错，首件检查松紧度、方向与外观。',
      risk: '漏装或错装到总装才暴露会造成拆装返工；预装节拍受齐套度与工位平衡影响，瓶颈工位会限制整线产能。'
    },
    '总装': {
      control: '确认物料齐套、装配顺序、紧固扭矩与线束走向，执行防错自检并记录序列号。',
      risk: '总装返工往往需拆解多道工序，工时与物料损失大；工位平衡不佳、缺件等待与返修会直接压低产能，终检不良会放大售后成本。'
    },
    '调试': {
      control: '确认电压、功能、行程、噪声与温升，按测试清单逐项记录，首件与异常件复测。',
      risk: '调试与返修共用测试工位，异常件多时会挤占产能；未通过需返工拆修，调试工时波动会延长交付周期。'
    },
    '全检': {
      control: '按检验规范与检具逐件检查关键尺寸、外观和功能，记录不良类型并隔离，防止漏检与误判。',
      risk: '全检人工工时随数量线性增加，容易成为出货前瓶颈；标准不清或检具磨损会造成漏检/误判，带来客诉与批量返工。'
    },
    '抽检': {
      control: '按抽样方案（如 GB/T 2828.1）确定抽样数量与判定标准，记录批次和检具状态。',
      risk: '抽检工时短但对来料质量依赖高；批次不良率上升或客诉加严时会转为全检，人工成本与交期都会上升。'
    },
    '老化测试': {
      control: '确认通电时长、负载与温升、功能及噪声，记录异常并隔离，同时确认测试架位与老化时间。',
      risk: '老化测试占用固定架位与时间，测试架数量和通电时长决定在制品积压与产能上限；异常品返修与重测会拉长交付周期。'
    }
  };

  function roundFlow(n, digits) {
    const f = Math.pow(10, digits == null ? 3 : digits);
    return Math.round((Number(n) || 0) * f) / f;
  }

  function processParamsFor(method) {
    return PROCESS_PARAMS[method] || PROCESS_PARAMS['全检'];
  }

  /* 部件制造复杂度：按角色、材料族、层级、件重与重要度分级估算，让各部件参考工时/良率有差异 */
  function processComplexityFor(part, material) {
    const p = part || {};
    const m = material || {};
    const roleW = { '结构件': 1.06, '功能件': 1.18, '外观件': 1.10, '软性件': 0.92, '表面处理': 1.05, '电子件': 1.25, '紧固件': 0.72, '包装': 0.72 }[p.role] || 1.0;
    const familyW = { '金属': 1.08, '板材': 1.08, '塑料': 0.96, '橡胶/弹性体': 0.94, '软性材料': 1.0, '表面处理': 1.05, '电子/磁材': 1.25, '包装': 0.80 }[m.family] || 1.0;
    const layerW = { '总成': 1.12, '零件': 1.0, '标准件': 0.78, '包装': 0.85 }[p.layer] || 1.0;
    const weightKg = Math.max(0, Number(p.weightKg) || 0);
    const weightW = weightKg > 0 ? Math.max(0.85, Math.min(1.7, Math.pow(weightKg / 0.5, 0.18))) : 1.0;
    const importance = Math.max(1, Math.min(5, Number(p.importance) || 3));
    const importanceW = 0.94 + importance * 0.02;
    const factor = Math.max(0.55, Math.min(2.2, Math.round(roleW * familyW * layerW * weightW * importanceW * 100) / 100));
    const basis = [];
    if (p.role) basis.push('角色 ' + p.role + ' ×' + roleW.toFixed(2));
    if (m.family) basis.push('材料族 ' + m.family + ' ×' + familyW.toFixed(2));
    if (p.layer) basis.push('层级 ' + p.layer + ' ×' + layerW.toFixed(2));
    if (weightKg > 0) basis.push('件重 ' + (Math.round(weightKg * 100) / 100) + 'kg ×' + weightW.toFixed(2));
    basis.push('重要度 ' + importance + ' ×' + importanceW.toFixed(2));
    const level = factor >= 1.35 ? '复杂' : factor >= 1.08 ? '较复杂' : factor >= 0.82 ? '常规' : '简单';
    return { factor: factor, level: level, basis: basis };
  }

  function processConnectionFactor(connection) {
    return { '焊接': 1.18, '铆接': 1.10, '螺栓': 1.04, '卡箍': 1.0, '胶接': 1.06, '缝制': 1.04, '卡扣': 0.96, '无': 0.90 }[connection] || 1.0;
  }

  function processSkillForRate(rate) {
    const n = Number(rate) || 0;
    if (n >= 52) return '精密/高技能';
    if (n >= 44) return '技术工种';
    if (n >= 38) return '熟练操作';
    return '基础操作';
  }

  function makeRouteStep(step, method) {
    const p = processParamsFor(method);
    const rateLow = p.rate ? p.rate[0] : PROCESS_LABOR_RATE_CNY;
    const rateHigh = p.rate ? p.rate[1] : rateLow;
    return {
      step: step,
      method: method,
      equipment: p.equip,
      hoursLow: p.hours[0],
      hoursHigh: p.hours[1],
      yieldLow: p.yield[0],
      yieldHigh: p.yield[1],
      rateLow: rateLow,
      rateHigh: rateHigh,
      skill: p.skill || processSkillForRate((rateLow + rateHigh) / 2),
      reference: {
        equipment: p.equip,
        hoursLow: p.hours[0],
        hoursHigh: p.hours[1],
        yieldLow: p.yield[0],
        yieldHigh: p.yield[1],
        rateLow: rateLow,
        rateHigh: rateHigh,
        skill: p.skill || processSkillForRate((rateLow + rateHigh) / 2)
      },
      actual: { equipment: false, hours: false, yield: false },
      estimate: true
    };
  }

  /* 根据部件特征推断工艺流程；若部件已手工录入工艺链则优先沿用并补齐参数 */
  function autoProcessSteps(part, material) {
    const p = part || {};
    const m = material || {};
    const name = String(p.name || '');
    const role = String(p.role || '');
    const family = String(m.family || '');
    const layer = String(p.layer || '');
    const manual = Array.isArray(p.process) ? p.process.filter(function (s) { return s && s.step && s.method && s.method !== '无'; }) : [];
    if (manual.length) {
      return manual.map(function (s) { return { step: s.step, method: s.method, manual: true, note: s.note || '' }; });
    }

    const steps = [];
    function add(step, method) {
      if (method && !steps.some(function (s) { return s.step === step; })) steps.push({ step: step, method: method, manual: false });
    }

    const isFastener = role === '紧固件' || layer === '标准件' || /螺丝|螺栓|螺母|垫片|铆钉|轴承|卡箍|销轴|O型圈|O圈/.test(name);
    if (isFastener) {
      steps.push({ step: '检验', method: '抽检', manual: false, note: '外购标准件，仅计来料抽检' });
      return steps;
    }

    const isPack = role === '包装' || family === '包装' || /包装|纸箱|内衬|说明书|标签|珍珠棉|蜂窝纸/.test(name);
    if (isPack) {
      add('下料', '裁切');
      add('检验', '抽检');
      return steps;
    }

    const isElectronic = role === '电子件' || family === '电子/磁材' ||
      (!/罩|壳|盖|座|支架|盒|框/.test(name) && /电机|电路板|PCBA|控制|显示|电池|传感器|电源线|充电器|霍尔|磁铁|温控器|开关/.test(name));
    if (isElectronic) {
      add('装配', '预装');
      add('检验', /电机|电路|控制|显示|电池|电源|传感器|霍尔/.test(name) ? '老化测试' : '全检');
      return steps;
    }

    const isMetal = family === '金属';
    const isWood = family === '板材';
    const isPlastic = family === '塑料';
    const isRubber = family === '橡胶/弹性体';
    const isSoft = family === '软性材料' || role === '软性件' || /布|皮|棉|泡棉|海绵|纤维|绒/.test(name);
    const isSurfaceMaterial = family === '表面处理';

    if (isMetal) {
      if (/板|片|壳|盖|罩/.test(name)) {
        add('下料', '激光切割');
        add('成型', '冲压');
      } else if (/管|杆|架|框|梁|柱|扶手|脚|支架|立柱|横梁/.test(name)) {
        add('下料', '锯切');
        add('成型', '折弯');
      } else {
        add('下料', '激光切割');
        add('成型', '折弯');
      }
    } else if (isWood) {
      add('下料', '锯切');
      add('成型', '裁切');
    } else if (isPlastic) {
      add('成型', '注塑');
    } else if (isRubber || isSoft) {
      if (/布|皮|套|垫|棉|绒/.test(name) && !isRubber) {
        add('下料', '裁切');
        add('连接', '缝制');
      } else {
        add('成型', '发泡');
      }
    } else if (isSurfaceMaterial) {
      add('检验', '抽检');
      return steps;
    } else {
      add('成型', '注塑');
    }

    if (!steps.some(function (s) { return s.step === '连接'; })) {
      let method = '';
      const conn = String(p.connection || '');
      if (conn && conn !== '无' && conn !== '卡箍' && PROCESS_LIBRARY[2].methods.indexOf(conn) >= 0) method = conn;
      else if (conn === '卡箍') method = '螺栓';
      else if (conn === '无') method = '';
      else if (isMetal && /焊|架|框|梁|管|杆/.test(name)) method = '焊接';
      else if (/缝|布|皮|套|带/.test(name)) method = '缝制';
      else if (isMetal) method = '螺栓';
      else if (isPlastic) method = '卡扣';
      else if (isRubber || isSoft) method = '胶接';
      if (method) add('连接', method);
    }

    if (!steps.some(function (s) { return s.step === '表面'; })) {
      let method = '';
      const procs = Array.isArray(m.processes) ? m.processes.map(function (x) { return x === '喷漆' ? '喷涂' : x; }) : [];
      if (isPlastic && role === '外观件' && /壳|盖|罩|饰/.test(name) && procs.indexOf('喷涂') >= 0) method = '喷涂';
      if (!method) {
        ['喷塑', '电镀', '阳极氧化', '喷涂'].forEach(function (x) {
          if (!method && procs.indexOf(x) >= 0) method = x;
        });
      }
      if (!method && isMetal && /表面|架|框|床|杆|管|壳/.test(name)) method = '喷塑';
      else if (!method && isPlastic && role === '外观件' && /壳|盖|罩|饰/.test(name)) method = '喷涂';
      if (method) add('表面', method);
    }

    if (!steps.some(function (s) { return s.step === '装配'; })) {
      const qty = Math.max(1, Number(p.qty) || 1);
      add('装配', qty > 1 || /组件|总成|架|系统/.test(name) ? '预装' : '总装');
    }
    if (!steps.some(function (s) { return s.step === '检验'; })) {
      add('检验', /电机|电路|控制|显示|电池|电源|传感器|霍尔/.test(name) ? '老化测试' : '全检');
    }
    return steps;
  }

  /* 两处共用的有效工艺链：优先手工工艺链，否则按部件特征自动推断（过滤“无”步骤） */
  function effectiveProcessSteps(part, material) {
    return autoProcessSteps(part, material)
      .filter(function (s) { return s && s.step && s.method && s.method !== '无'; })
      .map(function (s) { return { step: s.step, method: s.method, note: s.note || '' }; });
  }

  /* 判断部件当前工艺链是否仍是按部件特征自动推导的结果（含旧版迁移写回的自动链） */
  function processChainKey(steps) {
    return (Array.isArray(steps) ? steps : [])
      .filter(function (s) { return s && s.step && s.method && s.method !== '无'; })
      .map(function (s) { return s.step + '|' + s.method + '|' + (s.note || ''); })
      .join('>');
  }

  function isAutoProcess(part, material) {
    const p = part || {};
    const stored = Array.isArray(p.process) ? p.process : [];
    const storedKey = processChainKey(stored);
    if (!storedKey) return true;
    const auto = effectiveProcessSteps(Object.assign({}, p, { process: [] }), material);
    return storedKey === processChainKey(auto);
  }

  /* 更换材料后：自动工艺链按新材料重新推导；手工工艺链保持不变 */
  function syncAutoProcessOnMaterialChange(part, oldMaterial, newMaterial) {
    if (!part || part.kind !== 'part') return false;
    if (!isAutoProcess(part, oldMaterial)) return false;
    const next = effectiveProcessSteps(Object.assign({}, part, { process: [] }), newMaterial);
    if (JSON.stringify(part.process || []) === JSON.stringify(next)) return false;
    part.process = next;
    return true;
  }

  /* 升级/导入迁移：为没有有效工艺链的部件补齐自动工艺链，并写回数据保证两处一致 */
  function fillAutoProcesses(products, materials) {
    const matById = {};
    (materials || []).forEach(function (m) { if (m && m.id) matById[m.id] = m; });
    let changed = false;
    (products || []).forEach(function (p) {
      if (!p || !Array.isArray(p.components)) return;
      p.components.forEach(function (c) {
        if (!c || c.kind !== 'part') return;
        const hasManual = Array.isArray(c.process) && c.process.some(function (s) {
          return s && s.step && s.method && s.method !== '无';
        });
        if (hasManual) return;
        const next = effectiveProcessSteps(c, matById[c.materialId]);
        if (!Array.isArray(c.process) || JSON.stringify(c.process) !== JSON.stringify(next)) {
          c.process = next;
          changed = true;
        }
      });
    });
    return changed;
  }

  /* 生成带设备/工时/良率参考区间的部件级自动工艺流程 */
  function processCareFor(part, steps, summary) {
    const controls = [];
    const seenControl = {};
    steps.forEach(function (s) {
      const care = PROCESS_CARE[s.method];
      if (!care || seenControl[s.method]) return;
      seenControl[s.method] = true;
      controls.push({ step: s.step, method: s.method, text: care.control });
    });
    const priority = { '连接': 1, '表面': 2, '装配': 3, '检验': 4, '成型': 5, '下料': 6 };
    const pickedControls = controls.slice().sort(function (a, b) {
      return (priority[a.step] || 9) - (priority[b.step] || 9);
    }).slice(0, 4);

    const risks = [];
    if (steps.length) {
      const bottleneck = steps.reduce(function (a, b) { return b.hoursHigh > (a ? a.hoursHigh : -1) ? b : a; }, null);
      if (bottleneck && bottleneck.hoursHigh > 0) {
        const cap = Math.floor(8 / bottleneck.hoursHigh * bottleneck.yieldLow / 100);
        const pct = summary.unitHoursHigh > 0 ? Math.round(bottleneck.hoursHigh / summary.unitHoursHigh * 100) : 0;
        const bActual = !!(bottleneck.actual && bottleneck.actual.hours);
        risks.push('设备瓶颈：' + bottleneck.step + '·' + bottleneck.method + '（' + bottleneck.equipment + '）' + (bActual ? '工时 ' : '工时上限 ') + roundFlow(bottleneck.hoursHigh, 3) + ' h/件（' + (bActual ? '实际值' : '参考区间') + '），约占单件工时上限的 ' + pct + '%，单工位 8h 班估算约 ' + cap + ' 件/班。');
      }
      const worst = steps.reduce(function (a, b) { return b.yieldLow < (a ? a.yieldLow : 101) ? b : a; }, null);
      if (worst && worst.yieldLow < 98) {
        const wActual = !!(worst.actual && worst.actual.yield);
        risks.push('返工风险：' + worst.step + '·' + worst.method + ' ' + (wActual ? '实际良率 ' : '参考良率下限 ') + worst.yieldLow + '%，整条路线累计良率下限 ' + summary.yieldLow + '%、投料系数上限 ' + summary.inputFactorHigh + ' 倍；需预留补料与返工工时，返工可能波及前后工序。');
      }
      const methodRisks = steps.filter(function (s) { return PROCESS_CARE[s.method] && PROCESS_CARE[s.method].risk; })
        .map(function (s) { return { step: s, score: (100 - s.yieldLow) * 2 + s.hoursHigh * 100 }; })
        .sort(function (a, b) { return b.score - a.score || b.step.hoursHigh - a.step.hoursHigh; });
      const seenRisk = {};
      let added = 0;
      methodRisks.forEach(function (r) {
        if (added >= 2 || seenRisk[r.step.method]) return;
        seenRisk[r.step.method] = true;
        risks.push('工艺风险（' + r.step.step + '·' + r.step.method + '）：' + PROCESS_CARE[r.step.method].risk);
        added += 1;
      });
    }
    if (summary.qty >= 4) {
      risks.push('批量放大：每台 ×' + summary.qty + ' 件，单件工时与良率波动会按件数放大到整台成本与产能，建议做工序平衡与批量抽检。');
    }
    if (summary.hasManual && !summary.hasActual) {
      risks.push('当前沿用已录入工艺链，设备、工时与良率仍为参考区间，需用实际产线或供应商数据校准。');
    }
    if (!risks.length) {
      risks.push('按当前部件特征未识别到突出风险，建议首件确认并用实际产线数据校准。');
    }
    return { controls: pickedControls, risks: risks.slice(0, 4) };
  }

  function autoProcessRoute(part, material) {
    const p = part || {};
    const m = material || {};
    const qty = Math.max(1, Number(p.qty) || 1);
    const complexity = processComplexityFor(p, m);
    const rawSteps = autoProcessSteps(p, m);
    const steps = rawSteps.map(function (s) {
      const step = makeRouteStep(s.step, s.method);
      const connFactor = step.step === '连接' ? processConnectionFactor(p.connection) : 1.0;
      const factor = complexity.factor * connFactor;
      const base = step.reference;
      if (base.hoursLow > 0 || base.hoursHigh > 0) {
        step.hoursLow = roundFlow(base.hoursLow * factor, 4);
        step.hoursHigh = roundFlow(base.hoursHigh * factor, 4);
      }
      if (base.yieldLow < 100 || base.yieldHigh < 100) {
        const shift = (complexity.factor - 1) * 2.5 + (connFactor - 1) * 1.5;
        const yLow = Math.max(85, Math.min(99.9, roundFlow(base.yieldLow - shift, 1)));
        const yHigh = Math.max(yLow, Math.min(99.9, roundFlow(base.yieldHigh - shift * 0.6, 1)));
        step.yieldLow = yLow;
        step.yieldHigh = yHigh;
      }
      step.complexityFactor = roundFlow(factor, 2);
      step.reference = {
        equipment: base.equipment,
        hoursLow: step.hoursLow,
        hoursHigh: step.hoursHigh,
        yieldLow: step.yieldLow,
        yieldHigh: step.yieldHigh,
        rateLow: step.rateLow,
        rateHigh: step.rateHigh,
        skill: step.skill
      };
      if (s.note) step.note = s.note;
      step.manual = !!s.manual;
      return step;
    });
    const rawOverrides = p.flowOverrides;
    const overrides = (rawOverrides && typeof rawOverrides === 'object' && !Array.isArray(rawOverrides)) ? rawOverrides : {};
    let hasActual = false;
    steps.forEach(function (s) {
      const ov = overrides[s.step + '|' + s.method];
      if (!ov || typeof ov !== 'object') return;
      if (typeof ov.equipment === 'string' && ov.equipment.trim()) {
        s.equipment = ov.equipment.trim();
        s.actual.equipment = true;
        hasActual = true;
      }
      const h = Number(ov.hours);
      if (ov.hours !== '' && ov.hours != null && isFinite(h) && h >= 0) {
        s.hoursLow = roundFlow(h, 4);
        s.hoursHigh = roundFlow(h, 4);
        s.actual.hours = true;
        hasActual = true;
      }
      const y = Number(ov.yield);
      if (ov.yield !== '' && ov.yield != null && isFinite(y)) {
        const yy = Math.max(0, Math.min(100, roundFlow(y, 2)));
        s.yieldLow = yy;
        s.yieldHigh = yy;
        s.actual.yield = true;
        hasActual = true;
      }
    });
    let unitHoursLow = 0;
    let unitHoursHigh = 0;
    let yieldLow = 1;
    let yieldHigh = 1;
    steps.forEach(function (s) {
      unitHoursLow += s.hoursLow;
      unitHoursHigh += s.hoursHigh;
      yieldLow *= s.yieldLow / 100;
      yieldHigh *= s.yieldHigh / 100;
    });
    if (!steps.length) { yieldLow = 100; yieldHigh = 100; yieldLow = 1; yieldHigh = 1; }
    const hasManual = rawSteps.some(function (s) { return s.manual; });
    const rateRaw = p.laborRateOverride;
    const rateOverride = Number(rateRaw);
    const hasRateOverride = rateRaw !== '' && rateRaw != null && isFinite(rateOverride) && rateOverride > 0;
    let laborCostLow = 0;
    let laborCostHigh = 0;
    let rateNumLow = 0;
    let rateNumHigh = 0;
    let rateHoursLow = 0;
    let rateHoursHigh = 0;
    steps.forEach(function (s) {
      const rl = hasRateOverride ? rateOverride : (Number(s.rateLow) || PROCESS_LABOR_RATE_CNY);
      const rh = hasRateOverride ? rateOverride : (Number(s.rateHigh) || rl);
      laborCostLow += s.hoursLow * rl;
      laborCostHigh += s.hoursHigh * rh;
      rateNumLow += s.hoursLow * rl;
      rateNumHigh += s.hoursHigh * rh;
      rateHoursLow += s.hoursLow;
      rateHoursHigh += s.hoursHigh;
    });
    if (hasRateOverride) hasActual = true;
    const laborRateLow = hasRateOverride ? rateOverride : (rateHoursLow > 0 ? rateNumLow / rateHoursLow : PROCESS_LABOR_RATE_CNY);
    const laborRateHigh = hasRateOverride ? rateOverride : (rateHoursHigh > 0 ? rateNumHigh / rateHoursHigh : laborRateLow);
    const laborSkill = processSkillForRate((laborRateLow + laborRateHigh) / 2);
    const basis = [];
    if (p.role) basis.push('角色：' + p.role);
    if (m.family) basis.push('材料：' + (m.name || '未绑定') + ' · ' + m.family);
    else if (m.name) basis.push('材料：' + m.name);
    if (p.connection) basis.push('连接：' + p.connection);
    basis.push(hasManual ? '工艺：沿用已录入工艺链' : '工艺：按部件特征自动推断');
    basis.push('复杂度：×' + complexity.factor + '（' + complexity.level + '）');
    const capacityLow = unitHoursHigh > 0 ? Math.floor(8 / unitHoursHigh * yieldLow) : null;
    const capacityHigh = unitHoursLow > 0 ? Math.floor(8 / unitHoursLow * yieldHigh) : null;
    const care = processCareFor(p, steps, {
      unitHoursHigh: roundFlow(unitHoursHigh, 3),
      yieldLow: roundFlow(yieldLow * 100, 1),
      inputFactorHigh: roundFlow(1 / (yieldLow || 1), 2),
      qty: qty,
      hasManual: hasManual,
      hasActual: hasActual
    });
    return {
      estimate: true,
      hasActual: hasActual,
      steps: steps,
      basis: basis,
      complexity: { factor: complexity.factor, level: complexity.level, basis: complexity.basis },
      qty: qty,
      unitHoursLow: roundFlow(unitHoursLow, 3),
      unitHoursHigh: roundFlow(unitHoursHigh, 3),
      productHoursLow: roundFlow(unitHoursLow * qty, 3),
      productHoursHigh: roundFlow(unitHoursHigh * qty, 3),
      yieldLow: roundFlow(yieldLow * 100, 1),
      yieldHigh: roundFlow(yieldHigh * 100, 1),
      inputFactorLow: roundFlow(1 / (yieldHigh || 1), 2),
      inputFactorHigh: roundFlow(1 / (yieldLow || 1), 2),
      capacityLow: capacityLow,
      capacityHigh: capacityHigh,
      laborCostLow: roundFlow(laborCostLow, 2),
      laborCostHigh: roundFlow(laborCostHigh, 2),
      laborRate: roundFlow((laborRateLow + laborRateHigh) / 2, 2),
      laborRateLow: roundFlow(laborRateLow, 2),
      laborRateHigh: roundFlow(laborRateHigh, 2),
      laborRateActual: hasRateOverride,
      laborSkill: laborSkill,
      controls: care.controls,
      risks: care.risks,
      note: PROCESS_ROUTE_DISCLAIMER
    };
  }

  /* 单件材料成本（用产品里当前绑定的材料） */
  function partCost(product, partId, materials) {
    const part = ((product && product.components) || []).filter(function (c) { return c.id === partId; })[0];
    const mat = (materials || []).filter(function (m) { return m.id === (part && part.materialId); })[0];
    if (!part || !mat || !mat.pricePerKg) return 0;
    return entryWeightKg(part, mat) * (Number(part.qty) || 1) * mat.pricePerKg * PROCESS_MULTIPLIER;
  }

  /* 功能成本 = 该功能关联部件的材料成本合计 */
  function functionCost(product, fn, materials) {
    const ids = (fn && fn.parts) || [];
    return Math.round(ids.reduce(function (s, id) { return s + partCost(product, id, materials); }, 0));
  }

  /* 功能人民币参考材料成本：仅累加有件重的部件 */
  function functionCostCNY(product, fn, materials) {
    const matById = {};
    (materials || []).forEach(function (m) { matById[m.id] = m; });
    let sum = 0;
    let any = false;
    functionParts(product, (fn && fn.parts) || []).forEach(function (part) {
      const v = partCostCNY(part, matById[part.materialId]);
      if (v == null) return;
      sum += v;
      any = true;
    });
    return any ? Math.round(sum * 100) / 100 : null;
  }

  /* 拆解检查表完成度 */
  function checklistProgress(product) {
    const list = (product && product.checklist) || [];
    const done = list.filter(function (i) { return i && i.done; }).length;
    return { done: done, total: list.length, pct: list.length ? Math.round((done / list.length) * 100) : 0 };
  }

  /* ---------- 功能模型：显式 product.functions 与分组派生模块共用同一套补全规则 ---------- */
  /* 取部件对象；无效 id 直接忽略 */
  function functionParts(product, ids) {
    const byId = {};
    ((product && product.components) || []).forEach(function (c) {
      if (c && c.kind === 'part') byId[c.id] = c;
    });
    return (ids || []).map(function (id) { return byId[id]; }).filter(Boolean);
  }

  /* 由部件组成 / 材料 / 连接 / 结构层汇总出可读的原理提示，再拼上桶级原理 */
  function deriveFunctionPrinciple(product, partIds, bucket, materials) {
    const parts = functionParts(product, partIds);
    const matById = {};
    const matSource = materials || (typeof globalThis !== 'undefined' && globalThis.TD_MATERIALS) || [];
    matSource.forEach(function (m) { if (m) matById[m.id] = m; });
    const names = [];
    const mats = [];
    const conns = [];
    const layers = [];
    parts.forEach(function (c) {
      if (c.name && names.indexOf(c.name) < 0) names.push(c.name);
      const m = matById[c.materialId];
      const mn = m ? (m.name || c.materialId) : '';
      if (mn && mats.indexOf(mn) < 0) mats.push(mn);
      if (c.connection && conns.indexOf(c.connection) < 0) conns.push(c.connection);
      if (c.layer && layers.indexOf(c.layer) < 0) layers.push(c.layer);
    });
    const facts = [];
    if (parts.length) {
      facts.push('由 ' + parts.length + ' 个部件组成' + (names.length
        ? '（' + names.slice(0, 3).join('、') + (names.length > 3 ? ' 等' : '') + '）'
        : ''));
    }
    if (mats.length) facts.push('主材 ' + mats.slice(0, 2).join('、'));
    if (conns.length) facts.push('连接 ' + conns.join(' / '));
    if (layers.length) facts.push('结构层 ' + layers.join(' / '));
    const b = bucket || moduleBucket('');
    return (facts.length ? facts.join('；') + '。' : '') + (b.principle || '');
  }

  /* 补全单个功能：字段统一为 id/name/metric/target/principle/parts，缺省内容自动补 */
  function normalizeFunction(product, fn, index, materials) {
    const f = fn || {};
    const name = f.name == null ? '' : String(f.name);
    const bucket = moduleBucket(name);
    const ids = Array.isArray(f.parts) ? f.parts.filter(function (id) { return typeof id === 'string' && id; }) : [];
    const metric = f.metric == null ? '' : String(f.metric);
    const target = f.target == null ? '' : String(f.target);
    const principle = f.principle == null ? '' : String(f.principle);
    return {
      id: f.id || ('fn-' + ((product && product.id) || 'p') + '-' + ((index || 0) + 1)),
      name: name || '未命名功能',
      metric: metric || bucket.metric,
      target: target,
      principle: principle || deriveFunctionPrinciple(product, ids, bucket, materials),
      parts: ids.slice()
    };
  }

  /* 补全 product.functions；不修改原对象 */
  function normalizeFunctions(product, materials) {
    const list = product && Array.isArray(product.functions) ? product.functions : [];
    return list.map(function (fn, i) { return normalizeFunction(product, fn, i, materials); });
  }

  /* 从分组一键生成功能骨架（metric / principle 按模块桶与部件自动生成） */
  function suggestFunctions(product, materials) {
    const comps = (product && product.components) || [];
    const groups = comps.filter(function (c) { return c.kind === 'group'; });
    return groups.map(function (g, i) {
      const parts = comps.filter(function (c) {
        return c.kind === 'part' && (c.parentId || '') === g.id;
      }).map(function (c) { return c.id; });
      const bucket = moduleBucket(g.name);
      return {
        id: 'fn-' + ((product && product.id) || 'p') + '-' + (i + 1),
        name: g.name,
        metric: bucket.metric,
        target: '',
        principle: deriveFunctionPrinciple(product, parts, bucket, materials),
        parts: parts
      };
    });
  }

  /* 整机材料成本区间：逐件按区间累加 */
  function schemeCostRange(product, scheme, materials) {
    const matById = {};
    (materials || []).forEach(function (m) { matById[m.id] = m; });
    const partById = {};
    ((product && product.components) || []).forEach(function (p) { partById[p.id] = p; });
    let low = 0;
    let high = 0;
    (scheme.entries || []).forEach(function (e) {
      const r = partCostRange(partById[e.componentId], matById[e.materialId]);
      if (!r) return;
      low += r.low;
      high += r.high;
    });
    return { low: Math.round(low), high: Math.round(high) };
  }

  /* 整机人民币参考材料成本：有件重的部件按件估算，缺件重的部件跳过 */
  function schemeCostRangeCNY(product, scheme, materials) {
    const matById = {};
    (materials || []).forEach(function (m) { matById[m.id] = m; });
    const partById = {};
    ((product && product.components) || []).forEach(function (p) { partById[p.id] = p; });
    let low = 0;
    let mid = 0;
    let high = 0;
    let priced = 0;
    let total = 0;
    (scheme && scheme.entries || []).forEach(function (e) {
      total++;
      const r = partCostRangeCNY(partById[e.componentId], matById[e.materialId]);
      if (!r) return;
      priced++;
      low += r.low;
      mid += r.mid;
      high += r.high;
    });
    if (!priced) return null;
    return {
      low: Math.round(low * 10) / 10,
      mid: Math.round(mid * 10) / 10,
      high: Math.round(high * 10) / 10,
      priced: priced,
      total: total
    };
  }

  /* 按渠道汇总：channelRows(products, settings, costOf) → 每行一个产品×渠道 */
  function channelRows(products, settings, costOf) {
    const rows = [];
    (products || []).forEach(function (p) {
      const fallback = typeof costOf === 'function' ? costOf(p) : 0;
      (p.channels || []).forEach(function (ch) {
        if (!ch) return;
        const c = channelCost(p, ch, settings, fallback);
        rows.push(Object.assign({ product: p, channel: ch }, c));
      });
    });
    return rows;
  }

  /* ---------- P1：功能模块 / 成本 roll-up / 竞品逐层对比 ---------- */
  const MODULE_BUCKETS = [
    { key: 'drive', label: '驱动与传动', kws: ['驱动', '传动', '动力', '电机', '马达', '电控', '飞轮', '皮带', '链条'], metric: '输出功率 / 传动效率', principle: '动力经电机与传动件传递到执行端，重点关注效率、噪音与过载保护' },
    { key: 'motion', label: '运动与阻尼', kws: ['行走', '跑台', '减震', '缓冲', '阻力', '跑带', '跑板'], metric: '行程 / 速度 / 减震与阻力效果', principle: '由运动副与缓冲/阻尼件组成运动链，在顺畅、静音与支撑感之间取舍' },
    { key: 'control', label: '控制与人机', kws: ['操控', '控制', '电子', '人机', '显示', '仪表', '按键', '遥控', '传感', '外设', '交互'], metric: '操作响应 / 交互便利性', principle: '控制板、显示与按键/遥控构成人机闭环，关注响应速度与误操作防护' },
    { key: 'fold', label: '折叠与收纳', kws: ['折叠', '收纳', '锁扣', '铰链'], metric: '折叠后体积 / 展开耗时', principle: '用铰链、锁扣改变结构形态，以少量刚度换取收纳体积' },
    { key: 'frame', label: '骨架与承重', kws: ['机架', '车架', '框架', '机身', '管件', '床板', '层板', '网片', '骨架', '结构', '支撑', '底座', '脚管', '立柱', '横梁'], metric: '承载能力 / 结构刚度', principle: '机架、管件与支撑件构成主要载荷路径，优先保证强度与稳定性' },
    { key: 'comfort', label: '乘坐与软性件', kws: ['乘坐', '坐垫', '座椅', '扶手', '靠背', '泡棉', '软性'], metric: '接触舒适度 / 调节范围', principle: '软垫、靠背等接触件贴合人体，在包裹感与支撑性之间取舍' },
    { key: 'safety', label: '安全与保护', kws: ['安全', '刹车', '锁', '保护', '断电'], metric: '保护响应 / 防护等级', principle: '刹车、锁止与断电保护构成安全冗余，异常时优先切断动力' },
    { key: 'hardware', label: '五金与紧固', kws: ['五金', '配件', '紧固', '螺丝', '螺栓'], metric: '连接强度 / 防松与防锈', principle: '以标准五金与紧固件连接各总成，便于装配、维修与更换' },
    { key: 'appearance', label: '表面与外观', kws: ['表面', '外观', '喷涂', '饰', '罩', '外壳'], metric: '表面耐候 / 外观一致性', principle: '通过喷涂、饰罩等外观件统一质感与耐候，同时控制成本' },
    { key: 'pack', label: '包装与物流', kws: ['包装', '耗材', '纸箱', '说明', '内衬', '物流'], metric: '包装防护 / 包装体积', principle: '纸箱、内衬与说明书完成运输防护与交付说明，兼顾体积与成本' }
  ];
  const OTHER_BUCKET = { key: 'other', label: '其他', metric: '功能指标（待补充）', principle: '按分组派生的功能模块，具体设计原理待补充' };

  function moduleBucket(name) {
    const s = String(name || '');
    for (var i = 0; i < MODULE_BUCKETS.length; i += 1) {
      var b = MODULE_BUCKETS[i];
      for (var j = 0; j < b.kws.length; j += 1) {
        if (s.indexOf(b.kws[j]) >= 0) return { key: b.key, label: b.label, metric: b.metric, principle: b.principle };
      }
    }
    return { key: OTHER_BUCKET.key, label: OTHER_BUCKET.label, metric: OTHER_BUCKET.metric, principle: OTHER_BUCKET.principle };
  }

  /* 产品模块 = 已建功能；没有就按分组生成。每个模块带部件、成本与结构/材料/工艺明细 */
  function productModules(product, materials) {
    if (!product) return [];
    const matById = {};
    (materials || []).forEach(function (m) { matById[m.id] = m; });
    const partById = {};
    (product.components || []).forEach(function (c) { partById[c.id] = c; });
    let fns = normalizeFunctions(product, materials);
    let derived = false;
    if (!fns.length) { fns = suggestFunctions(product, materials); derived = true; }
    return fns.map(function (fn, idx) {
      const parts = (fn.parts || []).map(function (pid) {
        const c = partById[pid];
        if (!c || c.kind !== 'part') return null;
        const m = matById[c.materialId];
        return {
          id: c.id, name: c.name, role: c.role,
          layer: c.layer || (c.role === '包装' ? '包装' : '零件'),
          connection: c.connection || '',
          family: m ? m.family : '',
          material: m ? m.name : '未绑定', materialId: m ? m.id : '',
          cost: Math.round(partCost(product, c.id, materials)),
          process: effectiveProcessSteps(c, m).map(function (s) { return s.step + (s.method ? '·' + s.method : ''); })
        };
      }).filter(Boolean);
      const cost = parts.reduce(function (s, p) { return s + p.cost; }, 0);
      const bucket = moduleBucket(fn.name);
      return {
        id: fn.id || ('derived-' + idx), name: fn.name || '模块', derived: derived,
        metric: fn.metric || '', target: fn.target || '', principle: fn.principle || '',
        bucket: bucket.key, bucketLabel: bucket.label,
        parts: parts, cost: cost
      };
    });
  }

  /* 模块级成本 roll-up：各模块成本 + 占比 + 未归属部件 + 总成本 */
  function moduleRollup(product, materials) {
    const mods = productModules(product, materials);
    const attributed = {};
    const modules = mods.map(function (m) {
      let cost = 0;
      let count = 0;
      m.parts.forEach(function (p) {
        if (attributed[p.id]) return; // 同一部件被多个功能引用时只计一次成本
        attributed[p.id] = true;
        cost += p.cost;
        count += 1;
      });
      return {
        id: m.id, name: m.name, bucket: m.bucket, bucketLabel: m.bucketLabel,
        cost: cost, parts: count, derived: m.derived
      };
    });
    const parts = ((product && product.components) || []).filter(function (c) { return c.kind === 'part'; });
    let unassigned = 0;
    const unParts = [];
    parts.forEach(function (c) {
      if (attributed[c.id]) return;
      const cost = Math.round(partCost(product, c.id, materials));
      unassigned += cost;
      unParts.push({ id: c.id, name: c.name, cost: cost });
    });
    const total = modules.reduce(function (s, m) { return s + m.cost; }, 0) + unassigned;
    modules.forEach(function (m) { m.pct = total ? Math.round((m.cost / total) * 1000) / 10 : 0; });
    modules.sort(function (a, b) { return b.cost - a.cost; });
    return { total: total, modules: modules, unassigned: unassigned, unassignedParts: unParts };
  }

  /* 竞品同功能模块逐层对比：按规范模块桶对齐（驱动/控制/骨架/包装…），非规范模块用原名兜底 */
  function vsProducts(products, materials) {
    const list = (products || []).filter(Boolean);
    const per = list.map(function (p) {
      const mods = productModules(p, materials);
      const total = ((p.components) || []).filter(function (c) { return c.kind === 'part'; })
        .reduce(function (s, c) { return s + partCost(p, c.id, materials); }, 0);
      return {
        product: p, mods: mods, total: Math.round(total),
        moduleCost: mods.reduce(function (s, m) { return s + m.cost; }, 0)
      };
    });
    const order = MODULE_BUCKETS.map(function (b) { return b.key; }).concat(['other']);
    const bucketMap = {};
    per.forEach(function (entry) {
      const seenParts = {};
      entry.mods.forEach(function (m, idx) {
        const key = m.bucket === 'other' ? ('other:' + m.name) : m.bucket;
        if (!bucketMap[key]) {
          bucketMap[key] = {
            key: key,
            label: m.bucket === 'other' ? ('其他 · ' + m.name) : m.bucketLabel,
            order: m.bucket === 'other' ? 100 + idx : order.indexOf(m.bucket),
            byProduct: {}
          };
        }
        const fresh = m.parts.filter(function (p) {
          if (seenParts[p.id]) return false;
          seenParts[p.id] = true;
          return true;
        });
        const addCost = fresh.reduce(function (s, p) { return s + p.cost; }, 0);
        const cur = bucketMap[key].byProduct[entry.product.id];
        if (cur) {
          cur.mods.push(m); cur.cost += addCost; cur.parts = cur.parts.concat(fresh);
        } else {
          bucketMap[key].byProduct[entry.product.id] = { mods: [m], cost: addCost, parts: fresh.slice(), pct: 0 };
        }
      });
    });
    const buckets = Object.keys(bucketMap).map(function (k) { return bucketMap[k]; })
      .sort(function (a, b) { return a.order - b.order; });
    per.forEach(function (entry) {
      buckets.forEach(function (b) {
        const cell = b.byProduct[entry.product.id];
        if (cell) cell.pct = entry.total ? Math.round((cell.cost / entry.total) * 1000) / 10 : 0;
      });
    });
    return { products: per, buckets: buckets };
  }

  /* CSV：逗号、引号、换行都转义 */
  function toCSV(rows) {
    return (rows || []).map(function (row) {
      return (row || []).map(function (cell) {
        const s = String(cell == null ? '' : cell);
        return /[",\n\r]/.test(s) ? '"' + s.replace(/"/g, '""') + '"' : s;
      }).join(',');
    }).join('\r\n');
  }

  function escHTML(v) {
    return String(v == null ? '' : v)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');
  }

  /* 独立可打印报告（内联样式，浏览器直接打印成 PDF） */
  function standaloneReport(product, schemeSet, materials, opts) {
    const o = opts || {};
    const matById = {};
    (materials || []).forEach(function (m) { matById[m.id] = m; });
    const parts = ((product && product.components) || []).filter(function (c) { return c.kind !== 'group'; });
    const partById = {};
    parts.forEach(function (p) { partById[p.id] = p; });
    const schemes = (schemeSet && schemeSet.schemes) || [];

    function rows() {
      return parts.map(function (p) {
        const cells = schemes.map(function (s) {
          const e = (s.entries || []).filter(function (x) { return x.componentId === p.id; })[0];
          if (!e) return '—';
          const m = matById[e.materialId];
          return (m ? m.name : e.materialId) + '（' + e.score + '）';
        });
        return [p.name, p.role, p.qty || 1].concat(cells);
      });
    }

    const header = ['部件', '角色', '数量'].concat(schemes.map(function (s) { return s.tierName; }));
    const tableRows = rows();
    const market = product.market || '巴西';
    const date = new Date().toLocaleDateString('zh-CN');
    const notes = (product.marketNotes || []).map(function (n) {
      return '<li><b>' + escHTML(n.label) + '</b>：' + escHTML(n.value) + '</li>';
    }).join('');
    const specRows = Object.keys(product.specs || {}).map(function (k) {
      return '<tr><td>' + escHTML(k) + '</td><td>' + escHTML(product.specs[k]) + '</td></tr>';
    }).join('');
    const headCells = header.map(function (h) { return '<th>' + escHTML(h) + '</th>'; }).join('');
    const bodyRows = tableRows.map(function (r) {
      return '<tr>' + r.map(function (c) { return '<td>' + escHTML(c) + '</td>'; }).join('') + '</tr>';
    }).join('');
    const riskList = schemes.map(function (s) {
      const risks = (s.risks || []).map(function (r) { return '<li class="risk">' + escHTML(r.text) + '</li>'; }).join('');
      const assumes = (s.assumptions || []).map(function (a) { return '<li class="note">' + escHTML(a.label) + '：' + escHTML(a.note) + '</li>'; }).join('');
      const warns = (s.notes || []).map(function (n) { return '<li class="note">' + escHTML(n.text) + '</li>'; }).join('');
      return '<div class="block"><h3>' + escHTML(s.tierName) + ' · ' + escHTML(s.scenarioName) + '</h3>' +
        '<p class="meta">单台成本 R$ ' + (s.cost ? s.cost.unit : '—') + ' · 毛利率 ' + (s.cost && s.cost.marginPct != null ? s.cost.marginPct + '%' : '—') +
        ' · 净重 ' + (s.cost ? s.cost.weightKg : '—') + ' kg</p>' +
        '<p class="meta">成本指数 ' + s.summary.costIndex + ' / 重量指数 ' + s.summary.weightIndex +
        ' / 质感指数 ' + s.summary.feelIndex + ' / 强度指数 ' + s.summary.strengthIndex + '</p>' +
        (risks ? '<ul>' + risks + '</ul>' : '') +
        (warns ? '<ul>' + warns + '</ul>' : '') +
        (assumes ? '<ul>' + assumes + '</ul>' : '') +
        '</div>';
    }).join('');

    return '<!doctype html><html lang="zh-CN"><head><meta charset="utf-8"><title>' + escHTML(product.name) + ' · 拆解报告</title>' +
      '<style>body{font-family:"Microsoft YaHei","PingFang SC",Arial,sans-serif;color:#1f2328;margin:32px;line-height:1.55}' +
      'h1{font-size:22px;margin:0 0 4px}h2{font-size:16px;margin:26px 0 10px;border-left:4px solid #ff6b35;padding-left:8px}' +
      'h3{font-size:14px;margin:16px 0 6px}.meta{color:#6b7280;font-size:12px;margin:0 0 6px}' +
      'table{border-collapse:collapse;width:100%;font-size:12px}td,th{border:1px solid #e5e7eb;padding:6px 8px;text-align:left;vertical-align:top}' +
      'th{background:#f6f7f9}ul{margin:4px 0 10px 18px;padding:0;font-size:12px}.risk{color:#b91c1c}.note{color:#6b7280}' +
      '.grid{display:grid;grid-template-columns:1fr 1fr;gap:18px}footer{margin-top:28px;color:#9ca3af;font-size:11px;border-top:1px solid #e5e7eb;padding-top:10px}' +
      '@media print{body{margin:12mm}}</style></head><body>' +
      '<h1>' + escHTML(product.name) + ' · 拆解与选配报告</h1>' +
      '<p class="meta">市场：' + escHTML(market) + ' · 品类：' + escHTML(product.categoryName || product.subCategory || '') + ' · 生成日期：' + escHTML(date) + '</p>' +
      '<h2>一、产品概览</h2><div class="grid"><div><table>' +
      '<tr><th>品牌</th><td>' + escHTML(product.brand || '—') + '</td></tr>' +
      '<tr><th>价格带</th><td>' + escHTML(product.priceBand || '—') + '</td></tr>' +
      '<tr><th>定位</th><td>' + escHTML(product.positioning || '—') + '</td></tr>' +
      '<tr><th>目标用户</th><td>' + escHTML(product.targetUser || '—') + '</td></tr>' +
      '<tr><th>竞品</th><td>' + escHTML((product.competitors || []).join('、') || '—') + '</td></tr>' +
      '</table></div><div><table>' + specRows + '</table></div></div>' +
      '<h2>二、市场与合规备注</h2><ul>' + notes + '</ul>' +
      '<h2>三、配件拆解与选配对比</h2><table><thead><tr>' + headCells + '</tr></thead><tbody>' + bodyRows + '</tbody></table>' +
      '<h2>四、方案指数与风险</h2>' + riskList +
      '<footer>数据口径：材料评分为 1-5 定性打分，用于配置取舍而非物理验证；巴西法规项需按实际 NCM / 认证要求复核。本报告由拆解台生成。</footer>' +
      '</body></html>';
  }

  return {
    DIMS: DIMS,
    DIM_KEYS: DIM_KEYS,
    DEFAULT_API: DEFAULT_API,
    SCENARIOS: SCENARIOS,
    TIERS: TIERS,
    ROLE_PROFILES: ROLE_PROFILES,
    ROLE_FAMILIES: ROLE_FAMILIES,
    familiesFor: familiesFor,
    candidateMaterials: candidateMaterials,
    PROCESS_MULTIPLIER: PROCESS_MULTIPLIER,
    LAYERS: LAYERS,
    CONNECTIONS: CONNECTIONS,
    PROCESS_LIBRARY: PROCESS_LIBRARY,
    PROCESS_LABOR_RATE_CNY: PROCESS_LABOR_RATE_CNY,
    PROCESS_ROUTE_DISCLAIMER: PROCESS_ROUTE_DISCLAIMER,
    PROCESS_PARAMS: PROCESS_PARAMS,
    PROCESS_CARE: PROCESS_CARE,
    processComplexityFor: processComplexityFor,
    processConnectionFactor: processConnectionFactor,
    processSkillForRate: processSkillForRate,
    autoProcessSteps: autoProcessSteps,
    effectiveProcessSteps: effectiveProcessSteps,
    isAutoProcess: isAutoProcess,
    syncAutoProcessOnMaterialChange: syncAutoProcessOnMaterialChange,
    fillAutoProcesses: fillAutoProcesses,
    autoProcessRoute: autoProcessRoute,
    partCost: partCost,
    functionCost: functionCost,
    checklistProgress: checklistProgress,
    normalizeFunction: normalizeFunction,
    normalizeFunctions: normalizeFunctions,
    suggestFunctions: suggestFunctions,
    MODULE_BUCKETS: MODULE_BUCKETS,
    moduleBucket: moduleBucket,
    productModules: productModules,
    moduleRollup: moduleRollup,
    vsProducts: vsProducts,
    parsePriceBand: parsePriceBand,
    applyEconomics: applyEconomics,
    entryWeightKg: entryWeightKg,
    evaluateCost: evaluateCost,
    COST_POINTS: COST_POINTS,
    COST_TIER_LABEL: COST_TIER_LABEL,
    dimLabel: dimLabel,
    normalizeRequirement: normalizeRequirement,
    scoreMaterial: scoreMaterial,
    compareMaterials: compareMaterials,
    rankMaterials: rankMaterials,
    describe: describe,
    buildScheme: buildScheme,
    summarize: summarize,
    generateSchemeSet: generateSchemeSet,
    swapSchemeMaterial: swapSchemeMaterial,
    evaluateConstraints: evaluateConstraints,
    CURRENCIES: CURRENCIES,
    DEFAULT_SETTINGS: DEFAULT_SETTINGS,
    PLATFORM_FEES: PLATFORM_FEES,
    CHANNEL_PRESETS: CHANNEL_PRESETS,
    normalizeSettings: normalizeSettings,
    applyLiveRates: applyLiveRates,
    platformFee: platformFee,
    productWeightKg: productWeightKg,
    channelCost: channelCost,
    channelRows: channelRows,
    partCostRange: partCostRange,
    schemeCostRange: schemeCostRange,
    partCostCNY: partCostCNY,
    partCostCNYBreakdown: partCostCNYBreakdown,
    partCostRangeCNY: partCostRangeCNY,
    functionCostCNY: functionCostCNY,
    schemeCostRangeCNY: schemeCostRangeCNY,
    toCSV: toCSV,
    escHTML: escHTML,
    standaloneReport: standaloneReport
  };
});
