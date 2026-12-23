# 谁懂我的抽象 🎭

[![CI](https://github.com/DouyuShinyruo/who-understands-my-abstraction/actions/workflows/ci.yml/badge.svg)](https://github.com/DouyuShinyruo/who-understands-my-abstraction/actions/workflows/ci.yml)

> 高情商 · 低内耗的 AI 话术外挂 —— 社交/相亲场景下的「回复脚本」生成器。

对方一句「我喜欢打游戏和看电影」,你在三秒内给不出既接得住又不掉价的回话?把这句话粘进来,它帮你拆成三档答案:**试探捧杀 → 深度共鸣 → 暧昧升温**,你挑一句最顺手的直接复制到微信/探探/青藤之恋发出去。

> ⚠️ 定位说明:这是一款 **reply-generator**(复制粘贴到真实社交 App 使用),**不是**集成的聊天工具,也不做任何自动代发。

---

## ✨ 功能特性

- **心理画像建模** — 粘贴对方简介,AI 提炼出 5 个性格/痛点关键词,支持手动增删改
- **面具系统(Mask)** — 黑莲花 / 温柔刀 / 理性直球 / 自定义,决定回复的语气与尺度
- **三档回复生成** — 单次流式请求拆出 L1/L2/L3:试探捧杀、深度共鸣、暧昧升温(第三档跟随面具风格)
- **离场冷却模式** — 聊到尴尬时一键「D 离场」,会话进入冷静期,只给 2 个克制克制的 A/B 选项,不再升温;想续前缘随时「重新热聊」恢复
- **复盘历史** — 每轮对话 + 你选中的回复自动归档,随时翻看自己说过什么
- **SSE 流式输出** — 逐字返回,无需干等
- **本地优先 + 私密** — 所有数据存在本地 `data/`,API Key 只在服务端,绝不下发浏览器

---

## 🛠 技术栈

| 层 | 选型 |
|---|---|
| 框架 | Next.js 16(App Router, Route Handlers 作后端) |
| 语言 | TypeScript(strict) |
| 样式 | Tailwind CSS v4(CSS-first) |
| 状态管理 | Zustand v5 |
| LLM | OpenAI SDK(OpenAI 兼容协议,默认 DeepSeek) |
| 测试 | Jest(经 `next/jest`)+ React Testing Library |
| 存储 | 本地 JSON 文件(`data/`) |

---

## 🚀 快速开始

```bash
# 1. 安装依赖
npm install

# 2. 启动开发服务器
npm run dev
# → 打开 http://localhost:3000
```

### 配置 API Key

首次打开,点侧边栏齿轮进 **设置页**,填入:

| 字段 | DeepSeek 示例 | OpenAI 示例 |
|---|---|---|
| 供应商 | `deepseek` | `openai` |
| Base URL | `https://api.deepseek.com` | `https://api.openai.com/v1` |
| 模型 | `deepseek-v4-flash` | `gpt-4o-mini` |
| API Key | 你申请到的 `sk-...` | 你申请到的 `sk-...` |

> 🔑 **Key 在哪申请**:DeepSeek 去 [platform.deepseek.com](https://platform.deepseek.com) 的 API Keys 页面;OpenAI 去 [platform.openai.com](https://platform.openai.com)。
>
> ⚠️ **常见坑**:DeepSeek 文档说「与 OpenAI 兼容」,是指**请求协议**兼容(所以本应用能用一个 SDK 通吃),**不代表设置页的供应商要选 OpenAI**。用 DeepSeek 的 key 就选 `deepseek` 供应商,否则 key 会打到 OpenAI 接口上直接 403。

设置保存在服务端 `data/settings.json`,只有 `hasKey` 布尔值会返回给浏览器,密钥本身绝不外发。

---

## 🎯 使用流程

```
建立画像 → 选面具 → 粘贴对方消息 → 生成回复 → 挑一句发出 → 记录本轮 → 复盘 / 离场
```

1. **新建会话**,粘贴对方简介 → 「智能提炼」自动出关键词画像(可手动修正)
2. **选面具**:黑莲花 / 温柔刀 / 理性直球 / 自定义
3. **粘贴对方最新消息** → 点生成,流式返回三张回复卡
4. 选中一张 → 「记录本轮」归档,去真实社交 App 粘贴发送
5. 聊崩了?「D 离场」进入冷却;想续前缘点「重新热聊」
6. 「复盘」抽屉随时回看每轮的对方消息、你的回复、当时的状态

---

## 🧩 项目结构

```
src/
├── app/
│   ├── page.tsx                    # 主页面(会话列表 + 聊天界面)
│   ├── settings/page.tsx           # 设置页
│   └── api/                        # Route Handlers(后端)
│       ├── settings/route.ts       #   GET/POST 设置(密钥不出服务端)
│       ├── sessions/route.ts       #   会话 CRUD
│       └── sessions/[id]/
│           ├── generate/route.ts   #   SSE 流式生成回复
│           ├── goodbye/route.ts    #   D 离场 → 冷却
│           ├── revive/route.ts     #   重新热聊 → active
│           └── rounds/route.ts     #   记录本轮
├── components/                     # 界面组件(纯 client)
├── lib/
│   ├── client/apiClient.ts         # 浏览器侧 API 封装
│   ├── types.ts                    # 领域类型 + 状态机
│   └── server/                     # 服务端逻辑
│       ├── settings.ts             #   设置读写(data/settings.json)
│       ├── sessionStore/           #   会话存储(data/sessions/)
│       └── llm/                    #   prompt 模板 + 流式解析 + OpenAI 兼容封装
└── store/sessionStore.ts           # Zustand 全局状态
data/
├── settings.json                   # 设置(含 API Key,已 gitignore)
└── sessions/                       # 会话数据(已 gitignore)
```

---

## 🧪 测试

```bash
npm test          # 运行全部测试
npx jest --watch  # 监视模式
npx tsc --noEmit  # 类型检查
npm run lint      # ESLint
```

push 到 `master` 或发起 Pull Request 时,GitHub Actions 会自动跑 lint + 测试 + 构建(见 `.github/workflows/ci.yml`)。

---

## 🔒 安全设计

- **API Key 只在服务端**:存于 `data/settings.json`,`GET /api/settings` 只返回 `{provider, baseUrl, model, hasKey}`,从不返回密钥本体
- **个人数据隔离**:`data/settings.json` 与 `data/sessions/` 均在 `.gitignore` 中——密钥和你的对话记录不会进 git 仓库
- **错误信息脱敏**:LLM 出错时只返回通用文案,不把上游报错原文转发给浏览器(避免密钥/内网信息外泄)

---

## 📝 常见问题

**Q: 填了 key 还是「生成失败,请检查 API Key 设置」?**
A: 多半是供应商选错了。用 DeepSeek 的 key 却在设置里选了 OpenAI → key 打到 OpenAI 接口返回 403。把供应商改回 `deepseek`、Base URL 填 `https://api.deepseek.com` 即可。也可直接看服务端日志里的真实报错。

**Q: 冷却模式为什么只有两个选项?**
A: 这是刻意的产品设计——「D 离场」后进入冷静期,AI 只给克制、不升温的 A/B 话术,帮你体面结束当前话题;想要高能选项就「重新热聊」。

**Q: 这个能自动帮我回复微信吗?**
A: 不能,也不打算做。它的定位是「话术灵感 + 参谋」,复制粘贴、由你掌控。

---

## 🧭 给 AI 编码助手的提示

本项目使用 Next.js 16,它带有一份自动生成的 **AGENTS.md**——里面写着该版本相对旧版的破坏性变更。任何 AI 助手在改代码前,都应先读 `node_modules/next/dist/docs/` 下的指南,并遵循 AGENTS.md 的指示(该文件由 `next dev` 自动维护,请提交入库而非删除)。

---

## 📄 License

[MIT](LICENSE)
