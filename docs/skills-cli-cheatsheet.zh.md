# skills CLI 速查表(Cheatsheet)

`skills` 是一个开源 CLI([vercel-labs/skills](https://github.com/vercel-labs/skills)),用来为 AI 编程智能体(如 Claude Code、Cursor、Windsurf)安装和管理 **skills**——即可复用的、过程性的能力,本质是一个个 `SKILL.md` 文件。公共注册表和排行榜在 [skills.sh](https://www.skills.sh/)。

通过 `npx` 直接运行,无需全局安装:

```bash
npx skills add <owner>/<repo>
```

---

## 安装 CLI

```bash
npm i -g skills      # 可选:全局安装
# 或者临时运行:
npx skills <command>
```

写作时的版本:**1.10.1**。

---

## 命令一览

| 命令 | 别名 | 用途 |
| --- | --- | --- |
| `skills add <pkg>` | `a` | 安装一个 skill 包 |
| `skills use <pkg>@<skill>` | — | 生成一段 prompt,临时使用某个 skill 而不安装 |
| `skills remove [skills]` | `rm` | 移除已安装的 skills |
| `skills list` | `ls` | 列出已安装的 skills |
| `skills find [query]` | — | 交互式搜索 |
| `skills update [skills...]` | `upgrade` | 更新到最新版本 |
| `skills install` | `i` | 从 `skills-lock.json` 还原 |
| `skills init [name]` | — | 初始化一个新 skill(生成 `<name>/SKILL.md` 或 `./SKILL.md`) |
| `skills sync` | — | 把 `node_modules` 里的 skills 同步到各 agent 目录 |

### `add` 接受的包来源

```bash
skills add vercel-labs/agent-skills          # owner/repo(GitHub)
skills add notion                            # 注册表短名
skills add https://github.com/vercel-labs/agent-skills
skills add https://notion.so/<skill-page>    # skill 页面链接
skills add https://skills.sh/p/<pack-id>     # 整个 pack
```

---

## 常用参数(Flags)

### 作用域

| 参数 | 效果 |
| --- | --- |
| `-g, --global` | 用户级(全局),而非项目级 |
| `-p, --project` | 仅项目级(用于 update) |
| `-y, --yes` | 跳过确认/作用域提示(自动判断:在项目里就选项目,否则选全局) |

### 目标定向

| 参数 | 效果 |
| --- | --- |
| `-a, --agent <agents>` | 指定目标 agent(`*` 表示全部)。默认:上次选择的,否则自动检测 |
| `-s, --skill <skills>` | 指定 skill 名或 glob 模式(`*` 表示全部) |
| `--subagent <names>` | 安装到 Eve 子智能体(`root` 表示根智能体) |
| `--rename <name>` | 把选中的那个 skill 以新名字安装 |
| `--all` | `--skill '*' --agent '*' -y` 的简写 |

### 行为与输出

| 参数 | 效果 |
| --- | --- |
| `-l, --list` | 只列出仓库里有哪些 skill,不安装 |
| `--copy` | 复制文件而非软链接 |
| `--full-depth` | 即使根目录有 SKILL.md 也搜索所有子目录 |
| `--force` | 重新安装已装过的 skills |
| `--json` | 输出机器可读的 JSON,不带 ANSI 颜色码 |
| `-q, --quiet` | 抑制信息性输出 |
| `--dry-run` | 只展示会改什么,不实际改动 |
| `--bypass-audit` | 跳过 skills.sh 的安全审计检查 |

### 锁文件与更新

| 参数 | 效果 |
| --- | --- |
| `--frozen-lockfile` | 不修改 `skills-lock.json`,否则报错(CI 下默认) |
| `--no-frozen-lockfile` | 允许在 CI 下改动锁文件 |
| `--source <source>` | 只检查/更新来自该 lock source 的 skills |
| `--prune` | 移除上游已删除的、已确认的项目 skills |
| `--discover` | 从已跟踪的 Git 源安装新 skills |

### 仅 sync 可用
`-r, --recursive`、`--include <patterns>`、`--exclude <patterns>`、`--no-cleanup`、`--no-remote`

---

## 任务速查

```bash
# 安装一个集合,交互式挑选 skills
skills add vercel-labs/agent-skills

# 安装整个 pack
skills add https://skills.sh/p/<pack-id>

# 全局安装全部 skills、全部 agents、免确认
skills add vercel-labs/agent-skills -g --all

# 安装指定 skills 到指定 agents
skills add vercel-labs/agent-skills --agent claude-code cursor --skill pr-review commit

# 预览仓库里有哪些 skills,不安装
skills add vercel-labs/agent-skills --list

# 机器可读输出
skills add vercel-labs/agent-skills --json -y

# 临时用一次某个 skill,不安装——管道喂给 agent
skills use vercel-labs/agent-skills@vercel-optimize | claude
skills use vercel-labs/agent-skills --skill vercel-optimize --agent claude-code

# 查询
skills ls                  # 项目级 skills
skills ls -g               # 全局 skills
skills ls -a claude-code   # 按 agent 过滤
skills ls --json
skills find typescript
skills find react --owner vercel

# 维护
skills update              # 全部
skills update my-skill     # 单个
skills update -g           # 仅全局
skills install             # 从 skills-lock.json 还原
skills install --dry-run
skills init my-skill       # 初始化一个新 skill
skills sync -y

# 移除
skills remove                          # 交互式
skills remove web-design               # 按名字
skills rm --global frontend-design
```

---

## 编写自己的 skill

```bash
skills init my-skill      # 生成 my-skill/SKILL.md
```

每个 skill 需要一个 `SKILL.md`,带 `name` 和 `description` frontmatter。

skills 托管在 GitHub 仓库里。skills.sh 的仓库页面会列出该仓库中发现的所有 skills。

### 用 Packs 分享一组 skills

Packs 是**未公开列出(unlisted)**的 skills 集合,一条命令即可安装,可混合公共 skills、私有文件/文件夹/zip,以及来自已连接 GitHub 仓库的 skills。一个来源里所有合法的 `SKILL.md` 都会被收录。

- 创建:用 Vercel 登录 → [skills.sh/packs/create](https://skills.sh/packs/create) → 选一个 team → 添加 skills → 复制安装命令。
- 安装(无需认证):`npx skills add https://skills.sh/p/<pack-id>`
- 更新:`npx skills update`(只重新下载发生变化的 skills)。

注意:unlisted 不等于访问受控——拿到 URL 的任何人都能查看和安装。别把密钥放进 pack。删除 pack 即可让安装链接失效。构建器会跳过二进制文件,以及单个超过 2 MB 的文件。

### 用 `skills.sh.json` 整理仓库页面

仓库所有者可以在仓库根目录提交一个 `skills.sh.json`,把 skills.sh 上的仓库页面按分组展示。它只影响页面显示——不影响 CLI 安装,也不改动 `SKILL.md` 内容。

```json
{
  "$schema": "https://skills.sh/schemas/skills.sh.schema.json",
  "notGrouped": "bottom",
  "groupings": [
    {
      "title": "React",
      "description": "Skills for React and frontend engineering.",
      "skills": ["vercel-react-best-practices", "vercel-composition-patterns"]
    }
  ]
}
```

| 字段 | 类型 | 必填 | 说明 |
| --- | --- | --- | --- |
| `$schema` | string | 否 | 编辑器自动补全/校验 |
| `notGrouped` | `"top"` \| `"bottom"` | 否 | 未分组 skills 的位置(默认 `bottom`) |
| `groupings` | array | 是 | 至少 1 组;每组需非空 `title` 和至少 1 个 `skills` |

匹配规则:用 skills.sh URL 里的 skill slug;大小写不敏感;空格/下划线等同连字符;重复出现时第一组优先;不存在的名字会被忽略。限制:最多前 50 组、每组前 500 个 skills。改动会在下一次 CLI 安装(开启 telemetry)后被采集,再等页面缓存刷新后生效。

---

## 发现 skills

- **排行榜:** [skills.sh](https://www.skills.sh/)——按 CLI 匿名安装量排名。
- **官方 skills:** [skills.sh/official](https://www.skills.sh/official)——由厂商自己为其产品发布的 skills(Anthropic、AWS、Datadog、Firebase、HashiCorp、LaunchDarkly、Mapbox 等)。

### 安装量徽章

```markdown
[![skills.sh](https://skills.sh/b/owner/repo)](https://skills.sh/owner/repo)
```

---

## 安全与 telemetry

- **审计:** skills 会被定期审计以排查恶意内容。安全问题报告到 [security.vercel.com](https://security.vercel.com/)。官方不保证生态里每个 skill 都安全——安装前请自行审查。`--bypass-audit` 会在必要时跳过这些检查。
- **telemetry:** 默认匿名开启(skill 名、skill 文件、时间戳),用于驱动排行榜。可用以下方式关闭:

```bash
export DISABLE_TELEMETRY=1
```

---

## 参考来源

- [skills.sh](https://www.skills.sh/)
- [文档](https://www.skills.sh/docs) · [CLI](https://www.skills.sh/docs/cli) · [FAQ](https://www.skills.sh/docs/faq)
- [Customize](https://www.skills.sh/docs/customize) · [Packs](https://www.skills.sh/docs/packs) · [Official](https://www.skills.sh/official)
- [vercel-labs/skills](https://github.com/vercel-labs/skills)
