# 密钥配置与本地联调（1688 + DashScope）

目标：拿到两组密钥 → 填 `server/.env` → `node server/check.mjs` 全绿 → `MOCK=0` 启动后端 → `#/autofill` 端到端可用。

## 一、阿里云百炼 DashScope（约 5 分钟）

1. 打开 <https://bailian.console.aliyun.com/>，用阿里云账号登录（需实名认证，个人或企业均可）。
2. 进入「模型服务 → API-KEY」→「创建我的 API-KEY」，复制 `sk-` 开头的 Key。
3. 填到 `server/.env`：

```ini
DASHSCOPE_API_KEY=sk-xxxxxxxx
DASHSCOPE_VL_MODEL=qwen3-vl-plus
```

> 模型名以工作空间实际开通为准：调用 `GET https://dashscope.aliyuncs.com/compatible-mode/v1/models`（Bearer Key）查看；当前工作空间没有 `qwen-vl-max`，用 `qwen3-vl-plus` 已验证可用（单张商品图约 10 秒）。

4. 计费：按量计费，识别一张商品图约几分钱；想更省可先改用 `qwen-vl-plus`（同上位置改模型名）。

## 二、1688 开放平台（AppKey/AppSecret 已填，还差用户授权 access_token）

**2026-12-15 实测结论**（`server/.env` 已写入 AppKey `9399829`）：

- 签名算法已校正为：`HMAC-SHA1(AppSecret, "param2/1/{命名空间}/{接口名}/{AppKey}" + 按 key 排序的 key+value 拼接)`，取大写 hex。**API 路径必须参与签名**，否则网关一直报 `Signature invalid`。
- 当前应用可用的接口在 **跨境寻源通** 命名空间 `com.alibaba.fenxiao.crossborder`：
  - 关键词搜索 `product.search.keywordQuery`
  - 商品详情 `product.search.queryProductDetail`
  - 图片搜索 `product.search.imageQuery`
  - 类目 `category.translation.getById`
  - （旧文档里的 `alibaba.product.search` 会返回 `Unsupport API`，已弃用）
- 调用这些接口需要 **1688 用户 OAuth 授权的 access_token**，否则网关返回 `401 Request need user authenticated` —— 目前 `check.mjs` 就卡在这一步（签名已经通过）。

**获取 access_token（约 3 分钟）**：

1. 运行下面的命令生成授权链接，在浏览器打开并用 1688 账号同意授权（回调地址与开放平台控制台配置保持一致）：

   ```powershell
   node server/oauth.mjs url https://pmalkaiah87-ctrl.github.io/
   ```

2. 授权后页面会跳回 `redirect_uri`，地址栏里 `?code=...` 的值就是授权码（**10 分钟内有效**）。
3. 立刻用授权码换 token，脚本会把 token 写回 `server/.env`（不打印完整 token）：

   ```powershell
   node server/oauth.mjs exchange <code> https://pmalkaiah87-ctrl.github.io/
   ```

4. 再运行 `node server/check.mjs` 验证。
5. 如果换取成功但调用时提示无权限/未订购，到开放平台订购「跨境ERP/独立站SaaS数字化解决方案」并把方案绑定到该应用。

> 安全提醒：AppSecret 已在聊天中出现过，正式长期使用建议在开放平台**重置 AppSecret**，新值只写入 `server/.env`。

## 三、本地联调

```powershell
cd product-teardown-tool
node server/check.mjs        # 两组密钥都 [OK] 才继续
# 把 server/.env 改成 MOCK=0
node server/server.mjs       # 后端 127.0.0.1:8787
# 另开一个终端起前端
python -m http.server 8765
```

浏览器打开 <http://127.0.0.1:8765/#/autofill>，后端地址填 `http://127.0.0.1:8787`，上传图片 + 填名称 →「从后端检索」。

## 四、常见错误对照

| 报错 | 多半原因 | 处理 |
| --- | --- | --- |
| `Invalid appKey` | AppKey 错 / 应用未上线 | 核对控制台，确认应用已发布 |
| `Unsupport API` | 当前应用没有这个接口 / 命名空间不对 | 用 `com.alibaba.fenxiao.crossborder` 的跨境寻源通接口，或在控制台订购对应解决方案 |
| `Signature invalid` | AppSecret 错，或签名漏了 API 路径前缀 | 确认 `server/alibaba.mjs` 的签名包含路径；核对 AppSecret |
| `401 Request need user authenticated` | 签名已通过，但缺少 access_token | 按上面「获取 access_token」走 OAuth，把 token 写入 `server/.env` |
| `配额/权限不足` | 接口未申请或额度用尽 | 在开放平台补申请 / 提额 |

## 五、安全

`.env` 只放本机、不要提交；部署到 Vercel/Cloudflare 时用平台的环境变量面板注入；密钥不要写进前端或 GitHub。

## 六、实测记录（2026-12-10）

- 当前工作空间可用的视觉模型：`qwen3-vl-plus`、`qwen-vl-ocr`（**没有** `qwen-vl-max`，故默认改为 `qwen3-vl-plus`）。
- `GET /compatible-mode/v1/models` 返回 197 个模型；`/api/analyze` 实测：`img/wp200.jpg` → **9.9 秒**，识别出 Solperk 品牌、1-12° 坡度、竖立折叠、触控彩屏，返回 6 个规格 + 10 个部件。
- 计费：按量（视觉输入按图计费），单次约几分钱；批量前先在控制台看单价。
- 本次密钥曾出现在聊天里，正式上线前建议在百炼控制台**轮换一次**，新 key 只放服务器环境变量。

## 七、实测记录（2026-12-15，1688）

- 已写入 AppKey `9399829` 与 AppSecret；最初 `check.mjs` 报 `Signature invalid`，定位为签名未包含 API 路径前缀；修正后网关返回 `401 Request need user authenticated`，说明 **AppKey/AppSecret 与签名均正确**。
- 接口探测：`com.alibaba.product/alibaba.product.search`、`alibaba.product.get` 等旧接口返回 `Unsupport API`；`com.alibaba.fenxiao.crossborder/product.search.keywordQuery`、`product.search.imageQuery`、`category.translation.getById` 返回 `401`（接口存在，需授权）；`product.search.queryProductDetail` 为跨境商品详情接口。
- 下一步：完成 OAuth 授权拿 `access_token`（用 `server/oauth.mjs`），再跑 `node server/check.mjs`。
