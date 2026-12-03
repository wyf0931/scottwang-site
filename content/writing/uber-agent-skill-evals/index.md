---
title: "Uber 如何每月评测 100 万次 Agent Skill 调用"
description: "Uber Engineering 那篇 Skills 长文的中文译本：从 Skill 的定义与三层加载，到市场分层、aifx、发现与用量度量，再到 Skill Workshop、评测、消融、成本优化和 papercut 飞轮。"
date: "2026-11-29"
type: "writing"
kind: "essay"
tags: ["Agent", "Skills", "Eval", "成本优化", "Uber", "软件工厂"]
draft: false
---

> 译注：本文是 Uber Engineering（[@UberEng](https://x.com/UberEng)）2026 年 11 月 23 日发布的英文长文的中文译本，[原文链接](https://www.uber.com/us/en/blog/optimizing-ubers-agent-skills/)。按站内惯例，专业术语（Skill、Agent、eval、token、trajectory、harness、Code Mode 等）保留英文原词，行文贴合原作语气，未作改写。文中提到的数字与判断均属原作者观点，请自行判断。商标与归属说明按原文保留。

# Uber 如何每月评测 100 万次 Agent Skill 调用

[

![图像](https://pbs.twimg.com/media/HX19VN5asAAJm_O?format=jpg&name=medium)

](https://x.com/UberEng/article/2125008806249930999/media/2124992402649952256)

## 企业规模的 Skill

Skill 是一个 Markdown 文件，它教会一个 AI Agent 把某一件工作做好，比如创建一个 pull request、查询一个指标存储，或者列一份周销售演示的大纲。Skill 是 [Uber 软件工厂](https://www.uber.com/us/en/blog/efficient-software-factory/)的构件之一。Uber 的共享 Skill 市场从 2025 年 10 月的 1 个 Skill 增长到仅仅一年后的 5,000 多个。有几千人写过 Skill，而 Agent 在仅仅一个月里调用 Skill 超过 100 万次。

在企业规模上，Skill 的管理、质量、效率和分发带来许多挑战和机会。这篇文章写给正在全公司铺开 Agent 的团队。我们分享如何改进 AI 赋能，以及如何用 Agent 来帮忙。

## 什么是 Skill

Skill 是一个工作流，而「企业的原子单元是工作流」\[1\]。一个 Skill 打包一个工作流：一份 runbook、一个团队的流程，或者一件专家手工做的任务。它可以短到编辑一个 Linear® issue，也可以长到一次完整的根因分析。

在磁盘上，一个 Skill 是一个目录。它的 SKILL.md 文件有名字、描述和一段指令正文。这个目录还可以放脚本和参考文件。Agent 分三个阶段加载它，所以几千个 Skill 每个只花一段简短描述的成本：

-   常驻加载：名字和描述，大约 100 个 token。Agent 用描述来判断这个 Skill 是否适用。
    
-   Skill 运行时加载：正文，保持在 500 行以内。
    
-   按需加载：脚本和参考文件，只被需要它们的那一步读取。
    

[

![图像](https://pbs.twimg.com/media/HX1-hxTbMAAjCJq?format=png&name=medium)

](https://x.com/UberEng/article/2125008806249930999/media/2124993717824335872)

图 1：一个 Skill 文件夹，以及 Agent 在何时加载它的每一部分。

[Agent Skills 规范](https://agentskills.io/)详细描述了这个开放格式。

## 分发 Skill

我们建了一个地方，让每个人都能把 Skill 放进去，而且人们在任何使用 Agent 的地方都能轻松加载它们。最好的地方结果是一个 Git® 仓库，因为版本控制本来就给每个 Skill 提供了主人、评审和历史。

![](https://pbs.twimg.com/tweet_video_thumb/HX1-y9vbUAAWxOE.jpg)

GIF

图 2：13 个月里每个周末时 Agent 市场中的 Skill 数量，从仓库的 Git 历史里统计。

![](https://pbs.twimg.com/tweet_video_thumb/HX1_IBJa0AA-sZL.jpg)

GIF

图 3：2026 年 3 月到 10 月，在 Claude Code™、OpenCode™、Codex™ 和 Uber 内部 Agent 上每月记录到的 Skill 调用次数。

### 整顿这团乱麻：常驻、核心与领域

目标是让团队写 Skill 变得容易，同时默认就给他们一套精选的 Skill。为了做到既快又高质量的迭代，我们把市场分成三层，随着一个 Skill 毕业上升，对质量和效率的期望也水涨船高。要让一个 Skill 毕业，我们跑评测系统，并有一组关于质量和有用性的检查。

-   领域（Domain）。任何团队都可以开自己的区块。每个区块指定自己的评审人，所以一个团队在一位同行批准加一次 CI 检查之后就能发布，不用等一个中心小组。
    
-   核心（Core）。被广泛使用的 Skill 会移到这里。它们由一个团队推荐、测试和维护，平台团队评审每一次改动。
    
-   常驻（Always-on）。大约 100 个广泛有用的 Skill 对所有人开启，所以新员工第一次运行就有 Skill 可用。它们覆盖 pull request、代码评审、工具访问、数据分析和聊天。
    

[

![图像](https://pbs.twimg.com/media/HX1_PKEasAAbx2c?format=png&name=medium)

](https://x.com/UberEng/article/2125008806249930999/media/2124994497566388224)

图 4：三层结构、一个 plugin 里有什么，以及从 pull request 到发布的路径。

### 每个 Agent 一次安装

支持许多不同的 Agent 是我们战略的一部分。它是一个机会，因为人们会挑适合任务的 Agent。它也是一个挑战，因为每个 Agent 定义和安装 Skill 的方式都不一样。

我们做了一个叫 aifx 的 CLI，用来启动每一类 Agent 并保存配置。我们把它扩展到包含 Skill 管理、MCP 调用、可观测性和更高级的配置。aifx 处理每个平台在 Skill 定义和安装上的差异。一个人或一个 Agent 运行 aifx plugin add data-analyst 来安装一组 Skill（叫一个 plugin），或者运行 aifx skill add analyze 来安装一个 Skill。aifx 把选择记录在一个配置文件里，并把它应用到下一个启动的任何 Agent 上。一个在 Claude Code™、Codex™ 和 OpenCode™ 之间来回切换的工程师，保有的始终是同一批 Skill。

[

![图像](https://pbs.twimg.com/media/HX1_VUYbYAAPcEx?format=png&name=medium)

](https://x.com/UberEng/article/2125008806249930999/media/2124994603413889024)

图 5：aifx 做了什么。一个命令行工具给每个 Agent 同样的登录、Skill 和工具。

aifx 分层合并配置：公司默认值、一个团队或项目、仓库、工作目录、用户，以及一个本地覆盖。后面的层只会增加 plugin，从不移除，所以一个仓库可以声明在这个仓库里工作的每个人都需要哪些 plugin。

[

![图像](https://pbs.twimg.com/media/HX1_cV_asAA4vn1?format=png&name=medium)

](https://x.com/UberEng/article/2125008806249930999/media/2124994724104941568)

图 6：aifx 合并六层配置，并把结果写进每个 Agent 自己的配置里。

aifx 为工程师、数据科学家和其他角色管理 persona。它设定默认的 Skill 和配置。

[

![图像](https://pbs.twimg.com/media/HX1_hZDbwAAHTkR?format=png&name=medium)

](https://x.com/UberEng/article/2125008806249930999/media/2124994810826440704)

图 7：一个 Skill 仓库同时供给笔记本上的 Agent、托管的 Agent 和搜索。遥测、eval 和 papercut 回流到 Skill 的主人那里。

## Skill 发现

有了几千个 Skill，帮用户为一个工作流找到对的 Skill 就变得至关重要。我们有一个 find-skills Skill，它能找到并下载一个高质量的 Skill，然后在某个具体工作流里运行它。为了支撑发现，我们用 eval 和运行次数对 Skill 做了分类和排序，并且我们计算一个 Skill 质量分。

用我们的内部 context graph，任何员工都可以问：「给我那些我同事在用、而我没在用的 Skill。」

[

![图像](https://pbs.twimg.com/media/HX1_mvPacAAh638?format=png&name=medium)

](https://x.com/UberEng/article/2125008806249930999/media/2124994902681612288)

图 8：find-skills Skill 如何为一个 prompt 找到 Skill。

## 度量 Skill 用量

我们用 hooks 里的 OpenTelemetry 从 Agent 那里收集使用统计。这些 hooks 发送诸如一次会话开始或一次工具调用这样的事件，于是我们能记录 Skill 的使用及其上下文。当这个工具是一个 Skill 时，事件记录这个 Skill、它的版本，以及是 Agent 自己选了它还是用户敲了它的命令。事件不携带任何 prompt 文本，也不携带任何文件内容。

[

![图像](https://pbs.twimg.com/media/HX1_qyYbIAAYG5Z?format=png&name=medium)

](https://x.com/UberEng/article/2125008806249930999/media/2124994972244189184)

图 9：一个使用事件从 Agent 的 hook 到展示 Skill 使用情况的页面的路径。

从这些事件里，我们为每个 Skill 计算 12 项度量，其中有它的用户数、留存、成本、延迟和错误。作者在 Skill Workshop（我们的写作工具）里这个 Skill 的页面上看到它们。

[

![图像](https://pbs.twimg.com/media/HX1_vTpbkAAeUdj?format=png&name=medium)

](https://x.com/UberEng/article/2125008806249930999/media/2124995049893367808)

图 10：我们对每个 Skill 度量什么，以及每项度量被用来做什么。

## Skill 质量的持久战

Skill 构造出的 Agent 工作流，带来一些和 Agent 本身不同的挑战。人们期望它们在许多不同的上下文里工作，在「正确答案需要人类判断」的领域里工作，也在许多不同的 Agent 环境里工作。我们做了 Skill Workshop，一个 plugin 加一个 web 应用，来帮 Skill 作者和用户通过科学、系统化评测和用户反馈来改进 Skill。

### Skill Workshop

一个 Skill 有生命周期。作者写它、测试它，然后通过市场发布它。接着作者根据它真实运行表现出来的东西改进它，直到一个更好的模型让它变得多余、它退役为止。Skill Workshop 为每个阶段都准备了工作流，并为每个 Skill 准备了一个页面，展示它的用量、成本和质量。

一个 Skill 从一份定义清晰的 spec 开始。模型和 harness 变得很快，我们希望在我们迭代实现的同时 Skill 继续有效。spec 保留 Skill 的意图：它的目标、它的输出、被要求或被禁止的工具动作，以及它面向的 Agent 和模型。Skill Workshop 从 spec 编译出 SKILL.md 和它的测试 prompt，并在模型或 Agent 变化时重新编译。

[

![图像](https://pbs.twimg.com/media/HX1_0vbbgAACNVP?format=png&name=medium)

](https://x.com/UberEng/article/2125008806249930999/media/2124995143250182144)

图 11：一个 Skill 在 Skill Workshop 里的页面，以及它的三组工作流。

### 把 Skill 的坏味道蒸馏成一个 linter

我们把「什么造就了好 Skill、什么会带来问题」、研究论文和模型 prompting 指南，蒸馏成一个带通过/不通过检查的 linter。下面是其中最有用的一些：

-   步骤是编号的，每一步有一个目标，并且至少有某种把它软验证一下的方式。
    
-   每一步给出一条具体的命令，并在进入下一步之前检查它的结果。
    
-   这个 Skill 有一节错误恢复：一张失败及其修法的表。「再试一次」不算数。
    

### Eval

我们需要超越关于 Skill 质量的手工用户反馈。我们建了好几套系统，在我们许多个 Agent 平面上评测 Skill。我们手工标注了 prompt，并为测试它们搭了运行时环境。我们给一套 eval suite 的指导是：大约 5% 是带固定输入和预期输出（配工具 mock）的 golden case，80% 是按 trajectory 打分的真实 prompt，15% 由作者判断。trajectory 指的是 Agent 是否按正确的顺序用了正确的 Skill 和工具。

[

![图像](https://pbs.twimg.com/media/HX1_9UQaAAAol4z?format=png&name=medium)

](https://x.com/UberEng/article/2125008806249930999/media/2124995290575011840)

图 12：一套 eval suite 里的 prompt，以及我们测一个 Skill 改动的三种环境。

我们在三个地方跑 eval：Minion，我们的后台 Agent 平台；AES，我们的托管 Agent 沙箱；以及 devpods，我们的远程开发机。洁净室能抓住那些依赖作者笔记本的东西。就像每个说「在我机器上是好的」的开发者一样，强制一个远程环境找出了许多问题。有些 Skill 期望某些文件路径、缓存的文档，或者某些 OS 工具链才能工作。

在和非确定性 LLM 打交道时，eval 仍然是一半艺术一半科学。在我们的经验里，通过率在 70% 到 90% 之间的 eval，可能比通过 100% 的更有用。答案会变，裁判也会变。一个 100% 的通过率，可能意味着这个 eval 抓不到答案里有意义的变化。

判断一次 eval 运行是否通过，等于判断什么东西重要。措辞需要完全一致吗？什么可以在不改变意思的前提下变化？Agent 自己未必能稳定地做出这些区分。它们会盯住无关的细节，或者在答案其余部分都符合预期格式时漏掉一处严重的幻觉。

LLM-as-judge 在它有一套人工标注数据时效果最好。Skill 作者必须创建这些数据、从用户那里收集它们，并反复打分。这正是我们把 eval suite 分成 golden set、真实 prompt 和作者自建 case 的原因。

Trajectory eval 看的是 Agent 试图做什么以及为什么。它不看结果。Agent 是否按预期用了那些 MCP 或 flow？它有没有查那张表、读那份 Google Doc、查 context graph？它有没有检查自己的错误恢复指令？我们用结果分和 trajectory 分来评估对 Skill 和工作流的改动。

### 有时候少即是多：消融

我们在一个隔离的评测环境里，用同样的输入 prompt，测试把一些话、乃至整个 Skill 从工作流里移除。对于一个完整的 Skill，我们把真实 prompt 重放两次，一次带这个 Skill，一次不带，然后由一个盲测裁判挑出更好的答案。我们用真实 prompt 测了那些被重度使用的 Skill，试着带上它们、不带它们，以及只带这个 Skill 的一部分。随着模型变好，更多的话可能反而降低表现，所以我们也测从 Skill 里删词。

![](https://pbs.twimg.com/tweet_video_thumb/HX2AC7cakAARt0Y.jpg)

GIF

图 13：带这个 Skill 产出的答案在盲测对比中赢下的比例，带 95% 区间。阴影带是每个 Skill 的噪声带，也就是两次完全相同的运行之间会差多少。

在多数情况里，Skill 让会话更成功、成本更低。最大的收益来自那些给 Agent 提供了它本来不容易找到或理解的东西的 Skill，比如访问内部文档，或者一种跑数仓查询的方式。

## Skill 效率

Skill 让我们能度量一个任务的成本，于是我们把更多会话迁到使用 Skill 上。一个不用 Skill 的会话可能会乱试很多东西，找到错误的答案和错误的表，还会把工具的用法搞得一团糟。有了 Skill，得到正确答案、并且高效地得到它的概率都会上升。在我们对一个跑数仓查询的 Skill 做的消融测试里，不带这个 Skill 的会话多做了 13% 的工具调用，工具错误是六倍，耗时多 31%，而带这个 Skill 的答案赢下了 87% 的对比。

一个能改进答案的 Skill 也有成本。它的指令、它的工具调用以及它们的结果会进入 Agent 的上下文，而会话里之后的每一轮都要为这段上下文再付一次钱。我们度量每个 Skill 的成本，并用几根杠杆把这个成本降下来。

### 我们如何度量一个 Skill 的成本

Agent 会维护一个会话到目前为止花费的累计值，我们的遥测以周期性快照的形式上报这个累计值。当一个 Agent 调用一个 Skill，我们取调用之前上报的最后一个累计值和调用之后上报的第一个累计值，然后相减。差值就是那次调用的成本。我们把每个 Skill 每天的调用成本加起来，再除以调用次数，得到这个 Skill 每次调用的成本。

这个数字包含模型读这个 Skill、其后的那些轮次，以及这个窗口里任何其他工具调用的花费。我们用这个数字来看成本花到了哪里，以及比较一个 Skill 在改动前后的情况。

### 我们用来降低 Skill 成本的那些杠杆

一个中心团队盯所有最常用 Skill 的效率，而平台的主人像对待 UI 或软件的所有权那样对待 Skill 的所有权。他们为质量和效率设立 KPI。

-   能用代码就不用 LLM。那些从不变化的步骤放进脚本里跑，于是模型不用去读每一个工具定义和每一个结果。这就是下面要讲的 Code Mode。
    
-   把 Skill 放到一个更便宜模型上的 worker 里跑。这个 Skill 派发一个 subagent，由调用方选它的模型：查东西用小模型，关联结果用最能干的那个。大的工具结果留在 worker 的上下文里，只返回一个有界的摘要，于是后面的轮次不用再为它付钱。在一个前后对比里，一个 tracing Skill 每次调用的成本降了 46%。一个部署类 Skill 在第一周没有表现出下降，所以我们会在改动之后逐个度量每个 Skill。
    
-   在 Skill 加载时就跑脚本。当结果很小而且总是需要时，这个 Skill 在加载时就跑它的脚本，并把输出放进 prompt，这省掉了一次模型轮次。一个搜索 Skill 从四轮降到三轮，平均成本降了 32%。
    
-   把轮询挪出主会话。在我们花费最高的 20 个会话里，通知类轮次大约占了三分之一的开销。9 月我们把 pull request 监控 Skill 的轮询挪到了一个更便宜模型上的后台 Agent。
    

### Code Mode：能用代码时就别用 LLM

对于确定性的工作，代码比 LLM 更便宜、更容易测试、结果也更好。我们看到很多 token 花在了同样的工具调用上：跑一个查询然后读响应，读然后发一条 Slack® 消息，搜索远程代码，读然后发邮件。Agent 只想要结果，但它不得不通过 LLM 和它的上下文窗口把所有东西都加载并跑一遍，这又慢又贵。

LLM 客户端里 MCP 的默认安装方式让这件事更糟，因为它在每一次调用里都把每个工具的完整描述加载进来。工具超过 100 个时，这些定义在用户敲任何东西之前就吃掉了 50,000 到 70,000 个 token。

受 [Cloudflare 的 Code Mode](https://blog.cloudflare.com/code-mode/) 启发，我们把这类 flow 挪进了通过我们的网关调用工具的工具脚本里。在我们的配置下，这避免了预加载那些工具定义，而且 Agent 只读每个结果里它需要的那部分。这些脚本改善了我们最常用 flow 的成功率、延迟和成本。

这些 Code Mode Skill 变成了包，公司其余的 Skill 按名字引用它们，这让它们能依赖高质量实现来完成自己的 flow。我们还在 Skill 和 plugin 里封禁了会安装工具服务器的 .mcp.json 文件。

[

![图像](https://pbs.twimg.com/media/HX2AJTfboAEJidK?format=png&name=medium)

](https://x.com/UberEng/article/2125008806249930999/media/2124995496528027649)

图 14：一个安装好的工具服务器会把每个工具定义和每个结果都塞进上下文窗口。在 Code Mode 里，Skill 通过 aifx 和工具网关调用工具，结果写到一个文件。token 数是我们的估算。

## 持续改进，以及 Agent 给自己提 bug

一个 Skill 会因为一千种原因停止工作。一次模型升级改变了 Agent 读指令的方式，一个工具改了它的参数，或者一个 Agent harness 改了它运行 Skill 的方式。

Agent 知道一个 Skill、一个工具或一个 flow 什么时候不工作。当它挣扎着去完成被交代的事、并且已经花了一百个轮次和某个古怪的错误缠斗时，Agent 是有察觉的。它会看到一个帮助文本里列了、但工具却拒绝的参数，一个在出错时却退出码为 0 的命令，或者一个本该有匹配却什么都没返回的查询。

Agent 有时能找到一个绕过去的办法，但这么做会浪费一大堆 token 和宝贵的上下文。我们发现，加一个常驻可用的 Skill、让它把 Agent 看到的摩擦或 bug 记录下来，能让我们造出一个强大的改进飞轮。

### 问题发现

我们把每一份报告叫做一个 papercut。Agent 用 log-papercut（一个常驻 Skill）来提交它，所以每个 Agent 都能看到这个 Skill，并且不需要被要求就能提交报告。这改善了未来的会话，也改善了发生 bug 的那个会话本身，因为 Agent 知道事情有时就是会乱套，而且它应该识别出自己正在挣扎的时刻。它甚至能去查别人是怎么绕过那个问题的。

这份报告写明 Agent 试了什么、它期望什么、实际发生了什么，以及什么能修好它。所有报告都进一个仪表盘，按 Skill 分组。

[

![图像](https://pbs.twimg.com/media/HX2APJMbEAAWxd_?format=png&name=medium)

](https://x.com/UberEng/article/2125008806249930999/media/2124995596843159552)

图 15：一个 Agent 在 10 月提交的 papercut，做了删减。这些字段让我们能把相互匹配的报告归到一起，而这份报告告诉主人该修什么。

### 问题解决

一个 papercut 会被分组、分诊、分析根因、修复、评测，然后批准。一旦修法上了线，它会被度量并在关单之前检查是否出现回归。

![](https://pbs.twimg.com/tweet_video_thumb/HX2AUf2aMAAdGHo.jpg)

GIF

图 16：papercut 循环。一个人在标出的两步处动手。

Agent 在仅仅三个月里提交了几千个 papercut。几百个已经被修好，这些修法改善了工作流，并让它们在 token 上高效得多。下面是一些有意思的修法：

-   那个 pull request Skill 把 commit message 写进一个共享的临时文件，于是两个并发的会话互相改掉了对方的 pull request。
    
-   一个部署 Skill 让 Agent 传 epoch 秒，而 API 期望的是毫秒。
    
-   一个配置查询 Skill 在请求的 key 不存在时返回了另一个属性，而且不报错。
    
-   一个 pull request Skill 在一个根本没有 CI 检查的仓库上等 CI 检查，并重复同一个 404 直到超时。
    

### 人类信号

独立于 Agent 自己怎么想，我们有人类评分员在 Agent 会话上打分。在 Fawkes（Uber 的自动化软件维护工厂）里，我们有会开 pull request 的代码维护 Skill。如果一个 pull request 得到了评论和迭代，或者没有被接受，我们就用这些信号来改进创建它的那些 Skill。那些被 block 的 pull request 会变成 eval set 的一部分。我们在许多领域和许多 Agent 平台上都用这套模式。

## 结论

Skill 把话语变成了动作和结果。随着使用量增长和模型变好，我们的重心从写 Skill 转向 Skill 的质量和评测。那个尚未解决的问题，是评测那些很少运行、却事关重大、而且难以评判的工作流。在投入的过程中，我们正在试验 trajectory 和 trace 分析、结构化的人工标注，以及 Skill 路由。

## TL;DR

-   一个格式、一个仓库，服务所有 Agent。同一个 Skill 能在笔记本上的 Claude Code™、OpenAI Codex™、OpenCode™ 和 SpaceXSI Cursor® 里运行，也能在我们所有托管的 Agent 里运行。我们的命令行工具 aifx 为每个 Agent 平面提供身份、Skill 分发和 MCP 连接。
    
-   Skill 是给每个人的，不只是工程师。工程师用它们做所有事，比如根因分析和实验读出。其他团队用它们取指标、准备供评审的文档草稿，以及帮客户经理回答商家的支持问题。
    
-   先写 spec。一份 spec.md 记录一个 Skill 必须产出什么，以及它支持哪些 Agent 和模型。Skill Workshop（我们的写作工具）从它编译出 SKILL.md 和测试 prompt，于是当模型和 Agent 变化时 Skill 继续有效。
    
-   有时候少即是多。我们把真实 prompt 带 Skill 和不带 Skill 各重放一遍，由一个盲测裁判挑出更好的答案。随着模型变好，有些 Skill 需要修改或退役。
    
-   从 trace 里改进 Skill。作者读自己会话里一个 Skill 的真实运行是在哪里出错的，并把每个失败变成一个测试用例。
    
-   Agent 给自己提 bug。当一个 Agent 撞上一个坏掉的参数、一份错误的文档或一个静默的错误，它会提交一份叫做 papercut 的结构化报告，而一位主人会收到它。
    

## 接下来做什么？

下面是我们接下来在做的事：

-   对 Skill 做 A/B 测试。我们想对 Skill 里的内容做 A/B 测试，以便在大规模上评估它们。这能让我们对重要的 Skill 做灰度改动。
    
-   按模型编译 Skill。随着各模型在 prompting 指南和建议上发生漂移，我们发现 SKILL.md 文件不同的措辞和长度，在不同的模型家族里效果不同。
    
-   收集并处理 Skill 运行的 trace。我们会按 eval 给会话建索引，记录用户想做什么、发生了什么、有没有撞上麻烦，以及是否成功。我们会问我们能做些什么来改进，以及哪些东西运行得非常好、值得分享给更多会话。
    
-   Skill 推荐。我们会告诉用户他们应该用哪些 Skill。
    
-   一个任务路由器。对于用户想做的任何事，他们可以只问一个地方，由它路由到正确的 Agent、Skill 和上下文。
    

## 致谢

这项工作横跨 AIFX、Developer Platform、Michelangelo、uReview、Fawkes、Minion、Cortana、Agentic XP 和 Conan AI 团队，以及 Uber 内部成百上千在市场里编写和维护 Skill 的工程师。

封面图归属：图片由 ChatGPT 生成

Anthropic® 是 Anthropic PBC 的注册商标。Claude Code™ 和 Claude® 是 Anthropic, PBC 的商标。

Cloudflare® 是 Cloudflare, Inc. 的注册商标。

Cursor® 是 Anysphere, Inc. 的注册商标。

Git 和 Git 标志是 Software Freedom Conservancy, Inc.（Git 项目的公司总部）在美国和/或其他国家/地区的注册商标或商标。

Linear 是 Linear Orbit, Inc. 的注册商标。

OpenCode™ 是 Anomaly Innovations, Inc. 的商标。

OpenAI®、OpenAI Codex™ 及其标志是 OpenAI® 的注册商标。

Slack® 是 Slack Technologies, Inc. 的注册商标和服务标志。

所有其他产品名称、标志和品牌均为其各自所有者的财产。

## 参考资料

1.  Shyam Sankar，接受 Ben Thompson 采访，Stratechery，2026 年 10 月 29 日。
    

## 作者

-   [Andrew Mager](https://x.com/Mager)：Mager 是 Uber Frontier Tech Labs 的 Staff Engineer。他构建 Software Factory Playbook 和 Uber 的 Skills 平台，帮助产品团队用 spec 驱动、Agent 运行的开发方式更快交付。
    
-   [Jason Varbedian](https://x.com/JasonVarbedian)：Jason Varbedian 是 Uber Mobility Applied AI 的一名工程师，做 agentic 工作流、eval，以及以 agentic 的方式交付产品。
    
-   [Uday Kiran Medisetty](https://x.com/udaykiran)：Uday Kiran Medisetty 是 Uber 的 VP、Distinguished Engineer，在那里他主导工程效能方面的举措（agentic 编码、AI 调试、代码评审和大规模重构）。他还共同领导全公司的工程社区，塑造 Uber 的架构、文化和标准。
