/* 1688 OAuth 辅助脚本
 * 1) 生成授权链接： node server/oauth.mjs url [redirect_uri]
 * 2) 用回调里的 code 换 token： node server/oauth.mjs exchange <code> [redirect_uri]
 *    exchange 会把 access_token / refresh_token 写回 server/.env（不打印完整 token）。
 */
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { loadEnv } from './env.mjs';

loadEnv();
const here = path.dirname(fileURLToPath(import.meta.url));
const ENV_FILE = path.join(here, '.env');
const KEY = process.env.ALIBABA_APP_KEY || '';
const SECRET = process.env.ALIBABA_APP_SECRET || '';
const DEFAULT_REDIRECT = 'https://pmalkaiah87-ctrl.github.io/';

function mask(v) { return v ? String(v).slice(0, 6) + '…' + String(v).slice(-3) : '(empty)'; }

function writeToken(accessToken, refreshToken) {
  let text = fs.readFileSync(ENV_FILE, 'utf8');
  const lines = text.split(/\r?\n/);
  let hasAccess = false;
  let hasRefresh = false;
  const out = lines.map(function (line) {
    if (/^ALIBABA_ACCESS_TOKEN=/.test(line)) { hasAccess = true; return 'ALIBABA_ACCESS_TOKEN=' + accessToken; }
    if (/^ALIBABA_REFRESH_TOKEN=/.test(line)) { hasRefresh = true; return 'ALIBABA_REFRESH_TOKEN=' + (refreshToken || ''); }
    return line;
  });
  if (!hasAccess) out.push('ALIBABA_ACCESS_TOKEN=' + accessToken);
  if (!hasRefresh) out.push('ALIBABA_REFRESH_TOKEN=' + (refreshToken || ''));
  fs.writeFileSync(ENV_FILE, out.join('\n'), 'utf8');
}

const cmd = process.argv[2];
const arg = process.argv[3] || '';
const redirect = process.argv[4] || DEFAULT_REDIRECT;

if (!KEY || !SECRET) {
  console.error('缺少 ALIBABA_APP_KEY / ALIBABA_APP_SECRET，请先写入 server/.env');
  process.exit(1);
}

if (cmd === 'url') {
  const url = 'https://auth.1688.com/oauth/authorize?client_id=' + encodeURIComponent(KEY) +
    '&site=1688&redirect_uri=' + encodeURIComponent(redirect);
  console.log('在浏览器打开下面的地址并用 1688 账号同意授权：\n' + url);
  console.log('\n授权后页面会跳到 redirect_uri，地址栏里 ?code=... 的值就是授权码（10 分钟内有效）。');
} else if (cmd === 'exchange') {
  if (!arg) { console.error('用法：node server/oauth.mjs exchange <code> [redirect_uri]'); process.exit(1); }
  const body = new URLSearchParams({
    grant_type: 'authorization_code',
    need_refresh_token: 'true',
    client_id: KEY,
    client_secret: SECRET,
    redirect_uri: redirect,
    code: arg
  });
  const res = await fetch('https://gw.open.1688.com/openapi/param2/1/system.oauth2/getToken/' + encodeURIComponent(KEY), {
    method: 'POST',
    headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
    body: body
  });
  const text = await res.text();
  let data = null;
  try { data = JSON.parse(text); } catch (e) { /* keep null */ }
  if (!res.ok || !data || !data.access_token) {
    console.error('换取 token 失败：HTTP ' + res.status + ' ' + text.slice(0, 300));
    process.exit(1);
  }
  writeToken(data.access_token, data.refresh_token || '');
  console.log('已写入 server/.env：access_token=' + mask(data.access_token) + '，refresh_token=' + mask(data.refresh_token));
  console.log('接着运行：node server/check.mjs');
} else {
  console.log('用法：\n  node server/oauth.mjs url [redirect_uri]\n  node server/oauth.mjs exchange <code> [redirect_uri]');
}
