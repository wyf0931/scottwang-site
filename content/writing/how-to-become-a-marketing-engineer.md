---
title: "如何成为营销工程师"
description: "营销工程师构建营销背后的系统。这篇文章讲如何把你的知识、数据和 agent 连接成工作流，去研究市场、规划活动并实际执行。"
date: "2026-09-10"
type: "writing"
kind: "essay"
canonical: "https://x.com/shannholmberg/status/2098004743536750869"
tags:
  - AI
  - Agent
  - 营销
  - 工作流
  - 翻译
series: "x-essays"
draft: false
summary: "结论先行：营销工程师构建的是营销背后的系统——把知识、数据和 agent 连成工作流。作者给出完整搭法：按垂直领域组织工作区、连接工具与 API、分内外部知识层、建数据仓库，再用 /goal 循环、ticket 与定时任务把研究、规划和生产串成一条链。"
outline:
  - "定义：营销工程师构建能做营销工作的系统"
  - "组合：产品营销、内容、增长、数据与工程各借一点"
  - "起步：从你已经了解的工作开始，不必覆盖所有垂直领域"
  - "术语：model、harness、ADE，配置比 prompt 更重要"
  - "工作区：按垂直领域分文件夹，共享知识放在旁边"
  - "连接：从工作流要做什么出发选 API，凭证放 .env"
  - "知识层：内部上下文接外部上下文，发现要带来源与日期"
  - "数据层：仓库、脚本与 ID 连接，别过度自信地归因"
  - "第一个工作流：先规划、带输入运行，再把步骤存成可复用"
  - "循环与定时任务：先定义「完成」，再设预算与重试上限"
  - "bot：把定义清楚的作业交给 Slack 里的专职 agent"
  - "起步清单：挑一个已有截止日期的任务，先跑起来"
---

> 原文：[How to Become a Marketing Engineer](https://x.com/shannholmberg/status/2098004743536750869)
> 作者：Shann³（[@shannholmberg](https://x.com/shannholmberg)）　|　发布于 2026 年 9 月 10 日

点击 [订阅](https://x.com/shannholmberg) 到 shannholmberg

[

![图像](https://pbs.twimg.com/media/HRyvL3NWMAAMqll?format=jpg&name=medium)

](https://x.com/shannholmberg/article/2098004743536750869/media/2097744144781160448)

# 如何成为营销工程师

营销工程师构建营销背后的系统。学习如何把你的知识、数据和 agent 连接成工作流，去研究市场、规划活动并实际执行。

我开始把更多的营销工作带进 agent 工作区：

研究市场、规划活动、撰写内容以及搭建落地页。

在这些项目里，agent 需要大量相同的信息。我们在瞄准谁、我们在卖什么、我们以前试过什么，以及结果告诉了我们什么。

这意味着要把我们的知识和数据连接起来，为不同的营销任务构建工作流，并弄清楚 agent 在哪些地方需要我的输入。

随着时间推移，我能把活动中更多的环节连接起来：研究喂给 brief，brief 指导生产，结果再告诉我们接下来尝试什么。

这就是我处理营销工程的方式。这篇文章讲如何构建这些系统，从你自己工作负载里的一个任务开始。

[

![图像](https://pbs.twimg.com/media/HR2ROXFW4AkShAj?format=jpg&name=large)

](https://x.com/shannholmberg/article/2098004743536750869/media/2097992677325201417)

## 什么是营销工程师？

营销工程师构建能做营销工作的系统，使用的是 agent、连接起来的数据以及来自业务的上下文。

它可以是一个内容系统，用你的客户研究、offer 和 voice guide 去研究选题、发展活动角度并创建素材。

你在发布前审阅这些工作。连接起来的工作流随后跟踪表现，并把结果保存回你的知识数据库，随时可以为下一次活动提供信息。

你的营销知识塑造了这个系统如何运作。

你决定 agent 需要知道什么、它们应该使用哪些来源、如何检查它们的输出，以及工作在哪些地方需要你的输入。

拿一次发布活动来说。目标是研究你所在 niche 里的 20 次发布，并利用这些发现来发展你自己的活动。

一个研究工作流去收集发布帖、offer、落地页和可获得的性能数据。你的标准指导哪些公司相关、agent 应该调查什么，并附上把证据与假设分开的指示。

这项研究与你自己的上下文结合在一起：受众、产品、定位、预算以及以往活动的结果。

agent 随后可以建议活动角度，并解释它们是基于什么得出的。在你审阅方向并给出反馈之后，连接起来的工作流帮助产出获批的活动。

如果这些建议很泛泛，那就有东西需要调查。是研究太宽泛了？是有用的客户上下文缺失了？还是指示里漏掉了一个重要约束？

改进这些输入和指示，也是构建系统的一部分。

这个角色把营销和工程两边的技能结合在一起：

| 借鉴自 | 它如何帮你构建 |
|--------|----------------|
| 产品营销 | 给 agent 提供它们需要的客户、定位和 offer 上下文 |
| 内容与创意 | 定义 voice、提供示例并审阅产出的素材 |
| 增长与效果 | 围绕活动测试和可衡量的结果构建工作流 |
| 营销运维与自动化 | 连接工具并定义工作如何在它们之间流转 |
| 数据分析 | 给 agent 可靠的数据并检查它们对结果的解读 |
| 工程 | 连接 API、与 agent 一起写代码并测试工作流 |

你不需要覆盖每一个营销垂直领域。

**从你已经了解的工作开始。**

如果你懂内容营销，就从那里开始。那段经验帮你挑选有用的来源、给 agent 更好的方向，并识别草稿什么时候没抓住重点。

围绕你工作负载里的一个任务构建工作流，去使用它，并根据反馈回来的东西改进上下文和指示。

如何成为营销工程师，这个角色正在变化，人们叫它营销工程师、GTM 工程师、增长工程师，都是同一个意思。我们不再依赖那种一次只用一条聊天消息去 prompt 的工具，而是在转向构建自定义 agent 和编排。我做了这个

![图像](https://pbs.twimg.com/media/HLqpoZNaIAATRuR?format=jpg&name=medium)

## 开始直接与 Agent 一起工作

我大约 70% 的营销工作是在一个 Agent Development Environment（ADE）里完成的。我的主工作区是 Orca。

研究、活动规划、生产素材、运行 subagent 以及审阅它们返回的东西，都在这里发生。

在我们继续之前，有三个术语值得理解：

| 术语 | 它是什么意思 |
|------|--------------|
| model | 你为一个任务选择的 AI，比如研究、规划或写作 |
| harness | 围绕模型的软件，给它访问文件、工具和代码执行的能力，并控制它能做什么 |
| ADE | Agent Development Environment：你直接与 agent 一起工作、审阅它们的动作并引导工作的界面 |

[

![图像](https://pbs.twimg.com/media/HRzBJ8caYAAqnLB?format=jpg&name=medium)

](https://x.com/shannholmberg/article/2098004743536750869/media/2097763903036088320)

**配置很重要**

对于一次活动，我希望 agent 能读取项目文件、用相关来源做研究，并把它们的发现保存在我能审阅的地方。

从那里，我们可以一起推进计划、创建素材并检查输出。我可以给出反馈、改变方向，或者在其他任务上运行别的 agent。

brief、研究和输出都留在工作区里，这样随着活动推进我们可以回头引用它们。

这包括真正上线的生产工作。我不只是用 ADE 做原型。

我也会用像 Hermes 这样的自主 agent 做原型，尽管开放式的工作会烧掉更多 token。通常给它们一些具体的东西去执行，我能获得更多价值。

我们稍后会讲那些 bot，包括在 Slack 里直接支持团队的 agent。

首先，让我们看看如何组织营销工作区。

我的 AI 技术栈总结：1. [@orca_build](https://x.com/orca_build) — 与多个 agent 协作的主 ADE 2. [@bot](https://x.com/bot) — 营销 agent 自主工作者 3. [@paper](https://x.com/paper) — 设计、前端、视觉 mood board 4. [@herdrdev](https://x.com/herdrdev) — 终端里的 ADE 5. [@cursor_ai](https://x.com/cursor_ai) — 前端以及访问 Grok Bot 6. [@WisprFlow](https://x.com/WisprFlow) — 转录我的

![图像](https://pbs.twimg.com/media/HRHiWsoaAAAtrK6?format=jpg&name=medium)

引用

![图像](https://pbs.twimg.com/media/HRCJqNXagAABsDD?format=jpg&name=medium)

my AI stack has changed over the past months x.com/shannholmberg/…

## 构建你的营销 Agent 工作区

每个项目都需要一个地方来保存它的上下文、运行它的工作流并存储它产出的东西。

我按营销垂直领域来组织。内容有它自己的区域，SEO 有另一个，以此类推。共享知识放在它们旁边，这样每个垂直领域都能使用同样的公司信息。

一个基础配置可以是这样的：

```markdown
marketing/
├── shared-knowledge/
├── content/
│   ├── knowledge/
│   ├── work/
│   ├── workflows/
│   ├── skills/
│   ├── agents/
│   ├── scripts-and-code/
│   ├── outputs/
│   └── results-and-learnings/
├── seo-aeo/
├── outbound/
├── paid-and-creative/
└── lifecycle-and-cro/
```

**从一个垂直领域开始。**

在做出任何有用的事情之前，没必要把这一切都先建好。如果你在构建一个内容工作流，就从 content 文件夹开始，加上它需要的东西。

| 区域 | 这里放什么 |
|------|------------|
| shared knowledge | 跨垂直领域使用的公司信息：产品、受众、定位和品牌指南 |
| vertical knowledge | 相关的研究、示例和指导，比如 voice guide 或 SEO 研究 |
| work | 进行中的活动、brief、计划和工作成果 |
| workflows | 把一个任务从它的输入带到完成输出的步骤和连接 |
| skills、agents 与 code | 那些工作流使用的可复用指示、agent 定义和脚本 |
| outputs | 产出的素材和交付物 |
| results & learnings | 表现报告、反馈以及值得再次使用的发现 |

对于一次发布活动，content 工作流可能会从 shared knowledge 读取 offer，从 content knowledge 读取 voice guide，从进行中的活动文件夹读取 brief。

研究和草稿被保存进那个活动的 work 区域。获批的素材进入 outputs。发布之后，表现数据和你的审阅进入 results and learnings。

光有文件夹名字不会告诉 agent 该如何工作。

加一个简短的 Markdown 文件，说明在哪里找东西、该使用哪些来源，以及把输出保存在哪里。之后单个工作流就可以引用它们需要的文件。

```markdown
SHARED KNOWLEDGE          CAMPAIGN CONTEXT
audience + offer         brief + research
        │                       │
        └───────────┬───────────┘
                    ↓
              WORKFLOW RUN
                    ↓
             drafts + review
                    ↓
            approved deliverables
                    ↓
             campaign results
                    ↓
          findings + your feedback
                    ↓
        context for the next campaign
```

我们会在后面深入 skills、agents 和 workflows。现在，目标是给你的第一个项目一个你和你 agent 都能用的配置。

文件夹给工作一个容身之处。接下来，我们需要连接工作流将要使用的工具和数据。

## 连接你的工具和数据

为了让我的 content 工作流正常运作，它需要访问 X 和 Typefully。

X 连接让它能检索帖子以及可获得的性能数据，用于研究和分析。Typefully 连接让它能创建草稿，我可以在那里审阅、编辑并排期它们。

这些连接使用 API，即一种软件向另一个工具请求信息或采取行动的方式。

从这个工作流需要做的事情开始：

| 连接 | 它让什么成为可能 |
|------|------------------|
| X API | 研究帖子并检索可获得的性能数据 |
| Typefully API | 创建草稿并排期获批的内容 |
| 研究工具与 skills | 调查你自己账号之外的话题、竞争对手和对话 |
| 你的数据仓库 | 查询你跨营销来源收集的数据 |

每个 API 连接都需要一个集成或脚本来处理请求。agent 需要说明何时使用它以及它能做什么的指示。

[

![图像](https://pbs.twimg.com/media/HR2SO-JWEAQnNxl?format=jpg&name=medium)

](https://x.com/shannholmberg/article/2098004743536750869/media/2097993787322535940)

**你不必自己构建每一个连接。**

我也用 /last30days 来了解围绕某个话题近期的对话和动态。

它结合跨来源的研究，比如 X、Reddit、YouTube 和网络，底层使用 API 和工具。可获得的来源取决于你的配置和凭证。

[skill 文档](https://github.com/mvanhorn/last30days-skill)

对于一次内容活动，我可能会用它来调查过去一个月我们 niche 里的人一直在讨论什么。哪些问题反复出现？人们对什么感到沮丧？哪些话题正在获得关注？

有用的发现会被保存进活动的 research 文件，与我们的客户知识和以往结果放在一起。

这个 skill 提供研究流程，它的连接提供对来源的访问。我们仍然需要检查这些发现，并判断哪些相关。

### API key 放在哪里？

有些连接需要 API key 或另一种形式的认证。

在本地配置中，凭证可以从一个 .env 文件加载，即你的脚本会读取的一个配置文件。保持它被排除在 Git 之外，也不要放进共享文件夹。不要把 key 放进 prompt、活动 brief 或知识文件里。

工作区指示可以在不包含凭证的情况下说明如何使用一个集成。

如何让你的公司为 AI 工作流做好准备（附清单）：结构化数据、干净的 SOP、模板、映射好的数据流、一个跟踪每个工具和订阅的地方。公司里最不令人兴奋的工作，却恰恰是挡住它 AI 的东西。大多数团队学到这条规则

![图像](https://pbs.twimg.com/media/HLXpao8bYAAAdBl?format=jpg&name=medium)

引用

![图像](https://pbs.twimg.com/media/HJrtxPMawAARtso?format=jpg&name=360x360)

every founder wants to build the AI operating system for their company. a dashboard, orchestrator, autonomous agent fleet that handles everything. here's what they haven't thought about that they need first, the boring layer most of those projects fall apart at the same point.

访问也需要限制。

研究帖子需要读取数据的权限。创建草稿和发布它是两个不同的动作。

对于我的 content 工作流，我希望在任何东西上线之前先审阅草稿。这个审批步骤需要成为工作流的一部分，并在工具支持的地方限制发布权限。

从测试一个小任务开始：检索几个帖子或创建一个草稿。在把它连接到活动的其余部分之前，先确认它奏效了。

稍后我们会讲来自这些来源的数据如何被收集、更新并存储进你的营销数据层。

## 构建你的知识层

一个工作流需要理解受众、offer、你想达成什么，以及已经被尝试过的东西。

我把那份上下文分成内部知识和外部知识。

| 内部上下文 | 外部上下文 |
|------------|------------|
| 产品细节、offer 和定位 | 竞争对手的产品、offer 和活动 |
| 客户通话、CRM 笔记和支持对话 | 公开讨论、评论和客户问题 |
| 你的专业知识、示例以及规划期间的输入 | 行业研究和市场动态 |
| 以往活动、仓库数据和结果 | 搜索需求和关键词研究 |

**把业务知道的东西与外面正在发生的事情连接起来。**

比如说你在规划一次活动。

客户通话可能会揭示买家在购买前反复问的一个问题。外部研究可以调查人们如何讨论那个问题、他们搜索什么，以及竞争对手如何处理它。

把那些发现与你的产品信息和以往活动结果结合起来，agent 就有了有用的材料来发展活动角度。

[

![图像](https://pbs.twimg.com/media/HR2TTbuWQAQpAis?format=jpg&name=medium)

](https://x.com/shannholmberg/article/2098004743536750869/media/2097994963493470212)

![文章封面图片](https://pbs.twimg.com/media/HPHwCVUXgAABJzh?format=jpg&name=medium)

文章

Loop, Graph, Harness Engineering Explained (Marketing Edition)

I'm going to show you exactly how marketers are turning into engineers by mastering loops, graphs, harnesses and context. every week there is a new kind of "engineering" going around, prompt, then...

这个工作流需要说明调查什么、使用哪些来源，以及把发现保存在哪里的指示。/last30days 可以支持对话研究；一个搜索数据 API 可以提供关键词数据。

**你的专业知识也需要进入这份上下文。**

拿一次付费活动来说。一个 agent 可以研究竞争对手广告并建议创意方向，但它也需要你的 offer、客户异议、过去的测试结果，以及你真正能够支持的 claims。

你在规划期间的输入在这里很重要。一条解释为什么以往一次活动吸引了错误买家的语音备忘，能帮助塑造下一份 brief。

在审阅新的广告概念时，把你反馈背后的理由保存下来。"这个承诺了我们产品做不到的结果"会给下一次运行一些具体的东西去检查。

一个基础的知识配置可以是这样的：

```markdown
shared-knowledge/
├── audience.md
├── product-and-offer.md
└── positioning.md

paid-and-creative/knowledge/
├── customer-objections.md
├── approved-claims.md
└── creative-test-learnings.md
```

.md 文件是你和你的 agent 都能读取和编辑的纯文本文档。

竞争对手广告和落地页提供外部上下文。客户知识、活动结果和你的反馈提供内部上下文。

工作流把相关材料带进创意 brief。表现数字可以留在仓库里，知识文件里的发现指向支撑它们的数据。

把特定活动的研究与它的活动放在一起。当某些发现在这个项目之外也相关时，把有用、可复用的发现移进 shared 或 vertical 知识文件。

```markdown
┌───────────────────────────────────────────────┐
│ RESEARCH                                      │
│ Save the finding, source and date.            │
│ Label unverified claims.                      │
└───────────────────────┬───────────────────────┘
                        │
                        ▼
┌───────────────────────────────────────────────┐
│ YOUR REVIEW                                   │
│ Check the evidence and campaign relevance.    │
│ Record your decision and its reason.          │
└───────────────────────┬───────────────────────┘
                        │
            ┌───────────┴─────────────┐
            ▼                         ▼
┌───────────────────────┐ ┌───────────────────────┐
│ CAMPAIGN KNOWLEDGE     │ │ SHARED KNOWLEDGE       │
│ Findings for this     │ │ Reviewed findings     │
│ campaign.             │ │ useful across         │
│                       │ │ campaigns.            │
└───────────────────────┘ └───────────────────────┘
```

每个工作流都应该引用它需要的材料。一个研究 agent 可能需要受众、offer 和 research brief。生产 agent 还需要获批的方向、campaign book 和示例。

研究要附带来源和日期，并给尚未核实的假设或想法打上标签。agent 需要能区分一个获批的定位决策，和某个人在会议上的一个提议。

如何把 GTM 活动上下文组织成知识图谱：我已经把活动上下文存在知识图谱里大约一年了（链接式笔记，每条笔记一个事实，相关笔记之间互相链接）。一个 agent 的输出和你给它们的上下文一样好。如果 offer、ICP

![图像](https://pbs.twimg.com/media/HQeVYQlaUAAVULU?format=jpg&name=medium)

引用

![图像](https://pbs.twimg.com/media/HQFw4fvbMAAb2QD?format=jpg&name=240x240)

how to build and organize an Obsidian vault for GTM (go from $0 to $10k MRR): 1. research before notes i run a deep research pass per topic (competitors, buyers, channels, pricing) with a swarm of agents that search, fetch and verify, and every claim comes back as a receipt with x.com/EXM7777/status…

## 构建你的营销数据层

比如说你在用 agent 规划下一轮广告创意。

它们需要知道上一轮发生了什么。哪些广告带来了访客、哪些访客转化了，以及那些转化是否变成了客户。

这些信息常常分散在不同的工具里：

| 来源 | 它能贡献什么 |
|------|--------------|
| 广告平台 | 活动、广告、花费、曝光和点击 |
| 网站分析 | 访问、落地页活动和被跟踪的转化 |
| CRM | 线索质量、销售结果和收入 |
| 实验记录 | 被测试的受众、offer 和创意角度 |

一个数据仓库把这些记录带到一个地方，你的工作流可以在那里查询它们。它可以从一个小数据库起步。

一个脚本可以抓取并存储活动数据。一个 agent 可以使用那些数据去调查表现并起草建议。

```text
┌────────────────────────┐    ┌────────────────────────┐    ┌────────────────────────┐    ┌────────────────────────┐    ┌────────────────────────┐
│ CHANNEL DATA           │    │ SCRIPT                 │    │ WAREHOUSE              │    │ AGENT ANALYSIS         │    │ YOUR REVIEW            │
│                        │    │                        │    │                        │    │                        │    │                        │
│ ads, analytics + CRM   ├───▶│ fetch + check records  ├───▶│ linked campaign data   ├───▶│ read data + context    ├───▶│ check the evidence     │
│ activity + results     │    │ update stored data     │    │ queryable history      │    │ propose next tests     │    │ choose the next tests  │
│                        │    │                        │    │                        │    │                        │    │                        │
└────────────┬───────────┘    └────────────────────────┘    └────────────────────────┘    └────────────────────────┘    └────────────┬───────────┘
             ▲                                                                                                                       │
             │                                                                                                                       │
             │                                                                                                                       ▼
┌────────────┴───────────┐                                  ┌────────────────────────┐                                  ┌────────────┴───────────┐
│ CAMPAIGN EXECUTION     │                                  │ NEXT CAMPAIGN BRIEF    │                                  │ SAVE                   │
│                        │                                  │                        │                                  │                        │
│ run approved tests     ◀──────────────────────────────────┤ use saved findings     ◀──────────────────────────────────┤ record decisions       │
│ generate new results   │                                  │ plan + approve tests   │                                  │ link the evidence      │
│                        │                                  │                        │                                  │                        │
└────────────────────────┘                                  └────────────────────────┘                                  └────────────────────────┘
```

**一个 API 连接不会自己保持数据更新**

脚本或集成需要收集新记录并刷新已有的记录。周期性任务可以按计划运行这些更新，常常使用 cron job，即在设定时间启动一个任务。

```markdown
AD PLATFORM + WEBSITE ANALYTICS + CRM
                    ↓
        scheduled collection and updates
                    ↓
              DATA WAREHOUSE
                    ↓
       campaign analysis and creative briefs
```

这些记录也需要一种方式彼此连接。

活动和广告 ID 标识跑过什么。链接上的跟踪参数帮助识别网站访问来自哪里。当这些信息一路带到 CRM，你就能把线索和销售连回活动。

这些连接不会总是完整的。工作流应该标出缺失的跟踪或不可得的数据，而不是自信地把每一笔销售都归因上去。

**从一个你想被回答的问题开始。**

> 上个月哪些创意角度带来了合格线索，我们接下来该测试什么？

回答那个问题需要的远不止点击数。工作流需要活动花费、线索结果，以及每条广告测试了哪个角度的记录。

把这些记录连接起来后，一个 agent 可以比较结果，并利用活动 brief 和客户上下文准备建议。

你的审阅可能会补充一些数字解释不了的东西：销售跟进得太晚、offer 中途变了，或者某条广告做出了一个承诺，吸引了错误的买家。

把这些发现与活动放在一起保存，并附上对支撑数据的引用。下一个规划工作流可以同时利用这些结果和你对它们的解释。

## 构建你的第一个工作流

挑一个你已经做得足够频繁、因而能识别出好结果的任务。

对于付费活动，那可能是把客户研究和以往活动结果变成下一轮创意的 brief。

这已经足够作为一个第一个工作流了。发布广告和调整预算可以以后再来。

**在你运行它之前先规划它。**

我通常先用一个转录工具，花 5 到 10 分钟把我需要的东西讲一遍。

目标、活动上下文、我已经试过什么、我拿不准什么。它不需要说得很整齐。规划会议就是干这个用的。

然后我和一个 agent 一起把它过一遍，使用 [Matt Pocock 的](https://x.com/mattpocockuk) planning skills 来质询 brief 并把计划铺开。

这就是我花时间回答问题并补充上下文的地方。如果 agent 问什么才算一个合格线索，答案会影响它该使用哪些活动结果。如果我们还没就 offer 达成一致，我们就还没准备好围绕它生成创意。

计划应该把几件事说清楚：

[

![图像](https://pbs.twimg.com/media/HR2URAWXQAEmMRa?format=jpg&name=medium)

](https://x.com/shannholmberg/article/2098004743536750869/media/2097996021297004545)

一旦计划和上下文文件准备好了，你可以从这里开始：

```md
/goal prepare a creative brief for the next round of paid ads.

use audience.md, approved-claims.md, campaign-book/
and previous-test-results.md as context.

research and propose 3 angles. explain who each angle is for,
what informed it and how it differs from previous tests.
link the supporting sources and flag assumptions.

check each angle against the audience and approved claims.
save the brief to creative-brief.md in the campaign folder.

stop when the brief is ready for my review.
do not produce or publish ads. ask if required context is missing.
```

营销工程师如何用 AI 同时推进好几个细节繁多的项目：核心思路是使用 /goal 循环。我通常同时有大约 3 个大型项目循环在跑。根据它们需要多少判断力，我可以让 2 到 10 个并行推进

![图像](https://pbs.twimg.com/media/HQ_mRdVbMAA6J3R?format=jpg&name=medium)

**先带着你的输入运行它**

让 agent 把计划过一遍，边做边把研究和决策保存下来。

审阅返回的东西。如果竞争对手研究不相关，在它喂给 brief 之前先修正筛选标准。如果提出的角度忽略了一个客户异议，检查那条信息是否可得，以及指示有没有要求 agent 使用它。

随着流程成型，把步骤保存成一个可复用的工作流。指向它需要的文件、工具和检查，并明确哪些输入会在不同活动之间变化。

第一个版本会需要调整。在一次活动上使用它，保留那些改善结果的改动，再在下一份 brief 上测试它。

## 把工作流跨活动连接起来

我把 content 系统的一个早期版本过度构建了。本质上是三个生产步骤加一个反馈循环的东西，我用了四个 agent。改进喂给写手的上下文，比增加 agent 更重要。

你可以预先规划整场活动。围绕它需要产出的东西构建工作流，然后决定哪些地方由独立的 agent 来帮忙。

下面这个多渠道示例展示了这些工作流如何连接。你不需要在起步前就为每个垂直领域都配一个 bot。

比如说你要发布一个产品。这场活动需要落地页、付费创意、发布内容、邮件序列和 outbound。

每个垂直领域有它自己的工作流，但它们都需要基于同样的 offer、受众和发布计划来工作。

**一起规划活动，并顺着垂直领域构建**

我会先用 Matt 的 skills 开一个活动规划会议，把目标、研究、渠道、交付物，以及需要我输入的决策都过一遍。

如何用 [@mattpocockuk](https://x.com/mattpocockuk) 的 wayfinder skill 规划一整场营销活动：wayfinder 是一个 claude code skill（或其他 harness，codex…），用于规划对一次会话来说太大的工作。Matt 是为工程构建它的，而它同样适合活动规划。思路是：在一个大型

![图像](https://pbs.twimg.com/media/HPhuV-waoAAJ26-?format=jpg&name=medium)

结果会变成一份共享的活动 brief。每个垂直领域拿到一份更具体的 brief，并引用它。

```markdown
campaign/
├── brief.md              ← audience, offer, goal
├── campaign-book/        ← approved visual direction
├── research/             ← shared across channels
├── tickets/              ← tasks and dependencies
├── landing-page/
├── paid/
├── email/
└── results/              ← informs the next campaign
```

**给活动一个共享的视觉参考。**

对于一场特定的活动，我喜欢用 Paper 或 Figma 创建一个视觉 moodboard 和 campaign book，让每个垂直领域都能引用。

[

![图像](https://pbs.twimg.com/media/HR2VBMuakAEZOkB?format=jpg&name=medium)

](https://x.com/shannholmberg/article/2098004743536750869/media/2097996849252831233)

moodboard 帮助探索方向：图像、字体、颜色和版式。campaign book 记录我们获批的东西，附上广告、落地页、社交帖子和邮件的示例。

连接好合适的工具后，agent 可以利用那个方向用代码构建版式和视觉素材，然后在各种格式和渠道上产出变体。我可以审阅设计、给出反馈，并让那些改动应用到整套素材上。

同一份 book 为图像生成模型提供参考。对于产品图，那可能包括获批的产品图片、光线、背景和构图，外加关于什么必须保持准确的指示。

生成的图像随后可以被放进代码版式里，产出活动素材。

```markdown
APPROVED CAMPAIGN BOOK
references + layouts + product images
                 │
         ┌───────┴────────┐
         ↓                ↓
    coded layouts    image generation
    page / ad / email  product / scene
         │                │
         └───────┬────────┘
                 ↓
        assembled campaign designs
                 ↓
         your visual review
                 ↓
          approved variations
```

一旦我们有了一个方向和能用的模板，就可以产出更多变体，而不必为每个素材从头写 brief。输出仍然需要审阅，尤其是产品细节、文字，以及与获批设计的一致性。

| 垂直领域 | 它的工作流产出的东西 | 它需要的上下文 |
|----------|----------------------|----------------|
| 落地页 / CRO | 页面文案、页面搭建和跟踪配置 | offer、受众、获批的 claims 和转化目标 |
| 付费与创意 | 广告概念、素材和测试计划 | 活动信息、预算、以往测试和落地页 |
| 内容 | 发布帖和配套素材 | 活动角度、产品细节和渠道示例 |
| lifecycle / 邮件 | 发布和跟进序列 | offer、受众分段、时机和注册事件 |
| outbound | 潜客研究和外联草稿 | 账户标准、买入信号和获批的信息 |

研究可以服务多个工作流。客户异议可能同时为落地页、广告概念和邮件序列提供信息。

把那项研究在活动文件夹里保存一次，让相关的工作流去引用它。它们的输出可以留在各自垂直领域的 work 区域里，并从活动计划链接过去。

**什么可以并行运行？**

竞争对手研究、以往活动的复盘和潜客研究可以同时进行。

最终文案需要一个达成一致的 offer。广告需要一个目的地。跟进邮件需要与用户实际注册的内容相符。

[

![图像](https://pbs.twimg.com/media/HR2F1IZaYAAk2Wm?format=jpg&name=large)

](https://x.com/shannholmberg/article/2098004743536750869/media/2097980149258149888)

**用 ticket 跟踪活动**

在规划期间，我们把活动拆成 agent 可以逐一推进的 ticket。

每个 ticket 描述交付物、引用相关上下文，并列出在它准备好被审阅之前所需的检查。它还记录依赖关系、由谁或哪个 agent 处理，并链接到输出。

| ticket | 依赖 | 状态 |
|--------|------|------|
| 确认活动 offer | 客户和竞争对手研究 | 需要我的输入 |
| 搭建落地页 | 获批的 offer 和 campaign book | 等待 |
| 产出付费创意 | 获批的 offer 和 campaign book | 等待 |
| 检查广告与页面的一致性 | 落地页和付费创意 | 等待 |

一个生产 ticket 可以是这样的：

```md
# produce the paid creative set

assigned to: paid creative agent
status: waiting for approval of the offer and campaign book

## before starting
confirm the offer and campaign book are approved.
use creative-brief.md for the angles, formats and deliverables.
use approved-claims.md for what the ads can promise.

## produce
- editable designs following the campaign book
- exports in each format specified in the brief
- a review report linking each ad to its angle and checks

## ready for my review when
- [ ] every deliverable in the brief is accounted for
- [ ] claims match approved-claims.md
- [ ] formats and dimensions match the brief
- [ ] exported images have readable text and accurate product details
- [ ] designs, exports and review report are linked in this ticket

## update this ticket
if blocked, name the missing input or decision.
otherwise, mark ready for review. do not publish.
```

协调 agent 读取 ticket，识别哪些已经就绪，并把它们分配给专长的 agent。一个专长 agent 运行它的工作流和审阅循环，然后用输出、检查结果和任何问题更新 ticket。

如果某个任务需要我做一个决策，ticket 会记录那个具体问题。其他独立的工作可以继续推进。

我可以通过同一块看板审阅活动：什么在跑、什么需要我关注、什么准备好获批。

每个专长 agent 拿到相关的活动上下文、它所在垂直领域的指示，以及一个明确的交付物。共享计划随着工作完成或决策变化而更新。

如果我在审阅时改了 offer，那会影响好几个渠道。协调者需要识别受影响的素材，并在上线前把它们退回去修改。

**也要把活动当作一个整体来审阅**

单个素材可以各自通过检查，却仍然彼此矛盾。

广告承诺的是落地页真正交付的吗？邮件用的是同一个 offer 吗？日期、链接和 claims 一致吗？

上线之后，每个渠道的结果汇入活动复盘。值得复用的发现回到相关的知识文件，让未来的工作流能够使用它们。

/goal → tickets → fog of war → frontier，/wayfinder skill 如何构建营销活动地图。wayfinder 是一个首先为工程构建的规划 skill，但它对营销活动也很好用。这个 skill 建立在 5 个部分上：1. goal → “完成”对

![图像](https://pbs.twimg.com/media/HP3wCKSbgAAZM44?format=jpg&name=small)

![图像](https://pbs.twimg.com/media/HP3wCdqaMAAe_IA?format=jpg&name=small)

引用

![图像](https://pbs.twimg.com/media/HPhuV-waoAAJ26-?format=jpg&name=small)

how to plan a full marketing campaign with @mattpocockuk's wayfinder skill wayfinder is a claude code skill (or other harnesses, codex..) for planning work too big for 1 session. matt built it for engineering, and it fits campaign planning just as well the idea: on a big

## 用循环朝目标推进

一旦一个工作流有了清晰的步骤和检查，你可以让 agent 重复其中一部分，直到输出满足要求。

这就是一个循环。

拿我们刚规划的活动的付费创意素材来说。agent 使用获批的 brief 和 campaign book 来构建它们，然后检查导出。

尺寸对吗？有没有文字被裁掉？offer 和落地页一致吗？产品细节准确吗？

失败的检查带着具体反馈退回去。agent 修改受影响的素材，然后再次检查。

```markdown
READY TICKET
     ↓
create or revise ←──────────────┐
     ↓                         │
run checks                     │
     ├── fail → specific fixes ┘
     │          within retry budget
     ├── blocked / budget reached → ask for input
     │
     └── pass → ready for your review
                        │
             ┌──────────┴──────────┐
             ↓                     ↓
       request changes          approve
       → revise again           → next task
```

**定义“完成”是什么样子。**

"把创意做得更好"几乎没给 agent 任何可依据的东西。

一个有用的目标会点名交付物、指向计划，并定义何时停止。比如：

```md
/goal produce the paid creative set listed in campaign-plan.md.

use campaign-book.md and approved-claims.md.
run the checks in creative-checklist.md.
fix failed checks and save the exports with a review report.

stop when the checks pass and the set is ready for my review.
do not publish. ask if an unresolved decision blocks progress.
```

我用 /goal 来做这类工作。prompt 保持简短，而支撑文件承载规划得来的研究、要求和决策。

这个循环也需要限制：一个时间或 token 预算、一个重试上限，以及关于何时寻求帮助的指示。

如果它反复在同一个检查上失败，我想知道为什么。它可能需要一个缺失的产品参考、一个不同的工具，或者需要我做一个决策。

**通过检查并不意味着我会喜欢这个创意**

有些检查很容易自动化，比如尺寸或缺失文件。另一些需要视觉审阅和营销判断。

一个独立的审阅 agent 可以帮助发现问题，但我仍然会审阅创意方向，并决定什么上线。那份反馈可以成为下一次运行指示的一部分。

在更大的一场活动里，好几个工作流可以同时跑它们各自的循环。付费创意可以经历修订，同时邮件检查它的序列，落地页工作流测试页面。

一个 agent 认领一个就绪的 ticket，并推进它的工作流。循环检查输出，并把失败退回去修改。

一旦检查通过，agent 把输出和审阅报告加进 ticket，并标记它准备好我的审阅。

## 周期性任务与自主 bot

有些营销工作需要定期发生：刷新活动数据、检查竞争对手动态，或者准备每周表现报告。

一旦一个工作流能可靠地处理那个任务，你就可以给它一个周期性作业。

一个 cron job 按计划启动一个任务。它可能每天早上运行一次，或者一周一次。工作流定义了它启动之后会发生什么。

| 周期性作业 | 它做什么 | 结果去哪里 |
|------------|----------|------------|
| 每日数据更新 | 收集新的活动记录并刷新表现指标 | 数据仓库 |
| 每周竞争对手复盘 | 研究相关 offer、广告和落地页的变化 | research 文件和一份团队摘要 |
| 每周活动报告 | 把表现与活动目标对比，并标出问题 | 活动 ticket 和 Slack |
| 上线前检查 | 检查已排期素材的日期、链接和 offer 一致性 | 审阅报告 |

**一个计划修不好一个没完成的工作流**

先测试那个任务。定义它能访问什么、应该产出什么、如何检查结果，以及出错时会发生什么。

一个报告作业应该标出一次失败的数据更新。它不应该拿上周的数字悄悄写出一份自信的报告。

对于会改动或发送东西的工作，决定什么需要审批。准备一份报告、创建一份草稿、改动一个广告预算，需要不同的权限。

**你的团队也可以给 agent 派活**

bot 是一个专职 agent，你的团队可以把工作交给它，它有自己的一套指示、工具和对相关上下文的访问。它可以响应消息，或者按计划运行作业。

Slack 里的一个 Hermes agent 就是其中一个例子。有人可以问：

> 复盘上周付费活动的结果，与上一周对比，并为下一次测试准备一份创意 brief。

bot 需要访问相关数据、活动上下文和工作流。它可以把报告和 brief 返回到对话里，附上指向已保存文件的链接，以及任何需要决策的问题。

同一个 bot 也可以回答来自公司知识的问题，或者运行一份定期的报告。一条消息启动一个作业，一个计划启动另一个。

[

![图像](https://pbs.twimg.com/media/HR2VqTzakAAhspW?format=jpg&name=medium)

](https://x.com/shannholmberg/article/2098004743536750869/media/2097997555527487488)

一个工作流可以留在主工作区里，作为周期性作业运行，或者成为某个专职 bot 的一部分。根据这项工作需要怎样发生、以及它需要你多少输入来选择。

## 你可以构建的营销工作流

这些是你可以围绕它们构建工作流的作业示例。挑一个适合你工作负载、并且你能访问相应数据的。

| 工作流 | 它如何运作 |
|--------|------------|
| 竞争对手网站监控 | 按计划收集竞争对手页面 → 检测变化 → 让 agent 解释改了什么 → 发送一份带来源链接的简报 |
| 竞争对手创意库 | 收集新的竞争对手广告 → 转录视频并分析图像 → 保存可搜索的参考 → 在发展活动角度时与客户研究一并使用 |
| 播客到团队内容 | 收集选定行业播客的转录 → 提取相关洞见 → 与每位团队成员的专业知识结合 → 起草帖子供审阅 → 排期获批内容 |
| SEO 生产 | 研究关键词和竞争页面 → 在你的输入下发展角度 → 创建大纲、草稿和视觉 → 运行写作和视觉检查 → 准备发布 |
| 付费广告创意与测试 | 复盘以往活动结果、客户异议和竞争对手广告 → 提出测试角度 → 使用 campaign book 产出素材 → 批准并上线 → 把结果喂进下一份 brief |
| 内容复用 | 拿一篇获批的文章、网络研讨会或访谈 → 识别值得改编的想法 → 创建针对各渠道的帖子、邮件和片段 → 检查准确性和格式 → 审阅并排期 |
| 邮件活动生产 | 结合 offer、受众分段和客户问题 → 规划序列 → 起草文案和版式 → 检查链接、时机和分段规则 → 批准发送 → 复盘结果 |
| 落地页生产与测试 | 结合活动 brief、导入的广告信息和客户异议 → 搭建页面 → 检查设计、表单和跟踪 → 批准上线 → 用结果提出下一次测试 |
| 创作者活动研究 | 研究相关创作者 → 比较受众契合度、以往结果和报价 → 准备一份候选名单和 brief → 批准合作 → 跟踪交付和表现 |

创作者活动研究尤其可以与像 [@creator_wire](https://x.com/@creator_wire) 这样的工具结合，我们目前正在把它构建出来。

## 为你已经在做的一个任务构建工作流

挑一个你理解得足够好、因而能判断结果的任务。

它可以是研究竞争对手为一次即将到来的发布做准备、准备一份付费创意 brief，或者复盘线索在邮件序列的哪个环节流失。

从你当前工作负载里挑一个任务，这样你会有一个截止日期、一些要求，以及一个会使用这个输出的人。

**让第一个工作流有用**

给它那个任务需要的上下文和访问权限。和一个 agent 一起把计划过一遍，然后带着你的输入运行它。

记录下你在哪里介入。那些时刻告诉你什么需要改进：

| 发生了什么 | 该调查什么 |
|------------|------------|
| 研究覆盖了不相关的公司 | 筛选标准和 research 指示 |
| 建议漏掉了一个重要的客户异议 | 可得的客户上下文 |
| 报告用了旧数字 | 数据更新和新鲜度检查 |
| 输出看起来正确，但没用 | brief，以及你如何定义一个好结果 |

修好你发现的问题，然后在下一次活动或报告周期上再运行这个工作流。这帮你看出它是否可复用，还是一直在依赖埋在上一次对话里的指示。

一旦它有用了，连接下一步。一个研究工作流可以喂一份 brief。一份获批的 brief 可以喂生产。活动结果可以喂下一次规划会议。

在重复检查有帮助的地方加上循环。在任务需要定期发生的地方使用周期性作业。当有一个明确定义的作业、它能为你或团队处理时，就创建一个 bot。

**保留你构建了什么证据。**

保存 brief、工作流、示例输出和结果。记录下什么仍然需要你的输入、什么失败了、你改了什么。

这给你一些具体的东西去改进，也给你一些可以展示给队友看的东西。

在开始做营销工程之前，你不需要把这篇文章里的每一块都跑起来。

从你的工作负载里挑一个任务，打开一个工作区，构建你的第一个工作流。

\- shann
