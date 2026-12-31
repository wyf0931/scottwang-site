---
title: "A2UI 与 Agent 界面协议：2026 年进展、落地案例与自建组件库的路径"
description: "拆解 A2UI 从 v0.8 到 v1.0 的协议、渲染器、SDK 与工具链进展，按证据强度盘点 Alation、钉钉、Gemini Enterprise、Atlassian、Lynx、AGenUI 等案例，并给出自建高频组件库的目录分层、12 周路线与反模式。"
date: "2026-12-31"
type: "writing"
kind: "essay"
tags: ["A2UI", "Agent", "生成式UI", "协议", "MCP", "Research"]
series: "research"
order: 3
draft: false
summary: "结论先行：A2UI 是 2026 年最完整的 agent 生成 UI 开放协议，但不是跨宿主事实标准；它的主要出场方式是作为载荷搭 AG-UI、MCP Apps、A2A 的车。真实落地集中在“宿主定义组件 + 预置目录”（钉钉 47 组件、AGenUI 22 组件、Alation 7+4、Atlassian EAP 四组件），尚无公开的“模型现场排版”线上效果数据。对个人/小团队，护城河在目录、设计系统与评测；建议只上 v1.0、用 Express、先做 8–12 个高频组件，关键动作加宿主二次确认。"
outline:
  - "结论：A2UI 是最完整的声明式 agent UI 协议，但不是跨宿主事实标准。"
  - "问题：agent 的瓶颈是往返轮次，UI 要跨信任边界、安全、跨端。"
  - "协议：声明式 JSON、扁平组件表、catalog 契约、生成与传输解耦。"
  - "进展：v0.8→v1.0 的 11 个月，渲染器、SDK、Express、评测与工具链。"
  - "案例：Alation、钉钉、Gemini Enterprise、Atlassian、Lynx、AGenUI。"
  - "格局：传输层（AG-UI/MCP Apps/A2A）与生成层（A2UI/json-render/OpenUI）。"
  - "风险：版本 churn、稳定版与实现不同步、安全边界、治理归属。"
  - "自建：L0–L3 目录分层与十个高频组件（选择、确认、结果）。"
  - "路线：12 周落地，只上 v1.0、Express、8–12 个组件、MCP Apps 分发。"
  - "观察：GE/Compose 升 1.0、决策模型入 SDK、基金会归属、共享 catalog。"
---

> 研究日期：2026-12-31　｜　范围：A2UI 协议与 2025-12 至 2026-12 的生态进展；AG-UI、MCP Apps、json-render、OpenUI 仅作定位比较　｜　证据编号见文末

## 结论先行

1. **A2UI 是 2026 年最完整的"agent 生成 UI"开放协议，但还不是跨宿主事实标准。** 它在一年内走完 v0.8 → v0.9 → v0.9.1 → v1.0，补齐了渲染器、Agent SDK、生成格式、评测与工具链 [E6][E7][E8][E10]；但它的主要出场方式是作为**载荷**，搭 AG-UI（自有前端）、MCP Apps（Claude/ChatGPT 等第三方宿主）和 A2A（远程 agent）的车，而不是成为所有宿主的原生 UI 语言 [E24][E25]。置信度：**中高**。
2. **真正的生产证据是"宿主定义组件 + 预置目录"，不是"模型每次现场发明布局"。** 钉钉 47 个组件、6 端；AGenUI 22 个组件、三端；Alation 7 个自定义 + 4 个标准组件；Jira 的 ToolApproval / MultipleChoice；Gemini Enterprise 用自家组件画廊渲染第三方 agent [E17][E18][E19][E20][E21]。公开材料里几乎没有"用户提问时模型现场排版"的线上效果数据。置信度：**中高**。
3. **对个人/小团队，现在（2026-12）是自建高频组件库的合理窗口，但护城河在"目录 + 设计系统 + 评测"，不在协议。** 建议只上 v1.0，用 Express 作为默认生成格式，先做 8–12 个领域组件，自有前端走 AG-UI，第三方宿主用 MCP Apps 包裹，关键动作加宿主二次确认。置信度：**中**。

**最关键的前提**：你控制的渲染器与目录，且能接受 1–2 个季度的协议/渲染器版本波动。若你的 UI 只在 Web 自用、且不想维护目录，json-render 或 AI SDK 的工具渲染更省事 [E27]。

**推翻条件**：若 2027 上半年 ChatGPT/Claude 原生支持 A2UI catalog（而非 iframe 包裹），或 MCP 规范纳入共享 catalog 渲染，"A2UI 只是载荷"的判断需要上调；若 A2UI 连续两个季度无破坏性变更且 Compose/Gemini Enterprise 升到 1.0，"版本风险高"的判断需要下调。

---

## 一、问题：为什么 agent 需要一种 UI 协议

纯文本 agent 的瓶颈不是"答不出来"，而是**往返轮次**。订餐场景里"日期—时间—人数—确认"要四轮文字；一个日期选择器一轮就够 [E1]。但把 UI 交给 agent 生成会遇到三个约束：

1. **跨信任边界**：执行任务的 agent 可能在另一台服务器、属于另一家公司，它碰不到你的 DOM，只能发消息 [E1]。
2. **安全**：让 LLM 生成并执行 HTML/JS，等于把代码注入面交给模型 [E1][E15]。
3. **跨端一致**：同一份输出要能在 Web、iOS、Android、Flutter、桌面渲染，且符合宿主设计系统 [E1][E8]。

历史上这类问题用"服务端驱动 UI"（SDUI）解决过，移动端已有多年实践；A2UI 的差异是把**组件目录的协商**和**模型生成**纳入协议 [E15]。这也解释了 HN 上"这不就是 SDUI 吗"的评论——方向不新，新的是"模型作为布局作者"这一层 [E15]。

## 二、协议：A2UI 的四个设计决定

### 2.1 声明式 JSON，而不是可执行代码

agent 发送的是组件树 + 数据模型，客户端只用**已注册的受信组件**渲染；协议里没有 HTML/CSS/JS，也没有任意脚本 [E1][E3]。这带来三个直接后果：

- **样式归宿主**：v1.0 删除了 `createSurface` 里的 `theme` 字段，样式完全交给宿主主题 [E6]。
- **可校验**：每条消息都能按 JSON Schema 校验，SDK 在服务端就能把错误打回给模型 [E3][E8]。
- **可跨端**：同一份 JSON 由 React、Lit、Angular、Flutter、SwiftUI、Jetpack Compose 各自用原生组件绘制 [E8]。

### 2.2 扁平组件表 + ID 引用 + 独立数据模型

组件不是嵌套 JSON 树，而是"扁平列表 + `child`/`children` 引用"；数据放在独立的 data model，用 JSON Pointer 绑定 [E2]。这样模型可以**流式增量**地发组件和值：先发骨架，再补数据，再改单个字段 [E1][E2]。

v1.0 的消息集合 [E2]：

| 方向 | 消息 | 作用 |
| --- | --- | --- |
| agent → renderer | `createSurface` | 建 surface，可内联初始组件与数据 |
| agent → renderer | `updateComponents` | 按 id 新增/替换组件 |
| agent → renderer | `updateDataModel` | 按 JSON Pointer 更新数据（v1.0 用 `null` 删除） |
| agent → renderer | `deleteSurface` | 卸载 surface |
| agent ↔ renderer | `callRendererFunction` / `rendererFunctionResponse` | v1.0 新增：agent 调客户端函数 |
| renderer ↔ agent | `callAgentFunction` / `agentFunctionResponse` | v1.0 新增：客户端调 agent 函数 |
| renderer → agent | `action` | 用户触发的事件（带解析后的 context） |

### 2.3 Catalog 是契约，也是提示词

一个 catalog 是一份 JSON Schema 文件，包含 `components`、`functions`、`instructions` 三段 [E3]。它同时被两边读取：agent SDK 用它生成系统提示与校验器；渲染器用它把组件名映射到原生组件 [E3]。

官方 Basic Catalog 只有 **18 个组件 + 14 个函数**（Row/Column/List/Card/Tabs/Modal/Divider/Text/Image/Icon/Video/AudioPlayer/Button/TextField/CheckBox/ChoicePicker/Slider/DateTimeInput 等）[E3]。官方明确说它"deliberately sparse"，多数生产应用会定义自己的目录 [E32]。

v1.0 让一个 surface 可以混用多个 catalog：组件级 `@catalogId`、函数级 `catalogId`，解析顺序是"组件显式 → surface 默认 → 报错"，不会回退到能力协商列表 [E3][E6]。

### 2.4 生成与传输解耦

协议只规定线格式；模型怎么写由"推理格式"决定 [E4]：

- **Direct JSON**：模型直接写线格式 JSON，兼容旧版与调试。
- **Express**（默认）：类 Python 的紧凑 DSL，`root = Card(Column([...]))`，`$/path` 绑定数据，SDK 编译成标准消息 [E4]。
- **决策模型**：Jev 这类"System One"模型从预定义布局里做选择，不写文本；官方示例把组件树压到 92–298ms 上屏 [E5]。
- **Macro**（Python）：agent 侧把复合组件展开成目录原语，渲染器无感知 [E10]。

传输层不限定：A2A、AG-UI、MCP、WebSocket 都可承载 [E1][E2]。

## 三、2026 年技术栈进展

### 3.1 时间线

| 时间 | 事件 | 意义 |
| --- | --- | --- |
| 2025-12-15 | A2UI 公开（v0.8），Apache 2.0 [E1] | 格式 + 首批 Lit/Angular/Flutter 渲染器 |
| 2026-01 | MCP Apps 成为 MCP 首个官方扩展 [E27] | 第三方宿主的 UI 通道成型 |
| 2026-04-17 | v0.9：Basic Catalog、web-core、Agent SDK、React 渲染器 [E7][E8] | 从"格式"变成"协议 + SDK" |
| 2026-05 底 | v0.9.1：MIME 统一为 `application/a2ui+json` 等 [E7] | 小版本收敛 |
| 2026-05/06 | Lynx A2UI 渲染器；A2UI + MCP Apps 三种组合模式 [E22][E24] | 跨端与宿主组合 |
| 2026-10-27 | A2UI Express + 决策模型 [E5] | 回应"慢、贵"的批评 |
| 2026-10-29 | CopilotKit 集成：AG-UI 承载、子 agent 生成、自愈 [E32] | 工程化落地路径 |
| 2026-11-11 | v1.0：双向 RPC、多 catalog、无障碍、扩展 [E9] | 首个"稳定版" |
| 2026-11 | v1.0 发布时 Jetpack Compose 渲染器仍为 0.9.1（1.0 "coming soon"）[E8][E9] | 移动端尚未对齐 1.0 |
| 2026 年内（文档未标日期） | 钉钉 8.5.10 起支持 JSON 构建卡片（47 组件、六端）[E20] | 中国 IM 的 A2UI 方言落地 |

### 3.2 渲染器矩阵（2026-12）

| 平台 | 官方渲染器 | 版本 | 备注 |
| --- | --- | --- | --- |
| Web | `@a2ui/react`、`@a2ui/lit`、`@a2ui/angular` | 1.0 | 共享 `@a2ui/web_core` [E8] |
| 移动/桌面 | `a2ui_flutter` | 1.0 | 覆盖移动、Web、桌面 [E8] |
| iOS | `A2UISwiftUI` | 1.0 | SPM 分发 [E8] |
| Android | `androidx.a2ui.compose`、`material3-a2ui` | **0.9.1** | 1.0 "coming soon" [E8][E9] |
| 跨端 | ByteDance Lynx（`@lynx-js/genui/a2ui`） | 0.9（博客）/ 1.0（案例页） | 说法冲突 [E22][E23] |
| 社区 | Vue、React Native、Blazor、KMP、Swift、Go、终端（Bubble Tea/Ink） | 不一 | 1,064 个名字含 a2ui 的仓库 [E14] |

### 3.3 Agent SDK 与生成侧

- **SDK**：TypeScript `@a2ui/agent`、Python `a2ui-agent-sdk`（含 `a2ui-adk`、`a2ui-a2a`）、Dart `a2ui_agent` [E8]。
- **SDK 职责**：目录协商、从 catalog 生成 skill/系统提示、编译流式输出、按 surface 状态校验、错误回传模型自愈 [E8][E32]。
- **Macro**：仅 Python；agent 侧展开，渲染器无需发版 [E10]。
- **决策模型**：`a2ui-agent-experimental`，Jev / `gemini-decision-2`；官方路线图里"官方 SDK 支持决策模型"仍未完成 [E5][E10]。

### 3.4 工具链与质量

- **CLI**：`a2ui codegen` 从 catalog 生成类型安全构建器 [E10]。
- **可视化**：A2UI Composer、CopilotKit A2UI Playground [E10]。
- **Coding agent skill**：`npx skills add a2ui-project/a2ui` [E10]。
- **评测**：基于 Inspect AI 的三阶段——schema/拓扑校验、确定性断言、LLM rubric；支持 pass@k 与数据集加密防污染 [E11]。

### 3.5 生态规模（2026-12-31）

| 指标 | 数值 | 口径 |
| --- | ---: | --- |
| GitHub stars | 20,632 | `a2ui-project/a2ui` [E12] |
| 贡献者 | 135 | 含匿名 [E12] |
| 提交 | ~2,250；2026-12 单月 240 | API [E12] |
| open issues+PRs | 617；issue 总数 1,493 | API [E12] |
| npm `@a2ui/react` | 289 万/月（6 月 12.3 万） | 含 CI/依赖传递 [E13] |
| npm `@a2ui/web_core` | 973 万/月 | 同上 [E13] |
| PyPI `a2ui-agent-sdk` | 76.7 万/月 | 同上 [E13] |

[Inference] 这些数字说明"开发者关注度"高、增长快，但不能证明生产使用量；下载量在 6 月就已达数百万，明显包含依赖传递与 CI。

## 四、落地案例：按证据强度分级

| 案例 | 形态 | 目录/组件 | 版本 | 证据强度 | 关键细节 |
| --- | --- | --- | --- | --- | --- |
| **Alation AIOS** | 自有 App + Claude（MCP App 承载） | 7 自定义 + 4 标准 [E17] | 1.0（博客）/ beta | **高**（两篇工程博客） | MetricCard 存 raw 值 + format 指针；SQL/文本纯文本、沙箱无网络；Claude 约 150k 字符转文件、732px 宽、元数据键冲突 [E17] |
| **钉钉 JSON 构建卡片** | 六端 IM 客户端 | **47 组件**；14 个核心函数 [E20] | 消息 `v1.0`，A2UI 方言 | **高**（开放平台文档） | 六端最低 8.5.10；无需预建模板；本地 lint/preview；CollapsiblePanel、InputList、UserPicker 等 AI 场景组件 [E20] |
| **Gemini Enterprise** | 企业宿主渲染第三方 agent | GE 自己的组件画廊 [E19] | 0.9.1 | **高**（官方教程 + 文档） | 注册 A2A agent；GE 下发 catalog；当前为 inline 模式（组件与数据合在一起）[E19] |
| **Atlassian（Jira/Rovo）** | 工作项内卡片；Rovo Chat 的 Forge A2UI 组件 | `com.atlassian.agentic-jira/v0_9/v1`（ToolApproval、MultipleChoice）[E18]；EAP 候选 ChoiceList、ConfirmationPanel、ResultPanel、Analytical Chart [E34] | 0.9 | **高**（RFC-155 + Atlaskit 目录包 + 开发者帖） | 每个工具声明允许展示的组件子集；计划经 rovo:mcp 把同一组件暴露给外部 AI chat，复杂场景用 MCP Apps；服务端重申“UI 传来的 ID 不是权限”[E34][E35] |
| **Gemini Notebook** | 幻灯片/视频生成前的选项卡与审阅卡 | 未公开 | — | **中**（官方案例页） | 先问"讲稿版/详细版 + 主题"，再给可编辑审阅卡 [E23] |
| **ByteDance Lynx** | 跨端渲染器 | 默认目录基于 lynx-ui [E22] | 0.9→1.0 | **中高**（Lynx 官方博客） | 双线程：后台解析、主线程提交；包 `@lynx-js/genui/a2ui` [E22] |
| **AGenUI（高德+千问）** | iOS/Android/HarmonyOS SDK | 22 组件（18 A2UI + 4 扩展）[E21] | 0.9 | **中高**（README + InfoQ） | C++ 共享内核；Design Token；Streaming-first；Demo 验证，未说明上线 [E21] |
| **Google Maps 工具包** | Web/Android/iOS | `GoogleMap`、`PlaceDetailsCompact` [E33] | 实验 | **中**（官方文档） | 服务端模板；`@googlemaps/a2ui` [E33] |
| **合作方 Demo** | 房产、投资、医疗等 6 个 | 各自目录 | 1.0 | **低**（官方博客名单） | 仅演示，无使用数据 [E9] |

**证据缺口**（必须明说）：

- Bloomberg 只有一句引述，没有产品细节 [E23]。
- Atlassian 的 A2UI 支持处于 RFC/EAP 阶段（2026-11），生产范围与时间表未定 [E34]。
- 没有任何公开的线上 A/B 或转化率数据；"效果更好"目前只有设计意图与用户引述 [E17][E23]。
- "模型现场组装"的线上案例为零；Alation 是 agent 在展示前组装并保存，展示时不再变化 [E17]。

## 五、竞争格局：两层，而不是一个赛道

把"传输"和"生成"分开看，争论会清楚很多 [E27]：

| 层 | 选项 | 2026-12 状态 |
| --- | --- | --- |
| 传输（UI 出现在哪） | **AG-UI**（自有前端）、**MCP Apps**（第三方宿主）、**A2A**（远程 agent） | MCP Apps 的客户端矩阵列出 Claude、ChatGPT、VS Code/M365 Copilot、Goose、Cursor 等 [E25]；Alation 称 Claude、Codex、VS Code、Azure Copilot 均支持 [E17] |
| 生成（UI 怎么写） | **A2UI**、**json-render**、**OpenUI Lang**、AI SDK 工具渲染、HTML 沙箱 | A2UI 1.0；json-render 20.3k★；OpenUI 29.0k★；AG-UI 24.1k★ [E26] |

**组合模式**（官方给出三种）[E24]：

1. **A2UI over MCP**：MCP server 返回 `application/a2ui+json`，宿主用 A2UI 渲染器画；静态资源走 `resources/read`，动态走 `tools/call`。
2. **MCP Apps in A2UI**：把 iframe 应用包成一个 A2UI 组件（`McpApp`），复杂交互留在 iframe，关键状态回传 agent。
3. **A2UI in MCP Apps**：MCP App 自带 A2UI 渲染器，在 iframe 内渲染 A2UI——Alation 就是这么进 Claude 的 [E17]。

**怎么选**：

- 只做 Web 自有产品、想最快出效果：json-render 或 AI SDK 工具渲染（组件目录 + JSON spec，生态成熟）[E27]。
- 要原生移动端/多端一致、要宿主设计系统：A2UI [E8]。
- 要进 Claude/ChatGPT/VS Code：MCP Apps 是必经之路；A2UI 可以作为 iframe 内的描述格式 [E24][E17]。
- 远程 agent 跨组织：A2A 传 A2UI [E1][E2]。
- 中国 IM：钉钉 JSON 卡片（A2UI 方言，47 组件）[E20]。

## 六、风险与反方

1. **版本churn**：11 个月 4 个版本、两次破坏性变更；`@` 前缀、theme 移除、client→renderer 更名、UAX #31 命名 [E6]。CopilotKit 称 v0.9"不是小幅更新：核心哲学、JSON 结构与 schema 都变了"[E16]。
2. **"稳定版"与实现不同步**：1.0 已发布，但 Compose 渲染器仍 0.9.1、Gemini Enterprise 仍 0.9.1、GitHub 无 v1.0 tag，12 月仍有 240 次提交 [E9][E19][E12]。
3. **安全边界被误解**：声明式消除了任意代码执行，但没有消除 prompt injection 与 UI 欺骗；HN 评论直接称"UI 冒充攻击"[E15]。`allowedCallers`、`requiresUserActivation` 只能约束函数调用，不能约束语义 [E2][E6]。
4. **成本与延迟**：Direct JSON 的输入/输出 token 都显著高于 Express [E4]；OpenUI 的基准（早于 Express）也指出 JSON 线格式更贵 [E27]。决策模型能降到百毫秒级，但仍在实验 [E5]。
5. **目录限制与同质化**：Reddit 批评"每个界面都会雷同"；Brian Love 提出"固定目录 + 动态覆盖 + 确定性回退"[E16]。
6. **工程细节**：流式时渲染器直接显示 `[Loading root...]` 调试文本（issue #2013）；zod 依赖 GHSA 告警（#4192）；无障碍属性未渲染（#1410）；CRUD 语义讨论（#1316）[E30]。
7. **治理**：A2UI 仍在 `a2ui-project` 组织，未见基金会归属；A2A 已捐给 Linux Foundation 并加入 AAIF，MCP 也已进入 AAIF [E31]。对企业选型，这是实质性风险。
8. **案例薄**：见第四节证据缺口。

## 七、自建高频组件库：路径与清单

> 目标：在 agent 定制后，用一套自己的高频组件 + A2UI 协议，让输出从"文字墙"变成"可操作的界面"。

### 7.1 先定分工（两个维度）

- **结构由谁定**：预置（静态卡片）／模型组装（声明式）／模型写代码（开放）。
- **界面由谁渲染**：宿主（原生、设计系统一致）／服务方（iframe，外观自定义）。

[Inference] 对个人 agent，最优组合是"**宿主定义 + 模型组装**"：你拥有组件与样式，模型只决定用哪些、填什么。钉钉、AGenUI、Gemini Enterprise 都是这个组合 [E19][E20][E21]；Alation 是"服务方定义"的变体——它用自己的 MCP App 渲染，但同样用 A2UI 描述目录 [E17]。

### 7.2 目录分层（L0–L3）

| 层 | 内容 | 例子 | 实现 |
| --- | --- | --- | --- |
| L0 原语 | Basic Catalog 的 18 个 | Text、Button、Column、TextField、ChoicePicker | 直接用官方 [E3] |
| L1 领域卡片 | 你真正高频的 8–12 个 | MetricCard、Table、ApprovalCard、ChoiceCard、FormCard、StatusBadge、SourceCard、Timeline | 自定义 catalog 组件（每端实现一次）[E3] |
| L2 复合宏 | 固定版式的组合 | OrderStatus("ord_42")、FlightCard | agent 侧 macro，展开成 L0/L1 [E10] |
| L3 逃生舱 | 复杂交互 | 地图、画布、游戏、PDF 查看 | MCP App / WebView 包成组件 [E24] |

**高频组件清单（从案例反推）**——注意：最高频的不是图表，而是"决策与确认"。Atlassian 的 EAP 候选为四个组件：选择（ChoiceList）、确认（ConfirmationPanel）、结果（ResultPanel）、分析图（Analytical Chart），正好是一条操作链 [E34]：

| 类别 | 组件 | 依据 |
| --- | --- | --- |
| 确认/审批 | ApprovalCard / ConfirmationPanel（允许/拒绝 + 理由） | Jira ToolApproval [E18]；Rovo ConfirmationPanel [E34] |
| 选择 | ChoiceCard / ChoiceList（单选/多选） | Jira MultipleChoice [E18]；Rovo ChoiceList [E34]；Basic ChoicePicker [E3] |
| 表单 | FormCard（带校验与提交） | GE 参考实现、钉钉表单 [E19][E20] |
| 指标 | MetricCard（raw 值 + format 指针） | Alation [E17] |
| 表格 | Table（分页/截断提示） | Alation（25 行上限）[E17] |
| 图表 | Chart（可展开数据来源） | Alation [E17] |
| 结果 | ResultPanel（只读结果 + 完成态） | Rovo ResultPanel [E34] |
| 状态 | StatusBadge / Progress | 钉钉进度卡 [E20] |
| 来源 | SourceCard（SQL/引用/置信度） | Alation [E17] |
| 导航 | Tabs / SectionHeader | Alation、Basic Tabs [E3][E17] |

### 7.3 目录怎么写（可照抄的规则）

1. **从 Basic 开始，只加领域组件**：不要重造 Text/Button [E3]。
2. **description 写"何时用"**，不是"是什么"：模型靠这句话选组件 [E32]。
3. **属性用 Dynamic 类型**：`DynamicString` / `DynamicNumber` / `DynamicBoolean`，这样模型可以传 `@path` 绑定而不是硬编码值 [E3]。
4. **用 `allowedParents` / `allowedChildren` 约束组合**：例如 MetricCard 只能放进 MetricCardStrip [E3][E17]。
5. **`instructions` 写 3–5 条使用规则**：例如"表格超过 25 行必须提示截断" [E3][E17]。
6. **每个工具声明允许展示的组件子集**：Atlassian 在 action manifest 里用 `components: [ChoiceList, ConfirmationPanel, ResultPanel]` 限定某个工具只能出这几个组件，避免模型越权选组件 [E34]。
7. **校验用 `@checks`**，不要写进组件代码 [E3][E6]。
8. **无障碍用 `@accessibility`**（label/description/live/hidden）[E6]。
9. **`catalogId` 带版本**（`.../v1/catalog.json`），协议版本只上 1.0 [E3][E6]。
10. **CI 加 schema parity 测试**：对比 agent 侧 JSON 与客户端代码定义的组件名、函数名、allowedParents、returnType、allowedCallers [E3]。

最小示例（Express 调用）：

```text
<a2ui>
$/order/id = "ord_42"
root = Column([
  StatusBadge(status=$/order/status),
  ApprovalCard(title="批准退款", amount=$/order/amount, action=Event("approve_refund", {orderId: $/order/id}))
])
</a2ui>
```

### 7.4 三种实现方式的取舍

| 方式 | 何时用 | 成本 | 风险 |
| --- | --- | --- | --- |
| 自定义 catalog 组件 | 高频、需要原生质感、跨端 | 每端一次实现 + 主题适配 | 渲染器发版耦合 |
| Agent 侧 macro | 版式固定、数据在服务端、想快速试新组件 | 仅 Python；改 agent 即可 | 布局由代码定，模型自由度低 [E10] |
| MCP App 包裹 | 复杂交互（地图、画布、游戏） | iframe + postMessage | 视觉割裂、体积、宿主限制 [E24] |

[Inference] 推荐顺序：先用 macro 验证"这个组件是否高频"，稳定后再下沉为 L1 原生组件。

### 7.5 质量循环

- **评测集**：20–30 个 golden 任务（含"不该出 UI"的负样本），按三阶段评分：schema/拓扑、确定性断言、LLM rubric [E11]；记录 pass@1 与 pass@k。
- **线上日志**：记录渲染的 surface、用户 action、渲染错误、放弃的流程 [E10 路线图]。
- **四个核心指标**：无效渲染率、平均交互轮次、组件使用分布、审批/确认的完成率。
- **版本**：catalog 与协议都 pin 版本；升级前跑一遍评测集。

### 7.6 12 周路线图

| 阶段 | 周 | 交付 |
| --- | --- | --- |
| 0 选型 | 1 | 确定宿主（自有 Web / MCP Apps / 钉钉）、传输（AG-UI / MCP / A2A）、只上 v1.0 |
| 1 最小闭环 | 2–4 | Basic Catalog + 3 个领域组件（ApprovalCard、ChoiceCard、MetricCard）；Express；自愈；20 个评测任务 |
| 2 目录成型 | 5–8 | 8–12 个组件；instructions；parity CI；线上日志 |
| 3 分发 | 9–12 | MCP Apps 包裹进 Claude/ChatGPT；A2A 远程 agent；按数据决定是否做 macro/决策模型 |

### 7.7 反模式

- 一次性做 40+ 组件（钉钉 47 个是多年平台积累，不是起点）[E20]。
- 把主题写进协议（v1.0 已删除 theme）[E6]。
- 按自己的设计稿定尺寸（要按最小宿主，如 732px）[E17]。
- 让模型直接写线格式 JSON（用 Express）[E4]。
- 关键动作（付款、授权、删除）无宿主二次确认；服务端必须重新校验权限，UI 传来的 ID 不是权限 [E15][E34]。
- 不 pin 版本、不跑评测就升级 [E6][E11]。

## 八、未解问题与观察指标

1. Gemini Enterprise 何时升到 1.0；Jetpack Compose 1.0 何时发布 [E9][E19]。
2. 决策模型是否进入官方 SDK（目前仅实验）[E5][E10]。
3. A2UI 是否进入中立基金会（A2A/MCP 已入 AAIF）[E31]。
4. MCP 规范是否支持"共享 catalog 渲染"——这会决定 A2UI 能否从 iframe 里走出来 [E24][E25]。
5. 是否出现公开的线上 A/B：现场组装 vs 固定卡片 [E17]。
6. 中国生态的落地规模：钉钉 JSON 卡片的实际调用量、AGenUI 是否上线 [E20][E21]。

---

## 附：参考来源（E 编号对照）

| 编号 | 来源 | 链接 |
| --- | --- | --- |
| E1 | Google Developers Blog, Introducing A2UI, 2025-12-15 | https://developers.googleblog.com/en/introducing-a2ui-an-open-project-for-agent-driven-interfaces/ |
| E2 | a2ui.org, Messages | https://a2ui.org/concepts/messages/ |
| E3 | a2ui.org, Catalogs | https://a2ui.org/concepts/catalogs/ |
| E4 | a2ui.org, Inference Formats | https://a2ui.org/concepts/inference-formats/ |
| E5 | Google Developers Blog, Fast, reliable A2UI, 2026-10-27 | https://developers.googleblog.com/en/fast-reliable-a2ui/ |
| E6 | a2ui.org, v1.0 Evolution Guide | https://a2ui.org/specification/v1.0-evolution-guide/ |
| E7 | a2ui.org, Roadmap；specification/versions.json；GitHub 提交记录 | https://a2ui.org/roadmap/ |
| E8 | a2ui.org, SDKs | https://a2ui.org/concepts/sdks/ |
| E9 | Google Developers Blog, A2UI 1.0, 2026-11-11 | https://developers.googleblog.com/en/a2ui-10-build-delightful-fast-reliable-agentic-experiences/ |
| E10 | a2ui.org, Roadmap（工具链与路线图） | https://a2ui.org/roadmap/ |
| E11 | GitHub, a2ui-project/a2ui, eval/DESIGN.md | https://github.com/a2ui-project/a2ui/blob/main/eval/DESIGN.md |
| E12 | GitHub API，a2ui-project/a2ui（2026-12-31 抓取） | https://api.github.com/repos/a2ui-project/a2ui |
| E13 | npm registry API / PyPI stats（2026-12 抓取） | https://api.npmjs.org/ ; https://pypistats.org/ |
| E14 | GitHub search，仓库名含 a2ui（2026-12-31） | https://github.com/search?q=a2ui+in%3Aname |
| E15 | Hacker News 46286407（2025-12-16）、50461919（2026-11-12） | https://news.ycombinator.com/item?id=46286407 |
| E16 | InfoQ 中文，《谷歌发布 A2UI v0.9》，2026-07-19 | https://www.infoq.cn/article/StwWE73yux5uZgyaDaIL |
| E17 | Alation Blog, A2UI + MCP Apps: Build a Component Catalog, 2026-11-25 | https://www.alation.com/blog/a2ui-mcp-apps-component-catalog/ |
| E18 | Atlassian Developer Community, rovo:agentConnector in production, 2026-12-14 | https://community.developer.atlassian.com/t/rovo-agentconnector-in-production-attribution-a2ui-review-state-and-context-questions/104799 |
| E19 | Google Cloud Blog, Developer's guide to Gemini Enterprise and A2UI integration, 2026-05-30 | https://cloud.google.com/blog/topics/developers-practitioners/guide-to-gemini-enterprise-and-a2ui-integration |
| E20 | 钉钉开放平台，JSON 构建卡片 / 组件概述 / 消息结构与生命周期 | https://open.dingtalk.com/document/development/json-build-card |
| E21 | InfoQ 中文，AGenUI，2026-05-13；GitHub AGenUI/AGenUI | https://github.com/AGenUI/AGenUI |
| E22 | Lynx Blog, Generative UI on Lynx with A2UI, 2026-06-08 | https://lynxjs.org/4.0/blog/lynx-a2ui |
| E23 | a2ui.org, Built with A2UI | https://a2ui.org/built-with-a2ui/ |
| E24 | Google Developers Blog, A2UI + MCP Apps, 2026-06-17 | https://developers.googleblog.com/en/a2ui-and-mcp-apps/ |
| E25 | Model Context Protocol, MCP Apps overview / client matrix | https://modelcontextprotocol.io/extensions/apps/overview |
| E26 | GitHub API，AG-UI / json-render / OpenUI（2026-12-31） | https://api.github.com/repos/ag-ui-protocol/ag-ui |
| E27 | Thesys OpenUI, State of Generative UI in 2026, 2026-06-10 | https://github.com/thesysdev/openui/blob/main/docs/content/blog/state-of-generative-ui-report.mdx |
| E28 | arXiv:2605.24830, Macaron-A2UI, 2026-05-24 | https://arxiv.org/abs/2605.24830 |
| E29 | ACM Harness4GenUI '26, Toward Frontier-Quality Declarative UI Generation at Small-Model Cost | https://dl.acm.org/doi/10.1145/3844177.3844556 |
| E30 | GitHub issues #2013 / #4192 / #1316 / #1410 | https://github.com/a2ui-project/a2ui/issues |
| E31 | Google Developers Blog, A2A 捐赠 Linux Foundation, 2025-06-23；AAIF, A2A joins AAIF, 2026-08 | https://developers.googleblog.com/en/google-cloud-donates-a2a-to-linux-foundation/ |
| E32 | Google Developers Blog, Build Generative UI Apps with A2UI & CopilotKit Agents, 2026-10-29 | https://developers.googleblog.com/en/build-generative-ui-apps-with-a2ui-copilotkit-agents/ |
| E33 | Google Maps Platform, Maps Agentic UI toolkit (experimental) | https://developers.google.com/maps/ai/agentic-ui-toolkit |
| E34 | Atlassian Developer Community, RFC-155: Agentic and MCP UI for Forge, 2026-11-10 | https://community.developer.atlassian.com/t/rfc-155-agentic-and-mcp-ui-for-forge/103793 |
| E35 | Atlaskit, A2ui catalog | https://atlaskit.atlassian.com/packages/design-system-experimentation/a2ui-catalog |

> 说明：文中"官方基准/厂商主张"均标注为来源主张，未经独立复现；下载量含 CI/依赖传递噪声；案例的线上状态以厂商原文为准。
