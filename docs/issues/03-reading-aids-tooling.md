# Issue 03 — AI 生成 summary / outline 的离线脚本与内容回填

**类型**：tooling · **级别**：M · **依赖**：Issue 01、02（schema 字段先落地）

## 背景

Summary 与 Outline 由 frontmatter 静态读取（构建期零模型调用），因此需要一条**可重复、可审计**的离线生成链：读内容 → 产出草稿 → 人工校订 → 写入 frontmatter。参考同类产品：Readwise Reader 的 Ghostreader 做"define terms / simplify complex language"（https://readwise.io/read），属于运行时 AI；本仓刻意选择**离线 + 落盘 + 人工校订**，因为 AI 摘要存在事实失真风险（BBC 研究，Apple Intelligence 曾生成不实标题：https://www.theregister.com/2025/02/12/bbc_ai_news_accuracy/ ）。

同时 Outline 有一条**不依赖模型的路径**：正文标题本身即结构（H2/H3），可确定性提取；模型只用于可选的"一句话 gloss"，且可为空。

## 方案要点

- `scripts/reading-aids.mjs`：
  - 参数：`--type writing|notes|thoughts`、`--slug <slug>`（可重复）、`--all-long`、`--dry-run`、`--force`、`--with-gloss`、`--limit N`。
  - 幂等：默认只处理缺 `summary` 或 `outline` 的条目；`--force` 才覆盖；无变更不写文件。
  - Outline 优先从 Markdown AST/正则提取 H2/H3（保留原文、忽略代码块内的 `#`），模型仅生成可选 gloss。
  - Summary 由模型草拟（3–5 句、先结论），写入时在文件顶部保留既有顺序与注释，不做整文件重排。
  - 凭据：从环境变量读取（`DEEPSEEK_API_KEY` / `OPENAI_API_KEY` 等），缺失即 fail-fast 退出并提示；**不写入仓库、不打印值**。
  - 网络：区分 `--offline`（只用标题生成 outline，跳过 summary）。
  - 输出：变更文件列表 + 未变更原因 + token/耗时汇总（便于成本复盘）。
- `package.json` 脚本：`reading-aids`（不接入 `build`/`test`，避免 CI 依赖网络或密钥）。
- 回填范围：`content/writing` 中 `readingTime ≥ 8` 或 H2 ≥ 3 的文章，优先 `x-essays` 合集内长译文。

## 验收标准

**Given** 一篇 859 行长译文且 frontmatter 无 `summary`
**When** `node scripts/reading-aids.mjs --slug llm-multi-agent-orchestration-survey --dry-run`
**Then** 输出将写入的 `summary` 与 outline 条目数，且**不修改任何文件**（`git status --short` 为空）

**Given** 已生成过一次的内容
**When** 再跑一次同样的命令（不带 `--force`）
**Then** 报告 "0 files changed" 并退出码 0

**Given** 环境中缺少模型凭据
**When** 运行带摘要生成的命令
**Then** 5 秒内以非 0 退出码结束，错误信息只含变量名不含值

**Given** `--offline`
**When** 运行
**Then** 仅写入 `outline`（来自真实标题），不发起任何网络请求，`summary` 保持不变

**Given** 正文含 fenced code block（``` 内的 `## foo`）
**When** 提取 outline
**Then** 代码块内的 `##` 不进入 outline，条目顺序与文中标题一致

**Given** 回填后的文章
**When** `npm run lint && npm run typecheck && npm run build`
**Then** 全部通过，且页面渲染出的 summary/outline 与 frontmatter 一致

## 非目标

- 不让脚本自动提交、自动 push 或修改 git 分支。
- 不在 CI / `npm run build` / Vercel 中调用模型。
- 不做多语言版本、不做逐段翻译质量评估。
- 不追求"零人工"：脚本产出的是**草稿**，人工校订是流程的一部分。
