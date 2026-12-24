/* 拆解台 · 识图补全后端（零依赖，Node 18+）
 * 本地：node server/server.mjs
 * 部署：Vercel / Cloudflare 需改写为各自函数入口；本文件作为参考实现。
 *
 * 环境变量：
 *   PORT=8787
 *   MOCK=1                       # 1=不调外部接口，返回示例数据（默认）
 *   ALLOW_ORIGIN=https://pmalkaiah87-ctrl.github.io
 *   DASHSCOPE_API_KEY=sk-...     # 通义千问 VL
 *   DASHSCOPE_VL_MODEL=qwen-vl-max
 *   ALIBABA_APP_KEY=...          # 1688 开放平台
 *   ALIBABA_APP_SECRET=...
 *   ALIBABA_SEARCH_API=item_search
 *   ALIBABA_DETAIL_API=alibaba.product.get
 */
import http from 'node:http';
import { loadEnv } from './env.mjs';
import { analyzeMock, searchMock, detailMock, linkMock } from './mock.mjs';
import { analyzeWithDashscope, hasKey as hasDashscope } from './dashscope.mjs';
import { search1688, detail1688, hasCredentials as has1688 } from './alibaba.mjs';
import { fetchProductLink } from './link.mjs';

loadEnv();

const PORT = Number(process.env.PORT || 8787);
const MOCK = process.env.MOCK !== '0';
const ALLOW = process.env.ALLOW_ORIGIN || '*';

function cors(res) {
  res.setHeader('Access-Control-Allow-Origin', ALLOW);
  res.setHeader('Access-Control-Allow-Methods', 'GET,POST,OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type');
}

function send(res, code, data) {
  cors(res);
  res.writeHead(code, { 'Content-Type': 'application/json; charset=utf-8' });
  res.end(JSON.stringify(data));
}

function readBody(req) {
  return new Promise(function (resolve, reject) {
    let size = 0;
    const chunks = [];
    req.on('data', function (c) {
      size += c.length;
      if (size > 12 * 1024 * 1024) { reject(new Error('请求体超过 12MB')); req.destroy(); return; }
      chunks.push(c);
    });
    req.on('end', function () {
      try { resolve(chunks.length ? JSON.parse(Buffer.concat(chunks).toString('utf8')) : {}); }
      catch (e) { reject(new Error('JSON 解析失败')); }
    });
    req.on('error', reject);
  });
}

const server = http.createServer(async function (req, res) {
  const url = new URL(req.url, 'http://localhost');
  if (req.method === 'OPTIONS') { cors(res); res.writeHead(204); res.end(); return; }

  try {
    if (req.method === 'GET' && url.pathname === '/api/health') {
      return send(res, 200, {
        ok: true,
        mock: MOCK,
        providers: { dashscope: hasDashscope(), alibaba1688: has1688() }
      });
    }

    if (req.method !== 'POST') return send(res, 404, { error: 'not found' });
    const body = await readBody(req);

    if (url.pathname === '/api/analyze') {
      if (MOCK) return send(res, 200, Object.assign(analyzeMock(body), { mock: true }));
      if (!hasDashscope()) return send(res, 503, { ok: false, error: 'AI 识图拆解服务未配置：缺少 DASHSCOPE_API_KEY，请检查后端环境变量后重试。', provider: 'unconfigured' });
      return send(res, 200, await analyzeWithDashscope(body));
    }

    if (url.pathname === '/api/search') {
      if (MOCK) return send(res, 200, Object.assign(searchMock(body), { mock: true }));
      if (!has1688()) return send(res, 503, {
        ok: false,
        provider: 'unconfigured',
        candidates: [],
        error: '商品搜索数据源未配置：1688 开放平台凭据（ALIBABA_APP_KEY / ALIBABA_APP_SECRET）尚未就绪。请改用「抓取链接」、粘贴页面文本，或直接上传图片/填写名称后点「AI 识图拆解」。'
      });
      return send(res, 200, await search1688(body));
    }

    if (url.pathname === '/api/detail') {
      if (MOCK) return send(res, 200, Object.assign(detailMock(body), { mock: true }));
      if (!has1688()) return send(res, 503, { ok: false, error: '商品详情数据源未配置：1688 开放平台凭据尚未就绪。', provider: 'unconfigured' });
      return send(res, 200, await detail1688(body));
    }

    if (url.pathname === '/api/link') {
      if (MOCK) return send(res, 200, Object.assign(linkMock(body), { mock: true }));
      try {
        const info = await fetchProductLink(body && body.url, { useApi: body && body.useApi });
        return send(res, 200, info);
      } catch (e) {
        return send(res, 200, { ok: false, error: e && e.message ? e.message : String(e) });
      }
    }

    return send(res, 404, { error: 'not found: ' + url.pathname });
  } catch (e) {
    return send(res, 500, { error: e && e.message ? e.message : String(e) });
  }
});

server.listen(PORT, function () {
  console.log('[teardown-autofill] listening http://127.0.0.1:' + PORT + ' mock=' + MOCK);
});
