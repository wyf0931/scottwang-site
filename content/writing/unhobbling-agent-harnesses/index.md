---
title: "为 agent harness 松绑"
description: "Lance Martin 那篇《Unhobbling agent harnesses》的中文译本：harness 工程要在「加结构」和「别挡 Claude 的路」之间找平衡。随着 Claude 越来越强，昨天用来补短板的验证仪式、冗余审查、推理支架、固定流程、窄工具、强制委派和隐藏资源信号，正在变成今天拖累前沿模型的 anti-pattern。"
date: "2026-12-10"
type: "writing"
kind: "essay"
canonical: "https://claude.dev/blog/unhobbling-agent-harnesses/"
tags: ["Agent", "Harness", "Claude", "Prompt Engineering", "翻译"]
draft: false
---

> 译注：本文是 Lance Martin 发布于 claude.dev 的英文文章《[Unhobbling agent harnesses](https://claude.dev/blog/unhobbling-agent-harnesses/)》（2026 年 12 月 8 日）的中文译本。按站内惯例，专业术语与产品名（agent harness、Claude、Opus 5.5、Fable 5.2、harness-audit、prompt-audit、interleaved thinking 等）保留英文原词，行文贴合原作语气，未作改写。文中配图与视频均为原文所有，此处保留原始链接。

Agent harnesses 需要在 *adding structure*（加结构）和 *getting out of Claude's way*（别挡 Claude 的路）之间找到平衡。

Harness 工程往往是在做 *adding structure*——加一些规定性的指令，去补模型的短板，或者修掉观察到的 agent 失败。但随着 Claude 能力越来越强，同样重要的是 *getting out of Claude's way*：把那些已经不再有帮助的结构删掉（图 1）。

这篇文章会指出几种会「捆住」前沿模型的 harness anti-pattern。我们还会分享两个命令，`harness-audit` 和 `prompt-audit`，它们在 [claude-api skill](https://github.com/anthropics/skills/tree/main/skills/claude-api) 里，能帮你找到并修掉这些问题。

[视频：harness 结构的「goldilocks」区间随模型而变。](https://claude.dev/media/ed673d996eff9552dbc1d0c6153c8fd47d3117c597fa7895be4d9cc88924e1a7.mp4) —— 一张「性能 vs harness 结构」的概念曲线图。新模型的曲线峰值更高，而且在更少的结构处就到达峰值，所以那个对旧模型来说刚刚好的 harness，如今对新一代模型就成了过度约束。

**图 1** harness 结构的「goldilocks」区间随模型而变。

## 去补一个 Claude 已经没有的短板

Claude 在检查自己的工作、以及更长时程任务上已经变强了，这让昨天的 best practices 变成了今天的 anti-patterns。下面这些补丁现在往往只增加成本，却不带来任何性能收益。

### Verification rituals（验证仪式）

早期的 Claude 模型[会不检查就宣布工作完成](https://www.anthropic.com/engineering/effective-harnesses-for-long-running-agents)。为了解决这个问题，harnesses 加了结构，形式是规定性指令，比如「double-check your work（再检查一遍你的工作）」。

从 Opus 5 发布开始，更先进的模型已经会主动检查自己的工作，不用你要求。我们如今在文档里已经建议[删掉这类 verification ritual 指令](https://platform.claude.com/docs/en/build-with-claude/prompt-engineering/prompting-claude-opus-5#task-scope-and-over-verification)。

为了演示它的负面效果，我们在一个玩具级的 support-desk 基准上用了一个验证仪式。当我们注入一条仪式指令，要求 Claude Opus 5.5 在任何一次退款或升级之后再去把订单查一遍，我们看到成本上升了约 23%，原因是那些不必要的查询，而性能毫无提升（图 2）。

![一个 agent loop，prompt 里的一行 double-check 增加了一次重复的订单查询。柱状图显示每张工单成本上升 23%，从没有仪式时的 1.59¢ 升到有仪式时的 1.95¢。](https://claude.dev/media/fbc53c0bfb80918044c8b98c55bfa81508b3c8929aa96e10f5ab575d0bac8a46.png)

*在一个 support-desk 基准上，一条要求 agent 在任何退款或升级之后再去查一遍订单的验证仪式，让全部 44 张工单的平均每张成本上升了约 23%。*

### Redundant review steps（冗余的审查步骤）

早期的 Claude 模型在长时程任务上不太可靠。这可以用 harness 加结构来缓解，比如让 Claude 审查*中间*动作或工作阶段，来引导它下一步的决策。举个例子，用 Claude Opus 4.5 搭一个 game maker 时，[我们加了一个 evaluator agent](https://www.anthropic.com/engineering/harness-design-long-running-apps)，在每个 build 阶段之后测试应用。

到了 Claude Opus 4.6，我们把这个 evaluator 从中间 build 阶段挪走，改成对最终应用做一次性的 work completion check。现在你可以用 harness 功能来做这种最终完成检查，比如 Claude Code 里的 [`/goal`](https://code.claude.com/docs/en/goal)，以及 Claude Managed Agents（beta）里的 [dynamic workflows](https://platform.claude.com/docs/en/managed-agents/workflow-runs)。

在我们的 support-desk 基准上，一个检查每一次 tool call 的 reviewer 让每张工单成本上升了约 89%，而且没有提升准确率（图 3）。

![一个 agent loop，一个 reviewer model 在每次 tool call 到达工具之前都检查一遍。柱状图显示每张工单成本上升 89%，从没有 reviewer 时的 1.81¢ 升到有 reviewer 时的 3.42¢。](https://claude.dev/media/4ffaa369fd941d892651004b70f10d8c18b522f423e166ba43e8d024b20b9266.png)

*在我们的 support-desk 基准上，一个检查每一次 tool call 的 reviewer model，让每张工单成本比基线 harness 平均上升了约 89%。*

### Reasoning scaffolds（推理支架）

在 built-in thinking 出现之前，Claude 只能在它可见的输出里推理。Harnesses 加了结构，让 Claude 大声思考，或者用特定的 `<brainstorm>` 标签做头脑风暴。后来，harnesses 还能用专门的 [「think」工具](https://www.anthropic.com/engineering/claude-think-tool)，在 tool call 之间开启思考。

从 Claude 4 系列模型开始，[interleaved thinking](https://platform.claude.com/docs/en/build-with-claude/extended-thinking) 让 Claude 能在 tool call 之间原生地推理，专用的 think 工具在大多数情况下就变得没必要了。到了 [Opus 5.5](https://platform.claude.com/docs/en/build-with-claude/prompt-engineering/prompting-claude-opus-5-5)，那些要求 Claude 把推理过程写出来的指令，甚至可能导致请求被拒绝。

## 告诉 Claude 该怎么解决问题

结构可以规定 Claude 用什么方式解决问题，但现在 Claude 往往能自己找到一个更好的解法（图 4）。

[视频：harnesses 可以通过规定某种特定的解题方式来约束 Claude。](https://claude.dev/media/be194e02c6999b9f745be927c743ef70c5516f51234b81de6518c56cbce82017.mp4) —— 一个 agent loop，tool call 上有个「Fixed steps」框。旁边是一条很长的五步路径，和 Claude 更短的两步路径，两者都从 Start 通向 Done。

**图 4** harnesses 可以通过规定某种特定的解题方式来约束 Claude。

### Fixed process guidance（固定的流程指导）

早期的 Claude 模型常常需要关于「怎么做一件事」的指导。Harnesses 把这种结构加在代码里，比如一个步骤顺序固定的 [workflow](https://www.anthropic.com/research/building-effective-agents)，或者加成规则。在我们的 game maker 里，Claude Opus 4.5 需要[把漫长的 build 拆成 sprints](https://www.anthropic.com/engineering/harness-design-long-running-apps) 来保持连贯，Claude Code 则用 rules 来防止诸如删文件这类错误。

对于 Claude Opus 5 和 Claude Fable 5 这类模型，Claude Code 移除了[超过 80% 的 system prompt](https://claude.dev/blog/the-new-rules-of-context-engineering-for-claude-5-generation-models/)，包括很多固定规则，而在 coding 评测上没有可测量的损失。这个改动把判断力从 prompt 交还给了 Claude。

举个例子，旧的 Claude Code system prompt 让 Claude 默认不写注释。那条规则是事先定死的，所以对一个满是详细 docstring 的 codebase 来说，它可能是错的。取代它的 prompt 让 Claude 去匹配周围代码的「comment density, naming, and idiom（注释密度、命名和惯用法）」，于是 Claude 根据 codebase 的上下文来决定。

我们对[费马大定理（FLT）的形式化](https://claude.dev/blog/safely-scaling-multi-agent-teams-with-fable-5-2/)呈现出类似的转变。在[我们第一次形式化](https://www.anthropic.com/research/formalizing-fermats-last-theorem)时，agents 在几次早期尝试中都跟丢了项目。我们通过换用 Prove2Me 加了结构——一个组织 agents 如何拆分和追踪工作的平台。一个内部研究模型，大致可与 Claude Fable 5.1 相提并论，随后完成了证明。在[后来的一次运行](https://claude.dev/blog/safely-scaling-multi-agent-teams-with-fable-5-2/)里，我们用通用工具（如 git 和一个 SQL 数据库）取代了 Prove2Me，由 Fable 5.2 的一个早期版本自己决定如何协调团队（图 5）。从早期证明的部分成果出发，团队完成得更快，而且只用了三分之一的输出 token。

[视频：在 FLT 的形式化里，我们给了 Claude 一个数据库，但没有告诉它该怎么用。lead agent 自己建了表，1,000 个 agent 组成的团队往里写（红）和从里读（绿）。](https://claude.dev/media/996a30494cb2f3ede1c24e67fe2c93f6e9129a71e844fe732131edd6a2acaf38.mp4) —— 一次 30 小时运行的动画。一个数据库从空开始。lead agent 建了名为 announce、assign、notes、subtasks 和 landed 的表，随后又有其他表。一个 1,000 个 agent 的团队往这些表里写，显示为从团队流向每张表的红线，又从表里读，显示为从每张表流回同一个团队的绿线。到第 30 小时，写入数是 36,612，读取数是 311,734。notes 是最忙的一张表，有 20,625 次写入和 177,177 次读取。

### Narrow tools（窄工具）

工具通过决定 Claude 能采取哪些动作，来塑造它解决问题的方式。Narrow tools 能帮到能力较弱的模型，因为它让某个特定动作容易找到、容易用。比如一个 messaging 工具，给了 agent 一条清晰的沟通途径。

但随着 Claude 能力增强，一个窄工具会变成天花板，因为它的作者事先就决定了它能做什么。能力更强的模型能更好地使用 general tools，后者通常把一个 Claude 很容易理解的简单接口，和很广的用途范围配在一起。

在我们的 [FLT](https://claude.dev/blog/safely-scaling-multi-agent-teams-with-fable-5-2/) 工作里，我们给 agents 的是一个共享的 SQL 数据库，而不是一个 messaging 工具。Claude 自己为公告、分配、笔记、子任务和已完成的工作建了数据库表（图 5）。

### Mis-calibrated sub-agents（校准失当的 sub-agents）

Harnesses 还能通过拆分工作来塑造 Claude 解决问题的方式。对早期模型，harnesses 有时会加结构，把 context 分散到预定义的 sub-agent 角色上，并强制 sub-agent 委派决策。

Claude 在 context 管理上已经变强，而且[不用你说就会主动委派给 sub-agents](https://platform.claude.com/docs/en/build-with-claude/prompt-engineering/claude-prompting-best-practices#subagent-orchestration)。在几个企业级部署里，我们[发现](https://claude.com/resources/articles/building-agents-when-to-fold-subagents-into-your-main-agent-loop)：一个用 skills 管理自己 context 的单一 agent，往往胜过一支预定义的专家 sub-agent 团队。

在我们的 support-desk 基准上，强制要求 Claude 把 fact-finding 交给一个专家（而不只是让这个专家可用），让每张工单成本上升了约 55%。这个专家自己跑了一遍查询，而 Claude 反正也常常把同一个订单再查一遍（图 6）。

![一个 agent loop，prompt 里的一行 must-delegate 把工作发给一个专家 agent，专家自己跑查询，而 Claude 自己的查询也照旧进行。柱状图显示每张工单成本上升 55%，从没有强制委派时的 1.63¢ 升到有强制委派时的 2.52¢。](https://claude.dev/media/1b63d7d7ed649d4c7c889027c7753d56e502d66fd4c7e447df8554612f9aa46c.png)

*在我们的 support-desk 基准上，一条「必须把 fact-finding 委派给专家」的强制要求，比同一个 harness 里「专家可用但不强制」的情形，让每张工单平均成本上升了约 55%。*

## 隐藏或扭曲资源信号

为了决定怎么解决一个问题，Claude 往往需要知道它有多少时间、能花多少钱、该多努力。Harnesses 会把这些信号隐藏或扭曲掉（图 7）。

[视频：Claude 无法围绕一个看不见的限制去做规划，而一个太小的限制会让工作提前终止。](https://claude.dev/media/9dba267cb8c0784bcc275a54cac28d852db79741caf18053a2f1eaf6b43e43b1.mp4) —— 从 Claude 通向 Done 的三条路径。一个隐藏的限制把工作拦腰截断，一个可见但太小的限制让 Claude 提前收尾，而一个按工作量来设定的可见限制让它得以完成。

### Undersized token budgets（过小的 token 预算）

Harnesses 可以加结构来限制 Claude 的工作产出，比如一个固定的 token 预算。Token 用量因模型而异，为某一个模型定好的预算，对另一个模型可能就太小了。

比如 thinking 会提高[每次请求的输出 token](https://platform.claude.com/docs/en/models/opus-5-5/migration-guide)，在 Claude Opus 4.8 及更早的 Opus 模型上默认是关闭的，而到了 Opus 5.5，它始终是开着的。

当预算对任务来说太小，Claude 可能会在工作完成之前就停下。在我们的 support-desk 基准上，我们给 Claude 一个 6,000-token 的预算去处理一个 12 张工单的班次，并向它展示了一个倒计时。

没有任何东西强制执行这个限制，但随着倒计时走低，Claude 停了下来，写下交接笔记，而没有任何东西去接手。每个班次最后五张工单里，它只解决了 41%，而 40,000-token 预算下是 100%（图 8）。

![一个 agent loop，一个 6,000-token 倒计时随 tool results 一起到来，Claude 写下一张无人接手的交接笔记。柱状图显示末班工单解决率下降 59 个百分点，从 40,000-token 预算时的 100% 降到 6,000-token 预算时的 41%。](https://claude.dev/media/86ac4a3cbcd02a37894a06307736601a5238ccab6f9a39c66dbcd6bc27839c13.png)

*在我们的玩具 support-desk 基准上，给一个 12 张工单的班次配 6,000-token 预算，90 张末班工单里只解决了 37 张（41%），而同样配倒计时、给 40,000 tokens 时是 90 张里解决 90 张。末班指每个班次最后五张工单，共统计 18 个班次。*

### No sense of time（没有时间感）

Harnesses 可以加结构来限制 Claude 能工作多久，比如一个 timeout。但如果没有一个时钟把已用时间和这个限制对照着显示，Claude 就可能误判自己已经工作了多久。它可能在 timeout 之前就开始一件做不完的事，或者在还有时间检查工作时就已经停下。

当一个 harness 把经过时间显示出来时，Opus 5.5 对此[高度敏感](https://platform.claude.com/docs/en/build-with-claude/prompt-engineering/prompting-claude-opus-5-5#time-signals-for-multi-agent-harnesses)。这对管理 sub-agents 很有用，因为 Claude 得决定怎么分配它被给定的那一份额度。有了时间预算，Claude 能为自己的工作把好节奏，让更多 sub-agents 并行工作、更早完成。

### Boosters（强调词）

早期模型对指令的响应没那么灵敏。Harnesses 加结构来从 Claude 身上「榨」出努力，包括 IMPORTANT、MUST、CRITICAL 这类指令强调词。

Claude 此后对 system prompt 的响应已经[变得更灵敏](https://platform.claude.com/docs/en/build-with-claude/prompt-engineering/claude-prompting-best-practices#tool-usage)，而且你可以用 [effort 参数](https://platform.claude.com/docs/en/build-with-claude/effort)来控制它做多少工作。强调词如今成了一种次要的、未经校准的努力信号。在我们的 support-desk 基准上，「be extra careful on every ticket（每张工单都格外小心）」让它在退款工单上额外检查了一次客户的退款历史，成本上升了约 11%（图 9）。

![一个 agent loop，prompt 里的一行 be-extra-careful 增加了一次退款历史检查。柱状图显示每张工单成本上升 11%，从没有强调词时的 1.59¢ 升到有强调词时的 1.77¢。](https://claude.dev/media/51df205dfbd50998dd82112ce4bb80eca5065849fb908c0acce8e404f4d9db61.png)

*在我们的 support-desk 基准上，一条「每张工单都格外小心」的强调词，让每张工单成本平均上升了 11%。*

## 增加与移除结构

### 总体指导

以下是我们当前关于如何解决和避免这些 anti-patterns 的指导。

**Verification（验证）**

- 对已完成的工作，对照清晰的完成标准[运行检查](https://claude.dev/blog/how-the-claude-code-team-thinks-about-verification/)。
- 把具体的验证失败反馈给 Claude，并限制重试次数。
- 避免冗余的验证指令或中间质量审查步骤。

**Effort（努力程度）**

- 用 [effort](https://platform.claude.com/docs/en/build-with-claude/effort) 控制 Claude 工作多努力。
- 避免强调词（IMPORTANT、MUST、CRITICAL）和脚本化的推理。
- 如果工作看起来不够深入，先试着调高 effort，而不是加指令。

**Process guidance（流程指导）**

- 给 Claude 目标、[目标背后的原因](https://platform.claude.com/docs/en/build-with-claude/prompt-engineering/claude-prompting-best-practices#add-context-to-improve-performance)，以及完成标准。
- 除非步骤的顺序或完整性确实重要，否则不要规定具体步骤。
- 移除过时的规则。
- 对你保留的规则，说明它们何时适用、为什么适用。

**Tool design（工具设计）**

- 给 Claude 接口简单的 general tools（比如 shell 或 SQL）。
- 避免职责重叠的单一用途工具。
- 保留那些会强制执行某个边界的窄工具，以及测试证明有用的窄工具。

**Multi-agent（多智能体）**

- 告诉 Claude [sub-agent 委派在什么时候值得](https://platform.claude.com/docs/en/build-with-claude/prompt-engineering/prompting-claude-opus-5#controlling-subagent-spawning)。
- 避免强制委派。
- 让 Claude [按每一部分各自需要的 context 来划分工作](https://claude.com/resources/articles/building-agents-when-to-fold-subagents-into-your-main-agent-loop)。
- 避免固定的 sub-agent 角色（比如照着你组织架构图去设的角色）。

**Resource signals and persistence（资源信号与坚持程度）**

- 把 Claude 应当围绕它做规划的、真实的时间与 token 限制展示给它。
- 说明是要尽快完成，还是用满可用资源。
- 如果 Claude [提前停手](https://platform.claude.com/docs/en/build-with-claude/prompt-engineering/prompting-claude-fable-5-2)，点名要避免的停手类型，但要保留必需的审批。
- 避免对任务来说小得离谱的资源限制，但要保留 hard limits 作为兜底。

### 把这些指导用起来

我们也把这些指导固化进了一个能在 Claude Code 里运行的 [skill](https://github.com/anthropics/skills/tree/main/skills/claude-api)。要审计你的 Claude Code 指令，比如 `CLAUDE.md` 和 skills，先在终端里更新，然后在会话里运行：

```text
$ claude update
$ claude
> /doctor prompt-audit
```

对于构建在 [Claude Platform](https://platform.claude.com/) 上的自定义 harness，在你的 agent 工作目录里运行下面这些命令，来检查 prompts、tool descriptions 或 skills：

```text
$ claude update
$ claude
> /claude-api prompt-audit
```

你也可以直接检查 harness 代码本身有没有 anti-patterns：

```text
> /claude-api harness-audit
```

我们在 support-desk 基准上一次一个地植入八种 anti-patterns，并对每一种运行对应的审计。平均下来，这些审计命令让每张工单成本下降了约 23%（图 10）。这些 pattern 是我们自己植入的，所以请把它当作一个示意。

![两张柱状图。有 anti-patterns 时每张工单成本是 2.23 美分，审计后是 1.72 美分，下降 23%。准确率在有 anti-patterns 时是 99.1%，审计后是 99.9%，上升 0.8 个百分点。](https://claude.dev/media/ead32ed2119e1177324bddc8d671a485b83983c76fd2e916a39c7930a767d292.png)

*在我们的 support-desk 基准上，审计让每张工单成本下降了约 23%，准确率上升了约 0.8 个百分点。每根柱子是五个 prompt 和三个 harness pattern 的平均，每一个都单独植入、单独测量。*

我们发现这些指导总体上有用，但未必适用于每一个 harness。要衡量它对你自己 harness 的效果，请在应用审计建议的改动前后各跑一遍 evals，然后对比 score 和 cost。要找出这篇指导范围之外的问题，让 Claude 来告诉你。

在无人值守（unattended）的运行里，给 Claude 一个能上报任务或环境问题的工具，比如文件缺失、凭证失效，或者一个没有任何报错就失败的工具。这些报告能暴露出你原本可能漏掉的 harness 问题。`/claude-api harness-audit` 会建议给那些还没有这类工具的 unattended harness 加上一个。如果你的项目保存了这些报告，审计会把它们当作证据来用。

随着 Claude 能力增强，这些指导以及 harness 结构的「goldilocks」区间也会随之变化。这两个命令会持续更新，以反映我们当前最好的指导，所以你可以继续用它们，把自己的 prompts 和 harnesses 校准到 Claude 当下的能力上。
