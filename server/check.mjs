/* 密钥联通性自检：node server/check.mjs
 * 只打印状态与错误摘要，不打印密钥。
 */
import { loadEnv } from './env.mjs';
import { analyzeWithDashscope } from './dashscope.mjs';
import { search1688 } from './alibaba.mjs';

loadEnv();

function mask(v) { return v ? v.slice(0, 4) + '…' + v.slice(-2) : '(missing)'; }

async function checkDashscope() {
  const key = process.env.DASHSCOPE_API_KEY;
  if (!key) return { ok: false, label: 'DASHSCOPE_API_KEY', message: '未配置' };
  try {
    await analyzeWithDashscope({ name: '测试走步机', image: '' });
    return { ok: true, label: '百炼 DashScope', key: mask(key), message: '可调用 ' + (process.env.DASHSCOPE_VL_MODEL || 'qwen-vl-max') };
  } catch (e) {
    return { ok: false, label: '百炼 DashScope', key: mask(key), message: String(e.message || e).slice(0, 300) };
  }
}

async function check1688() {
  const key = process.env.ALIBABA_APP_KEY;
  const secret = process.env.ALIBABA_APP_SECRET;
  if (!key || !secret) return { ok: false, label: '1688 开放平台', message: '未配置 ALIBABA_APP_KEY / ALIBABA_APP_SECRET' };
  try {
    const r = await search1688({ q: '走步机' });
    return { ok: true, label: '1688 开放平台', key: mask(key), message: '搜索返回 ' + (r.candidates || []).length + ' 条' };
  } catch (e) {
    return { ok: false, label: '1688 开放平台', key: mask(key), message: String(e.message || e).slice(0, 400) };
  }
}

const results = [await checkDashscope(), await check1688()];
results.forEach(function (r) {
  console.log((r.ok ? '[OK]   ' : '[FAIL] ') + r.label + (r.key ? ' (' + r.key + ')' : '') + ' — ' + r.message);
});
const okAll = results.every(function (r) { return r.ok; });
console.log('\n结论：' + (okAll ? '两组密钥均可联通，可以 MOCK=0 启动 server 联调。' : '还有未通过项，详见上面的 FAIL 行。'));
process.exit(okAll ? 0 : 1);
