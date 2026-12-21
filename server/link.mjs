/* 拆解台 · 商品链接抓取（服务端执行，避免浏览器 CORS）
 * 支持 1688（优先开放平台详情接口，失败再解析页面 HTML）与任意商品页的通用抓取：
 * 标题 / 价格 / 主图与多图 / 供应商 / 参数键值，统一返回 { ok, platform, title, price, currency, supplier, image, images, params, url, offerId }
 */
import { hasCredentials as has1688, detail1688 } from './alibaba.mjs';

const UA = 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/124.0 Safari/537.36';
const MAX_BYTES = 3 * 1024 * 1024;
const TIMEOUT_MS = 12000;
function allowPrivate() { return process.env.LINK_ALLOW_PRIVATE === '1'; }

/* ---------- URL ---------- */
export function normalizeUrl(input) {
  let raw = String(input || '').trim();
  if (!raw) throw new Error('链接为空');
  if (/^[a-z][a-z0-9+.-]*:/i.test(raw) && !/^https?:\/\//i.test(raw)) throw new Error('只支持 http/https 链接');
  if (!/^https?:\/\//i.test(raw)) raw = 'https://' + raw;
  let u;
  try { u = new URL(raw); } catch (e) { throw new Error('链接格式不对'); }
  if (!/^https?:$/.test(u.protocol)) throw new Error('只支持 http/https 链接');
  if (!allowPrivate() && isPrivateHost(u.hostname)) throw new Error('不支持抓取本机/内网地址');
  return u;
}

function isPrivateHost(host) {
  const h = String(host || '').toLowerCase();
  if (!h) return true;
  if (h === 'localhost' || h.endsWith('.local') || h.endsWith('.internal')) return true;
  if (/^(127|10|0)\./.test(h) || /^192\.168\./.test(h) || /^169\.254\./.test(h)) return true;
  if (/^172\.(1[6-9]|2\d|3[01])\./.test(h)) return true;
  if (h === '[::1]' || h === '::1' || /^\[?f[cd]/i.test(h) || /^\[?fe80/i.test(h)) return true;
  return false;
}

export function extractOfferId(u) {
  const url = (u instanceof URL) ? u : normalizeUrl(u);
  const m1 = url.pathname.match(/\/offer\/(\d+)(?:\.html)?/i);
  if (m1) return m1[1];
  const m2 = url.pathname.match(/\/page\/offerId\/(\d+)/i);
  if (m2) return m2[1];
  const q = url.searchParams.get('offerId') || url.searchParams.get('offer_id') || '';
  return /^\d+$/.test(q) ? q : '';
}

export function is1688Host(hostname) {
  return /(^|\.)1688\.com$/i.test(String(hostname || ''));
}

/* ---------- HTML 工具 ---------- */
function decodeEntities(s) {
  return String(s || '')
    .replace(/&nbsp;/gi, ' ')
    .replace(/&amp;/gi, '&')
    .replace(/&lt;/gi, '<')
    .replace(/&gt;/gi, '>')
    .replace(/&quot;/gi, '"')
    .replace(/&#39;|&apos;/gi, "'")
    .replace(/&#x([0-9a-f]+);/gi, function (_, h) { return String.fromCodePoint(parseInt(h, 16)); })
    .replace(/&#(\d+);/g, function (_, n) { return String.fromCodePoint(Number(n)); });
}

function stripTags(s) {
  return decodeEntities(String(s || '').replace(/<script[\s\S]*?<\/script>/gi, ' ').replace(/<style[\s\S]*?<\/style>/gi, ' ').replace(/<[^>]+>/g, ' '))
    .replace(/\s+/g, ' ').trim();
}

function metaContent(html, key) {
  const k = key.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  let tag = (html.match(new RegExp('<meta[^>]+(?:property|name|itemprop)=["\']' + k + '["\'][^>]*>', 'i')) || [])[0] || '';
  if (!tag) tag = (html.match(new RegExp('<meta[^>]+content=["\'][^"\']*["\'][^>]*(?:property|name|itemprop)=["\']' + k + '["\'][^>]*>', 'i')) || [])[0] || '';
  if (!tag) return '';
  const content = tag.match(/content=["']([^"']*)["']/i);
  return content ? decodeEntities(content[1]).trim() : '';
}

function pageTitle(html) {
  const m = html.match(/<title[^>]*>([\s\S]*?)<\/title>/i);
  return m ? stripTags(m[1]) : '';
}

function cleanTitle(t) {
  return decodeEntities(String(t || ''))
    .replace(/\s+/g, ' ')
    .replace(/\s*[-_|｜—]\s*(阿里巴巴|1688\.com|1688|Alibaba\.com|Alibaba)\s*$/i, '')
    .trim()
    .slice(0, 160);
}

export function jsonLdProducts(html) {
  const out = [];
  const re = /<script[^>]+type=["']application\/ld\+json["'][^>]*>([\s\S]*?)<\/script>/gi;
  let m;
  while ((m = re.exec(html))) {
    let data;
    try { data = JSON.parse(m[1].trim().replace(/^<!--/, '').replace(/-->$/, '')); } catch (e) { continue; }
    const visit = function (node) {
      if (!node || typeof node !== 'object') return;
      if (Array.isArray(node)) { node.forEach(visit); return; }
      if (Array.isArray(node['@graph'])) node['@graph'].forEach(visit);
      const t = node['@type'];
      const types = Array.isArray(t) ? t : [t];
      if (types.some(function (x) { return /product/i.test(String(x || '')); })) out.push(node);
    };
    visit(data);
  }
  return out;
}

function ldInfo(node) {
  if (!node) return null;
  const offers = Array.isArray(node.offers) ? node.offers[0] : node.offers;
  const price = offers ? Number(String(offers.price || offers.lowPrice || '').replace(/,/g, '')) : NaN;
  const images = Array.isArray(node.image) ? node.image.slice() : (node.image ? [node.image] : []);
  const params = {};
  (node.additionalProperty || []).forEach(function (p) {
    if (!p) return;
    const k = p.name || p.propertyID;
    const v = p.value;
    if (k && v != null) params[String(k).trim()] = String(v).trim();
  });
  const brand = node.brand && (typeof node.brand === 'string' ? node.brand : (node.brand.name || ''));
  return {
    name: node.name || '',
    description: node.description || '',
    price: isFinite(price) && price > 0 ? price : null,
    currency: (offers && offers.priceCurrency) || '',
    images: images,
    params: params,
    brand: brand || '',
    sku: node.sku || ''
  };
}

function absUrl(src, base) {
  try { return new URL(src, base).href; } catch (e) { return ''; }
}

function cleanImages(list, base) {
  const seen = {};
  const out = [];
  list.forEach(function (src) {
    if (!src) return;
    let s = String(src).trim().replace(/^\/\//, 'https://');
    if (!s || /^data:/i.test(s) || /\.gif($|\?)/i.test(s)) return;
    s = absUrl(s, base);
    if (!s || seen[s]) return;
    seen[s] = 1;
    out.push(s);
  });
  return out.slice(0, 8);
}

function cleanParams(params) {
  const out = {};
  let n = 0;
  Object.keys(params || {}).forEach(function (k) {
    if (n >= 30) return;
    const key = stripTags(k).slice(0, 24);
    let val = stripTags(params[k]).slice(0, 120);
    if (!key || !val) return;
    out[key] = val;
    n += 1;
  });
  return out;
}

function pairFromTable(html) {
  const out = {};
  const re = /<t[dh][^>]*>([\s\S]{1,40}?)<\/t[dh]>\s*<t[dh][^>]*>([\s\S]{1,140}?)<\/t[dh]>/gi;
  let m;
  while ((m = re.exec(html))) {
    const k = stripTags(m[1]);
    const v = stripTags(m[2]);
    if (k.length >= 2 && k.length <= 20 && v.length >= 1 && v.length <= 100 && !/^\d+$/.test(k) && out[k] == null) out[k] = v;
  }
  return out;
}

function pairFromDl(html) {
  const out = {};
  const re = /<dt[^>]*>([\s\S]{1,40}?)<\/dt>\s*<dd[^>]*>([\s\S]{1,140}?)<\/dd>/gi;
  let m;
  while ((m = re.exec(html))) {
    const k = stripTags(m[1]);
    const v = stripTags(m[2]);
    if (k.length >= 2 && k.length <= 20 && v.length >= 1 && v.length <= 100 && out[k] == null) out[k] = v;
  }
  return out;
}

/* ---------- 1688 ---------- */
export function extract1688(html, baseUrl) {
  const ld = ldInfo(jsonLdProducts(html)[0]);
  const fromJson = function (re) {
    const m = html.match(re);
    return m ? decodeEntities(m[1]).trim() : '';
  };
  const title = cleanTitle(
    (ld && ld.name) ||
    metaContent(html, 'og:title') ||
    metaContent(html, 'twitter:title') ||
    fromJson(/"offerTitle"\s*:\s*"([^"]{4,200})"/) ||
    fromJson(/"subject"\s*:\s*"([^"]{4,200})"/) ||
    fromJson(/<h1[^>]*data-title=["']([^"']{4,200})["']/i) ||
    stripTags((html.match(/<h1[^>]*>([\s\S]{2,160}?)<\/h1>/i) || [])[1] || '') ||
    pageTitle(html)
  );
  let price = ld ? ld.price : null;
  if (price == null) {
    const p = fromJson(/"price"\s*:\s*"?(\d+(?:\.\d+)?)"?/) || fromJson(/"priceRange"\s*:\s*"(\d+(?:\.\d+)?)/) || fromJson(/¥\s*(\d+(?:\.\d+)?)/);
    const n = Number(String(p || '').replace(/,/g, ''));
    if (isFinite(n) && n > 0) price = n;
  }
  const supplier = stripTags(
    (ld && ld.brand) ||
    fromJson(/"companyName"\s*:\s*"([^"]{2,80})"/) ||
    fromJson(/"sellerNick"\s*:\s*"([^"]{2,80})"/) ||
    stripTags((html.match(/class=["'][^"']*d-shop-name[^"']*["'][^>]*>([\s\S]{2,80}?)</i) || [])[1] || '')
  ).slice(0, 80);
  const images = [];
  if (ld) ld.images.forEach(function (x) { images.push(x); });
  const ogImg = metaContent(html, 'og:image');
  if (ogImg) images.push(ogImg);
  const imgListRe = /"(?:offerImgList|imageList|mainImages)"\s*:\s*\[([^\]]{10,4000})\]/i;
  const imgList = html.match(imgListRe);
  if (imgList) {
    (imgList[1].match(/["'](\/\/[^"']+|\/\/[^"']+|https?:[^"']+)["']/g) || []).forEach(function (q) { images.push(q.replace(/^["']|["']$/g, '')); });
  }
  const alicdn = html.match(/https?:\\?\/\\?\/[a-z0-9.-]*alicdn\.com\\?\/[^"'\s\\<>]+/gi) || [];
  alicdn.slice(0, 10).forEach(function (x) { images.push(x.replace(/\\\//g, '/')); });
  const params = {};
  const ldParams = (ld && ld.params) || {};
  Object.keys(ldParams).forEach(function (k) { params[k] = ldParams[k]; });
  const attrRe = /class=["'][^"']*offer-attr-item-name[^"']*["'][^>]*>([\s\S]{1,40}?)<\/[a-z0-9]+>[\s\S]{0,300}?class=["'][^"']*offer-attr-item-value[^"']*["'][^>]*>([\s\S]{1,140}?)<\/[a-z0-9]+>/gi;
  let am;
  while ((am = attrRe.exec(html))) {
    const k = stripTags(am[1]);
    const v = stripTags(am[2]);
    if (k && v && params[k] == null) params[k] = v;
  }
  const propRe = /"propName"\s*:\s*"([^"]{1,20})"[^{}]{0,80}?"propValue"\s*:\s*"([^"]{1,80})"/gi;
  while ((am = propRe.exec(html))) if (am[1] && params[am[1]] == null) params[am[1]] = am[2];
  const table = pairFromTable(html);
  Object.keys(table).forEach(function (k) { if (params[k] == null) params[k] = table[k]; });
  const warnings = [];
  if (!title) warnings.push('没有解析到标题（1688 可能返回了登录/验证页，可粘贴页面文本或配置 1688 接口）');
  return {
    platform: '1688',
    title: title,
    price: price,
    currency: 'CNY',
    supplier: supplier,
    image: '',
    images: cleanImages(images, baseUrl),
    params: cleanParams(params),
    warnings: warnings
  };
}

/* ---------- 通用网页 ---------- */
export function extractGeneric(html, baseUrl) {
  const ld = ldInfo(jsonLdProducts(html)[0]);
  const title = cleanTitle(
    (ld && ld.name) ||
    metaContent(html, 'og:title') ||
    metaContent(html, 'twitter:title') ||
    pageTitle(html)
  );
  let price = ld ? ld.price : null;
  if (price == null) {
    const p = metaContent(html, 'product:price:amount') || metaContent(html, 'og:price:amount') || (html.match(/"price"\s*:\s*"?(\d+(?:\.\d+)?)"?/) || [])[1] || (html.match(/(?:¥|￥|\$|R\$)\s*(\d+(?:[.,]\d+)?)/) || [])[1];
    const n = Number(String(p || '').replace(/,/g, ''));
    if (isFinite(n) && n > 0) price = n;
  }
  const currency = (ld && ld.currency) || metaContent(html, 'product:price:currency') || metaContent(html, 'og:price:currency') || '';
  const supplier = stripTags((ld && ld.brand) || metaContent(html, 'og:site_name') || '').slice(0, 80);
  const images = [];
  if (ld) ld.images.forEach(function (x) { images.push(x); });
  ['og:image', 'twitter:image'].forEach(function (k) { const v = metaContent(html, k); if (v) images.push(v); });
  const imgs = html.match(/<img[^>]+(?:src|data-src|data-original)=["']([^"']+\.(?:jpe?g|png|webp)[^"']*)["']/gi) || [];
  imgs.slice(0, 8).forEach(function (t) { const m = t.match(/=["']([^"']+)["']/); if (m) images.push(m[1]); });
  const params = {};
  const ldParams = (ld && ld.params) || {};
  Object.keys(ldParams).forEach(function (k) { params[k] = ldParams[k]; });
  const dl = pairFromDl(html);
  Object.keys(dl).forEach(function (k) { if (params[k] == null) params[k] = dl[k]; });
  const table = pairFromTable(html);
  Object.keys(table).forEach(function (k) { if (params[k] == null) params[k] = table[k]; });
  const warnings = [];
  if (!title) warnings.push('没有解析到标题');
  return {
    platform: 'generic',
    title: title,
    price: price,
    currency: currency,
    supplier: supplier,
    image: '',
    images: cleanImages(images, baseUrl),
    params: cleanParams(params),
    warnings: warnings
  };
}

/* ---------- 抓取 ---------- */
async function readCapped(body, limit) {
  if (!body || !body.getReader) {
    if (!body) return Buffer.alloc(0);
    const chunks = [];
    for await (const c of body) chunks.push(Buffer.from(c));
    const buf = Buffer.concat(chunks);
    if (buf.length > limit) throw new Error('页面体积超过上限（' + Math.round(limit / 1024 / 1024) + 'MB）');
    return buf;
  }
  const reader = body.getReader();
  const chunks = [];
  let size = 0;
  for (;;) {
    const r = await reader.read();
    if (r.done) break;
    const chunk = Buffer.from(r.value);
    size += chunk.length;
    if (size > limit) { try { await reader.cancel(); } catch (e) { /* ignore */ } throw new Error('页面体积超过上限（' + Math.round(limit / 1024 / 1024) + 'MB）'); }
    chunks.push(chunk);
  }
  return Buffer.concat(chunks);
}

async function fetchHtml(url, opts) {
  const ctrl = new AbortController();
  const timer = setTimeout(function () { ctrl.abort(); }, (opts && opts.timeoutMs) || TIMEOUT_MS);
  try {
    const res = await fetch(url, {
      redirect: 'follow',
      signal: ctrl.signal,
      headers: {
        'User-Agent': UA,
        'Accept': 'text/html,application/xhtml+xml,application/xml;q=0.9,*/*;q=0.8',
        'Accept-Language': 'zh-CN,zh;q=0.9,en;q=0.6',
        'Referer': 'https://www.1688.com/'
      }
    });
    const finalUrl = res.url || url;
    if (!res.ok) throw new Error('页面返回 HTTP ' + res.status);
    const type = res.headers.get('content-type') || '';
    if (type && !/html|text/i.test(type)) throw new Error('链接不是 HTML 页面（' + type + '）');
    const buf = await readCapped(res.body, MAX_BYTES);
    return { html: buf.toString('utf8'), finalUrl: finalUrl };
  } catch (e) {
    if (e && e.name === 'AbortError') throw new Error('抓取超时（' + Math.round(((opts && opts.timeoutMs) || TIMEOUT_MS) / 1000) + 's）');
    throw e;
  } finally {
    clearTimeout(timer);
  }
}

export function normalizeResult(info, url, offerId) {
  const images = cleanImages(info.images || [], url);
  return {
    ok: true,
    platform: info.platform || 'generic',
    url: url,
    offerId: offerId || '',
    title: info.title || '',
    price: info.price == null ? null : info.price,
    currency: info.currency || (info.platform === '1688' ? 'CNY' : ''),
    supplier: info.supplier || '',
    image: images[0] || '',
    images: images,
    params: info.params || {},
    warnings: info.warnings || []
  };
}

/* 主入口：抓取并归一化。opts.useApi=false 时跳过 1688 开放平台接口直接解析页面 */
export async function fetchProductLink(input, opts) {
  const u = normalizeUrl(input);
  const warnings = [];
  const first1688 = is1688Host(u.hostname);
  let offerId = first1688 ? extractOfferId(u) : '';

  if (first1688 && offerId && has1688() && !(opts && opts.useApi === false)) {
    try {
      const d = await detail1688({ offerId: offerId });
      if (d && d.title) {
        const info = {
          platform: '1688',
          title: cleanTitle(d.title),
          price: d.price,
          currency: d.currency || 'CNY',
          supplier: d.supplier || '',
          images: [],
          params: d.attrs || {},
          warnings: []
        };
        return normalizeResult(info, d.url || u.href, offerId);
      }
    } catch (e) {
      warnings.push('1688 接口不可用，已改用页面解析：' + (e && e.message ? e.message : e));
    }
  }

  const page = await fetchHtml(u.href, opts);
  const finalUrl = page.finalUrl;
  let finalIs1688 = is1688Host(new URL(finalUrl).hostname);
  if (finalIs1688 && !offerId) offerId = extractOfferId(finalUrl);
  const info = finalIs1688 ? extract1688(page.html, finalUrl) : extractGeneric(page.html, finalUrl);
  info.warnings = (info.warnings || []).concat(warnings);
  if (finalIs1688 && !info.title && /login|验证|captcha|滑块/i.test(page.html)) {
    info.warnings.push('1688 页面需要登录或验证码，抓取被拦截：可手动粘贴页面文本，或配置 1688 开放平台凭证');
  }
  const out = normalizeResult(info, finalUrl, offerId);
  return out;
}
