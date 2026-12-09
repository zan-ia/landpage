---
name: Harness Engineering Reference
description: "Reference knowledge for OpenCode 2 harness engineering — primitive locations, agent/command/skill field rules, permission design, proactive auditing, evidence collection, and improvement embedding. Use when: auditing harness consistency, creating or modifying agents/commands/skills/instructions, troubleshooting broken references, fixing permission violations, or learning harness best practices."
---

# Harness Engineering — OpenCode 2 Reference

Complete reference for maintaining the Zan.IA harness under `.opencode/` plus `opencode.json` and `AGENTS.md`.

> Source of truth: <https://opencode.ai/docs/>. When this reference and the official docs disagree, the docs win — then update this file.

---

## 1. Primitive Map

| Primitive | Location | Activation | Notes |
|-----------|----------|------------|-------|
| **Project instructions** | `AGENTS.md` (root, nested) | Always-on | Nested files load as the agent explores |
| **Extra instructions** | `.opencode/instructions/*.md` listed in `opencode.json.instructions` | Always-on | No `applyTo`; every configured file loads every session |
| **Agents** | `.opencode/agents/<id>.md` | Agent selector or `subagent` tool | `mode`: `primary`, `subagent`, `all` |
| **Commands** | `.opencode/commands/<name>.md` | Slash command `/name` | Body = template; `$ARGUMENTS`, `$1`… |
| **Skills** | `.opencode/skills/<id>/SKILL.md` | Advertised; loaded by `skill` tool | ID derived from the path |
| **Permissions** | `opencode.json` + agent frontmatter | Every tool call | Ordered; last match wins |
| **MCP servers** | `opencode.json.mcp.servers` | On demand | Tools via Code Mode or direct |
| **Plugins** | `.opencode/plugins/` | Runtime | Replaces VS Code-style hooks |

### Loading order

```
Global config → project config → .opencode config
Global AGENTS.md → project AGENTS.md → configured instructions
Built-in skills → compatibility dirs → global → project → config skills
```

Later sources replace earlier definitions with the same ID. Agent definitions merge; permission rules append. Markdown commands replace global commands with the same name.

---

## 2. Agent Frontmatter (V2)

```yaml
---
description: "Portuguese description. Use when: ..."
mode: all
model: provider/model#variant
permissions:
  - action: edit
    resource: "*"
    effect: deny
  - action: edit
    resource: "src/**"
    effect: allow
steps: 12
hidden: false
color: "#00e0ff"
---
```

| Field | Required | Notes |
|-------|----------|-------|
| `name` | No | Overrides the path-derived ID |
| `description` | No (but required for subagents) | Shown to the model |
| `mode` | No | `primary` (default), `subagent`, `all` |
| `model` | No | `provider/model#variant` (project default: `9router/deepseek-flash#max` for coordination/planning/review/harness, `#high` for execution/support) |
| `system` | No | JSON config only; Markdown body is the system prompt |
| `permissions` | No | Ordered rules; last match wins |
| `steps` | No | Positive maximum model steps |
| `hidden` | No | Hides from listings and the subagent catalog |
| `color` | No | Six-digit hex |
| `disabled` | No | Removes the agent at that load point |

### Deprecated V1 fields (do NOT use)

`tools`, `agents`, `permission`, `disable`, `prompt`, `maxSteps`, `temperature`, `top_p`, `user-invocable`, `disable-model-invocation`, `handoffs`, `hooks`, `applyTo`, `argument-hint`, `context: fork`.

A file containing any of `permissions`, `request`, `system`, or `disabled` is read as V2; V1 fields in it are ignored with a warning.

### Agent critical rules

1. **Subagents need an explicit allowlist.** A coordinator should deny `subagent *` and then allow each ID.
2. **Every `subagent` ID must exist** as `.opencode/agents/<id>.md` or be a built-in (`explore`, `general`).
3. **Auditors deny `edit *`** and restrict `shell` to read-only commands.
4. **Specialists deny `subagent *`** unless they orchestrate.
5. **`mode: subagent` replaces `user-invocable: false`.** Do not use the V1 field.
6. **No `handoffs`.** OpenCode commands or explicit subagent calls replace UI handoffs.
7. **Description in Portuguese, body in English.**

### Agent checklist

- [ ] Valid YAML frontmatter
- [ ] `mode` ∈ {primary, subagent, all}
- [ ] Permissions use V2 actions only
- [ ] Subagent allowlist covers only existing agents
- [ ] Read-only agents deny `edit`
- [ ] Body follows the 7-point structure
- [ ] Description in Portuguese with a “Use when:” pattern
- [ ] No deprecated V1 field

---

## 3. Permissions

```jsonc
{
  "permissions": [
    { "action": "shell", "resource": "*", "effect": "ask" },
    { "action": "shell", "resource": "git status *", "effect": "allow" },
    { "action": "shell", "resource": "git push *", "effect": "deny" }
  ]
}
```

| Action | Resource |
|--------|----------|
| `read` | Normalized path |
| `edit` | Path for edit/write/patch |
| `glob` | Glob pattern |
| `grep` | Regular expression |
| `shell` | Command string |
| `subagent` | Agent ID |
| `skill` | Skill ID |
| `question` | `*` |
| `webfetch` | URL |
| `websearch` | Query |
| `external_directory` | Directory boundary |
| `execute` | `*` (Code Mode) |
| `<server>_<tool>` | `*` for MCP tools |

- Rules are evaluated in order; **last match wins**.
- Broad rules first, exceptions after.
- Default base policy allows everything except `.env` reads (ask).
- Agent rules are appended after global rules; they do not replace them.
- `external_directory` is allowed by default in V2; add `ask`/`deny` to restore V1 behavior.
- Deny `edit build/**` at the top level and in writable agents.

---

## 4. Commands

```yaml
---
description: "Short description shown in discovery"
agent: orquestrador
model: provider/model#variant
subagent: false
---
Review $ARGUMENTS. Report bugs first.
```

| Field | Required | Notes |
|-------|----------|-------|
| body | Yes | Prompt template |
| `description` | No | Discovery text |
| `agent` | No | Must exist |
| `model` | No | Overrides session model |
| `subagent` | No | `true` runs in a background child |
| `template` | JSON only | Body supplies it in Markdown |

- `$ARGUMENTS` = full argument string.
- `$1`, `$2`, … = positional arguments; quotes group words.
- No placeholder → non-empty arguments are appended after a blank line.
- Shell blocks: `` !`git diff --stat` `` run before submission.
- `subtask` is a deprecated alias for `subagent`; `argument-hint` and `tools` are not V2 fields.

---

## 5. Skills

```yaml
---
name: Display Name
description: "What it does and when to use it."
metadata:
  opencode/autoinvoke: false
---
```

| Field | Behavior |
|-------|----------|
| `name` | Display label; ID is path-derived |
| `description` | Required for model discovery |
| `metadata.opencode/autoinvoke` | `false` hides from the model list; still loadable by ID |
| `disable-model-invocation` | `true` = same as `autoinvoke: false` |

- Preferred layout: `.opencode/skills/<skill-id>/SKILL.md`.
- ID example: `.opencode/skills/git-release/SKILL.md` → `git-release`.
- Supporting files live beside `SKILL.md`; paths inside the skill are relative to that directory.
- Keep `SKILL.md` under ~5,000 tokens.
- There is **no** `context: fork`; use a `subagent` command or dedicated agent for isolated work.
- Duplicate IDs: later source wins. Check `.claude/skills`, `.agents/skills`, global, then project.

---

## 6. Instructions

- `AGENTS.md` is always-on; nested `AGENTS.md` files load as the agent explores.
- `opencode.json.instructions` accepts files, globs, and HTTP(S) URLs; all configured entries load in every session, after `AGENTS.md`.
- **No `applyTo`.** Never document file-scoped auto-loading.
- Keep always-on content lean: tool rules, pipeline, and the skills map.
- Move code conventions to skills and map them in `.opencode/instructions/skills-usage.md`.
- Missing files are skipped silently; audit paths.

---

## 7. Where to Embed Improvements

This is the most important meta-lesson. Not all storage is equal.

| Location | Activation | Best for | Risk |
|----------|------------|----------|------|
| **Agent constraints** | Always-on for that agent | Behavioral rules, critical NEVER rules | None |
| **`AGENTS.md`** | Always-on for every agent | Project-wide conventions and build commands | Context cost |
| **Always-on instructions** | Always-on | Tool rules, pipeline, skills map | Context cost |
| **Skills** | On demand | Reference knowledge, conventions, procedures | Must be invoked |
| **Commands** | Slash command | Parameterized, repeatable tasks | Must be invoked |
| **Permissions** | Every call | Hard safety boundaries | Can block legitimate work |
| **Plugins** | Runtime | Automation, logging, gates | More complex; API stability |

**Rule of thumb:**

- Always want the behavior → agent constraints
- Cross-project or global process → `AGENTS.md` / always-on instructions
- File-type or domain knowledge → skill + `skills-usage.md` mapping
- Repeatable task with arguments → command
- Must be impossible → permission deny
- Needs automation → plugin or CI

---

## 8. Proactive Audit Mindset

When a user reports a harness issue, do NOT fix only the reported instance.

```
1. FULL SCAN → search ALL .opencode/ files for the same class of issue
2. ANTICIPATE → "If this was flagged, what else will be?"
3. FIX ALL LAYERS →
   ├── violating files
   ├── documentation/templates that teach the rule
   ├── audit checklists that should catch it
   └── summary tables referencing the changed data
4. ASK IF UNSURE → "how did you detect this?" / "what other references do you see?"
5. VERIFY → re-run the full static audit; confirm no new contradictions
```

### Static audit checklist

- [ ] All agent frontmatter is valid YAML with V2 fields
- [ ] Every agent `model` uses an installed provider/model with a valid variant (project default: `9router/deepseek-flash#max` or `#high`)
- [ ] All `subagent` allowlist IDs exist
- [ ] All command `agent:` values exist
- [ ] All skill IDs match their directory names
- [ ] All `opencode.json.instructions` paths exist
- [ ] No deprecated V1 fields
- [ ] Read-only agents deny `edit`
- [ ] No duplicate IDs
- [ ] `AGENTS.md` tables match the files
- [ ] `npm run check` + `npm run build` pass

---

## 9. Context Budget

| Principle | Rule |
|-----------|------|
| Single responsibility | One agent = one job |
| Progressive disclosure | Conventions in skills, not always-on |
| Skill extraction | Agent body > 300 lines → move reference material to `SKILL.md` |
| Subagent isolation | Workers run via `subagent`; parent receives only the report |
| Structured handoffs | Pass plan path + issue number, not the whole conversation |

```
Agent body > 300 lines?
├── Multiple responsibilities? → SPLIT
└── No → Extract reference material to SKILL.md
```

---

## 10. Error Recovery

| Failure | Recovery |
|---------|----------|
| Subagent timeout | Retry once with a smaller prompt; escalate |
| Subagent hallucination | Revert, re-plan with stricter constraints |
| Infinite review loop | Hard stop at 3; document risks |
| Build break | Fix source (max 3 tries); escalate |
| Missing context | Enrich the subagent prompt |
| Stale plan | Re-plan |
| Permission denied | Fix the agent permission or the instruction |
| Context overflow | Split task; extract skill; reduce input |

---

## 11. Evidence Sources

```bash
grep 'role=server' ~/.local/share/opencode/log/opencode.log | tail -n 200
opencode api get /api/experimental/session/stats
opencode api get /api/session/<sessionID>/message
opencode api get /api/experimental/session/<sessionID>/export
opencode api get /api/permission/saved
```

| Goal | Endpoint |
|------|----------|
| Sessions | `GET /api/session` |
| Stats | `GET /api/experimental/session/stats` |
| Export | `GET /api/experimental/session/{id}/export` |
| Messages | `GET /api/session/{id}/message` |
| Session log | `GET /api/experimental/session/{id}/log` |
| Context usage | `GET /api/experimental/session/{id}/context/usage` |
| Agents | `GET /api/agent` |
| Commands | `GET /api/command` |
| Skills | `GET /api/skill` |
| Pending permissions | `GET /api/permission/request` |
| Saved permissions | `GET /api/permission/saved` |

Redact secrets, tokens, prompts, and file contents before sharing evidence.

### Repetition heuristics

| Type | Signal | Fix |
|------|--------|-----|
| Demand-side | Same task in ≥ 3 sessions | Create a command or skill |
| Failure-side | Frustration + same agent/file in ≥ 2 sessions | Fix constraints or skill |
| Skill gap | Edits without loading the mapped skill | Reinforce `skills-usage.md` |
| File thrash | Same file read > 5 times | Add/extend a skill |

---

## 12. Anti-Patterns Catalog

### Structural

| Anti-pattern | Detection | Fix |
|--------------|-----------|-----|
| `tools:` in agent frontmatter | Static audit | Convert to `permissions` |
| `handoffs:` in agent frontmatter | Static audit | Use commands/subagents |
| `applyTo` in instructions | Static audit | Move to skills + skills map |
| `context: fork` in skill | Static audit | Use a subagent command/agent |
| Subagent allowlist entry with no agent file | Static audit | Create the agent or remove the rule |
| Command `agent:` missing | Static audit | Fix the reference |
| Skill ID mismatch | Static audit | Rename dir or file |
| Instruction path missing | Static audit | Fix `opencode.json` |
| Read-only agent can edit | Static audit | Add `edit *` deny |

### Behavioral

| Anti-pattern | Detection | Fix |
|--------------|-----------|-----|
| Rule fixed in an agent but not in `AGENTS.md` | Compare tables | Update `AGENTS.md` |
| Critical rule only in a skill | Review activation | Move to always-on/constraints |
| Agent body > 300 lines without extraction | Read the file | Extract to `SKILL.md` |
| Prose without the 7-point structure | Read the file | Restructure |
| 3+ responsibilities in one agent | Read the file | Split |
| Portuguese body content | Static audit | Translate to English |

### Pipeline

| Anti-pattern | Detection | Fix |
|--------------|-----------|-----|
| Session > 30 turns without `todowrite` | Evidence | Improve planning constraints |
| Same file read > 5 times | Evidence | Add/extend a skill |
| Edits without `npm run check` | Evidence | Reinforce implementer constraints |
| Failure-side repetition | Evidence | Fix agent/skill for that pattern |
| Skill not loaded before matching edit | Evidence | Improve `skills-usage.md` |

---

## 13. Files That Must Stay in Sync

When changing a harness rule or convention, check ALL of these:

```
Rule change
  ├── .opencode/agents/*.md
  ├── .opencode/commands/*.md
  ├── .opencode/skills/*/SKILL.md
  ├── .opencode/instructions/*.md
  ├── opencode.json
  ├── AGENTS.md
  ├── .opencode/skills/harness-engineering-reference/SKILL.md (THIS FILE)
  ├── .opencode/instructions/skills-usage.md
  └── docs/harness-validation-report.md
```

---

## 14. Official Documentation

- Docs index: <https://opencode.ai/docs/>
- Agents: <https://opencode.ai/docs/agents/>
- Commands: <https://opencode.ai/docs/commands/>
- Skills: <https://opencode.ai/docs/skills/>
- Instructions: <https://opencode.ai/docs/instructions/>
- Permissions: <https://opencode.ai/docs/permissions/>
- Config: <https://opencode.ai/docs/config/>
- Migration V1 → V2: <https://opencode.ai/docs/migrate-v1/>
