/* mock 数据源：无任何账号/密钥时也能跑通整条链路，返回固定示例 */
const SAMPLE = {
  '走步机': {
    title: '家用折叠走步机 静音跑步机 走步机 跨境',
    price: 268,
    supplier: '永康市示例健身器材厂',
    attrs: { '材质': 'Q235 钢管 + ABS', '承重': '100 kg', '跑带尺寸': '420 × 1050 mm', '电压': '220V', '整机净重': '30 kg' },
    parts: [
      { name: '主框架钢管', role: '结构件' },
      { name: '跑带', role: '功能件' },
      { name: '跑板', role: '结构件' },
      { name: '直流电机', role: '功能件' },
      { name: '控制器主板', role: '电子件' },
      { name: '显示屏', role: '电子件' },
      { name: '整机纸箱', role: '包装' }
    ]
  },
  '动感单车': {
    title: '磁控动感单车 家用静音健身车',
    price: 399,
    supplier: '厦门示例健身科技',
    attrs: { '材质': '钢管 + ABS', '飞轮': '8 kg', '传动': '皮带', '净重': '30 kg' },
    parts: [
      { name: '车身主架', role: '结构件' },
      { name: '飞轮', role: '结构件' },
      { name: '传动皮带', role: '功能件' },
      { name: '坐垫', role: '软性件' },
      { name: '显示屏', role: '电子件' },
      { name: '纸箱', role: '包装' }
    ]
  },
  '铁架床': {
    title: '可拆装金属床架 平板包装 铁架床',
    price: 128,
    supplier: '佛山示例金属家具厂',
    attrs: { '材质': 'Q235 钢管', '床型': '双人', '包装尺寸': '95 × 23 × 9 cm', '整箱重量': '9.1 kg' },
    parts: [
      { name: '床脚', role: '结构件' },
      { name: '侧边梁', role: '结构件' },
      { name: '中横梁', role: '结构件' },
      { name: '鱼骨排', role: '结构件' },
      { name: '螺丝包', role: '紧固件' },
      { name: '纸箱', role: '包装' }
    ]
  },
  '置物架': {
    title: '竹节置物架 四层 金属网片 收纳架',
    price: 85,
    supplier: '杭州示例家居用品',
    attrs: { '材质': '碳钢立柱 + 金属网片', '层数': '4 层', '包装': '平板包装' },
    parts: [
      { name: '立柱', role: '结构件' },
      { name: '层板网片', role: '结构件' },
      { name: '卡扣', role: '紧固件' },
      { name: '纸箱', role: '包装' }
    ]
  }
};

function matchKey(name) {
  const text = String(name || '');
  if (/走步|跑步|treadmill/i.test(text)) return { key: '走步机', cat: 'fitness', catName: '健身器材' };
  if (/单车|健身车|spin|bike/i.test(text)) return { key: '动感单车', cat: 'fitness', catName: '健身器材' };
  if (/床|bed/i.test(text)) return { key: '铁架床', cat: 'furniture', catName: '家居家具' };
  if (/置物架|货架|shelf/i.test(text)) return { key: '置物架', cat: 'furniture', catName: '家居家具' };
  return null;
}
function pick(name) {
  return matchKey(name) || { key: '走步机', cat: 'fitness', catName: '健身器材' };
}

function mockModule(part) {
  if (part.role === '包装') return '包装与物流';
  if (part.role === '电子件' || /电机|主板|屏|皮带|飞轮|传动/.test(part.name)) return '驱动与电控';
  if (/坐垫|扶手|靠背|垫/.test(part.name)) return '人机与舒适';
  return '结构与承重';
}
function mockClass(role) {
  return ({ '结构件': '金属', '功能件': '金属', '外观件': '塑料', '软性件': '软性材料', '电子件': '电子/磁材', '紧固件': '金属', '包装': '包装', '表面处理': '表面处理' })[role] || '金属';
}
export function analyzeMock({ name }) {
  const p = pick(name);
  const s = SAMPLE[p.key];
  return {
    provider: 'mock',
    title: s.title,
    category: p.cat,
    categoryName: p.catName,
    subCategory: p.key,
    specs: Object.keys(s.attrs).map(function (k) { return { key: k, value: s.attrs[k], evidence: '示例数据', confidence: 'medium' }; }),
    parts: s.parts.map(function (x, i) {
      return {
        name: x.name,
        module: mockModule(x),
        layer: x.role === '包装' ? '包装' : '零件',
        role: x.role,
        qty: 1,
        importance: i === 0 ? 5 : 3,
        materialClass: mockClass(x.role),
        materialHint: x.name,
        connection: '无',
        process: [],
        evidence: '示例数据（MOCK=1 固定样例）',
        confidence: 'medium'
      };
    }),
    warnings: ['当前为 MOCK 示例数据，未调用视觉模型'],
    confidence: 'medium'
  };
}

export function searchMock({ q }) {
  const text = String(q || '').trim();
  const p = matchKey(text);
  if (!p) {
    return {
      provider: 'mock',
      warning: 'MOCK 模式未匹配到示例商品（仅支持走步机 / 动感单车 / 铁架床 / 置物架样例）；真实商品搜索源未配置。',
      candidates: []
    };
  }
  const s = SAMPLE[p.key];
  return {
    provider: 'mock',
    warning: 'MOCK 示例数据：仅用于联调，不代表真实商品、供应商或报价。',
    candidates: [{
      offerId: 'mock-' + p.key,
      title: (text ? text + ' · ' : '') + s.title,
      price: s.price,
      currency: 'CNY',
      supplier: s.supplier,
      url: 'https://detail.1688.com/offer/mock-' + encodeURIComponent(p.key) + '.html',
      attrs: s.attrs,
      mock: true
    }]
  };
}

export function detailMock({ offerId }) {
  const p = pick(String(offerId || ''));
  const s = SAMPLE[p.key];
  return {
    provider: 'mock',
    offerId: offerId || ('mock-' + p.key),
    title: s.title,
    price: s.price,
    currency: 'CNY',
    supplier: s.supplier,
    url: 'https://detail.1688.com/offer/' + (offerId || 'mock') + '.html',
    attrs: s.attrs
  };
}

/* 商品链接抓取（mock）：按链接关键词选示例，返回与 /api/link 相同的结构 */
export function linkMock({ url }) {
  const text = String(url || '');
  let key = '走步机';
  if (/bed|床/i.test(text)) key = '铁架床';
  else if (/bike|单车/i.test(text)) key = '动感单车';
  else if (/shelf|架/i.test(text)) key = '置物架';
  const s = SAMPLE[key];
  const digits = (text.match(/offer\/(\d+)/) || text.match(/offerId=(\d+)/) || [])[1] || '123456789';
  const img = 'https://pmalkaiah87-ctrl.github.io/img/' + ({ '走步机': 'tm1025101.jpg', '动感单车': 'bk1025001.jpg', '铁架床': 'bed2401.jpg', '置物架': 'ts0125001.jpg' }[key]);
  return {
    ok: true,
    platform: '1688',
    url: url || 'https://detail.1688.com/offer/123456789.html',
    offerId: digits,
    title: s.title + ' 跨境款',
    price: s.price,
    currency: 'CNY',
    supplier: s.supplier,
    image: img,
    images: [img],
    params: s.attrs,
    warnings: [],
    mock: true
  };
}
