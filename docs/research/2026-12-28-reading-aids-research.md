# 长文阅读辅助调研：Summary Block 与可折叠 Outline

日期：2026-12-28 · 范围：文章详情页阅读辅助（常显摘要 + 默认折叠大纲）
目标读者：产品/设计决策者、实现者

## 0. 结论速览

1. 网页读者以**扫描**为主（79% 从不逐字读），"先给结论"的倒金字塔与短摘要块是最稳的收益点。
2. 目录（TOC）的**最大价值是让读者在 10 秒内建立心智模型**，其次才是跳转；正文内嵌（in-body）位置在移动端最安全，右侧吸顶栏存在 right-rail blindness 风险。
3. 社区对"长译文/长文"的抱怨集中在**找不到论点**与**中途放弃**，而不是缺少导航控件；"wall of text" 是被反复使用的原话。
4. AI 摘要存在**事实失真**的公开证据（BBC 研究、Apple Intelligence 事件），所以摘要必须可署名、可人工校订，模型只在构建期/离线草拟。
5. 折叠交互（accordion/details）会**增加交互成本与决策成本**，因此只适合"少数用户才需要"的信息——大纲恰好符合；但不能把多数人需要的内容折叠起来。
6. 部分读者明确表示**大纲优于摘要**（"weighted outline instead of a summary"），说明两者应并存而非互相替代。

## 1. 研究问题

- Q1 读者在长文（尤其译文、论文、X 长文）中的具体痛点是什么？是长度、结构不可见，还是语言质量？
- Q2 TL;DR / 摘要块的排版与信息密度最佳实践（长度、位置、语气、是否标注来源）？
- Q3 可折叠大纲 / 目录的交互与默认状态：折叠 vs 展开、可点击 vs 纯文本、正文内嵌 vs 侧栏？

## 2. 方法与局限

- Hacker News：Algolia 搜索 API（`search?query=…&tags=story|comment`）与 item API 取原帖正文/评论正文。
- 设计与规范来源：Nielsen Norman Group、GOV.UK Design System、Wikipedia MOS（全部为可公开访问的原文页面）。
- 产品观察：Readwise Reader、Matter、Stripe Docs、Paul Graham 文章页（仅记录页面结构层面的事实）。
- 未取到：Substack 帮助中心（HTTP 403）、Medium（403）、Instapaper 首页（JS 渲染，正文为空）、NYT/Vox/Atlantic 的 "What's in this article" 具体页面（付费墙/未定位到可核验 URL）。这些条目在本文中**不作为证据**。
- DeepSeek 搜索接口返回 HTTP 402（余额不足），未使用其它付费搜索。
- HN 投票数只代表技术社区偏好，不等于大众读者；样本量小、存在自选择偏差。

## 3. 证据表

| 来源 | 关键发现（原文要点） | 对我们的设计启示 |
| --- | --- | --- |
| NN/g《How Users Read on the Web》(1997-09-30)<br>https://www.nngroup.com/articles/how-users-read-on-the-web/ | "79 percent of our test users always scanned any new page; only 16 percent read word-by-word"；建议倒金字塔（"starting with the conclusion"）、子标题、要点列表 | 摘要在正文之前、先给结论；大纲用真实标题而非花名 |
| NN/g《F-Shaped Pattern of Reading on the Web》(2017-11-12, 2026 复检)<br>https://www.nngroup.com/articles/f-shaped-pattern-reading-web-content/ | 眼动证据：用户沿 F 形扫描，正文首页注意力最高、页尾最低 | 摘要与大纲必须落在正文之前/首屏附近；页尾放导航无效 |
| NN/g《Table of Contents: The Ultimate Design Guide》(2023-10-06)<br>https://www.nngroup.com/articles/table-of-contents/ | TOC 收益：可扫描总览、直达章节、提升页尾内容可发现性、可分享片段；放置：正文内嵌 ✅ 适配所有屏幕，左栏 ✅，**右栏 ⚠️ 易 right-rail blindness 且仅大屏可用** | 大纲放正文流内（header 与 body 之间）；不做右侧吸顶栏；移动端优先 |
| NN/g《Accordions for Complex Website Content on Desktops》(2014-05-18)<br>https://www.nngroup.com/articles/accordions-complex-content/ | "Accordions shorten pages and reduce scrolling, but they increase the interaction cost by requiring people to decide on topic headings"；若用户需要大部分子项，应一次性展示全部内容；"It is easier to scroll down the page than to decide which heading to click on" | 折叠只用于"少数人才需要"的信息（大纲是地图，不是内容）；不要折叠摘要 |
| NN/g《Progressive Disclosure》<br>https://www.nngroup.com/articles/progressive-disclosure/ | 渐进披露把次要/少用信息延后到二级界面，降低学习成本与出错率 | 大纲默认折叠合理；但入口文案要让读者知道"这里有什么" |
| GOV.UK Design System · Details<br>https://design-system.service.gov.uk/components/details/ | "Use the details component to make a page easier to scan when it contains information that only some users will need"；"Do not use … to hide information that the majority of your users will need" | 原生 `<details>` 足够；摘要绝不能进 details；折叠标签需自解释 |
| NN/g《Information Scent: How Users Decide Where to Go Next》(2020-02-02)<br>https://www.nngroup.com/articles/information-scent/ | 用户点击依据"信息气味"：链接标签 + 上下文 + 既往经验 | 大纲条目必须是文章真实标题（保留原词），不要改写成营销式短语 |
| Wikipedia MOS · Lead section<br>https://en.wikipedia.org/wiki/Wikipedia:Manual_of_Style/Lead_section | 导言应"provide an accessible overview"，可独立成篇（stand-alone），按相对重要性加权 | 摘要 = 可独立阅读的 3–5 句；不是关键词堆砌 |
| HN《Show HN: Reading Tree, a weighted outline for articles instead of a summary》(2026-03-26)<br>https://news.ycombinator.com/item?id=47531349 | 提出"加权大纲"替代摘要；评论称"brilliant… very intuitive and useful"，并希望大纲支持全文检索/上下文定位 | 大纲值得独立存在；条目应短、可扫；未来可加"跳到段落"能力（本期不做） |
| HN 评论（story: In Praise of Boredom）<br>https://news.ycombinator.com/item?id=9945505 | "I always appreciate when someone takes the time to summarize these 'wall of text' articles, since I tend to not have 30 whole minutes… I need things to be boiled down" | 摘要要能替代"先读 30 分钟"的决策成本 |
| HN 评论（story: Christianity was always for the poor）<br>https://news.ycombinator.com/item?id=43765418 | "I gave up reading the article. It feels like a word-salad, and I'm getting lost trying to find the point" | 长译文的首要失败模式是"找不到论点"——摘要直接对症 |
| HN Ask HN：阅读习惯（story: Ask HN: Hacker News users reading habits）<br>https://news.ycombinator.com/item?id=13988540 | "sometimes I just skim articles headings and throw them to Pocket" | 标题层是大纲的天然素材；大纲 = 已有结构的外化 |
| HN《Show HN: Readwise Reader》(2022，326 分)<br>https://news.ycombinator.com/item?id=34006202 | 评论关注：字体/深浅色可调、键盘操作、全文搜索、"where did I saw that?"；有人抱怨默认暗色不可读 | 阅读辅助要克制、可预期；任何新块都不得抢占正文可读性 |
| Readwise Reader 产品页<br>https://readwise.io/read | "Ghostreader is your GPT copilot of reading. Ask questions. Define terms. Simplify complex language." | AI 阅读辅助已是同类产品基线；差异化在"零运行时、静态、可校订" |
| The Register 报道 BBC 研究 (2025-02-12)<br>https://www.theregister.com/2025/02/12/bbc_ai_news_accuracy/ | Apple Intelligence 生成的 BBC 标题"claiming that Luigi Mangione … had shot himself. This was not true"；BBC 对 ChatGPT/Copilot/Gemini/Perplexity 做了 100 问摘要忠实度研究 | 摘要必须人工校订 + 可标注来源；禁止把模型输出直接当事实层发布 |
| Stripe Docs（Checkout 页面结构观察）<br>https://docs.stripe.com/payments/checkout | 常驻左侧 "Documentation topics" 导航 + 页内锚点；导航是**常显**而非默认折叠 | 若未来做长文档型内容，常显导航优于折叠；但博客正文流内嵌仍是本期最优 |
| Paul Graham《Great Work》(页面结构观察)<br>https://paulgraham.com/greatwork.html | 整页无 `<h2>/<h3>`（0 个标题标签），纯长文 | 说明"结构不可见"是普遍现状：大纲要么来自作者，要么构建期生成，不能靠抓页面 |
| Matter 产品页<br>https://hq.getmatter.com/ | 定位 "modern read-later app for serious readers"，强调朗读与排版；页面未提供摘要/大纲功能说明 | 未获得可引用证据（见 §5），不作为设计依据 |

## 4. 产品设计建议

1. **摘要常显、置于标题元信息之后、正文之前**，不折叠（GOV.UK details 规则 + NN/g 扫描证据）。目标 3–5 句 / 中文 ≤120 字 / 英文 ≤60 词，先结论后限定。
2. **摘要是"可署名的一等公民内容"，不是模型直出**：写入 frontmatter `summary`，由脚本草拟、人工校订后提交；页面上以 `摘要` 小标签区分于 `description`，避免读者把 AI 草稿当作者原话。依据：BBC/Apple 摘要失真事件。
3. **大纲由 AI 生成，作为文章论证的「口径」**（用户明确决定）：条目概括论证推进与关键判断，**不要求与正文标题逐条对应**，也不保留原词。取舍说明：这放弃了 information scent 中「链接标签=原文标题」的收益，因此大纲条目必须是**不可点击的纯文本**，不做锚点跳转；正文标题提取保留为离线兜底路径（`--offline`），用于没有模型凭据时。
4. **大纲默认折叠，用原生 `<details>/<summary>`**，标签写明内容与规模（如 `大纲 · 12 节`），让读者在展开前知道收益（渐进披露 + 自解释入口）。
5. **不折叠多数人需要的信息**：摘要、正文首段、系列导航都不进 details；折叠只服务大纲这种"地图型"信息。
6. **正文流内嵌、单列、层级 ≤2、条目 ≤12**；移动端 390px 必须无横向滚动。依据：NN/g 右栏风险 + 本仓 `--reading-width` 单列布局。
7. **仅对长文展示**：不按阅读时长硬编码门禁，改为**作者显式声明**——frontmatter 有 `summary` 才渲染摘要，有 ≥3 条 `outline` 才渲染大纲；回填时只覆盖长译文（建议 `readingTime ≥ 8` 或 H2 ≥ 3），短文不加块，避免制造噪音。
8. **不做锚点跳转（本期明确取舍）**：大纲作为"阅读地图"而非导航，避免半跳转体验与滚动位置丢失；同时保留未来演进触发器（当 H2 数 > 15 或读者反馈"想直达"时，再评估可点击大纲 + scroll-spy，需配套 sticky 侧栏与移动端方案）。
9. **可访问性硬要求**：`<details>/<summary>` 原生键盘可达、可见 focus、`aria` 标签清晰；构建期静态渲染，零运行时 JS、零模型调用。

## 5. 未验证 / 局限

- Substack TL;DR、NYT/Vox/Atlantic "What's in this article" 折叠目录、Medium 的阅读辅助：**未检索到可核验页面**（403/付费墙/未定位 URL），本文不作断言。
- Matter / Instapaper 是否有摘要或大纲能力：产品页未提供可引用描述，**未验证**。
- "默认折叠"的大纲转化率、展开率缺乏公开数据；建议上线后用轻量事件（可选、需先过隐私评审）或读者反馈校准。
- HN 评论为轶事证据，不能替代可用性测试；本期不安排用户测试，风险由"仅长文 + 可随时关闭"的渐进策略吸收。
- 阈值（回填范围 8 分钟 / 大纲 3–12 条）为经验值，需在回填 5–10 篇长译文后复核分布再定稿。
- 大纲条目由 AI 改写而非原文标题，存在「口径与正文标题措辞不一致」的风险；以「不点击、仅作阅读地图」的产品定位吸收，并依赖人工校订。
