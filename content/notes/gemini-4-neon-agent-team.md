---
title: "Gemini 4 Neon：8 步用 Google 最强模型搭建一支 AI Agent 团队（完整教程）"
description: "一篇手把手教程：如何把 Gemini 4 Neon 当作 Orchestrator 来带一支 agent 团队——获取 Neon 的 4 种方式、Orchestrator 与 thinking 级别设置、把团队写进 .agents/ 文件夹、跑通带 verifier 的 /swarm、在 T3 Code 里混用多家 lab、用 gemini-api 给每个 agent 接上 Gemini 的多模态工具、用 ADK 把团队部署成代码、把它变成动效设计工作室，外加 9 条可复制的 prompt 和真实成本账。"
date: "2026-11-25"
type: "notes"
kind: "note"
canonical: "https://x.com/0xMovez/status/2125577359269019791"
tags:
  - Gemini
  - Agent
  - Google
  - 教程
  - 翻译
series: "x-essays"
draft: false
---

> 原文：[Gemini 4 Neon: Build an AI Agent team with the best Google model in 8 Steps (Full-course)](https://x.com/0xMovez/status/2125577359269019791)
> 作者：Movez（[@0xMovez](https://x.com/0xMovez)）　|　发布于 2026 年 11 月 25 日

# Gemini 4 Neon：8 步用 Google 最强模型搭建一支 AI Agent 团队（完整教程）

Gemini 4 Neon 是这个月最被低估的 AI 模型，而 99% 的人只发挥了它三分之一的实力。

-   一半人在聊天窗口里试了试，得到一个还不错的回答，就回去用 Claude 了。
-   另一半人 solo 跑 xhigh，看着配额到午饭前就见底。

Google 在 11 月 18 日发布了这个模型：

> 认识 Gemini 4 Neon —— 我们最新的模型，在复杂的软件工程、知识工作和科学工作流中，带来前沿级的智能和快速的端到端任务完成能力。Neon 把前沿级的性能带进你的日常工作，并且为处理……而生。

[![图像](https://pbs.twimg.com/media/HX-Pw9lXAAAOGzR?format=jpg&name=medium)](https://x.com/0xMovez/article/2125577359269019791/media/2125575620469915648)

⏬ 仅图片

0:00 / 0:53

> 在 alpha 之前，关注我的 Substack 获取更多内容：
>
> [substack.com/@0xmovez](https://substack.com/@0xmovez)

如果你觉得 Neon 只是 Google 对 Opus 更便宜的回应，你不是一个人。我一开始也这么想。

但 Neon 不是为一个 chatbot 而造的。Google 造它是为了当一个团队的老板：规划工作、分派出去、检查、签字验收。

Google 自己的数字：同一个模型，单独跑在 SWE-sweep 上得分 12.8%，而在它的 team harness 里得分 39.0%。同样的权重，3 倍的结果。

Theo 就是这么跑的。不到 10 小时，他的 Neon 集群（swarm）打败了另一个模型追了 7 天多的结果：二进制文件小 5.95 倍，测试套件快 48.6%。

在这篇文章里，我会精确地告诉你怎么做：

-   拿到 Neon 的 4 种方式，包括 $19.99 套餐和面向 Workspace 账户的 API key 路线
-   把 Neon 和价格只有它一半的 worker 配对的 Orchestrator 设置
-   把你整个 AI 团队写进一个文件夹：planner、workers、verifier
-   那条 /swarm prompt —— 它的 verifier 在上线前拦下了 2 个错误的发现
-   Gemini 最新的工具（视频、音频和文档作为工具结果，11 月 23 日上线）在 Claude Code 和 Codex 里使用
-   用 ADK 把同一支团队写成代码，并在上面搭一个动效设计工作室
-   9 条可复制粘贴的 prompt

一个晚上的搭建量。所以先收藏，你会回来的。

## 全景图：在 Neon 团队里谁做什么

Google 自己的发布帖用一句话描述了预期的架构：一个判断力强、速度快的 Orchestrator，指挥并行的 Hydrogen 子 agent。

[![图像](https://pbs.twimg.com/media/HX-EXk1XAAAsk9p?format=jpg&name=medium)](https://x.com/0xMovez/article/2125577359269019791/media/2125563089701502976)

完整团队。数字对应一次运行：prompt 输入（1），brief 输出（2），worker 向 verifier 汇报（3），按需调用工具（4），验证后的结果（5），回到你这里（6）。

这些席位是：

-   **Gemini 4 Neon（High）** —— 读仓库、写 brief、当某个 worker 卡住时修复计划、签字验收。
-   **Gemini 4 Hydrogen** —— 每个一个范围明确的小任务，各自的 working copy，没被 @ 到就免费休眠。
-   **不同的模型，全新的上下文** —— 检查路径、行号、测试。用不同模型，所以它不会和 worker 们共享同样的盲点。
-   **gemini-api CLI** —— 深度 Research、图像、视频、语音、音乐。任何有 shell 的 agent 都能调用它。

# 01. 安装并选择你的席位

Neon 通过四扇门到你手里，你选哪一扇决定了你怎么付费。

-   Antigravity 应用和 agy CLI 按你的 AI Pro 或 Ultra 配额计费。
-   T3 Code 通过 ACP 驱动同一个 Antigravity 运行时，所以它也用你的订阅。

Gemini API 和 ADK 按 token 计费。现在先选定一个主席位。之后可以再加其它的，不用重做任何东西，因为它们都读同一个 `.agents/` 文件夹和 AGENTS.md。

> 方案 A · Antigravity 应用或 CLI（订阅）

桌面应用是看一个 swarm 最容易的地方。CLI 是你在服务器上或通过 SSH 想要的那个。

[![图像](https://pbs.twimg.com/media/HX-FJgaXMAE0LbE?format=jpg&name=medium)](https://x.com/0xMovez/article/2125577359269019791/media/2125563947507986433)

安装、版本检查，以及选中 Orchestrator 后的会话头部。依据 Antigravity CLI 文档整理。

两种方式都行，装 CLI 只要两分钟：

```bash
# macOS / Linux（安装到 ~/.local/bin/agy）
curl -fsSL https://antigravity.google/cli/install.sh | bash

# Windows PowerShell
irm https://antigravity.google/cli/install.ps1 | iex

# 检查并启动
agy --version
agy
```

在应用里：New Project → Add Folder → Create，然后把模式选成 Local 或 New worktree。首次启动它会询问

> 把我的配置从其它 Agentic Developer Tools 带过来。

如果你在 Claude Code、Codex、Cursor 或 Gemini CLI 里已经有 MCP server、skill 或规则，就选是。它会导入它们，而不是让你手动复制文件。

> 方案 B · 用 API key 而不是订阅

如果你用的是没法买 AI Pro 的 Workspace 账户（就是下面 Richie 撞上的那堵墙），就凭一个付费的 Gemini API key 跑 CLI。

把这段放进 `~/.gemini/antigravity-cli/settings.json`：

```json
{ "modelProvider": "gemini" }
```

```bash
export GEMINI_API_KEY="your-key"
agy   # 头部现在应该显示 "Gemini API key"
```

> 好吧。我服了。在 T3 Code 里使用 Gemini 4 Neon、效果最好的最佳方式是什么？从 Cursor 还火的时候起我就没用过 Gemini 模型了。上一次尝试之前，我不得不登录某个随机的 Google "App Studio" 之类的网站，它需要一个……

> 方案 C · T3 Code（所有 lab 在同一个窗口里）

在第 5 步里会正经讲到。

如果 T3 Code 已经是你的日常主力，就从这里开始：Settings → Providers → Antigravity，装运行时，登录。Neon 会和你的 Claude、GPT 席位一起出现在同一个模型列表里。

[![图像](https://pbs.twimg.com/media/HX-FaErXkAAZB3U?format=jpg&name=medium)](https://x.com/0xMovez/article/2125577359269019791/media/2125564232120897536)

在 Antigravity 里，Neon 正在向付费的 Google AI Pro 和 Ultra 订阅用户（企业则通过 Gemini for business）推送。

/swarm 本身在所有套餐上都能用，所以在免费套餐上你仍然可以用你能看到的那些模型学习这套工作流，等升级后再把 Orchestrator 切换成 Neon。

# 02. 设定大脑：Orchestrator 与 thinking 级别

最重要的设置不是一条 prompt。它是在模型选择器里选中 "Orchestrator"。

[![图像](https://pbs.twimg.com/media/HX-F035WEAAL33L?format=jpg&name=medium)](https://x.com/0xMovez/article/2125577359269019791/media/2125564692546326528)

Orchestrator 在一个会话里跑两个模型：Neon 当 planner，Hydrogen 当 executor。当 Hydrogen 遇到阻力，它把控制权交回给 Neon，让 Neon 检查状态、修复计划、然后继续。

你得到 Neon 的判断力用在决策上，Hydrogen 的价格用在敲键上。

### 选好这一对

1.  打开聊天框下方的模型选择器，选 Orchestrator · Gemini 4 Neon High。
2.  要换这一对，去 Settings → Models → Orchestrator Settings。Planner 选项有 Gemini 4 Neon（默认）、Carbon、Argon 和 Claude Opus 5.5。Executor 选项有 Gemini 4 Hydrogen（默认）和 Claude Sonnet 5.5。
3.  第一周保持默认。只有多天、长跨度的活儿，才把 planner 换成 Carbon。

## 按任务选 thinking 级别

Neon 有四个级别：low、medium、high（默认）和 xhigh。

旧的旋钮没了。往 API 送 `thinking_budget` 或 `MINIMAL` 会得到 HTTP 400，所以从任何你正在从 Gemini 3.x 迁移的代码里删掉它们。

[![图像](https://pbs.twimg.com/media/HX-GNfZW8AEvU5_?format=png&name=900x900)](https://x.com/0xMovez/article/2125577359269019791/media/2125565115466444801)

成本曲线比看起来更陡。Adam Holter 给出相对于 low 的每任务成本是 1 倍、2.5 倍、5 倍和 8.6 倍。

从 high 升到 xhigh，每个任务多花约 72%，换来的是 Terminal-Bench Science +4.3、FrontierCode +1.1、AutomationBench +0.1，而在 GDP.pdf 上实际丢了 5.4 分。

Google DeepMind 的 Philipp Schmid 给了我一直在用的规则：

> Gemini 4 Neon thinking effort 默认值：
> - Medium：我在循环里时的快速来回
> - High：写代码和 agent 的日常主力
> - xHigh：架构、调试和深度推理
>
> 从 High 开始。把 xhigh 留给评估、调试、测试和长时运行的任务。

# 03. 把团队写进 .agents/

一个没有成文规则的 swarm，每次运行都要重新摸一遍你的仓库。Antigravity 在任何 agent 启动之前会读取一组固定的文件，所以你的团队真正住在这里。

它会从仓库根目录和父目录加载 AGENTS.md 和 GEMINI.md，外加 `.agents/` 里的所有东西。个人默认值放在 `~/.gemini/config/`。

> 文件夹结构：

```
your-repo/
├── AGENTS.md                 # 共享规则：每个 agent、每个工具
├── GEMINI.md                 # 只给 Gemini 的备注（可选）
└── .agents/
    ├── agents/               # 自定义子 agent，每个一个 .md
    │   ├── planner.md
    │   ├── implementer.md
    │   ├── verifier.md
    │   └── motion-designer.md
    ├── rules/*.md
    ├── skills/<name>/SKILL.md
    ├── hooks.json
    └── mcp_config.json
```

Antigravity 只往下扫一层。一个子 agent 如果需要旁边放辅助文件，也可以住在 `.agents/agents/<name>/agent.md`。

> AGENTS.md：为 swarm 而写，而不是为一个人而写

这个 swarm 发布的 brief 有三个部分：一个 worker 拥有什么、不能碰什么、什么时候算完成。

用同样的形状写你的规则，每条 brief 就继承它们。

```markdown
# AGENTS.md

## Project
<一段话：这个仓库是什么、技术栈、怎么跑起来>

## Commands (agents may run these without asking)
- install: pnpm install
- test: pnpm test
- typecheck: pnpm tsc --noEmit
- lint: pnpm lint

## Ownership
- app/(marketing)/  → 只做落地页
- content/          → 只动文案，Markdown
- lib/billing/      → 没有 @verifier 签字谁都不能改

## Done means
- 测试和 typecheck 通过
- 报告里每一个论断都带一个相对仓库的路径 + 1 起始的行号
- 发 "@verifier [done]"，附一段 15 行以内的摘要

## Never
- push、deploy 或碰 .env*
- 重写你拥有路径之外的文件
- 编造数字：如果你没测过，就说 "not measured"
```

> 自定义子 agent

每个文件是 YAML frontmatter 加一段 system prompt。只有 name 和 description 是必填。

下面是我用的 verifier，因为它是唯一一个真能回本的：

```markdown
---
name: verifier
description: Read-only reviewer. Checks every path, line number and test claim in worker reports before anything is accepted.
tools: [view_file, grep_search, find_by_name, run_command]
model: pro
commandExecutionPolicy: sandbox
skills: [skills/test-runner]
---
You review, you never edit.
For each report you receive:
1. Open every file path cited. If a path or 1-based line number is wrong, reply to the author with the exact mismatch.
2. Re-run the commands the worker claims passed (test, typecheck). Paste the last 20 lines of output.
3. Flag any number that has no command or file behind it.
Only post "[accepted]" when all three hold. Otherwise post "[rejected]" with a numbered list of fixes.
```

其它值得知道的字段：`mainAgent` 和 `subagent`（它能被用在哪里）、`mcpServers`，以及 `commandExecutionPolicy`，取值 off、auto、eager 或 sandbox（默认）。在你信任 worker 之前，让它们留在 sandbox 上。

[![图像](https://pbs.twimg.com/media/HX-G-1-XoAACoEi?format=jpg&name=medium)](https://x.com/0xMovez/article/2125577359269019791/media/2125565963340849152)

在侧边栏打开 Customizations。你的四个 agent 会出现在 Agents 下面。在聊天里输入

[@verifier](https://x.com/@verifier)

检查 README.md，它应该会在自己的上下文里回答。

# 04. 跑你的第一个带验证的 /swarm

输入 /swarm，按 Tab，然后把工作描述成几条独立的 track 外加一个 verifier。你的对话变成

[@coordinator](https://x.com/@coordinator)

。

[![图像](https://pbs.twimg.com/media/HX-JCyAWkAAlNO9?format=jpg&name=medium)](https://x.com/0xMovez/article/2125577359269019791/media/2125568230018158592)

它会检查仓库约一分钟，生成有名字的 worker，并在一块共享看板上给每一个贴出公开的 brief。待命中的 worker 不烧 token。你看那块板，而不是十二个聊天标签页。

如果你还没用 neon 和 orchestrator 试过 /swarm，你亏了——配额刚刚重置，正是试它的完美时机。

![](https://pbs.twimg.com/amplify_video_thumb/2124994619872002048/img/VUeCqSNTRbrP8Jyd.jpg)

你的第一个 swarm 不应该改任何东西。

下面是 Flavio Copes 在 Kevin Hou 推荐后、在自己的网站上跑过的那条 prompt，它是个很好的模板，因为它点明了文件、输出格式和 verifier 的职责：

```text
/swarm Audit three areas of flaviocopes.com with separate read-only workers:
(1) scripts/check-internal-links.mjs and recent drafts for broken internal links,
(2) scripts/audit-images.mjs and public/images/ for oversized or unused assets,
(3) scripts/build-site.mjs and package.json for the biggest build-time bottlenecks.
Have a verifier cross-check every reported file path and line number,
then post one ranked summary on the board.
```

换成你自己的三个领域。保持这个形状：编号的 track、只读、verifier 检查路径和行号、一条排名摘要。

[![图像](https://pbs.twimg.com/media/HX-IiveXkAADzxz?format=jpg&name=medium)](https://x.com/0xMovez/article/2125577359269019791/media/2125567679582932992)

## 那次运行里实际发生了什么

生成了五个成员：

[@links](https://x.com/@links)-auditor、[@images](https://x.com/@images)-auditor、[@build](https://x.com/@build)-auditor、[@verifier](https://x.com/@verifier) 和 [@monitor](https://x.com/@monitor)，全在 gemini-4-hydrogen 上。

worker 们汇报了。然后 verifier 在第 7 号报告里标出了两个错误的论断。links auditor 在 9 分 42 秒后贴出修正报告，verifier 签字，coordinator 把一份排名前十的摘要作为第 14 帖发出。

[![图像](https://pbs.twimg.com/media/HX-Iv6QXoAAcJ89?format=jpg&name=medium)](https://x.com/0xMovez/article/2125577359269019791/media/2125567905815306240)

这些发现是真的：233 MiB 未使用或被遮蔽的资源；一个图片审计脚本漏掉了 3,646 张图里的 3,021 张；一个对 79 个付费应用视而不见的链接检查器；还有一个在约 8,721 个 artifact 上以并发 2 运行的构建。

[![图像](https://pbs.twimg.com/media/HX-JJHoWEAAkRds?format=jpg&name=medium)](https://x.com/0xMovez/article/2125577359269019791/media/2125568338902257664)

一个单独的聊天会自信地报出前两条，然后从不去核实。

> 然后再让它写代码

一旦只读的运行看起来对了，就把所有权交给它。两条改编自 Antigravity 文档的 prompt：

```text
/swarm Add input validation to the three API handlers in src/routes/users.ts,
src/routes/orders.ts and src/routes/products.ts. Give each handler its own worker,
add tests next to each handler, and have a verifier run npm test when they finish.
```

```text
/swarm Add retry with exponential backoff to the HTTP client in pkg/httpclient
and the webhook sender in pkg/webhooks. Run the verifier on a different model
than the workers, and have it check for race conditions and run go test -race ./...
```

第二句很关键。默认情况下，worker 跑在和你的对话相同的模型上。

要求 verifier 用一个不同的模型，能给你一个不共享 worker 盲点的第二意见。

# 05. 在 T3 Code 里混用各家 lab

我找到的最好的 Neon 设置，不会什么都用 Neon。它们把 Neon 赢下的席位给它，把剩下的交给别的 lab，全都走各自的订阅。

T3 Code 让这变得简单，因为它把每个 lab 的原生 harness 并排跑：Claude Code、Codex，以及现在通过官方 ACP agent 接入的 Antigravity（t3dotgg 的 PR #9348）。

> 又一个意外出色的模型发布，我太庆幸自己在 T3 Code 里了。Fable 领衔实现，GPT-6.2 Astra 当 playtester，Gemini 4 Neon 当唯一的文案写手。全都用各自的原生 harness 和订阅 :)

![图像](https://pbs.twimg.com/media/HXdhdPkawAABdqb?format=jpg&name=medium)

Theo 的角色分配是刻意的。Neon 写作好，而且能听懂否定式指令。他测试过：让 Neon 无视某个 skill 的写作风格，它照做了。

在代码审查里，它给了他 21 条有效发现，5 条轻微，0 条错误。但在架构问题上，它 72 条论断里有 10 条是错的。所以：Neon 写和审，另一个模型领衔实现，第三个扮演用户。

而且不只是 T3 Code。Neon 也在把人从别的编辑器里拉过来：

> 从没想过我会说这句话，但我现在在 Cursor 里每天用 gemini neon。这是个好模型。

### 接入 Antigravity

1.  Settings → Providers，启用 Antigravity，点 install runtime（需要 Antigravity 1.5+，推荐 1.5.12，约 1.25 GiB）。
2.  用四种方式之一登录：Google 账户、Gemini Enterprise、Gemini API key，或 Agent Platform（Vertex）。买不了 AI Pro 的 Workspace 用户走 API key 或 Enterprise 路线。
3.  在模型列表里选 Gemini 4 Neon。thinking 级别选择器就在它旁边。
4.  原生命令直接透传：/plan、/compact、/goal。Skill 从 `.agents/skills` 加载，和第 3 步同一个文件夹。

[![图像](https://pbs.twimg.com/media/HX-JulpXsAAuQZx?format=jpg&name=medium)](https://x.com/0xMovez/article/2125577359269019791/media/2125568982614781952)

### 一套能用的角色分配

-   **Planner 和 reviewer：** Neon 开 High。判断力强，写作好，在每个 PR 上跑都便宜到可以接受。
-   **批量实现：** 走 Orchestrator 的 Hydrogen，或者如果你已经在付费，用你的 Claude 席位。
-   **Playtester：** 完全不同的另一个 lab。它不应该读过那份计划。
-   **3D 和重度 shader 的活儿：** 不要把 Neon 当唯一的模型。Theo 说它的 3D 输出弱，那些看着很惊艳的 swarm 演示都有一个由人指定的视觉风格。

Theo 那个搭建故事是"团队"这个想法最好的证明：他让 Neon 在他的 Windows 机器上把 Antigravity 连同鉴权配好、在 T3 Code 里验证、再通知另一个线程，一共 8 分钟。

在做这些的时候，它发现 T3 Code 的 Antigravity 适配器在丢 `html_render` 帧，绕过了这个问题并开了一个 PR。

# 06. 给每个 agent 配上 Gemini 的工具

最近 72 小时上线了两件事，改变了 Neon 团队能够触及的范围。

11 月 23 日，Gemini API 开始接受视频、音频和文档作为 function result。11 月 24 日，Google 开源的 gemini-api CLI 火了，于是现在你的 Claude Code 或 Codex agent 能从它的 shell 里调用 Gemini 整个媒体工具栈。

> 再见了 Antigravity！！！😱😱 谷歌刚刚开源了 gemini-api-cli：纯 Go、零依赖、单文件。作用就一句：让你手上的 Claude Code、Codex 能顺手调 Gemini。生图、啃 PDF、后台跑调研，都是一行命令的事。不切窗口、不换客户端、不用把上下文重讲一遍。工具终于开始适应人了😤

[![GitHub - google-gemini/gemini-api-cli: An (experimental) CLI for the Gemini API](https://pbs.twimg.com/card_img/2127839880071766016/ygMwc1ZY?format=jpg&name=medium)](https://t.co/3Ft6irJFAN)

这个标题以一种有用的方式错了。不是要跟 Antigravity 告别。而是你团队里 Gemini 的那一半，不再必须住在 Antigravity 里面。

### 安装 gemini-api（v0.5.0，11 月 20 日）

```bash
# macOS / Linux
curl -fsSL https://raw.githubusercontent.com/google-gemini/gemini-api-cli/main/scripts/install.sh | bash
# Windows PowerShell
iwr -useb https://raw.githubusercontent.com/google-gemini/gemini-api-cli/main/scripts/install.ps1 | iex
# 或者用 Go
go install github.com/google-gemini/gemini-api-cli/cmd/gemini-api@latest

# 把 key 存进操作系统的 keychain，然后检查
gemini-api configure --api-key "YOUR_API_KEY"
gemini-api whoami
gemini-api generate "Hello from my agent" --dry-run
```

### 让你的 agent 知道它存在

把 README 里这一段粘贴进 AGENTS.md、CLAUDE.md 或 `.cursorrules`：

```text
You have access to gemini-api through the shell.
Use it to call Gemini models, generate or edit media, analyze files, or launch managed agents.
1. Inspect --help or --usage to choose a command, and --schema when building a --body JSON payload.
2. Preview API calls with --dry-run (or --dry-run --output-format json).
3. For discrete JSON output or --jq filtering on streaming commands (generate, agent run, agent status --stream), pass --stream=false --output-format json (--background on agent run returns a single interaction without streaming unless --stream is passed).
4. Capture returned file paths (from media commands) and interaction IDs (from agent/model runs) to continue multi-step tasks.
```

它在设计上是无状态的。你的 agent 拥有计划和上下文；gemini-api 只负责调用并返回一个文件路径或一个 interaction ID。

你的团队最会用到的命令：

```bash
# 后台跑 Deep Research，立即返回一个 ID
ID=$(gemini-api agent run "Research competing pricing pages for dev tools and cite sources" \
  --agent deep-research-preview-04-2026 --background --jq '.id')
gemini-api agent status "$ID" --stream=false --output-format json

# 读一个 PDF / 对比两张截图
gemini-api analyze --input product-brief.pdf "What should we build first, and why?" > plan.md
gemini-api analyze --input before.png --input after.png "Summarize the visual design changes"

# 媒体：Nano Banana 2.1, Omni 1.2 Flash, 3.8 Flash TTS, Lyria
gemini-api image "A friendly robot mascot, soft studio lighting" --out ./assets/mascot.jpg
gemini-api video "A slow camera move through a sunlit workshop" --out ./assets/
gemini-api tts "Welcome. Let's build something together." --out ./assets/welcome.wav
gemini-api music "Warm ambient music for a product walkthrough" --out ./assets/
```

## 11 月 23 日的更新：工具能返回视频

> Gemini 4 Neon 现在能原生读取来自工具或子 agent 的视频和音频块了！今天我们在 Gemini API 里推出 document、audio、video 的 function result。🚀 function calling 支持现在覆盖所有原生模态，让 tool use 更接近原生的用户输入。一些……

在此之前，一个工具只能递给 Neon 文本。现在一个 UI 子 agent 可以把一个 bug 录成 mp4，把它作为 function result 返回，Neon 自己看这段视频，而不是读某个人对它的描述。

[![图像](https://pbs.twimg.com/media/HX-La65WEAAnUCS?format=png&name=900x900)](https://x.com/0xMovez/article/2125577359269019791/media/2125570843744800768)

一段通话录音、一个 `.docx` 规格、一个表格标签页，同理。让这件事成立的那条规则：把媒体留在工具结果里。不要把它当作用户新的一轮再粘回去，否则你会打断 function-call 链。

# 07. 用 ADK 把团队作为代码交付

Antigravity 是你自己跑这支团队的地方。当这支团队要为别人跑（一个 Slack bot、一个夜间任务、一个 API），你在 ADK 2.0 里重建同一张图，并部署到 Cloud Run。

[![图像](https://pbs.twimg.com/media/HX-Lq8eWwAA-jr3?format=png&name=small)](https://x.com/0xMovez/article/2125577359269019791/media/2125571119046377472)

模型的角色不变：Neon 规划和验证，Hydrogen worker 扇出，一条条件边把被打回的活儿送回去。

### 最小有用的交接：Interactions API

直接来自 Google 的 Neon 开发者指南。Neon 规划，然后 Hydrogen 通过 `previous_interaction_id` 接上同一条线程，于是你不用重发计划：

```python
from google import genai

client = genai.Client(enterprise=True, project="PROJECT_ID", location="global")

plan_turn = client.interactions.create(
    model="gemini-4-neon",
    input="Design a 3-step plan to migrate our REST order service to gRPC in Go.",
    store=True,
)
exec_turn = client.interactions.create(
    model="gemini-4-hydrogen",
    input="Implement step 1 (.proto service definition) from the plan.",
    previous_interaction_id=plan_turn.id,
)
print(exec_turn.output_text)
```

### 完整的图：ADK 2.0 Workflow

ADK 2.0 的 workflow 是节点之间的边。一个元组扇出，一个 JoinNode 等所有分支，把一个按节点名作 key 的 dict 交给下一个节点，而一个由 route 组成的 dict 让一条边变成条件式的。

只要回去的那条边是条件式的，循环就是允许的。下面是这支团队的一个草图，你可以改着用（名称对照你那个版本的 ADK 文档核实）：

```python
from pydantic import BaseModel
from google.adk import Agent, Workflow, Event
from google.adk.workflow import START, JoinNode
from google.genai import types

HIGH = types.GenerateContentConfig(thinking_config=types.ThinkingConfig(thinking_level="HIGH"))

class Verdict(BaseModel):
    accepted: bool
    fixes: list[str]

planner = Agent(name="planner", model="gemini-4-neon", generate_content_config=HIGH,
    instruction="Split the request into api, ui and tests briefs. Each brief: owns / must not touch / done.")
worker_api   = Agent(name="worker_api",   model="gemini-4-hydrogen", instruction="Do only the api brief.")
worker_ui    = Agent(name="worker_ui",    model="gemini-4-hydrogen", instruction="Do only the ui brief.")
worker_tests = Agent(name="worker_tests", model="gemini-4-hydrogen", instruction="Do only the tests brief.")
join = JoinNode(name="join")
verifier = Agent(name="verifier", model="gemini-4-neon", generate_content_config=HIGH,
    output_schema=Verdict, instruction="Check every claim against the code. Reject anything unverified.")

def check(node_input: Verdict):
    yield Event(route="pass" if node_input.accepted else "revise")

def respond(node_input):
    return "Done. Summary for the user."

root_agent = Workflow(
    name="neon_team",
    edges=[
        (START, planner, (worker_api, worker_ui, worker_tests), join, verifier, check),
        (check, {"pass": respond, "revise": planner}),
    ],
)
```

在一个 workflow 里，Agent 节点默认是 `mode="single_turn"`，意味着它看不到之前的对话。

这恰恰是 worker 想要的：一份干净的 brief，没有残留上下文。如果你更想从 ADK 驱动一个真正的 Antigravity agent，在 `google.adk.labs.antigravity` 里有 AntigravityAgent。

# 08. 把它变成一个动效设计工作室

这周被转发最多的 Neon 演示不是应用，是视频。而每一个好的都是代码：一个单独的 HTML 文件，用 Canvas、Three.js 或 WebGL，渲染成帧。

[![图像](https://pbs.twimg.com/media/HX-MJJyWAAAfMQR?format=jpg&name=medium)](https://x.com/0xMovez/article/2125577359269019791/media/2125571638015950848)

这让动效设计成为团队的一件完美工作，因为一部写成代码的片子可以像代码一样被验证：时长、剪切落在节拍上、没有音频削波。

### 创作者们实际输入的是什么

-   [@IshanJX](https://x.com/@IshanJX)（Extra Effort）："Build a 15s 60FPS motion graphics showreel in one pure code file (HTML/CSS/JS + WebGL/Canvas). Zero external libraries or assets. Go all out with 3D camera transitions, kinetic typography, procedural shaders, physics particles, and beat-synced SFX."
-   [@atomtanstudio](https://x.com/@atomtanstudio)："Using only code create a dynamic motion graphics video introducing Gemini 4 Neon to the world... Go all out. No external assets."
-   [@cfenghub](https://x.com/@cfenghub) 让 Neon 写自己的 prompt，然后是片子：一个单页 Three.js + GLSL 广告，15 秒，明亮高调的发布风格，Gemini 渐变。零人工修改。
-   [@Jonathascosta89](https://x.com/@Jonathascosta89) 在 XHIGH 上只给了它一个项目文件夹和"make a presentation video of my project"。没有别的。

> Gemini 4 Neon 太野了 🔥🔥 我给它一张单独的静态图片，只让它用 Three.js 把它做成动画。没有别的。它自己从 Hugging Face 下载了 Depth Anything V2 Large，在我的 Mac 上本地跑出一张深度图，把图片切成图层，然后……

![](https://pbs.twimg.com/amplify_video_thumb/2123466356586868736/img/rmwG9F82AnaAJOmM.jpg)

那个雨景就是要偷师的范式。没有人让 Neon 去抓一个深度模型。

它判断这张图需要深度，抓了 Depth Anything V2 Large，本地跑，然后建出图层。给一支团队一个目标和一个 verifier，它就会造出自己的工具。

> 翻译自 日语

> 这是我把"用动效图形把三个模型的说明做成视频"这件事整个甩给 Gemini 4 Neon 的结果。一发就甩出来，成型到这个程度。成型是成型了… 不过怎么说呢，感觉这种视频就是"品味"不足啊 w 不指定颜色的话，大多会变成这种风格 w

Noel 的抱怨是公允的，而那是一个 brief 的问题。你不给它颜色，Neon 就默认用它自己的渐变。把品牌色板和节拍时间写进 brief，"品味"就回来了。

### 这条流水线

[![图像](https://pbs.twimg.com/media/HX-Mk14W0AAGaO2?format=png&name=900x900)](https://x.com/0xMovez/article/2125577359269019791/media/2125572113708797952)

作为一个 swarm，它是这样的。先把 brief 存成 `film/brief.md`：

```text
/swarm Make a 20-second launch film for this repo from film/brief.md.
Workers:
(1) @film writes film/film.html: one file, Canvas + Three.js, no external assets,
    exposes window.seek(t) so frames can be rendered deterministically.
(2) @copy writes film/script.md: 4 lines of voiceover, max 9 words each, timed to the beats in the brief.
(3) @sound runs: gemini-api tts -f film/script.md --voice-prompt "calm, warm narrator" --out film/vo.wav
    and gemini-api music "minimal pulse, 120 bpm, 20 seconds" --out film/
(4) @render uses Playwright to call seek(t) at 60 fps, then ffmpeg to mux frames + vo + music into film/out.mp4.
Verifier on a different model: duration 20.0s ±0.2s, every cut lands on a beat in the brief,
brand colors only from brief.md, audio peak below -1 dBFS. Reject with the scene number, not "make it better".
```

# Prompt 合集

上面每一条 prompt，外加我存在一个 snippets 文件里的那些。尖括号里是占位符。

## 1 · Orchestrator 开场

任何新仓库的第一条消息。在动任何东西之前先拿到一张地图。

```text
Read AGENTS.md and the repo. Don't edit anything yet.
Give me: (1) a 10-line map of the codebase, (2) the 3 riskiest files and why, with paths and line numbers,
(3) which commands prove the project works. Then propose how you would split <goal> into 2-4 worker tracks
with owned paths, forbidden paths and a done condition for each.
```

## 2 · 只读审计 swarm

```text
/swarm Audit <N> areas of <repo> with separate read-only workers:
(1) <files> for <problem>, (2) <files> for <problem>, (3) <files> for <problem>.
Every finding needs a repo-relative path and 1-based line number.
Have a verifier on a different model cross-check every path and line, then post one ranked summary.
```

## 3 · 带所有权的功能 swarm

```text
/swarm Build <feature>. One worker per track:
@api owns <paths>, @ui owns <paths>, @tests owns <paths>. Nobody edits <shared files> without asking @coordinator.
Done = <test command> and <typecheck command> pass.
Verifier on a different model reads every diff and reruns both commands before accepting.
```

## 4 · Verifier system prompt

第 3 步里的正文，适用于任何 harness 的精简版。

```text
You review, you never edit. Open every cited path. Re-run every command claimed to pass.
Reject any number without a command or file behind it. Reply "[accepted]" or "[rejected]" + numbered fixes
naming the file and line. Never write "looks good".
```

## 5 · Worker brief

```text
You are @<name>. You own: <paths>. You must not touch: <paths>.
Task: <one sentence>. Done when: <command> passes and <observable result>.
When finished, post "@verifier [done]" with: files changed, commands run with last 10 lines of output,
anything you could not verify marked "not measured". If blocked for more than 2 attempts, tag @coordinator.
```

## 6 · 深度调试

对付一个顽固的 bug，不是一个 swarm。这就是 Theo 那次 VPS 排查的形状：Neon 把 6.3 秒 worktree 延迟里的 3.8 秒，追溯到一个他按机械硬盘格式化、并因此漏看了三周的磁盘。

```text
<symptom with exact numbers> happens on <machine>, not on <other machine>.
Measure before you theorize: time each stage, show me the table, then rank causes by measured share of the delay.
Check the boring layers too (disk format, mount options, DNS, CPU governor). No fix until the cause is measured.
```

## 7 · 带 Gemini 媒体的落地页

README 自己的示例，任何读过第 6 步那段 AGENTS.md 的 agent 都能用。

```text
Build a landing page for this app. Use Gemini to create a mascot image and a welcome voiceover,
and launch a managed research agent to investigate competing products.
Incorporate the assets and findings into the page.
```

## 8 · 从 brief 到动效片子

```text
Write film/film.html: a <duration>s motion graphics film about <subject>, 1920x1080, 60 fps.
One file, Canvas + Three.js only, no external assets. Colors only from: <hex list>. Fonts: <font>.
Beats at: <0.0, 2.4, 4.8 ...> seconds; every cut lands on a beat.
Expose window.seek(t) that renders the exact frame at time t. Add a 2-line comment per scene with its time range.
```

## 9 · 把结果只读一遍

```text
Summarize this run for someone who saw none of it: what changed (files + one line each), what was verified
and how, what was rejected and why, what is still unverified, and the one thing I should check by hand.
Max 15 lines. No adjectives.
```

## 它真正的成本

两种付费方式，行为非常不同。

-   **订阅（Antigravity 应用、agy、T3 Code）：** Google AI Pro 是每月 $19.99。这个包月套餐把 thinking token 吸收掉了，这就是为什么 xhigh 在那里感觉是免费的。它不是：一个 swarm 烧掉的配额是单个 agent 的 4 到 5 倍，你会在跑到一半时用光。
-   **Gemini 4 Neon（API）：** 输入 $3.00，输出 $15.00 每百万 token，缓存输入 $0.15（95% 折扣）。隐式缓存在 4,096 token 以上的 prompt 上生效，所以把你的 AGENTS.md 和 brief 放在 prompt 顶部并保持稳定。
-   **Gemini 4 Hydrogen（API）：** 输入 $1.50，输出 $7.50，缓存 $0.075。你的 worker。
-   **Gemini 4 Carbon（API）：** 介绍价 $2 / $10 到 11 月 30 日，之后从 12 月 1 日起 $4 / $20。如果你这个月在 Carbon 上做了原型，下周复查一下账单。

[![图像](https://pbs.twimg.com/media/HX-N8ddWIAAzh57?format=jpg&name=medium)](https://x.com/0xMovez/article/2125577359269019791/media/2125573618981543936)

按 token 的价格在按回答的价格上撒了谎。Neon 想得很多：在 SimpleBench 上它平均每个问题 2,385 个输出 token，而 Opus 5.5 是 575。所以一次完整运行在 Neon 上花 $7.99，而 Opus 5.5 是 $2.74，尽管 Neon 的标价更低。

[![图像](https://pbs.twimg.com/media/HX-OERHWsAAGo6N?format=png&name=900x900)](https://x.com/0xMovez/article/2125577359269019791/media/2125573753107034112)

实践中的含义：把 Neon 开在 High 上做规划和审查，那些 token 买到的是判断力；把量放到 Hydrogen 上；把 xhigh 留给你卡住的那个晚上。

这也是 Google 自己的数字指向的那个切分：在 High 上，Neon 每个任务比 Carbon 便宜 32%。

# 你的第一个晚上

1.  15 分钟：装 agy 或应用，登录，选 Orchestrator · Neon High。
2.  10 分钟：在你的主力仓库上跑 prompt 1，读它返回的地图。
3.  25 分钟：写 AGENTS.md，含命令、所有权和"完成意味着什么"，外加 `.agents/agents/verifier.md`。
4.  30 分钟：跑一个三条 track 的只读 /swarm 审计。只读最终的摘要，然后手工抽查两条发现。
5.  15 分钟：装 gemini-api，粘贴那段 AGENTS.md，让你常用的 agent 交一份关于某个竞品的 Deep Research 报告。
6.  10 分钟：从审计里挑一条发现，跑你的第一个写代码的 swarm，verifier 用一个不同的模型。

# 结论

## Prompting 现在是 staffing（人员配置）

同一个模型上 12.8% 和 39.0% 的差别，是 harness。Theo 的 7 天和他 10 小时的差别，是一支有目标的团队。Flavio 的摘要和一个自信但错误的摘要之间的差别，是一个会核对行号的 verifier。

以前，用好 Neon 意味着写一条更好的 prompt。这一周，它意味着画一张更好的组织架构图：谁规划、谁敲键、谁检查，以及"完成"是什么意思。

让 Neon 决定。让 Hydrogen 敲键。让一个陌生人检查。
