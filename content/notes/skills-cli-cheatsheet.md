---
title: "skills CLI 速查表：装 Skill、筛 Agent、发自己的"
description: "vercel-labs/skills 的命令、参数、锁文件行为和常见组合一次列清，另附 SKILL.md 编写、Pack 打包与 skills.sh.json 仓库页分组的要点。"
date: "2026-12-16"
type: "notes"
kind: "resource"
resourceType: "github"
resourceUrl: "https://github.com/vercel-labs/skills"
github: "vercel-labs/skills"
tags:
  - Skill
  - CLI
  - Agent
  - 速查表
  - 资源
draft: false
---

Skill 是可复用的能力包，落到文件系统上通常就是一个带 `name` 和 `description` frontmatter 的 `SKILL.md`。`skills` 是这个生态的官方 CLI，负责把 Skill 装进 Claude Code、Cursor、Windsurf 这类 Agent 的目录，也负责更新、移除和还原。

它是开源项目 [vercel-labs/skills](https://github.com/vercel-labs/skills)，公共注册表和安装量排行榜在 [skills.sh](https://www.skills.sh/)。用 `npx` 就能跑，不需要先全局安装：

```bash
npx skills add <owner>/<repo>
```

下面这份速查表按版本 `1.10.1` 的 `--help` 输出和官方文档整理。命令、参数、锁文件行为都可以照抄。

## 装 CLI

```bash
npm i -g skills        # 全局安装
npx skills <command>   # 或者每次临时运行
```

个人站和团队仓库建议用项目级安装，配合锁文件，环境之间能对齐。

## 命令一览

| 命令 | 别名 | 用途 |
|---|---|---|
| `skills add <pkg>` | `a` | 安装一个 Skill 包 |
| `skills use <pkg>@<skill>` | — | 生成一段 prompt，临时用某个 Skill 而不安装 |
| `skills remove [skills]` | `rm` | 移除已安装的 Skill |
| `skills list` | `ls` | 列出已安装的 Skill |
| `skills find [query]` | — | 交互式搜索 |
| `skills update [skills...]` | `upgrade` | 更新到最新版本 |
| `skills install` | `i` | 从 `skills-lock.json` 还原 |
| `skills init [name]` | — | 初始化一个 Skill，生成 `<name>/SKILL.md` 或 `./SKILL.md` |
| `skills sync` | — | 把 `node_modules` 里的 Skill 同步到各 Agent 目录 |

`add` 和 `install` 的关系容易混。`add` 带包名时就是安装；`install` 不带参数时，才是照着锁文件还原，适合 CI 和换机。

## 能从哪里装

```bash
skills add vercel-labs/agent-skills          # owner/repo，GitHub
skills add notion                            # 注册表短名
skills add https://github.com/vercel-labs/agent-skills
skills add https://notion.so/<skill-page>    # Skill 详情页链接
skills add https://skills.sh/p/<pack-id>     # 整个 Pack
```

`add` 只传一个包时，默认走交互式选择。脚本里跑记得加 `-y`，否则会停在确认提示上。

## 参数

### 作用域

| 参数 | 效果 |
|---|---|
| `-g, --global` | 装到用户级，而不是当前项目 |
| `-p, --project` | 只处理项目级，用于 `update` |
| `-y, --yes` | 跳过确认和作用域提示；自动判断，在项目里选项目，否则选全局 |

### 目标定向

| 参数 | 效果 |
|---|---|
| `-a, --agent <agents>` | 指定目标 Agent，`*` 表示全部；默认是上次选的，否则自动检测 |
| `-s, --skill <skills>` | 指定 Skill 名或 glob 模式，`*` 表示全部 |
| `--subagent <names>` | 装到 Eve 子智能体，`root` 表示根智能体 |
| `--rename <name>` | 把选中的那个 Skill 换个名字安装 |
| `--all` | 等价于 `--skill '*' --agent '*' -y` |

`--rename` 解决的是重名冲突。同一台机器上装两个同名 Skill，链接会互相覆盖，换名比挪目录省事。

### 行为与输出

| 参数 | 效果 |
|---|---|
| `-l, --list` | 只列出仓库里有哪些 Skill，不安装 |
| `--copy` | 复制文件，而不是软链接 |
| `--full-depth` | 根目录有 `SKILL.md` 时也继续搜索所有子目录 |
| `--force` | 重新安装已经装过的 Skill |
| `--json` | 输出机器可读 JSON，不带 ANSI 颜色码 |
| `-q, --quiet` | 抑制信息性输出 |
| `--dry-run` | 只显示会改什么，不动文件 |
| `--bypass-audit` | 跳过 skills.sh 的安全审计检查 |

默认行为是软链接到 Agent 目录，所以 `skills update` 之后不用重装。`--copy` 用于不支持软链接的场景，比如某些容器挂载和 Windows 共享目录，代价是更新要手动重跑。

### 锁文件与更新

| 参数 | 效果 |
|---|---|
| `--frozen-lockfile` | 不允许改动 `skills-lock.json`，需要改就报错；CI 下默认开启 |
| `--no-frozen-lockfile` | 允许在 CI 下改动锁文件 |
| `--source <source>` | 只检查或更新来自该 lock source 的 Skill |
| `--prune` | 移除上游已经删除、且本地确认过的项目级 Skill |
| `--discover` | 从已跟踪的 Git 源安装新增的 Skill |

`--prune` 和 `--discover` 是一对。前者做减法，处理上游删掉的东西；后者做加法，捡起上游新加的 Skill。两者都默认不动手，只在显式指定时执行。

### 仅 `sync` 可用

`-r, --recursive`、`--include <patterns>`、`--exclude <patterns>`、`--no-cleanup`、`--no-remote`。

## 常用组合

```bash
# 交互式挑选，适合第一次摸一个仓库
skills add vercel-labs/agent-skills

# 预览仓库里有哪些 Skill，不装
skills add vercel-labs/agent-skills --list

# 全局、全部 Skill、全部 Agent、免确认
skills add vercel-labs/agent-skills -g --all

# 只装两个 Skill 到两个 Agent
skills add vercel-labs/agent-skills --agent claude-code cursor --skill pr-review commit

# CI 或脚本里用
skills add vercel-labs/agent-skills --json -y

# 临时用一次，不装：生成 prompt 管道给 Agent
skills use vercel-labs/agent-skills@vercel-optimize | claude
skills use vercel-labs/agent-skills --skill vercel-optimize --agent claude-code

# 查询
skills ls                  # 项目级
skills ls -g               # 全局
skills ls -a claude-code   # 按 Agent 过滤
skills ls --json
skills find typescript
skills find react --owner vercel

# 维护
skills update              # 全部
skills update my-skill     # 单个
skills update -g           # 仅全局
skills install --dry-run   # 先看会还原什么
skills sync -y

# 移除
skills remove                        # 交互式
skills remove web-design             # 按名字
skills rm --global frontend-design
```

`skills use` 值得单独提一句。它不写磁盘，只输出一段引导文字，把某个 Skill 塞进当前会话。试一个新 Skill 之前，先用它跑一遍，比装完再删干净。

## 写自己的 Skill

```bash
skills init my-skill      # 生成 my-skill/SKILL.md
```

Skill 托管在 GitHub 仓库里，每个 Skill 目录下一个 `SKILL.md`，frontmatter 至少要有 `name` 和 `description`。仓库页面上会列出从该仓库里发现的所有 Skill。

一个仓库可以放多个 Skill。目录结构保持一 Skill 一文件夹，不要把所有内容塞进根目录的 `SKILL.md`，否则 `--full-depth` 才会去搜子目录。

## 用 Pack 发一组

Pack 是把若干 Skill 打成一组、一条命令装完的方式。它是 unlisted 的集合，可以混公共 Skill、私有文件或文件夹或 zip、以及来自已连接 GitHub 仓库的 Skill。一个来源里所有合法的 `SKILL.md` 都会被收录。

创建需要 Vercel 账号：打开 [Create pack](https://skills.sh/packs/create)，登录，起名，选一个 team，加 Skill，然后复制安装命令。

安装不需要认证：

```bash
npx skills add https://skills.sh/p/<pack-id>
```

更新走普通命令，只重新下载有变化的 Skill：

```bash
npx skills update
npx skills update <skill>
```

几个边界要记牢。unlisted 不等于访问受控，拿到 URL 的任何人都能看、能装。别把密钥或凭证放进 Pack。想让安装链接失效，就删掉这个 Pack。构建器会跳过二进制文件和单个超过 2 MB 的文件。

## 整理仓库页：`skills.sh.json`

仓库所有者可以在仓库根目录提交一个 `skills.sh.json`，把 skills.sh 上的仓库页面按主题分组。它只影响页面展示，不改 CLI 的安装行为，也不动任何 `SKILL.md` 的内容。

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
|---|---|---|---|
| `$schema` | string | 否 | 编辑器补全与校验，不用 schema 校验时可以省 |
| `notGrouped` | `"top"` 或 `"bottom"` | 否 | 未分组 Skill 的位置，默认 `bottom` |
| `groupings` | array | 是 | 分组列表，每组要有非空 `title` 和至少一个 `skills` |

`groupings` 每项还能带 `description`，显示在标题下面。

匹配规则按 skill slug，也就是 skills.sh URL 最后一段。大小写不敏感，空格和下划线当连字符处理。同一个 Skill 出现在多个组里，第一组生效。写了不存在的名字会被忽略。

限制是前 50 组、每组前 500 个 Skill，超出的部分丢掉，非法分组跳过。文件缺失或格式不对，页面回落到默认列表。

生效有个前提：skills.sh 只在下一次用 CLI 安装该仓库的 Skill 时，在后台读默认分支上的这个文件。光是打开仓库页不会触发检查。页面本身还有缓存，所以改完要等安装事件处理完、缓存刷新过才看得到。

## 怎么找到 Skill

排行榜在 [skills.sh](https://www.skills.sh/)，按 CLI 上报的匿名安装量排。官方 Skill 单独收在 [skills.sh/official](https://www.skills.sh/official)，是厂商为自己的产品发布的，比如 Anthropic、AWS、Datadog、Firebase、HashiCorp、LaunchDarkly、Mapbox 这些。

想在 README 里挂安装量徽章：

```markdown
[![skills.sh](https://skills.sh/b/owner/repo)](https://skills.sh/owner/repo)
```

## 安全与 telemetry

Skill 会被定期审计以排查恶意内容，安全问题报到 [security.vercel.com](https://security.vercel.com/)。官方同时说明了不保证生态里每个 Skill 都安全，安装前自己看一眼内容比较稳妥。`--bypass-audit` 是在你明确知道风险、必须跳过检查时用的，不该出现在日常脚本里。

telemetry 默认开着，内容是 Skill 名、Skill 文件和一次时间戳，用来驱动排行榜，不收集个人信息和设备信息。要关掉：

```bash
export DISABLE_TELEMETRY=1
```

副作用是装得再勤也不会进排行榜。自己维护私有 Skill 的话，关掉没有损失。

## 项目资料

<GithubRepoCard repo="vercel-labs/skills" />

## 参考来源

- [skills.sh](https://www.skills.sh/)
- [文档](https://www.skills.sh/docs)、[CLI](https://www.skills.sh/docs/cli)、[FAQ](https://www.skills.sh/docs/faq)
- [Customize](https://www.skills.sh/docs/customize)、[Packs](https://www.skills.sh/docs/packs)、[Official](https://www.skills.sh/official)
- [vercel-labs/skills](https://github.com/vercel-labs/skills)
