# 阅读辅助块设计：Summary + 可折叠 Outline

状态：已定稿（2026-12-28）。调研依据：`docs/research/2026-12-28-reading-aids-research.md`。Issue：#47 / #48 / #49 / #50。

## 1. 背景与目标

从 X、论文和其他站点翻译来的长文越来越长，读者在正文前需要两样东西：

1. **Summary Block**：一段可独立阅读的摘要，先给结论，替代「先花 30 分钟读一遍」的决策成本。
2. **Outline Block**：一份 AI 生成的「阅读口径」——概括文章讲什么、按什么顺序推进，帮助读者在 10 秒内建立心智模型。

两者都是为 AI 时代快速阅读服务的辅助信息块，**不替代正文**。

## 2. 产品决策（用户拍板）

- **Outline 由 AI 生成**，作为文章论证的口径；**不要求与正文标题逐条对应**，也不做锚点跳转（调研建议 3 的原方案是「从 H2/H3 派生、保留原词」，此处以用户决定为准，见 §7）。
- **位置**：文章头部（标题、description、meta）之后、正文之前，单列正文流内嵌；**不做右侧吸顶栏**（NN/g：右栏存在 right-rail blindness，且仅大屏可用）。
- **形态**：两个 Block 上下相邻；Summary **常显不折叠**，Outline 用可折叠 Block 组件，**默认折叠**，点击展开。
- **数据来源**：内容 frontmatter，构建期静态读取；**不在构建期或运行时调用模型**。

## 3. 数据模型

`src/lib/content/schema.ts` 的 `frontmatterSchema` 增加两个可选字段：

```yaml
summary: "2–4 句、先结论后限定，中文 ≤ 160 字，可独立阅读。"
outline:
  - "问题：为什么长译文读完仍抓不住论点"
  - "方法：把文章拆成论证推进的 4–8 个环节"
```

| 字段 | 类型 | 约束 | 说明 |
| --- | --- | --- | --- |
| `summary` | `string`（可选） | 1–400 字符 | 与 `description` 语义不同：`description` 用于列表/SEO，`summary` 是给读者的结论段 |
| `outline` | `string[]`（可选） | 3–12 条，每条 1–120 字符 | AI 生成的口径条目，纯文本，不可点击 |

校验失败时报错指向具体文件；字段缺失时页面不渲染空容器。

## 4. 组件与布局

新增 `src/components/content/SummaryBlock.tsx`、`src/components/content/OutlineBlock.tsx`，由 `ArticleLayout` 在 `article-header` 与 `CodeBlockWrapper/article-body` 之间组合：

```
article-header（h1 / description / meta）
[reading-aids]
  ├─ SummaryBlock   ← 常显，<aside aria-label="文章摘要">
  └─ OutlineBlock   ← <details> 默认 closed，<summary> 含「文章脉络」与条目数
article-body
tags / series pagination / comments
```

- SummaryBlock：monospace 小标签「摘要」+ 正文段落；纯文本，不进入 tab 序列。
- OutlineBlock：原生 `<details>/<summary>`（键盘可达、无需 JS）；内部 `<ol>`，条目纯文本、无 `<a>`、无 `href`、无 `#` 锚点；标签形如 `文章脉络 · 6 条`。
- 展示条件：`summary` 非空才渲染 SummaryBlock；`outline.length >= 3` 才渲染 OutlineBlock。
- 视觉：沿用 `--border` / `--muted` / `--code` / `--accent` 等现有 token，左侧细强调线 + 轻背景，与站点克制、文本优先的基调一致；不新增设计系统。

## 5. 可访问性与兼容

- 原生 `<details>` 提供键盘与语义；`<summary>` 有可见 focus。
- 浅色/深色主题均需可读；390px 视口无横向滚动；长条目自然换行。
- 静态渲染、零运行时 JS、零模型调用；不改变正文标题的 `rehype-slug` 行为。
- `.md` 路由、RSS、sitemap、`llms.txt`、搜索索引无需变更（frontmatter 原样保留，页面结构由同一 `ContentRecord` 驱动）。

## 6. 离线生成与回填

- 脚本 `scripts/reading-aids.mjs`（npm script `reading-aids`），不接入 `build`/`test`：
  - `--slug` / `--type` / `--all-long` / `--dry-run` / `--force` / `--offline` / `--limit`。
  - 默认幂等：只处理缺 `summary` 或 `outline` 的条目；无变更不写文件。
  - `--offline`：不联网，从正文 H2/H3 确定性提取 outline 作为兜底；`summary` 保持不变。
  - 在线摘要生成：从环境变量读取 OpenAI 兼容凭据（仅检查变量名，不打印值），缺失即 fail-fast。
  - 产出为**草稿**，人工校订后提交；AI 摘要存在失真风险（BBC/Apple Intelligence 案例），不把模型直出当事实层。
- 回填范围：`x-essays` 合集长译文 + 其它 `readingTime ≥ 8` 或 H2 ≥ 3 的已发布长文；只写 `summary` / `outline` 两个字段，不重排 frontmatter。
- 本期回填由 AI 起草 + 人工/QA 抽查完成。

## 7. 与调研建议的偏差记录

| 调研建议 | 本设计 | 理由 |
| --- | --- | --- |
| 大纲从真实标题派生、保留原词 | AI 生成口径条目，不必对应标题 | 用户明确要求；放弃 information scent 收益，以「不可点击、仅作阅读地图」吸收风险；标题提取保留为 `--offline` 兜底 |
| 仅长文展示（按 readingTime 硬阈值） | 作者显式声明字段，回填只覆盖长文 | 静态站点由内容作者控制展示，避免代码层隐藏逻辑 |

## 8. 验收

- 单测：schema 校验（合法/超长/条数不足）、两个组件渲染（常显、默认折叠、无链接）。
- e2e：带 summary/outline 的长文详情页——摘要可见、`<details>` 默认 closed、展开后条目可见、无 `href="#..."`、390px 无横向滚动、键盘可展开。
- 全链路：`npm run lint && npm run typecheck && npm test && npm run build`。
- 回归：无 summary/outline 的文章页面不出现空块；草稿不泄漏。
