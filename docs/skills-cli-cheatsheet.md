# skills CLI Cheatsheet

`skills` is an open-source CLI ([vercel-labs/skills](https://github.com/vercel-labs/skills)) that installs and manages **skills** — reusable, procedural capabilities (SKILL.md files) for AI coding agents such as Claude Code, Cursor, and Windsurf. The public registry and leaderboard live at [skills.sh](https://www.skills.sh/).

Run it via `npx` — no global install required.

```
npx skills add <owner>/<repo>
```

---

## Install

```bash
npm i -g skills      # optional global install
# or run ad hoc:
npx skills <command>
```

Version at time of writing: **1.10.1**.

---

## Commands

| Command | Aliases | Purpose |
| --- | --- | --- |
| `skills add <pkg>` | `a` | Install a skill package |
| `skills use <pkg>@<skill>` | — | Generate a prompt to use one skill without installing |
| `skills remove [skills]` | `rm` | Remove installed skills |
| `skills list` | `ls` | List installed skills |
| `skills find [query]` | — | Interactive search |
| `skills update [skills...]` | `upgrade` | Update to latest versions |
| `skills install` | `i` | Restore from `skills-lock.json` |
| `skills init [name]` | — | Scaffold a new skill (`<name>/SKILL.md` or `./SKILL.md`) |
| `skills sync` | — | Sync skills from `node_modules` into agent directories |

### Package sources accepted by `add`

```
skills add vercel-labs/agent-skills          # owner/repo (GitHub)
skills add notion                            # registry short name
skills add https://github.com/vercel-labs/agent-skills
skills add https://notion.so/<skill-page>    # skill page URL
skills add https://skills.sh/p/<pack-id>     # an entire pack
```

---

## Flags

### Scope
| Flag | Effect |
| --- | --- |
| `-g, --global` | User-level (global) instead of project-level |
| `-p, --project` | Project-level only (update) |
| `-y, --yes` | Skip confirmation / scope prompts (auto-detect: project if in a project, else global) |

### Targeting
| Flag | Effect |
| --- | --- |
| `-a, --agent <agents>` | Target specific agents (`*` = all). Default: last selected, else detected |
| `-s, --skill <skills>` | Specific skills or glob patterns (`*` = all) |
| `--subagent <names>` | Install to Eve subagents (`root` for the root agent) |
| `--rename <name>` | Install one selected skill under a new name |
| `--all` | Shorthand for `--skill '*' --agent '*' -y` |

### Behavior & output
| Flag | Effect |
| --- | --- |
| `-l, --list` | List available skills in a repo without installing |
| `--copy` | Copy files instead of symlinking |
| `--full-depth` | Search all subdirs even when a root SKILL.md exists |
| `--force` | Reinstall already-installed skills |
| `--json` | Machine-readable JSON, no ANSI codes |
| `-q, --quiet` | Suppress informational output |
| `--dry-run` | Show what would change, change nothing |
| `--bypass-audit` | Skip skills.sh security audit checks |

### Lockfile & updates
| Flag | Effect |
| --- | --- |
| `--frozen-lockfile` | Fail rather than modify `skills-lock.json` (default in CI) |
| `--no-frozen-lockfile` | Allow lockfile changes in CI |
| `--source <source>` | Only check/update skills from this lock source |
| `--prune` | Remove verified project skills deleted upstream |
| `--discover` | Install new skills from tracked Git sources |

### sync-only
`-r, --recursive`, `--include <patterns>`, `--exclude <patterns>`, `--no-cleanup`, `--no-remote`

---

## Task recipes

```bash
# Install a collection, pick skills interactively
skills add vercel-labs/agent-skills

# Install everything in a pack
skills add https://skills.sh/p/<pack-id>

# Install globally, all skills, all agents, no prompts
skills add vercel-labs/agent-skills -g --all

# Install selected skills to specific agents
skills add vercel-labs/agent-skills --agent claude-code cursor --skill pr-review commit

# Preview a repo's skills without installing
skills add vercel-labs/agent-skills --list

# Machine-readable install
skills add vercel-labs/agent-skills --json -y

# Use a skill once without installing — pipe into an agent
skills use vercel-labs/agent-skills@vercel-optimize | claude
skills use vercel-labs/agent-skills --skill vercel-optimize --agent claude-code

# Query skills
skills ls                  # project skills
skills ls -g               # global skills
skills ls -a claude-code   # filter by agent
skills ls --json
skills find typescript
skills find react --owner vercel

# Maintenance
skills update              # all
skills update my-skill     # one
skills update -g           # global only
skills install             # restore from skills-lock.json
skills install --dry-run
skills init my-skill       # scaffold a new skill
skills sync -y

# Removal
skills remove                          # interactive
skills remove web-design               # by name
skills rm --global frontend-design
```

---

## Authoring a skill

```bash
skills init my-skill      # creates my-skill/SKILL.md
```

Each skill needs a `SKILL.md` with `name` and `description` frontmatter.

Host skills in a GitHub repo. A repo page on skills.sh lists every skill discovered in it.

### Sharing a collection: Packs

Packs are **unlisted** bundles that install with one command, mixing public skills, private files/folders/zips, and skills from connected GitHub repos. Every valid `SKILL.md` in a source is included.

- Create: sign in with Vercel → [skills.sh/packs/create](https://skills.sh/packs/create) → pick a team → add skills → copy install command.
- Install (no auth): `npx skills add https://skills.sh/p/<pack-id>`
- Update: `npx skills update` (only changed skills re-download).

Caveats: unlisted ≠ access-controlled — anyone with the URL can view/install it. Don't put secrets in a pack. Delete the pack to disable its install link. Builder omits binary files and individual files > 2 MB.

### Curating a repo page: `skills.sh.json`

Owners can group skills on their skills.sh repo page by committing `skills.sh.json` at the repo root (default branch). It only changes display — not CLI installs, not `SKILL.md` contents.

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

| Field | Type | Required | Notes |
| --- | --- | --- | --- |
| `$schema` | string | no | Editor autocomplete/validation |
| `notGrouped` | `"top"` \| `"bottom"` | no | Placement of ungrouped skills (default `bottom`) |
| `groupings` | array | yes | ≥1 group; each needs a non-empty `title` and ≥1 `skills` entry |

Matching: use the skill slug from its skills.sh URL; case-insensitive; spaces/underscores ≡ hyphens; first group wins on duplicates; unknown names ignored. Limits: first 50 groups, first 500 skills per group. Changes are picked up on the next CLI install (telemetry enabled), then after the page cache refreshes.

---

## Discovering skills

- **Leaderboard:** [skills.sh](https://www.skills.sh/) — ranked by anonymous install counts from the CLI.
- **Official skills:** [skills.sh/official](https://www.skills.sh/official) — skills published by the makers (Anthropic, AWS, Datadog, Firebase, HashiCorp, LaunchDarkly, Mapbox, and others) for their own products.

### Install-count badge

```markdown
[![skills.sh](https://skills.sh/b/owner/repo)](https://skills.sh/owner/repo)
```

---

## Security & telemetry

- **Audit:** skills are routinely audited for malicious content. Report issues at [security.vercel.com](https://security.vercel.com/). The ecosystem is not guaranteed safe — review skills before installing. `--bypass-audit` skips these checks when you must.
- **Telemetry:** anonymous by default (skill name, skill files, timestamp) and powers the leaderboard. Opt out with:

```bash
export DISABLE_TELEMETRY=1
```

---

## Sources

- [skills.sh](https://www.skills.sh/)
- [Docs](https://www.skills.sh/docs) · [CLI](https://www.skills.sh/docs/cli) · [FAQ](https://www.skills.sh/docs/faq)
- [Customize](https://www.skills.sh/docs/customize) · [Packs](https://www.skills.sh/docs/packs) · [Official](https://www.skills.sh/official)
- [vercel-labs/skills](https://github.com/vercel-labs/skills)
