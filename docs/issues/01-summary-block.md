# Issue 01 — 文章详情页增加常显 Summary Block

**类型**：feature · **级别**：M · **依赖**：无（可独立发布，字段可选）

## 背景

长译文（`content/writing/llm-multi-agent-orchestration-survey` 859 行、`get-attention-lost-trust-era` 635 行）读起来最大的失败模式是"读了 3 分钟还找不到论点"。HN 读者原话："I gave up reading the article. It feels like a word-salad, and I'm getting lost trying to find the point"（https://news.ycombinator.com/item?id=43765418）；也有读者明确希望有人"boil down"这类 wall of text（https://news.ycombinator.com/item?id=9945505）。NN/g 的扫描研究发现 79% 用户从不逐字读页面，建议倒金字塔（结论先行）：https://www.nngroup.com/articles/how-users-read-on-the-web/ 。

现状：文章页只有 `description`（一句话，用于 SEO/列表），正文前没有可独立阅读的摘要。调研详见 `docs/research/2026-12-28-reading-aids-research.md`（建议 1、2、5）。

## 方案要点

- `frontmatterSchema` 增加可选 `summary: z.string().min(1).max(400)`（中文 ≤120 字 / 3–5 句）。
- 新组件 `src/components/content/SummaryBlock.tsx`：`<aside aria-label="文章摘要">`，`<p className="sidebar-label">摘要</p>` + 正文；样式复用现有 token（`--border`/`--muted`/`--code`），不新增设计系统。
- 渲染位置：`ArticleLayout` 中 `article-header` 之后、`article-body` 之前。
- 展示条件：`entry.summary` 存在。**摘要永不折叠**（GOV.UK details 规则：不要隐藏多数用户需要的信息）。
- 摘要是人工校订内容，页面不声称"AI 生成"；若有 AI 参与，由作者校订后等同于作者文字。

## 验收标准

**Given** 一篇文章 frontmatter 含 `summary`
**When** GET `/{type}/{slug}`
**Then** 在 `h1`/meta 之后、正文 `article-body` 之前出现带 `摘要` 标签的块，文本与 frontmatter 完全一致，且该块不包含 `<details>`

**Given** 一篇文章 frontmatter 不含 `summary`
**When** 渲染页面 / `/rss.xml` / `/search-index.json` / `/{type}/{slug}.md` / `/llms.txt`
**Then** 页面无空容器、无占位文案；构建通过，其它输出不因该字段缺失而报错

**Given** 390px 视口
**When** 打开带摘要的长文
**Then** 摘要块单列、无横向滚动，与正文左对齐，对比度满足 WCAG AA

**Given** 键盘用户
**When** Tab 遍历页面
**Then** 摘要块不引入新的不可聚焦控件（纯文本块，不进入 tab 序列）

**Given** `summary` 超过 400 字符
**When** 运行内容校验
**Then** 构建/校验失败并给出指向该文件的错误信息

## 非目标

- 不在构建期或运行时调用任何模型；不做多语言摘要。
- 不修改 `description` 语义，不用摘要替换 SEO metadata。
- 不做摘要折叠、不做"展开全文摘要"、不做阅读进度联动。
- 不批量回填历史文章（由 Issue 03 负责长译文回填）。
