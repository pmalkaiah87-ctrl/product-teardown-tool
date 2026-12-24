# 产品拆解助手 · 后端（P1）

零依赖 Node 实现，默认 **MOCK 模式**（不需要任何密钥即可跑通链路）。

## 本地运行

```bash
cd product-teardown-tool
node server/server.mjs
# → http://127.0.0.1:8787/api/health
```

## 接口

| 方法 | 路径 | 入参 | 出参 |
| --- | --- | --- | --- |
| GET | `/api/health` | - | `{ ok, mock, providers:{dashscope, alibaba1688} }` |
| POST | `/api/analyze` | `{ name, image? }` | `{ category, categoryName, subCategory, specs[], parts[] }`；`MOCK=0` 且未配置 `DASHSCOPE_API_KEY` 时返回 503 |
| POST | `/api/search` | `{ q?, name?, image?, mode? }` | `{ candidates: [{ offerId, title, price, currency, supplier, url, attrs, mock? }], warning? }`；`MOCK=0` 且未配置 1688 凭据时返回 503，不回退 mock |
| POST | `/api/detail` | `{ offerId }` | 单个候选详情（同上结构） |

`image` 支持 `data:image/...;base64,...` 或公网 URL。

## 环境变量

| 变量 | 说明 |
| --- | --- |
| `MOCK=1` | 默认；设为 `0` 才走真实接口 |
| `ALLOW_ORIGIN` | 允许的前端来源，生产填 `https://pmalkaiah87-ctrl.github.io` |
| `PORT` | 默认 8787 |
| `DASHSCOPE_API_KEY` | 通义千问（百炼）API Key |
| `DASHSCOPE_VL_MODEL` | 默认 `qwen-vl-max` |
| `ALIBABA_APP_KEY` / `ALIBABA_APP_SECRET` | 1688 开放平台应用密钥 |
| `ALIBABA_SEARCH_API` | 默认 `item_search`，按开放平台实际接口改 |
| `ALIBABA_DETAIL_API` | 默认 `alibaba.product.get` |

## 真实接口开通清单（需要你操作）

1. **通义千问 VL**：阿里云百炼控制台 → API-KEY 管理 → 创建 Key；确认模型 `qwen-vl-max` 已开通。
2. **1688 开放平台**：open.1688.com 注册开发者 → 创建应用 → 申请「商品搜索 / 商品详情 / 图片搜索」接口权限 → 拿 AppKey/AppSecret。
3. 部署后端（二选一）：
   - Vercel：新建项目 → 上传 `server/` 改写为 `api/*.js`（或直接用 Node 适配层）→ 环境变量填上面几项。
   - Cloudflare Workers：用 `fetch` handler 包装 `server.mjs` 的四个路由。
4. 前端 `#/autofill` 页填「后端地址」= 部署后的 `https://xxx.vercel.app`（或 workers.dev）。

## 已知限制

- 1688 图片搜索官方接口要求图片先经 `product.image.upload` 获得 `imageId`，且官方文档说明 base64 上传对**外部截图**可能无效；届时优先用「关键词搜索 + 人工选款」兜底。
- 1688 接口需签名并受频控；建议后端加缓存（同一 offerId 24h）。
- MOCK 模式返回的数据仅用于联调，不代表真实行情。
