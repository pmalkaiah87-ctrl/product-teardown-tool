/* 1688 开放平台适配器（param2 协议，默认走跨境寻源通 API）
 * 签名：HMAC-SHA1(secret, "param2/1/{namespace}/{api}/{appKey}" + 按 key 排序的 key+value 拼接)，取大写 hex。
 * 注意：API 路径必须参与签名，漏掉路径会一直报 Signature invalid。
 * 鉴权：除 AppKey/AppSecret 外，还需要 OAuth 授权得到的 access_token（ALIBABA_ACCESS_TOKEN）。
 */
import crypto from 'node:crypto';

const GATEWAY = process.env.ALIBABA_GATEWAY || 'https://gw.open.1688.com/openapi';
const APP_KEY = () => process.env.ALIBABA_APP_KEY || '';
const APP_SECRET = () => process.env.ALIBABA_APP_SECRET || '';
const NAMESPACE = () => process.env.ALIBABA_NAMESPACE || 'com.alibaba.fenxiao.crossborder';
const SEARCH_API = () => process.env.ALIBABA_SEARCH_API || 'product.search.keywordQuery';
const DETAIL_API = () => process.env.ALIBABA_DETAIL_API || 'product.search.queryProductDetail';
const ACCESS_TOKEN = () => process.env.ALIBABA_ACCESS_TOKEN || '';

export function hasCredentials() { return Boolean(APP_KEY() && APP_SECRET()); }

export function apiPath(apiName) {
  return 'param2/1/' + NAMESPACE() + '/' + apiName + '/' + APP_KEY();
}

/* 1688 param2 签名：路径前缀 + 参数按 key 排序后拼接 key+value，HMAC-SHA1(secret) 大写 hex */
export function sign(params, secret, pathPrefix) {
  const str = (pathPrefix || '') + Object.keys(params).sort().map(function (k) { return k + params[k]; }).join('');
  return crypto.createHmac('sha1', secret).update(str).digest('hex').toUpperCase();
}

async function callOpenApi(apiName, params) {
  if (!hasCredentials()) {
    throw new Error('未配置 1688 开放平台：请在 server/.env 设置 ALIBABA_APP_KEY / ALIBABA_APP_SECRET');
  }
  const pathPrefix = apiPath(apiName);
  const all = Object.assign({}, params);
  if (ACCESS_TOKEN()) all.access_token = ACCESS_TOKEN();
  all._aop_timestamp = String(Date.now());
  all._aop_signature = sign(all, APP_SECRET(), pathPrefix);
  const url = GATEWAY + '/' + pathPrefix;
  const body = new URLSearchParams();
  Object.keys(all).forEach(function (k) { body.append(k, String(all[k])); });
  const res = await fetch(url, { method: 'POST', headers: { 'Content-Type': 'application/x-www-form-urlencoded' }, body: body });
  const text = await res.text();
  let data = null;
  try { data = JSON.parse(text); } catch (e) { /* keep null */ }
  if (!res.ok) {
    const err = data && (data.error_message || data.message) ? (data.error_message || data.message) : text.slice(0, 160);
    let hint = '';
    if (res.status === 401 || /authenticated/i.test(err)) {
      hint = '（签名已通过，但需要在 1688 开放平台完成 OAuth 授权，把 access_token 填到 ALIBABA_ACCESS_TOKEN）';
    } else if (/APIUnsupported/i.test(err)) {
      hint = '（当前应用没有这个 API：先在开放平台订购对应解决方案 / 申请接口，并核对 ALIBABA_NAMESPACE / ALIBABA_SEARCH_API）';
    } else if (/Signature/i.test(err)) {
      hint = '（核对 AppSecret；签名必须包含 API 路径前缀）';
    }
    throw new Error('1688 HTTP ' + res.status + ' ' + err + hint);
  }
  if (!data) throw new Error('1688 返回不是 JSON：' + text.slice(0, 160));
  return data;
}

function pickList(data) {
  const r1 = data && (data.result || data.data || data);
  const candidates = [
    Array.isArray(r1) ? r1 : null,
    r1 && r1.result,
    r1 && r1.offerList,
    r1 && r1.items,
    r1 && r1.list,
    data && data.result && data.result.result && data.result.result.result
  ];
  for (let i = 0; i < candidates.length; i += 1) {
    const c = candidates[i];
    if (Array.isArray(c)) return c;
    if (c && Array.isArray(c.offerList)) return c.offerList;
    if (c && Array.isArray(c.result)) return c.result;
    if (c && Array.isArray(c.items)) return c.items;
  }
  return [];
}

export async function search1688({ q }) {
  const data = await callOpenApi(SEARCH_API(), {
    keywords: q || '',
    beginPage: '1',
    pageSize: '20',
    country: 'en'
  });
  const list = pickList(data);
  return {
    provider: '1688:' + SEARCH_API(),
    candidates: list.slice(0, 20).map(function (it) {
      const priceInfo = it.priceInfo || {};
      return {
        offerId: String(it.offerId || it.id || ''),
        title: it.subject || it.title || '',
        price: Number(priceInfo.price || it.price || 0) || null,
        currency: 'CNY',
        supplier: it.companyName || (it.supplier && it.supplier.companyName) || it.sellerNick || '',
        url: it.promotionURL || (it.offerId ? 'https://detail.1688.com/offer/' + it.offerId + '.html' : ''),
        attrs: it.attributes || {}
      };
    })
  };
}

export async function detail1688({ offerId }) {
  const data = await callOpenApi(DETAIL_API(), { offerId: offerId || '' });
  const d = (data && (data.result || data)) || {};
  const priceInfo = d.priceInfo || {};
  return {
    provider: '1688:' + DETAIL_API(),
    offerId: offerId,
    title: d.subject || d.title || '',
    price: Number(priceInfo.price || d.price || 0) || null,
    currency: 'CNY',
    supplier: d.companyName || d.sellerNick || '',
    url: 'https://detail.1688.com/offer/' + offerId + '.html',
    attrs: d.attributes || {}
  };
}
