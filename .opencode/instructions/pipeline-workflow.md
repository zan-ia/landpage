# Development Pipeline — Workflow (OpenCode 2)

This document defines the complete development pipeline managed by OpenCode agents. The pipeline implements a **Plan → Implement → Review** cycle with **Human-in-the-Loop (HITL)** at critical points.

---

## Complete Flow

```
USER reports bug/feature/improvement
    │
    ▼
┌─────────────────────────────────────────────────┐
│ ORQUESTRADOR (primary agent)                     │
│ ├─ Analyzes request → classifies type            │
│ ├─ Creates ISSUE via gh CLI                      │
│ ├─ 🛑 HITL: user reviews and approves issue      │
│ ├─ Creates BRANCH: fix|feat|improve/short-desc   │
│ ├─ Invokes PLANEJADOR (subagent)                 │
│ ├─ Invokes IMPLEMENTADOR (subagent)              │
│ ├─ Invokes REVISOR (subagent)                    │
│ │   └─ Review loop (max. 3 iterations)           │
│ ├─ Commit + Push                                 │
│ ├─ Creates PR via gh CLI (with Closes #N)        │
│ ├─ 🛑 HITL: user reviews and merges PR           │
│ └─ Checkout to main branch                       │
└─────────────────────────────────────────────────┘
```

---

## Pipeline Phases

### Phase 0: User Input

The user starts the pipeline through one of the commands:

- `/iniciar-bugfix` — bug fixes
- `/iniciar-feature` — new features
- `/iniciar-melhoria` — improvements and refactoring

The orchestrator **MUST** use the `question` tool if the report is ambiguous or incomplete.

---

### Phase 1: Issue Creation

The orchestrator creates a GitHub issue with `gh issue create` and the appropriate template.

**Template for Bugs (`fix:`):**

```markdown
### Bug Description
[Clear and concise description]

### Steps to Reproduce
1.
2.
3.

### Expected Behavior
[What should happen]

### Current Behavior
[What is happening]

### Environment
- OS: Windows 11
- Browser: Chrome
- Branch: main
```

**Template for Features (`feat:`):**

```markdown
### Motivation
[Why this feature is needed]

### Description
[What will be implemented]

### Acceptance Criteria
- [ ] Criterion 1
- [ ] Criterion 2

### References
- [Links, docs, inspirations]
```

**Template for Improvements (`improve:`):**

```markdown
### Current Situation
[How it is today]

### Proposed Improvement
[What will be improved]

### Expected Benefits
[Positive impact of the change]

### Impact
- Affected components: [list]
- Risk: [low | medium | high]
```

🛑 **Mandatory HITL:** after creating the issue, present it to the user and wait for explicit approval before proceeding. Use `question` with approve/modify/cancel options.

---

### Phase 2: Branch Creation

After issue approval, create a branch from `main`:

| Type | Prefix | Example |
|------|--------|---------|
| Bug | `fix/` | `fix/fix-header-colors` |
| Feature | `feat/` | `feat/add-pricing-section` |
| Improvement | `improve/` | `improve/optimize-font-loading` |

Rules:

- Lowercase name, words separated by hyphens
- Max 50 characters
- Derived from the issue title
- ALWAYS create from `main` (clean and updated)

```bash
git checkout main
git pull origin main
git checkout -b fix/short-description
```

---

### Phase 3: Planning (subagent `planejador`)

The orchestrator invokes the `planejador` subagent with:

- Issue number and title
- Complete problem/request description
- Any additional relevant context

Specification: `subagent({ agent: "planejador", description: "Plan issue #N", prompt: "..." })`

The planner:

1. Fetches the GitHub issue with `gh issue view <N>`
2. Explores the codebase to identify relevant files
3. Consults `AGENTS.md`, `docs/INSTITUCIONAL.md`, and the skills mapped in `.opencode/instructions/skills-usage.md`
4. Generates a plan with files, patterns, risks, and implementation order
5. Saves it to `.github/plans/issue-{N}-{slug}.md`
6. Returns: plan path + short summary + complexity + impacted files

**Example planner return:**

```
📋 Plan: .github/plans/issue-42-fix-header-colors.md
📝 Summary: Fix header colors that diverge between DEV and LIVE.
   Adjust 2 tokens in Header.svelte and verify glass-panel in app.css.
🔧 Complexity: Low
📁 Files: Header.svelte, app.css
```

The orchestrator saves this information to `.opencode/state/pipeline-state.md`.

---

### Phase 4: Implementation (subagent `implementador`)

The orchestrator invokes the `implementador` subagent with:

- Plan file path
- Planner summary
- Impacted files

The implementer:

1. Loads the applicable convention skills (Svelte, CSS, HTML, TypeScript, style architecture, deploy)
2. Reads the complete plan
3. Executes each step in order, making surgical changes
4. Runs `npm run check` after changes
5. Runs `npm run build` at the end
6. NEVER modifies `build/` directly
7. Respects all conventions: scoped CSS, design tokens, BEM naming, no Tailwind
8. Returns: summary + list of modified files

---

### Phase 5: Review (subagent `revisor`)

The orchestrator invokes the `revisor` subagent with:

- Plan file path
- Implementation summary
- List of modified files

The reviewer analyzes the diff (`git diff main...HEAD`) against the plan and verifies:

| Dimension | What to check |
|----------|----------------|
| **Code** | Scoped CSS, design tokens, BEM naming, Svelte 5 Runes, no Tailwind, no hardcoded hex |
| **Architecture** | Correct component composition, no layout breakage, correct imports |
| **Design** | Glass-panel applied, correct typography, MD3 palette, standardized badges and sections |
| **Readability** | Descriptive names, clean code, comments where needed |
| **Performance** | `will-change` only during interaction, `contain` where applicable, no `width`/`height` animations |
| **Maintainability** | Consistent patterns, token reuse, no duplication |
| **Specificity** | Low-specificity CSS, no `!important` |
| **Dependencies** | Correct Material Symbols, Google Fonts with swap+preconnect, no new CDN deps |
| **Tests** | `npm run check` without errors, clean `npm run build`, acceptance criteria met |
| **Accessibility** | ARIA labels, heading hierarchy, alt texts, `prefers-reduced-motion` |

The reviewer must load `svelte-conventions`, `css-conventions`, `html-conventions`, and `style-architecture` before judging code.

---

### Phase 6: Review Decision

The reviewer classifies each issue and returns:

```
📊 Review Report — Issue #N

Status: CHANGES_NEEDED

Issues Found:
🔴 CRITICAL (2):
  - Header.svelte: hardcoded color #1a1a2e instead of var(--color-surface)
  - app.css: animation uses 'height' instead of 'transform'

🟡 MAJOR (1):
  - New component doesn't use glass-panel

🟢 MINOR (2):
  - Comment in English (standard is Portuguese)
  - Variable could have a more descriptive name

Recommendation: RE-PLAN (2 critical issues)
```

**Severity classification:**

| Level | Definition |
|-------|-----------|
| 🔴 **CRITICAL** | Functional bug, security, build breakage, severe architecture violation |
| 🟡 **MAJOR** | Pattern violation, inconsistent design, degraded performance |
| 🟢 **MINOR** | Style, documentation, naming, cosmetic improvements |

**Decision matrix:**

| Report status | Condition | Orchestrator action |
|---------------|-----------|---------------------|
| **APPROVED** | No issues found | Proceed to Phase 7 |
| **CHANGES_NEEDED** | Only MINOR | Proceed to Phase 7; document follow-ups in the PR body |
| **CHANGES_NEEDED** | CRITICAL or MAJOR present | Return to Phase 3 (re-plan) |
| **REJECTED** | Severe structural issues | Return to Phase 3 with a new strategy |

**Review loop rules:**

1. **Maximum 3 iterations** of the cycle (Phase 3 → 4 → 5 → 6)
2. If the 3rd iteration still has CRITICAL/MAJOR → document known risks and proceed with caveats
3. The orchestrator tracks the iteration counter in `pipeline-state.md`

---

### Phase 7: Commit, Push and PR

**Commit messages (Conventional Commits):**

```
fix(Header): fix glass-panel colors to MD3 tokens

Adjusts backgroundColor and borderColor to use CSS variables
instead of hardcoded values. Fixes visual divergence with LIVE.

Closes #42
```

**PR creation (gh CLI):**

```bash
gh pr create --base main --head <branch> \
  --title "fix: glass-panel colors on mobile" \
  --body "Summary... Closes #42"
```

- Title: same commit prefix (`fix:`, `feat:`, `improve:`)
- Body: summary + `Closes #N`
- Base: `main` ← Compare: working branch

🛑 **Mandatory HITL:** after creating the PR, present it to the user for final review. Do NOT merge automatically.

---

### Phase 8: Finalization

After the PR merge (done by the user):

```bash
git checkout main
git pull origin main
```

The orchestrator cleans up the pipeline state:

- Updates `.opencode/state/pipeline-state.md` with status `COMPLETED`
- Optionally deletes the local branch (the remote is deleted by GitHub on merge)

---

## State Tracking

The orchestrator maintains `.opencode/state/pipeline-state.md`:

```markdown
# Pipeline State — Issue #N

- **Issue:** [#N](url) — Title
- **Type:** bug | feature | improvement
- **Branch:** fix|feat|improve/name
- **Current Phase:** planning | implementation | review
- **Review Iteration:** X of 3
- **Plan:** .github/plans/issue-N-slug.md
- **Modified Files:** [list]
- **Status:** IN_PROGRESS | WAITING_HITL | COMPLETED
- **Next Step:** [description]
```

---

## Conventions Summary

| Convention | Standard |
|-----------|--------|
| **Branch** | `fix/`, `feat/`, `improve/` + lowercase slug |
| **Commit** | Conventional Commits: `fix:`, `feat:`, `improve:` |
| **PR** | Include `Closes #N` in the body |
| **Issue** | Type-specific template (bug/feature/improvement) |
| **Plan** | `.github/plans/issue-{N}-{slug}.md` |
| **State** | `.opencode/state/pipeline-state.md` |
| **Review** | Max. 3 iterations; critical/major → re-plan; minor → document |
| **HITL** | Mandatory after issue creation and after PR creation |
| **Skills** | Load the mapped skill before editing matching files |
