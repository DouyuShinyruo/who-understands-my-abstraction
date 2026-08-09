# 前端重构设计:极简谋略 · 墨靛蓝 · 焦点单栏

- **日期**:2026-08-09
- **状态**:已与用户确认方向
- **范围**:全部前端界面(主工作台 + 侧边栏 + 复盘抽屉 + 设置页)+ 设计系统 + 浅/暗双模

---

## 1. 背景

当前 UI 是 Tailwind 默认风格:Arial 字体、零散的 `bg-pink-500` / `border-gray-300`、无统一设计系统、无暗色模式,且 `ProfileBuilder` / `MaskSelector` 常驻顶部挤占空间。功能完整,但审美平庸、缺乏层次与一致性。

## 2. 目标

建立一套统一的极简设计系统,把所有界面升级为「冷静、克制、专业工具」质感(类 Linear / Notion),支持浅/暗双模,**且不改动任何后端 / 业务逻辑 / 数据行为**。

## 3. 非目标

- 不改:`src/app/api/**`、`src/lib/**`(服务端/客户端逻辑、LLM prompt、状态机、数据结构)
- 不改:功能行为、SSE 流式契约、所有 `data-testid`
- 不引入运行时新依赖(`next/font` 为 Next 内置,不算新增)

## 4. 设计决策(已与用户确认)

| 决策点 | 结论 |
|---|---|
| 整体气质 | 极简谋略(工具感、大留白、等宽小标签) |
| 强调色 | 墨黑文字 + 靛蓝 `#4f46e5` |
| 主界面布局 | 焦点单栏(画像/面具收进可编辑标签条) |
| 范围 | 全部界面 |
| 明暗 | 浅色为主 + 右上角暗色切换(首次跟随系统) |

---

## 5. 设计系统(Tokens)

通过 Tailwind v4 的 `@theme` 在 `globals.css` 中定义为 CSS 变量,所有组件经 token 取值。

### 5.1 配色

| 角色 | 浅色 | 暗色 |
|---|---|---|
| `--background` | `#ffffff` | `#0c0a14`(紫墨,非死黑) |
| `--surface` | `#fafafa` | `#14111f` |
| `--border` | `#ececec` | `#2a2540` |
| `--foreground` | `#18181b` | `#e9e7f0` |
| `--muted` | `#71717a` | `#a1a1aa` |
| `--accent` | `#4f46e5` | `#a5b4fc`(暗底下文字/标签) |
| `--danger` | `#e11d48` | `#fb7185` |

靛蓝强调色色阶:`50 #f5f5ff` / `100 #eef0ff` / `200 #c7c9f8` / `500 #6366f1` / `600 #4f46e5` / `700 #4338ca`。选中态 = 左 `2.5px` `--accent` 边框 + `100` 淡紫底;普通 hover 边框转 `200`。

### 5.2 字体

- 正文:**Inter**(`next/font/google`)+ CJK 回退栈 `PingFang SC, Microsoft YaHei, Noto Sans SC`
- 等宽:**JetBrains Mono** —— 用于 `L1·L2·L3` 标签、`第 N 轮`、状态行、字段小标,这是「工具感」来源
- 字号阶:正文 `14px`,标题 `16/18/20`,小 `12/11`,微 `10/9`(等宽标签)。标题 `letter-spacing: -0.01em`。

### 5.3 圆角 / 留白 / 阴影 / 边框

- 圆角:按钮/输入 `8px`,卡片 `9–12px`,药丸 `999`
- 留白:`4px` 栅格,普遍大于现状
- 阴影:几乎不用;仅抽屉/弹层 `0 8px 24px`。选中态用边框+底色,不用阴影
- 边框:`1px` `--border`;强调边 `1.5px`

### 5.4 暗色策略

`<html>` 加 `.dark` 类;右上角 `ThemeToggle` 切换并存 `localStorage`;首次访问跟随 `prefers-color-scheme`。`layout.tsx` 注入一段内联脚本在 paint 前设好类,避免白闪(FOUC)。

---

## 6. 共享基元(新建 `src/components/ui/`)

全部走 token,暗色自动生效。现有组件改为消费这些基元。

| 基元 | 变体/说明 |
|---|---|
| `Button` | `variant`:primary(靛蓝)/ ink(墨黑)/ ghost(描边)/ danger(玫红);`size`:sm/md;`loading` 态 |
| `Card` | 统一圆角/边框/底色容器 |
| `Input` / `Textarea` | 统一描边、focus ring(靛蓝)、等宽小标可选 |
| `Chip` | 标签条单元,可带 `✎` 编辑、可删除、可选中(`accent`) |
| `IconButton` | 图标按钮,带 `aria-label` |
| `ThemeToggle` | 浅/暗切换 |
| `Skeleton` | 骨架屏 |
| `Banner` | 信息/警告/错误横幅(冷却态、错误) |

---

## 7. 各界面改造

### 7.1 主工作台(`page.tsx` + `ChatInterface.tsx`)
- **顶栏**:会话名 + `第 N 轮`(等宽)+ 右侧状态 `active`;最右「复盘」「🌙 主题」图标按钮
- **标签条**(新核心):`画像` 下若干 `Chip`(标签 / 职业 / MBTI / 状态,点任一 → 下方展开编辑面板)+ `面具` Chip(点 → 预设药丸 + 自定义)。新会话无画像时 → 引导「粘贴对方简介来建画像」
- **对方消息**:等宽小标 `▸ 对方刚说了什么` + `Textarea`
- **生成按钮**:primary;下方等宽状态行 `画像 ✓ · 面具 ✓ · 待生成`
- **三档回复卡(主角)**:L1/L2/L3 纵向堆叠;每卡 = 等宽 tag + 正文 + 复制;选中 → 靛蓝左边框 + 淡紫底 + `已选用` + 自动填入下方回复框;加载中 → 骨架屏
- **冷却态**:顶部 `Banner`(🧊),回复卡切为 A/B,「重新热聊」内联
- **我的回复** + `记录本轮`(ink)+ `D离场`(克制玫红文字)
- **空状态**:居中「开始第一场对话」+ 一句提示

### 7.2 侧边栏(`SessionList.tsx`)
- 宽 ~176px、次级底色 `--surface`;`+ 新建会话` 为虚线幽灵按钮
- 会话行:名字 + 轮数(等宽);选中 → 淡靛底 + 靛蓝字;冷却前缀 🧊;删除 `×` 仅 hover 浮现(灰 → 玫红)
- 底部 `复盘` / `设置` 用分隔线隔开

### 7.3 复盘抽屉(`HistoryDrawer.tsx`)
- 右侧抽屉,背景模糊;每轮一张卡:对方消息(次要色)/ 我的回复(主色)+ level 标签(等宽);空态友好

### 7.4 设置页(`SettingsForm.tsx`)
- 卡片容器;统一输入;字段等宽小标;供应商做成分段选择;Key 安全说明为淡色提示;保存 → 内联确认

---

## 8. 交互细节

- 微交互:按钮 hover/press;回复卡 hover 边框转淡靛;选中平滑过渡;复制成功短暂提示(保留现有)
- 加载:生成中按钮文案 + 三卡骨架屏
- 引导/空态:无会话 / 无画像 / 无回复 各有清晰文案
- 错误:统一 `Banner`(淡玫红),替代散落红字
- 键盘(加分项):`Cmd/Ctrl+Enter` 生成、`Esc` 关抽屉/编辑面板
- 可访问性:靛蓝 focus ring、对比度达标、图标按钮 `aria-label`

---

## 9. 实现架构

1. `globals.css`:`@import "tailwindcss"` 之后用 `@theme` 声明全部 token;`:root` 浅色默认,`.dark` 覆盖
2. `layout.tsx`:`next/font/google` 载入 Inter + JetBrains Mono → CSS 变量 `--font-sans` / `--font-mono`;注入防 FOUC 内联脚本;`<body>` 改走 token 背景/文字
3. `components/ui/*`:先建基元
4. 逐个重构 `components/*` 与两个 `page.tsx` 消费基元 + token,保留全部 `data-testid` 与行为
5. 严格 TS,`eslint`,无新增运行时依赖

## 10. 文件清单

**改动**:
- `src/app/globals.css`、`src/app/layout.tsx`
- `src/app/page.tsx`、`src/app/settings/page.tsx`
- `src/components/ChatInterface.tsx`、`ReplyCard.tsx`、`SessionList.tsx`、`MaskSelector.tsx`、`ProfileBuilder.tsx`、`HistoryDrawer.tsx`、`SettingsForm.tsx`

**新增**:
- `src/components/ui/Button.tsx`、`Card.tsx`、`Input.tsx`、`Textarea.tsx`、`Chip.tsx`、`IconButton.tsx`、`ThemeToggle.tsx`、`Skeleton.tsx`、`Banner.tsx`、`index.ts`

**不动**:`src/app/api/**`、`src/lib/**`、`src/store/**`、`*.test.*`

---

## 11. 测试与验收

- 既有 16 个测试套件全绿(只改 className / 结构,不改 testid 与行为)
- `npx tsc --noEmit`、`npx jest`、`npm run lint` 三者全绿
- 新增轻量测试:`ThemeToggle` 切换、核心基元渲染
- 手动验收:浅/暗双模切换、主流程(建画像 → 选面具 → 生成 → 选用 → 记录)、冷却/复活、复盘、设置
