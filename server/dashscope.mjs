/* 通义千问 VL（DashScope OpenAI 兼容接口）· 真实识图拆解
 * 输入：产品图片 + 名称 + 页面标题/参数（可选）
 * 输出：功能模块 → 结构层 → 部件 → 材料建议 → 依据/置信度 的结构化 JSON（无模板）
 */
const BASE = () => process.env.DASHSCOPE_BASE || 'https://dashscope.aliyuncs.com/compatible-mode/v1';
const MODEL = () => process.env.DASHSCOPE_VL_MODEL || 'qwen3-vl-plus';

export function hasKey() { return Boolean(process.env.DASHSCOPE_API_KEY); }

const ROLES = ['结构件', '功能件', '外观件', '软性件', '表面处理', '电子件', '紧固件', '包装'];
const LAYERS = ['系统', '总成', '零件', '标准件', '包装'];
const CLASSES = ['金属', '塑料', '橡胶/弹性体', '软性材料', '板材', '表面处理', '包装', '电子/磁材'];
const CONNECTIONS = ['焊接', '螺栓', '卡扣', '铆接', '胶接', '卡箍', '无'];
const CONF = ['high', 'medium', 'low'];

const SCHEMA = [
  '{"title":"产品标题（带形态特征，如 平板走步机/双人铁架床）","category":"fitness|furniture|other","categoryName":"健身器材|家居家具|其他","subCategory":"走步机|动感单车|铁架床|置物架|其他",',
  '"specs":[{"key":"参数名","value":"值","evidence":"依据（图片中的位置或用户提供的文字）","confidence":"high|medium|low"}],',
  '"parts":[{"name":"部件名","module":"功能模块（如 机架系统/传动系统/包装）","layer":"系统|总成|零件|标准件|包装","role":"结构件|功能件|外观件|软性件|表面处理|电子件|紧固件|包装","qty":1,"importance":3,"materialClass":"金属|塑料|橡胶/弹性体|软性材料|板材|表面处理|包装|电子/磁材","materialHint":"具体材质判断（如 Q235 钢管/ABS），不确定写空","connection":"焊接|螺栓|卡扣|铆接|胶接|卡箍|无","process":["成型/表面等工艺关键词"],"evidence":"看到该部件的依据（图片区域或用户文字），看不清写：结构推断","confidence":"high|medium|low"}],',
  '"warnings":["需要用户确认或补拍的点"]}'
].join('');

const PROMPT = [
  '你是资深硬件产品拆解工程师。请根据用户提供的产品图片、名称和页面参数，做真实的结构拆解（不要套用任何现有品牌/产品的 BOM）。',
  '只输出严格 JSON（不要 markdown 代码块，不要解释），结构如下：',
  SCHEMA,
  '规则：',
  '1) 按 功能模块 → 层级（系统/总成/零件/标准件/包装）→ 部件 → 材料/工艺 拆解；完整产品给出 8-30 个部件，颗粒度到可采购/可换材料的零件；同类多个件合并为一条并写 qty。',
  '2) 必须基于图片和文字证据；看不清的推断在 evidence 里写“结构推断”，不得编造型号、尺寸、品牌。',
  '3) qty 为 1-999 整数；importance 为 1-5 整数（5=最关键/成本最高）；role、connection、materialClass 只能取上面枚举值。',
  '4) materialHint 写具体材质判断，能判断牌号就写牌号（如 Q235 钢管、6061 铝、ABS、PA6、TPU、冷轧钢 SPCC）。',
  '5) confidence：high=图中清晰可见或文字明确；medium=部分可见/合理推断；low=结构推断或看不清。',
  '6) 不确定的字符串用空字符串；所有 content 用简体中文。'
].join('\n');

function pickEnum(v, list, dft) {
  const s = String(v || '').trim();
  return list.indexOf(s) >= 0 ? s : dft;
}
function trimStr(v, max) { return String(v == null ? '' : v).trim().slice(0, max || 200); }
function intIn(v, lo, hi, dft) { const n = parseInt(v, 10); return isFinite(n) ? Math.max(lo, Math.min(hi, n)) : dft; }

function normalizeResult(parsed) {
  const category = parsed.category === 'fitness' || parsed.category === 'furniture' ? parsed.category : 'other';
  const specs = (Array.isArray(parsed.specs) ? parsed.specs : [])
    .filter(function (s) { return s && (s.key || s.value); })
    .map(function (s) {
      return {
        key: trimStr(s.key, 40),
        value: trimStr(s.value, 200),
        evidence: trimStr(s.evidence, 200),
        confidence: pickEnum(s.confidence, CONF, 'low')
      };
    }).filter(function (s) { return s.key; });
  const parts = (Array.isArray(parsed.parts) ? parsed.parts : [])
    .filter(function (p) { return p && trimStr(p.name); })
    .map(function (p, i) {
      return {
        name: trimStr(p.name, 60),
        module: trimStr(p.module, 40) || '部件清单',
        layer: pickEnum(p.layer, LAYERS, '零件'),
        role: pickEnum(p.role, ROLES, '结构件'),
        qty: intIn(p.qty, 1, 999, 1),
        importance: intIn(p.importance, 1, 5, 3),
        materialClass: pickEnum(p.materialClass, CLASSES, ''),
        materialHint: trimStr(p.materialHint || p.material, 80),
        connection: pickEnum(p.connection, CONNECTIONS, '无'),
        process: Array.isArray(p.process) ? p.process.map(function (x) { return trimStr(x, 30); }).filter(Boolean).slice(0, 8) : [],
        evidence: trimStr(p.evidence, 240),
        confidence: pickEnum(p.confidence, CONF, 'low'),
        n: i + 1
      };
    });
  const warnings = (Array.isArray(parsed.warnings) ? parsed.warnings : [])
    .map(function (w) { return trimStr(w, 200); }).filter(Boolean);
  return {
    title: trimStr(parsed.title, 120),
    category: category,
    categoryName: trimStr(parsed.categoryName, 20) || (category === 'fitness' ? '健身器材' : category === 'furniture' ? '家居家具' : '其他'),
    subCategory: trimStr(parsed.subCategory, 20),
    specs: specs,
    parts: parts,
    warnings: warnings
  };
}

function extractJson(text) {
  const raw = String(text || '');
  const fenced = raw.replace(/```json\s*/i, '').replace(/```\s*$/i, '').trim();
  try { return JSON.parse(fenced); } catch (e) { /* fallthrough */ }
  const first = raw.indexOf('{');
  const last = raw.lastIndexOf('}');
  if (first >= 0 && last > first) {
    try { return JSON.parse(raw.slice(first, last + 1)); } catch (e) { /* fallthrough */ }
  }
  throw new Error('视觉模型返回的不是 JSON：' + raw.slice(0, 160));
}

export async function analyzeWithDashscope({ image, name, title, params }) {
  const key = process.env.DASHSCOPE_API_KEY;
  if (!key) throw new Error('缺少 DASHSCOPE_API_KEY');
  const lines = ['产品名称：' + (name || title || '未提供')];
  if (title) lines.push('页面标题：' + title);
  if (params && typeof params === 'object') {
    const keys = Object.keys(params).filter(function (k) { return params[k] != null && params[k] !== ''; });
    if (keys.length) {
      lines.push('页面参数（供参考，需与图片核对）：');
      keys.slice(0, 30).forEach(function (k) { lines.push('- ' + k + '：' + String(params[k]).slice(0, 120)); });
    }
  }
  lines.push('');
  lines.push(PROMPT);
  if (!image) {
    lines.push('');
    lines.push('特别注意：本次没有提供产品图片。所有判断只能依据产品名称和用户提供的文字参数；evidence 必须写“名称/文字推断”或“结构推断”，不得写“图片中可见”“图中可见”“图上可见”等视觉依据（看清写“结构推断”）。warnings 中必须提醒用户补充清晰产品图片后再核对。');
  }
  const content = [{ type: 'text', text: lines.join('\n') }];
  if (image) content.push({ type: 'image_url', image_url: { url: image } });
  const res = await fetch(BASE() + '/chat/completions', {
    method: 'POST',
    headers: { Authorization: 'Bearer ' + key, 'Content-Type': 'application/json' },
    body: JSON.stringify({
      model: MODEL(),
      messages: [{ role: 'user', content: content }],
      temperature: 0.2
    })
  });
  if (!res.ok) throw new Error('DashScope HTTP ' + res.status + ' ' + (await res.text()).slice(0, 200));
  const data = await res.json();
  const text = ((data.choices && data.choices[0] && data.choices[0].message && data.choices[0].message.content) || '').toString();
  const parsed = extractJson(text);
  const out = normalizeResult(parsed);
  return Object.assign({
    provider: 'dashscope:' + MODEL(),
    model: MODEL(),
    confidence: 'medium'
  }, out);
}
