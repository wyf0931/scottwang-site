---
title: "用 Gemini Neon 4 构建可靠的 AI Agent"
description: "一份构建可靠 AI Agent 的实用手册（playbook），由 Google 团队 8 段公开分享整理而成。它把 agent 当作一套围绕 model 构建的软件系统，而不是一个大 prompt，覆盖架构选型、tool 设计、graph 与 loop 工程、memory、评估策略、CI/CD 门禁和可观测性。"
date: "2026-12-01"
type: "notes"
kind: "note"
tags:
  - AI
  - Agent
  - 架构
---

这是一份构建可靠 AI Agent 的实用手册（playbook），由 Google 团队 8 段公开分享的字幕整理而成。它把 agent 当作一套围绕 model 构建的软件系统，而不是一个大 prompt，覆盖架构选型、tool 设计、graph 与 loop 工程、memory、评估策略、CI/CD 门禁和可观测性，并给出推荐的生产架构、项目结构、prompt 模板与发布检查清单。适合想把 agent 从 demo 推向生产环境的工程师。原文档见 [Google Docs](https://docs.google.com/document/d/1hf0lKt1NqZoJ8pdXcOgArjJULEgaFw5a/preview)。

> 本文用 `Gemini Neon 4` 作为所选推理模型的名称。请替换成你所用 SDK 中的实际模型标识符。下文架构与 model、framework 无关。

## 1. 核心理念

一个可靠的 agent，本质是一套围绕 model 构建的软件系统，而不是一个大 prompt。

用 model 来做解读、推理和不确定情况下的决策。用普通代码来做精确计算、强制检查、权限、关键排序和不可逆操作。

```
Agent system = Model + Tools + State + Control flow + Guardrails + Evals
```

实用规则如下。

```
Deterministic work       → function or service
Ambiguous reasoning      → Gemini Neon 4
Mandatory sequence       → workflow or graph
Iterative improvement    → bounded loop
Irreversible action      → validation + confirmation + audit
```

在代码能保证准确的地方，不要要求 model 去“保持准确”。

## 2. 架构选择

从能解决问题的最小设计开始。只有当有可度量的理由时，才增加复杂度。

| 架构 | 最适用场景 | 主要优势 | 主要风险 |
| :-- | :-- | :-- | :-- |
| 单 agent | 任务小、tool 少、动作顺序自适应 | 简单灵活 | 复杂度上升后容易失控 |
| 顺序 workflow | 步骤固定顺序执行 | 可预测 | 不灵活 |
| 并行 workflow | 独立子任务 | 延迟更低 | 成本更高、合并更复杂 |
| agent 团队 | 稳定的专业分工 | 指令与上下文相互隔离 | 委派与交接容易失败 |
| graph workflow | 必需步骤、分支、审批、暂停 | 可控且可审计 | 工程开销更大 |
| 动态 graph | workflow 形状随输入变化 | 自适应 | 更难测试和约束 |

### 决策树

1. 一个 model 加两到五个 tool 能否可靠解决该任务？
   - 能，先用单个 agent。
   - 不能，继续往下。
2. 是否存在稳定、独立的职责范围？
   - 是，引入专业 agent。
3. 是否存在强制步骤、资金操作、审批或策略要求？
   - 是，用 graph 和确定性 node 强制实现。
4. 是否有一些读取或调研任务相互独立？
   - 是，并行执行，并加一个 join/汇总步骤。
5. 是否需要重复执行，直到满足某个客观标准？
   - 是，用带外部 evaluator 的有界 loop。

### 什么时候不用 graph

不要仅仅因为系统被描述为“agentic”就搭建 graph。几个函数加一个 agent 往往更快、更便宜、更好维护。

当你需要对以下方面做显式控制时，才使用 graph。

- 必需步骤；
- 并行执行；
- 数据依赖；
- 停止点；
- 人工决策；
- 产生结果的路径。

## 3. 推荐的生产架构

```
User / Event
    │
    ▼
Input validation ──► Authentication / Authorization
    │
    ▼
Deterministic router
    │
    ├──► Simple response
    ├──► Single-agent loop
    ├──► Sequential workflow
    └──► Graph workflow
              │
              ├──► Data retrieval nodes
              ├──► Gemini Neon 4 reasoning nodes
              ├──► Deterministic policy nodes
              ├──► Tool/action nodes
              ├──► Independent reviewer
              └──► Human approval
    │
    ▼
Output validation ──► Audit log ──► Response
```

### 围绕 model 的四层

#### 第 1 层 · Learn

只给 agent 相关且最新的上下文。

- 一份简洁的仓库或领域地图；
- 当前计划和任务状态；
- 相关文档；
- 按需加载的 skill；
- 准确的用户事实和相关语义 memory。

不要把整本手册塞进 system prompt。

#### 第 2 层 · Guard

用确定性控制把 model 包起来。

- schema 校验；
- 类型检查和编译；
- 单元测试和集成测试；
- linter；
- secret 扫描；
- SAST 和依赖扫描；
- 时间、迭代、token 和成本预算；
- tool 和路径 allowlist；
- 每个动作的服务端授权。

#### 第 3 层 · Review

把生成与批判分开。

- 在全新、独立的上下文中运行 reviewer；
- 对照需求和 rubric 比较结果；
- UI 相关的工作检查截图或视频；
- 代码改动审查 diff、架构和范围；
- 关键操作的最终审批保留给人。

#### 第 4 层 · Score

评估整个 harness，而不只是最终答案。

- tool 选择；
- tool 参数；
- 动作顺序；
- 交接质量；
- 真实世界的结果；
- 成本和延迟；
- 多次运行的稳定性；
- 更换 model、prompt 或 tool 后的回归。

## 4. Tool 设计

tool 是 model 与真实世界之间的契约。它的公共接口应该比底层服务更窄。

### 一个好 tool 应具备

- 一个清晰的职责；
- 严格的输入 schema；
- 结构化的结果；
- 显式的错误类型；
- 最小权限访问；
- 超时；
- 尽可能幂等；
- 一个 trace ID；
- 读取与副作用之间的明确区分。

示例。

```json
{
  "name": "create_refund",
  "description": "Creates a refund only after eligibility has been verified",
  "input_schema": {
    "type": "object",
    "required": ["order_id", "amount", "eligibility_token"],
    "properties": {
      "order_id": {"type": "string"},
      "amount": {"type": "number", "minimum": 0},
      "eligibility_token": {"type": "string"},
      "idempotency_key": {"type": "string"}
    },
    "additionalProperties": false
  },
  "side_effect": true,
  "requires_confirmation": true
}
```

避免宽泛的 tool。

```
manage_order(order_id, action, options)
```

优先窄操作。

```
get_order(order_id)
check_refund_eligibility(order_id)
preview_refund(order_id, amount)
create_refund(order_id, amount, eligibility_token, idempotency_key)
```

model 不应该自己计算精确退款金额、验证自己的权限，或声称某个操作成功了。这些要由代码来做。

## 5. Graph 工程

graph 描述工作单元之间的关系。

- **Node：** 函数、model 调用、agent、等待状态或人工动作。
- **Edge：** 转移条件和数据契约。
- **State：** 带类型的 workflow 状态。

### 最小 graph

```
START
  │
  ▼
load_facts()          # code, no model
  │
  ▼
reason_with_gemini()  # model reasoning
  │
  ▼
validate_output()     # code
  │
  ▼
END
```

### Fan-out 与 Fan-in

```
                 ┌──► get_order ─────┐
START ── fanout ─┼──► get_payment ───┼──► join ──► policy_check
                 └──► get_history ───┘
```

独立的读取并发执行。join 会等待所有必需的分支完成，并把结果合并成一个带类型的对象。

### 路由

当选项集合封闭、且信号已经存在于结构化数据中时，用确定性路由。

```py
def route(case):
    if case.missing_fields:
        return "request_information"
    if case.requires_exception:
        return "human_review"
    if case.eligible:
        return "execute_action"
    return "reject"
```

当输入是开放式自然语言、普通规则无法可靠分类时，用 Gemini Neon 4 作为 router。之后对照 allowlist 校验所选路由。

### Human-in-the-loop

workflow 必须持久化自己的状态，并在人工决策后恢复。

```
proposed_action
    │
    ▼
risk_check ── high risk ──► WAITING_FOR_APPROVAL
    │                              │
    low risk                       ▼
    │                         resume(event)
    └──────────────► execute_action
```

不要用 prompt 指令模拟等待。要在应用层停止 workflow。

## 6. Loop 工程

loop 适合有界、重复、可验证的任务。

```
Plan → Act → Observe → Check → Improve
                 ▲               │
                 └───────────────┘
```

每条 loop 都需要具备以下条件。

- `max_iterations`；
- `max_duration`；
- `max_tokens` 或 `max_cost`；
- 可度量的成功条件；
- 动作 allowlist；
- 重复失败停止规则；
- 预算耗尽后上报给人。

```py
def run_loop(task, budget, evaluator):
    state = create_state(task)

    for attempt in range(budget.max_iterations):
        proposal = gemini_neon_4.act(state)
        action = validate_action(proposal.action)
        observation = execute(action)
        score = evaluator.evaluate(task, observation)
        state.record(proposal, observation, score)

        if score.passed:
            return success(state)
        if state.cost >= budget.max_cost:
            break
        if state.repeated_failure_count >= 2:
            break

    return escalate_to_human(state)
```

### Loop 常见的四种故障

1. **Runaway loop（失控 loop）：** 没有停止规则，token 和钱一直烧。
2. **Unverified autonomy（未经核验的自主性）：** agent 在被污染的上下文里给自己的作业打分。
3. **Uncheckable goal（无法检查的目标）：** “做得更好”没有可度量的完成条件。
4. **Excessive complexity（过度复杂）：** 一个 loop 想产出大型、多部分的工件。

修复办法是强制预算、用独立 evaluator、定义客观标准，并把复杂工作挪进 graph，在单个 node 内部放更小的 loop。

## 7. Agent 团队与交接

只有当 specialist 拥有独立于他人的以下内容时，才值得引入。

- 指令；
- tool；
- 上下文；
- 完成标准；
- 职责边界。

```
Coordinator
  ├── Shipping specialist
  ├── Billing specialist
  └── Policy specialist
```

所有 specialist 可以共用同一个底层 model。它们的角色来自各自的指令、tool 和上下文。

当结构化数据可用时，不要用手写摘要做 handoff。

```json
{
  "task_id": "case-123",
  "from": "shipping_agent",
  "to": "billing_agent",
  "status": "completed",
  "facts": {
    "carrier_status": "lost",
    "tracking_id": "TRK-42"
  },
  "evidence": ["carrier-api:response-991"],
  "uncertainties": [],
  "requested_next_action": "check_refund_eligibility"
}
```

需要评估两件事。

1. 任务是否委派给了正确的 specialist？
2. 正确的事实是否在交接中完整传递，没有丢失用户的更新？

## 8. 上下文与 Skill

大型 system prompt 会过时，并挤占有用的上下文。用渐进式披露。

### Skill 加载的三个阶段

1. **Discovery：** 只读取 skill 名称和简短描述。
2. **Activation：** 任务匹配时加载主 `SKILL.md`。
3. **Execution：** 只在需要时加载辅助脚本和参考资料。

```
skills/
  refund-processing/
    SKILL.md
    references/
      policy.md
      error-codes.md
    scripts/
      validate_refund.py
```

skill 的元数据必须精确说明它适用于什么场景。它的指令应该定义流程、约束、验证步骤和停止条件。

用一份简洁的仓库地图，而不是完整手册。

```markdown
# Repository map

- API: `src/api/`
- Domain rules: `src/domain/`
- Tool adapters: `src/tools/`
- Agent workflows: `src/agents/`
- Evals: `evals/`
- Commands: `docs/development.md`

Before editing, locate the nearest tests and read the relevant domain rule.
```

## 9. Agent Memory

不要把所有 memory 塞进一个 vector store。

| Memory 类型 | 示例 | 存储 | 检索 |
| :-- | :-- | :-- | :-- |
| Session state | 当前目标和 tool 结果 | runtime/session 存储 | 精确读取 |
| 结构化事实 | 订单、日期、订阅 | SQL/事务数据库 | 按键查询 |
| 语义理解 | 稳定偏好和模式 | vector store / memory bank | 相似度搜索 |
| 原始工件 | 音频、视频、文件 | 对象存储 | 显式引用 |

### 写入规则

- 确认的事实立即写入。
- 只从足够强的信号创建语义 memory。
- 语义提取放在延迟关键路径之外。
- 不要把原始媒体自动当作 memory。
- 存储来源、时间、属主、置信度和删除策略。
- 让用户能查看、纠正和删除自己的 memory。

### 会话生命周期

```
Session start
  ├── Load exact facts from SQL
  ├── Retrieve relevant semantic memories
  └── Build bounded context

During session
  ├── Write confirmed facts synchronously
  └── Queue semantic extraction asynchronously

Session end
  ├── Extract durable understanding
  ├── Deduplicate / merge / expire
  └── Save provenance and confidence
```

语义 memory 示例。

```json
{
  "memory_id": "mem-123",
  "user_id": "user-42",
  "statement": "Prefers concise technical answers",
  "confidence": 0.86,
  "source_session_ids": ["session-7", "session-12"],
  "created_at": "...",
  "last_confirmed_at": "...",
  "expires_at": null,
  "sensitivity": "low"
}
```

## 10. 评估策略

在两个层面评估 agent。

1. **Outcome：** 最终结果是否正确？
2. **Trajectory：** agent 是否走了正确的步骤？

一份有说服力的文本回复，并不能证明外部动作真的发生了。

| 评估目标 | 方法 | 最佳用途 |
| :-- | :-- | :-- |
| 参考答案 | 精确或语义比较器 | 有已知答案的稳定任务 |
| 需求 | checker | 有多个有效答案的任务 |
| 精确事实与规则 | 代码 | 日期、限额、schema、权限 |
| 含义与质量 | LLM judge | 清晰度、完整性、rubric 符合度 |

优先确定性检查。只有当标准确实需要解读时，才用 model judge。

### Eval 套件覆盖

测试集需要覆盖以下场景。

- 正常的成功案例；
- 边界值；
- 缺失或冲突的数据；
- 不可用的 tool；
- 重复的副作用请求；
- 多轮对话中的需求变化；
- prompt 注入尝试；
- 错误的交接；
- 延迟和预算超支；
- 用户取消或拒绝。

### Tool 评估

需要验证以下内容。

- tool 选择正确；
- 参数精确；
- 调用顺序符合要求；
- 没有多余的调用；
- 副作用没有重复；
- 真实 tool 结果与最终响应一致。

资金操作和外部变更用 mock 或 sandbox。

### 测试评估器

在信任一个 evaluator 之前，先在有标签的样本上跑一遍。

- 已知正确的结果通过；
- 已知错误的结果失败；
- 多个有效解通过；
- evaluator 不会静默补全不完整的答案；
- rubric 在不同措辞下应用一致。

### 稳定性

一次成功运行不能证明可靠性。重复关键案例，并测量通过率。

```
release gate:
  critical_cases_pass_rate = 100%
  overall_pass_rate >= 95%
  side_effect_errors = 0
  p95_latency <= target
  mean_cost <= budget
```

## 11. CI/CD 与确定性门禁

在语义审查之前，先跑便宜的客观检查。

```
format
→ lint
→ typecheck
→ unit tests
→ integration tests
→ secret scan
→ dependency scan
→ policy checks
→ agent evals
→ independent semantic review
→ human approval
→ deploy
```

### 防止钻测试的空子

- 新测试必须先在旧实现上失败。
- 改动现有测试需要单独审批。
- 阻止意外的 `skip` 标签、削弱的断言和被禁用的 linter。
- 阻止覆盖率或测试数量的下降。
- 要求 lock 文件，并扫描新依赖。
- 把门禁配置放在 agent 的写入范围之外。
- 重跑测试以发现偶发失败。

门禁失败时，把原始诊断信号返回给 agent，包括 rule ID、文件、行号和断言。有限次重试后停止，并上报给人。

## 12. 可观测性

每次运行都应该产生一条适合调试和评估的 trace。

最少需要记录这些事件。

```
run_started
context_loaded
model_called
tool_requested
tool_validated
tool_completed
route_selected
approval_requested
approval_received
memory_written
evaluation_completed
run_completed / run_failed / run_escalated
```

需要记录以下内容。

- `run_id`、`trace_id` 和 `user_id`；
- 时间戳和延迟；
- model、prompt 和 tool 的版本；
- tool 名称和安全过滤后的参数；
- token 用量和成本；
- 校验结果；
- graph 转移；
- 停止原因。

绝不要把 secret 或未脱敏的敏感数据放进日志。

## 13. 推荐的项目结构

```
agent-system/
  app/
    api/
    models/
    agents/
      coordinator.py
      specialists/
    workflows/
      main_graph.py
      state.py
      routes.py
    tools/
      read/
      write/
      schemas/
    memory/
      session.py
      structured.py
      semantic.py
    policies/
    reviewers/
    observability/
  skills/
  prompts/
    system.md
    reviewer.md
  evals/
    cases/
    rubrics/
    metrics/
    regression/
  tests/
  docs/
    architecture.md
    repository-map.md
    operations.md
```

## 14. Gemini Neon 4 的 System Prompt 模板

用 prompt 定义行为，而不是取代应用层控制。

```markdown
# Role

You are the reasoning component of an agent system. You may act only through the provided tools and within the current workflow.

# Objective

Achieve the user's goal using confirmed facts and the minimum necessary number of actions.

# Rules

1. Never invent tool results, external facts, or completed actions.
2. Validate required arguments before requesting a tool.
3. Do not claim success until a tool returns confirmation.
4. If data conflicts, expose the conflict and request a decision.
5. Do not perform an irreversible action without required confirmation.
6. Stop once the success criteria are satisfied.
7. Do not repeat an action indefinitely; return a structured blocker.
8. Separate facts, inferences, and assumptions.

# Output contract

Return JSON:

{
  "status": "continue | done | needs_input | blocked",
  "reasoning_summary": "brief explanation",
  "facts_used": [],
  "next_action": {
    "type": "tool | response | handoff",
    "name": "...",
    "arguments": {}
  },
  "uncertainties": [],
  "success_evidence": []
}
```

在应用层校验 JSON，并拒绝未知动作。

## 15. 独立 Reviewer 的 Prompt

```markdown
# Role

You are an independent reviewer. You did not create the result and must not defend the primary agent's decisions.

# Inputs

- original task;
- acceptance criteria;
- facts and evidence;
- tool trace;
- produced result.

# Review procedure

1. Evaluate every acceptance criterion separately.
2. Verify that claims are supported by evidence.
3. Identify missing requirements and unintended side effects.
4. Separate blocking defects from recommendations.
5. Do not silently repair the result.

# Output

{
  "verdict": "pass | fail | uncertain",
  "score": 0.0,
  "blocking_issues": [],
  "non_blocking_issues": [],
  "evidence_checked": [],
  "recommended_next_step": "accept | revise | human_review"
}
```

## 16. 实施路线图

### 第 1 阶段 · Baseline

- 一个 agent；
- 两到五个只读 tool；
- 严格的 schema；
- 完整 tracing；
- 步骤和成本限制；
- 20 到 30 个评估用例。

### 第 2 阶段 · Safe actions

- 分开读取和写入 tool；
- 幂等键；
- 策略检查；
- 副作用确认；
- 审计日志；
- 评估用的 mock tool。

### 第 3 阶段 · Workflow

- 带类型的 state；
- 确定性策略 node；
- 路由；
- 持久化和恢复；
- 人工审批；
- 并行独立读取。

### 第 4 阶段 · Specialization

- 只沿稳定职责边界拆分 agent；
- 结构化交接；
- 为 specialist 和 coordinator 分别评估；
- 多 agent 成本控制。

### 第 5 阶段 · Memory

- session state；
- 结构化事实；
- 带 provenance 的语义 memory；
- 异步提取；
- 用户查看和删除的控制。

### 第 6 阶段 · Production hardening

- 确定性门禁；
- 独立 reviewer；
- CI 评估；
- canary 发布与回滚；
- 质量、成本和延迟监控；
- 每次事故都变成回归用例。

## 17. 反模式

- 用一个大 prompt 代替真正的架构。
- 一个拥有任意动作权限的 model。
- 未经校验的 tool 输入或输出。
- agent 在同一个上下文里给自己的作业打分。
- 没有迭代、时间和成本预算的 loop。
- 目标写成“做得更好”。
- 所有 memory 存在一个 vector 数据库。
- 没有幂等键的副作用。
- 只用 prompt 指令实现的人工审批。
- 把一次成功的 demo 当作可靠性的证明。
- 让 agent 编辑测试和门禁配置。
- 默认加更多 agent 作为解决方案。
- 并行化有依赖关系的步骤。
- 传递整段对话，而不是结构化的交接。
- 没有外部效果证据就声称成功。

## 18. 生产检查清单

### 架构层面

- [ ] 每次 model 调用都有存在的明确理由。
- [ ] 精确规则用代码实现。
- [ ] 必需的排序由 workflow 强制。
- [ ] 并行操作确实相互独立。
- [ ] 每个 agent 都有清晰的职责边界。

### Tool 与安全

- [ ] tool 输入输出有 schema。
- [ ] 读取和写入操作分开。
- [ ] 副作用需要确认且幂等。
- [ ] 授权在服务端强制。
- [ ] secret 对 model 不可见，且不在日志里。
- [ ] agent 不能修改自己的门禁。

### Loop

- [ ] 有迭代、时间、token 和成本预算。
- [ ] 成功可客观检查。
- [ ] 重复失败会停止 loop。
- [ ] 有上报给人的通道。

### Memory

- [ ] session state、事实、语义 memory 和工件分离。
- [ ] memory 包含 provenance 和置信度。
- [ ] 语义提取不阻塞实时路径。
- [ ] 支持 TTL、纠正和删除。

### 评估

- [ ] outcome 和 trajectory 都测试。
- [ ] 覆盖 tool 选择、参数和顺序。
- [ ] 有多轮和交接用例。
- [ ] evaluator 在有标签的样本上测试过。
- [ ] 关键案例重复。
- [ ] 回归会阻塞发布。

### 可观测性

- [ ] 每次运行有 trace。
- [ ] 记录 model、prompt 和 tool 版本。
- [ ] 监控通过率、p95 延迟和成本。
- [ ] 事故变成回归用例。

## 19. 精简的运营公式

```
Start with one agent.
Give it narrow tools.
Move exact rules into code.
Put mandatory steps in a graph.
Run independent steps in parallel.
Bound every loop with a budget and a measurable goal.
Separate generation from critique.
Store facts exactly and understanding semantically.
Evaluate both the outcome and the path.
Do not release without deterministic gates and regression evals.
```

## 20. 本手册的资料来源

本手册由 8 段视频的清理字幕和本地转录综合而成。内容按主题重组和转述，而不是逐字照搬转录。

1. [Graph Engineering with ADK](https://youtu.be/Mzr7byMFy_4)
2. [Why everyone is talking about graphs in AI (and when to skip them)](https://youtu.be/2sS9XS-Fw90)
3. [4 ways loop engineering fails (and how to fix them)](https://youtu.be/ruNekO9De8E)
4. [Building a custom evaluation for your agent](https://youtu.be/GatM9XV0gOw)
5. [3 ways to design your agentic system](https://youtu.be/czosBPhFnDI)
6. [AI Agent Memory Architecture](https://youtu.be/8C4bh59FtsI)
7. [How Google engineers build AI agents in production](https://youtu.be/BKVDdL1InsA)
8. [AI agent design patterns](https://youtu.be/GDm_uH6VxPY)
