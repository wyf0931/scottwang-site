---
title: "最近发展区：别人帮一把，你能走多远"
description: "维果茨基在 1930 年代提出最近发展区（ZPD）：独立水平与在帮助下能达到的水平之间的距离。这篇文章讲清它是谁提出的、到底指什么、被用在了哪些地方，以及在 agent 随时能给答案的今天，个人为什么还要按 ZPD 去拓展知识面。"
date: "2026-12-31"
type: "writing"
kind: "essay"
tags: ["学习方法", "认知科学", "教育", "Agent", "LLM"]
series: "zpd"
order: 1
draft: false
summary: "结论先行：最近发展区（ZPD）是维果茨基在 1930 年代提出的概念，指「独立完成」与「在他人帮助下完成」之间的距离。它衡量的是能力而不是知识量，终点是撤走帮助后能独立完成。支架、动态评估、阅读分级、计算机辅导和今天的 LLM 训练都从它发展而来。Agent 把获取信息的成本压到接近零，却没改变能力形成的机制：它是最强的「更多知识者」，但帮法分支架和代做两种，代做会跳过 ZPD。个人坚持用 ZPD，是为了保住独立水平的基准、把判断力长在自己身上，并给「知识面」一个筛选标准。"
outline:
  - "开场：两个考同样分数的孩子，发展水平一样吗"
  - "谁提出的：维果茨基，1930 年代，概念没写完"
  - "他针对的两件事：静态智力测验与「准备好了再学」"
  - "定义：独立水平与帮助后水平之间的距离"
  - "三个区：已成熟的果实、正在萌芽的芽、帮也够不着的挫败区"
  - "常见误读：不是难度刚好，也不是永远有人帮"
  - "应用：支架、动态评估、交互式教学、阅读分级、智能辅导"
  - "LLM 时代的新用法：数据筛选、能力前沿、教学 agent、任务分区"
  - "Agent 是更强的更多知识者，但代做会跳过 ZPD"
  - "为什么还要自己学：独立基准、判断力、内化、知识面的筛选器"
  - "个人可操作清单：先独立做、三级提示、测教再测、禁止代做区"
---

1930 年代初的苏联，心理学家列夫·维果茨基问了一个问题：如果两个孩子在一次测验里考了同样的分数，他们的发展水平一样吗？

他的答案是不一样。一个孩子可能已经能独立解这类题；另一个孩子这次做对了，但换个说法就不会，给一点提示又能做对。分数记录的是「现在会什么」，记录不了「离会还差多远」。维果茨基把这两者之间的距离，叫作**最近发展区**（zone of proximal development，ZPD）。

九十年后，这个问题换了一个场景。一个 agent 能在几秒钟里给出任何领域的入门路径、代码示例和标准答案。它改变的是获取信息的成本；没有改变的，是一个人从「看懂」到「会做」之间那段路。这篇文章分四部分：ZPD 是谁提出的，它到底指什么，它被用在了哪些地方，以及在 agent 时代，个人为什么还值得按 ZPD 去拓展知识面。

## 一、谁提出的

列夫·谢苗诺维奇·维果茨基（Lev Vygotsky，1896–1934）是苏联心理学家。1896 年 11 月 17 日生于白俄罗斯的奥尔沙（当时属俄罗斯帝国莫吉廖夫省），在戈梅利长大。1913 年入莫斯科大学，起初读医学，一个学期后转法律，同时旁听心理学课程。1924 年，他在彼得格勒的第二届全俄精神神经学大会上作报告，随后受邀到莫斯科心理研究所工作。

他的身体一直不好。1925 年第一次出国参加伦敦的会议，回国后因肺结核住院，此后一直是病人。1934 年 6 月 11 日，他因肺结核复发在莫斯科去世，37 岁。

他去世后，著作在苏联被禁，直到 1953 年斯大林去世；1956 年才出版第一部文集。1978 年，哈佛大学出版社出版了他讲稿和笔记的英文选编《Mind in Society》（《社会中的心智》），ZPD 的概念由此进入英语世界，后来成为教育学教科书里的固定条目。按[维基百科](https://en.wikipedia.org/wiki/Zone_of_proximal_development)的表述，这个概念是他在生命最后三年提出的，但没有发展完整；他去世时，相关研究还停在草稿和讲义里。

维果茨基提出这个概念，针对的是当时两件流行的看法。

一件是静态的智力测验。测验量的是「不靠别人能做到什么」，然后把分数当成一个固定的能力值。维果茨基认为这只量到了一半：同样分数的两个孩子，一个已经走到终点，另一个还在半路，只差有人推一把。测验分不出这两种情况。

另一件是「发展先于教学」。皮亚杰认为发展是一个自发的过程，孩子要先长到某个阶段，才能学某些东西，教学只能跟着发展走。维果茨基反过来：教学可以走在发展的前面，好的教学应该指向「还不会、但帮一把就会」的那部分，由教学来推动发展。

这里要分清几个词。维果茨基本人没有用过「支架」（scaffolding），那是 Wood、Bruner 和 Ross 在 1976 年研究大人教孩子搭积木时提出的；「更多知识者」（more knowledgeable other，MKO）是后来文献对「比学习者在某件事上懂得更多的人」的统称；「动态评估」来自 Feuerstein 等人。中文译名也不统一，常见的有「最近发展区」「可能发展区」「近侧发展区间」，俄文原词是 зона ближайшего развития。叫法不同，指的是同一个区间。

## 二、到底是什么意思

最常被引用的定义来自 1978 年英译本第 86 页：

> “the distance between the actual developmental level as determined by independent problem solving and the level of potential development as determined through problem solving under adult guidance or in collaboration with more capable peers”
>
> 实际发展水平与潜在发展水平之间的距离：前者由独立解决问题的能力确定，后者由在成人指导下、或与更有能力的同伴合作时解决问题的能力确定。

把这句话拆开，就是三个区。

| 区域 | 状态 | 对教学意味着什么 |
| --- | --- | --- |
| 实际发展水平 | 不靠别人就能完成 | 已经成熟，继续练收益有限 |
| 最近发展区 | 独自做不到，有人帮就能做到 | 教学应该发生在这里 |
| 超出 ZPD | 有人帮也做不到 | 挫败区，暂时放一放 |

维果茨基把已经成熟的能力比作「果实」，把 ZPD 里正在成熟的能力比作「芽」。教育不是摘果实，是催芽。这个比喻说明 ZPD 描述的是一种「正在形成」的状态，不是一张「难度表」。

几个容易被忽略的要点。

**它是能力区间，不是知识量区间。** 它量的是「独立完成」和「帮助下完成」之间的差。一个能背出一百个术语的人，ZPD 可能很窄；一个能独立修完一个 bug 的人，ZPD 在下一个复杂度上。知道多少和能做到哪一步，是两件事。

**它会移动。** 学会了，ZPD 往前推一格；换一个领域，重新定位。它不是一个固定的标签。

**每个人不一样。** 考同样分数的两个孩子，ZPD 可能完全不同；同一个孩子在不同学科上的 ZPD 也不同。

**终点是内化。** 帮助从「别人说」变成「自己心里说」，最后撤走。支架不是永久设施，它的设计目的就是被拆掉。维果茨基用「内化」描述这个过程：先在人与人之间发生，再变成个人内部的。这也是为什么「一直有人帮」不算走完了 ZPD。

**「更多知识者」不一定是专家。** 老师、家长、同伴都可以；在成人二语学习里，水平相近的同伴也能提供有效的帮助。

这个概念的边界也需要说清楚。Chaiklin 在 2003 年的一篇文章里指出，文献里的 ZPD 常被三种假设简化：它普遍适用；学习必须有更有能力的人介入；它是学习者的某种先天属性。他的提醒是，ZPD 原本指的是「正在成熟中的功能」，要放在一个人的整体发展里看，而不是「难度刚好」或「一种教学技巧」。Palincsar 的说法更直接：ZPD 也许是当代教育文献里「最多人使用、也是最少人了解」的概念之一。

一个具体的例子。网球课上，一个学生正手总是下网或出界。教练看了她的准备动作：站位对，引拍早，转体对，击球点也对，只有握拍还是反手的握法。教练示范了一次正手握法，她改过来，正手就能打了。她的正手就在 ZPD 里：自己打不出来，但差的只是那一处，有人点出来就行。

换成写代码。一个新人能读懂一段代码、能改配置，但让他从零写一个带重试的 HTTP 客户端就卡住。如果旁边有人把「重试」拆成三个问题——什么错误该重试、重试几次、都失败了怎么办——他就能写出来。这三个问题就是支架；等他自己能问出这三个问题，支架就该撤了。

## 三、被用在了哪些地方

ZPD 从一个发展心理学的概念，变成了教育、评估、软件产品和研究方法里的一组做法。它们共享同一个结构：先评估当前水平，再给刚好够用的帮助，然后撤走，再评估一次。

### 1. 课堂：支架式教学

Wood、Bruner 和 Ross 在 [1976 年的研究](https://doi.org/10.1111/j.1469-7610.1976.tb00381.x)里，让同一个大人分别教 30 个 3 到 5 岁的孩子搭一座 21 块木头的金字塔——这个任务孩子独自完不成。他们从录像里总结出六种「支架」功能：

1. 招募：让孩子对任务产生兴趣
2. 降低自由度：把任务简化到孩子能处理的程度
3. 维持方向：让孩子不跑偏、不放弃
4. 标记关键特征：指出哪里是关键、哪里出了错
5. 控制挫败：让尝试过程不至于太沮丧
6. 示范：做出一个孩子可以模仿的解法

这六条里，最要紧的不是「帮」，而是「帮得刚好、并且会撤」。van de Pol 等人在 2010 年的综述里把支架归纳成三个特征：contingency（跟着学生的表现调整）、fading（逐步撤走）、transfer of responsibility（把责任交还给学生）。

效果有多大？Belland 等人在 [2017 年的一项元分析](https://doi.org/10.3102/0034654316670999)里汇总了 144 项关于计算机支架的 STEM 研究，平均效应量 g = 0.46，大约相当于把一个平均学生从第 50 百分位推到第 68 百分位；从小学到高等教育都有效。这里的「更多知识者」是软件，不是人。

### 2. 评估：动态评估

传统测验测的是「独立水平」，动态评估测的是「教了之后能到哪」。Feuerstein 在 1981 年提出的 LPAD（学习潜能评估装置）是最早的成形做法之一；更常见的格式是「测—教—再测」：先测一次，再给一段有中介的干预，然后再测，比较前后差距。

动态评估能看见静态测验看不见的东西，代价也明显：费时，依赖评估者的水平，很难标准化。这也是 ZPD 被批评「难以测量」的根源。

### 3. 教学法：交互式教学与合作学习

Palincsar 和 Brown 在 [1984 年提出交互式教学](https://doi.org/10.1207/s1532690xci0102_1)（reciprocal teaching）：学生轮流扮演老师，对一段材料做提问、总结、澄清、预测。老师先示范这四件事，再把角色交给学生，学生把老师的策略内化成自己的。

合作学习是同一思路的另一面。混能力分组里，会的学生给不会的学生做支架。但「在一起」不等于有效：Fawcett 和 Garton 在 2005 年让 6 到 7 岁的孩子做分类任务，只有那些需要向同伴解释自己怎么分类的孩子，事后独立完成时才进步。

### 4. 产品：阅读分级

Renaissance 的 Star Reading 和 Accelerated Reader 是 ZPD 被产品化得最彻底的一个例子：系统给每个学生算出一个 ZPD 阅读区间，只推荐落在区间里的书——低于区间太简单，高于区间读不懂。很多学校会限制学生借阅区间之外的书。

这个做法把 ZPD 简化成了一个数值区间，也因此常被批评「把动态的概念做成了静态的标签」。但它至少抓住了一点：给学生的材料，应该落在他跳一跳够得着的地方。

### 5. 软件：智能辅导

Khan Academy 的 AI 助教 Khanmigo 在产品页上写得很直白：它「挑战你批判性地思考、自己解决问题，而不是直接给你答案」。早期的智能辅导系统（比如 Carnegie Learning 的 Cognitive Tutor 系列）用学生模型追踪「会了什么、卡在哪」，再决定下一步给什么题。前面那项元分析只回答了「计算机支架有没有效」，没有直接比较软件和人谁更好；但它至少说明，支架这件事，软件也能做。

### 6. 成人：导师制与组织

ZPD 不只属于儿童。临床心理学培训里，高年级学生带低年级学生做联合治疗：先由高年级的做示范，再逐步让低年级的独立接手。企业里的导师制、认知学徒制，用的也是同一个结构。

### 7. LLM 时代：ZPD 成了工程方法

2025 到 2026 年，出现了一批把 ZPD 直接当方法论的论文。它们做的事不一样，用法却很像：

- **挑训练数据。** ZPD Detector（2026）用项目反应理论估计模型当前能力，再和样本难度做匹配，只挑「正好在模型 ZPD 里」的数据。
- **造训练任务。** AgentFrontier（2025）合成「模型独自做不了、给点引导就能学会」的任务来训练 agent，在 Humanity's Last Exam 上超过了部分领先的闭源 agent。
- **决定什么时候给示例。** Cui 和 Sachan（2025）用「有示例和无示例的表现差」定义语言模型的 ZPD，只在预测会受益的查询上用上下文学习。
- **做教学 agent。** 一批工作把自适应支架搬进 LLM 辅导系统，比如 Cohn 等人 2025 年的 Inquizzitor。
- **给任务分区。** SCAN（2026）用 ZPD 加元认知，把人与生成式 AI 的任务分成四个子区：Substitute（替代）、Complement（补充）、Aid（辅助）、Non-negotiable（不可外包）。这个框架其实回答的就是「哪些交给 AI、哪些自己来」。
- **回到理论本身。** Wallis（2026）的《LLMs and the ZPD》把 LLM 看作在做「原始思维」，认为真正该研究的是人与模型之间的互动，而不是给模型加护栏。

这些工作说明一件事：ZPD 不只是一个教育口号。当「更多知识者」变成一个可以无限调用、成本接近零的模型时，ZPD 反而成了一个可操作的设计原则——评估当前水平、给刚好够用的帮助、撤走、再评估。

## 四、agent 时代，为什么还要自己走 ZPD

现在回到文章开头那个问题。

### 1. Agent 改变了成本，没改变机制

Agent 把「找到信息」「读懂文档」「写出第一版」的成本压到了接近零。它没有改变的是能力形成的机制：你得自己做一遍、犯错、被纠正、再做一遍。

这中间隔着三层：信息（agent 能给你）、知识（你理解了）、能力（你能独立做）。ZPD 管的是从知识到能力这一段。

学校可以采购工具，公司也可以采购工具；但「你会了」这件事，没有批量采购的渠道。

### 2. 证据：用得越顺，能力可能越不长

2025 年，Kosmyna 等人做了一项 54 人参与的实验，让参与者分三组写文章：一组用 LLM，一组用搜索引擎，一组只用脑力。用 EEG 记录的结果是：只用脑力的一组脑连接最强、分布最广；用搜索引擎的居中；用 LLM 的最弱。LLM 组对自己文章的所有权感最低，事后也难以准确引用自己写过的内容。第四轮里，从 LLM 组换回纯脑力的人，脑电连接仍然偏低。

2026 年，Susanto 等人研究了 EFL 学生用不同代 LLM 写作的情况。结论是：更强的 LLM 提高了分数和词汇多样性，但与人类专家的评分负相关——表面更流畅，深层的连贯性并没有跟着上去。作者提醒，AI 辅助可能「掩盖真实水平」。

同一年，Kim 等人提出「LLM 谬误」：人们会把 LLM 辅助的产出，误当成自己独立能力的证据，导致「感知能力」和「实际能力」系统性偏离。

这些研究样本不大、周期不长，结论也有讨论空间。但它们指向同一个方向：**能拿到答案，不等于长出了能力**。

### 3. 为什么 ZPD 仍然是个人最好的框架

**第一，agent 是史上最强的「更多知识者」，但帮助分两种。**

一种是支架式帮助：提示、拆解、反问、示范，让你自己走到答案。一种是代做式帮助：直接给答案、直接写代码。

前者让你穿过 ZPD，后者让你跳过 ZPD。ZPD 不反对用 agent；它反对的是把 agent 当替身。而且 agent 不会自动知道你站在哪——它默认给出「对所有人都够用」的答案。你要主动告诉它你的水平，让它只给一级提示。

**第二，没有「独立水平」，就没有 ZPD。**

ZPD 的下界是「你独自能做到什么」。如果每件事都先问 agent，这个基准线就消失了。你不知道自己是真会，还是只是会问。

所以「先自己想 15 分钟再问」不是复古，是在测量。

**第三，判断力、品味和责任只能在 ZPD 里长。**

Agent 越强，人的工作越往两头走：上游是定义问题（framing），下游是判断输出（judging）、引导模型（steering）。2026 年的 CoRe-3 框架就把这三件事当作可教、可评的能力。

你判断不了一个你不懂的东西。要能判断，就得在那些领域有自己的 ZPD 经历——被纠正过、犯过错、知道哪一步容易出错。

**第四，拓展知识面需要一个筛选标准。**

Agent 让「广度」变便宜了：任何领域的入门资料，几秒钟就能拿到。但「看过」和「会」之间的差距，在 agent 时代反而被放大了。

ZPD 给了一个筛选标准：只学「跳一跳够得着」的，也就是与你现有能力相邻、有人帮一把就能跨过去的东西。

「最近」这两个字是关键。知识要挂在旧知识上。Agent 能给你任何知识，但不能替你决定哪一条与你相邻。信息流按热度推，ZPD 按你的位置推。

**第五，内化是唯一把「agent 会的」变成「你会」的路径。**

维果茨基说的内化，是先发生在人与人之间，再变成个人内部的。对话先变成自言自语，再变成内心独白。Agent 可以陪你走完前面这段，最后一段只能你自己走。

### 4. 诚实的边界

ZPD 本身有争议。它难以测量；支架不撤走，会养出依赖；它原本是儿童发展理论，用到成人和 agent 上是类比，不是定理。

也不是所有事都值得自己学。按 SCAN 的分区，Substitute 区的事就该交给 agent。ZPD 的价值，恰恰是帮你划出那个 Non-negotiable 区——哪些地方不能让 agent 替你走。

所以结论不是「少用 agent」，而是「知道哪些路必须自己走」。

## 五、个人版 ZPD 操作清单

**先独立做一遍。** 做不出来也做完，记下卡在哪。这是你的「实际发展水平」。

**问 agent 时加约束。** 「不要直接给答案，先问我三个问题」「只给提示，不给代码」。这句话的作用，是把代做式帮助改成支架式帮助。

**三级帮助。** 提示、拆解、示范。每拿到一级，先试，试不动再要下一级。

**合上再做一遍。** 把 agent 关掉，重做一次。做不出来，说明还没内化。这就是「测—教—再测」。

**讲给 agent 听，让它当考官。** 你讲一遍，它提问、挑错，你补。费曼技巧的 agent 版。

**划出禁止代做区。** 写下你职业里最重要的三件事。这三件事只用 agent 做陪练，不做替身。

**让 agent 帮你找「正好在 ZPD 里」的材料。** 告诉它你现在的水平，让它推荐「需要跳一跳」的下一步，而不是「最全」的教程。

---

维果茨基 1934 年去世时 37 岁，ZPD 只写了个开头。他留下的比喻是「芽」：还没成熟、正在萌芽的功能。

Agent 能让芽长得更快。但芽，得长在你自己的枝上。

## 参考文献

1. L. S. Vygotsky (1978). Mind in Society: The Development of Higher Psychological Processes. Harvard University Press, p. 86. https://en.wikipedia.org/wiki/Zone_of_proximal_development
2. S. McLeod (2026). Vygotsky's Zone of Proximal Development. Simply Psychology. https://www.simplypsychology.org/zone-of-proximal-development.html
3. D. Wood, J. S. Bruner, and G. Ross (1976). The role of tutoring in problem solving. Journal of Child Psychology and Psychiatry, 17(2), 89–100. https://doi.org/10.1111/j.1469-7610.1976.tb00381.x
4. B. R. Belland, A. E. Walker, N. J. Kim, and M. Lefler (2017). Synthesizing results from empirical research on computer-based scaffolding in STEM education: a meta-analysis. Review of Educational Research, 87(2), 309–344. https://doi.org/10.3102/0034654316670999
5. A. S. Palincsar and A. L. Brown (1984). Reciprocal teaching of comprehension-fostering and comprehension-monitoring activities. Cognition and Instruction, 1(2), 117–175. https://doi.org/10.1207/s1532690xci0102_1
6. J. van de Pol, M. Volman, and J. Beishuizen (2010). Scaffolding in teacher–student interaction: a decade of research. Educational Psychology Review, 22, 271–296.
7. N. Kosmyna, E. Hauptmann, Y. T. Yuan, J. Situ, X.-H. Liao, A. V. Beresnitzky, I. Braunstein, and P. Maes (2025). Your brain on ChatGPT: accumulation of cognitive debt when using an AI assistant for essay writing task. arXiv:2506.08872. https://arxiv.org/abs/2506.08872
8. H. Susanto, D. J. Woo, C. Yeung, S. W. Y. Lo-Philip, and C. H. Yeung (2026). The crutch or the ceiling? How different generations of LLMs shape EFL student writings. arXiv:2604.15460. https://arxiv.org/abs/2604.15460
9. H. Kim, H. Yu, and H. Yi (2026). The LLM fallacy: misattribution in AI-assisted cognitive workflows. arXiv:2604.14807. https://arxiv.org/abs/2604.14807
10. A. Apartsin and Y. Aperstein (2026). Framing, judging, steering: an assessable competency model for teaching students to reason with generative AI. arXiv:2606.05983. https://arxiv.org/abs/2606.05983
11. F. Tsim and A. Gutoreva (2026). SCAN: a decision-making framework for effective task allocation with generative AI. arXiv:2606.15601. https://arxiv.org/abs/2606.15601
12. B. Yang, Y. Chen, L. Feng, Y. Zhang, and S. Li (2026). ZPD Detector: data selection via capability-difficulty alignment for large language models. arXiv:2601.10986. https://arxiv.org/abs/2601.10986
13. X. Chen, Z. Qiao, G. Chen, L. Su, Z. Zhang, X. Wang, P. Xie, F. Huang, J. Zhou, and Y. Jiang (2025). AgentFrontier: expanding the capability frontier of LLM agents with ZPD-guided data synthesis. arXiv:2510.24695. https://arxiv.org/abs/2510.24695
14. P. Cui and M. Sachan (2025). Investigating the zone of proximal development of language models for in-context learning. arXiv:2502.06990. https://arxiv.org/abs/2502.06990
15. C. Cohn, S. Rayala, N. Srivastava, J. H. Fonteles, S. Jain, X. Luo, D. Mereddy, N. Mohammed, and G. Biswas (2025). A theory of adaptive scaffolding for LLM-based pedagogical agents. arXiv:2508.01503. https://arxiv.org/abs/2508.01503
16. P. Wallis (2026). LLMs and the ZPD. arXiv:2605.12016. https://arxiv.org/abs/2605.12016
