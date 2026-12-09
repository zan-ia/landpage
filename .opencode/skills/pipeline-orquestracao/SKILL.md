---
name: Pipeline Orchestration
description: "Orchestrates the complete Zan.IA landing page development pipeline: Plan→Implement→Review with HITL. Use when: initiating any development task (bugfix, feature, improvement) that needs the complete quality cycle — issue creation, planning, implementation, review, and PR. Also use when mentioning: pipeline, bugfix, fix bug, new feature, implement functionality, improvement, refactoring, workflow, orchestration, automated code review."
---

# Orchestration Pipeline — Zan.IA (OpenCode 2)

Development pipeline orchestration for the landing page, managed by OpenCode agents.

## Overview

The pipeline implements a **Plan → Implement → Review** cycle with **Human-in-the-Loop (HITL)** at critical points (issue approval and PR review). It uses **4 pipeline agents** (`orquestrador`, `planejador`, `implementador`, `revisor`) and **4 support agents** (`criador-conteudo`, `designer-de-layout`, `performance-auditor`, `refactor-css`).

```
USER → /iniciar-bugfix | /iniciar-feature | /iniciar-melhoria
    │
    ▼
ORQUESTRADOR (primary agent)
    ├─ (Phase 0) Receives input → classifies type
    ├─ (Phase 1) Creates issue via gh → 🛑 HITL
    ├─ (Phase 2) Creates branch (fix|feat|improve/...)
    ├─ (Phase 3) planejador subagent → plan in .github/plans/
    ├─ (Phase 4) implementador subagent → code + check/build
    ├─ (Phase 5) revisor subagent → quality report
    ├─ (Phase 6) Decision → loop max. 3x if critical/major
    ├─ (Phase 7) Commit + push + PR via gh (Closes #N) → 🛑 HITL
    └─ (Phase 8) Checkout main
```

---

## How to Use

### Via command

- `/iniciar-bugfix` — bug fixes
- `/iniciar-feature` — new features
- `/iniciar-melhoria` — improvements and refactoring

### Via direct request

Describe the task type and scope:

- "Fix the header colors bug on mobile"
- "Add a testimonials section to the page"
- "Improve Google Fonts loading"

The `orquestrador` agent is selected by the entry commands. Subagents receive only the structured context passed in the `subagent` prompt.

---

## Pipeline Agents

### Pipeline agents

| Agent | Mode | Role | Permissions |
|--------|------|------|-------------|
| `orquestrador` | `primary` | Coordinator — manages the full flow | Full tools; explicit subagent allowlist |
| `planejador` | `all` | Analyst — explores and plans | Read-only; `edit *` denied; read-only git/gh shell |
| `implementador` | `all` | Developer — executes the plan | Edit + shell; `build/**` denied |
| `revisor` | `all` | QA — reviews the diff | Read-only; `edit *` denied; git/npm verification |

### Support agents

| Agent | Mode | Role | Permissions |
|--------|------|------|-------------|
| `criador-conteudo` | `all` | Institutional content | Edit content; shell asks |
| `designer-de-layout` | `all` | UI/UX audit | Read-only; `edit *` denied |
| `performance-auditor` | `all` | Performance audit | Read-only; `edit *` denied |
| `refactor-css` | `subagent` | CSS refactor | Edit CSS; shell denied except `npm run check` |
| `engenheiro-de-harness` | `all` | Harness maintenance | Edit harness; shell asks |

---

## Conventions

### Branches

| Type | Prefix | Example |
|------|--------|---------|
| Bugfix | `fix/` | `fix/fix-header-colors` |
| Feature | `feat/` | `feat/add-pricing-section` |
| Improvement | `improve/` | `improve/optimize-fonts` |

### Commits (Conventional Commits)

```
fix(Header): fix glass-panel colors
feat(Solutions): add pricing section
improve(Testimonials): optimize carousel

Closes #N
```

### Issues

- Title prefix: `fix:`, `feat:`, `improve:`
- Type-specific template (bug/feature/improvement)
- `Closes #N` in the PR body for auto-close
- Create and manage issues with the `gh` CLI (`gh issue create`, `gh pr create`)

---

## Quality Checklist (Reviewer)

> See `.opencode/agents/revisor.md` for the detailed checklist.

| Dimension | Verifies |
|----------|----------|
| Code | Scoped CSS, design tokens, BEM, Svelte 5 Runes, no Tailwind, no hex |
| Architecture | Correct composition, imports, layout intact |
| Design | Glass-panel, typography (Space Grotesk/Geist/JetBrains Mono), MD3 palette |
| Readability | Descriptive names, clean code, Portuguese |
| Performance | `will-change` only during interaction, `contain`, `transform`/`opacity` animations |
| Maintainability | Consistent patterns, token reuse, no duplication |
| Specificity | Low, no `!important`, no ID selectors |
| Dependencies | Material Symbols + Google Fonts only, no new CDN |
| Tests | `npm run check` and `npm run build` pass, issue criteria met |
| Accessibility | ARIA labels, heading hierarchy, alt texts, reduced motion |

The reviewer MUST load the convention skills (`svelte-conventions`, `css-conventions`, `html-conventions`, `style-architecture`) before judging code.

---

## HITL Points

🛑 The pipeline ALWAYS stops and waits for the user at:

1. **After issue creation** — user reviews title, description, and scope
2. **After PR creation** — user reviews diff, reviewer comments, and merges

Use the `question` tool at both gates. Never ask in free text.

---

## Review Loop Rules

- **CRITICAL** issues (functional bug, broken build) → re-plan
- **MAJOR** issues (pattern violation, inconsistent design) → re-plan
- **MINOR** issues (style, naming) → document in the PR as follow-up
- **Maximum 3 iterations** — if it fails, document risks and force the PR with caveats

---

## Plan Files

Plans are saved to `.github/plans/issue-{N}-{slug}.md` with:

- Approach summary
- Files to modify/create
- Patterns to follow
- Implementation order
- Identified risks
- Verification checklist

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

## References

- **Pipeline workflow:** `.opencode/instructions/pipeline-workflow.md`
- **Tool usage rules:** `.opencode/instructions/tool-usage.md`
- **Skills map:** `.opencode/instructions/skills-usage.md`
- **Code conventions:** `AGENTS.md`
- **Design system:** `src/lib/app.css`
- **Institutional information:** `docs/INSTITUCIONAL.md`

### Entry commands

- `/iniciar-bugfix` — `.opencode/commands/iniciar-bugfix.md`
- `/iniciar-feature` — `.opencode/commands/iniciar-feature.md`
- `/iniciar-melhoria` — `.opencode/commands/iniciar-melhoria.md`

### Pipeline agents

- `orquestrador` — `.opencode/agents/orquestrador.md`
- `planejador` — `.opencode/agents/planejador.md`
- `implementador` — `.opencode/agents/implementador.md`
- `revisor` — `.opencode/agents/revisor.md`

### Support agents

- `criador-conteudo` — `.opencode/agents/criador-conteudo.md`
- `designer-de-layout` — `.opencode/agents/designer-de-layout.md`
- `performance-auditor` — `.opencode/agents/performance-auditor.md`
- `refactor-css` — `.opencode/agents/refactor-css.md`
- `engenheiro-de-harness` — `.opencode/agents/engenheiro-de-harness.md`

### Related skills

- `criar-section` — create new sections
- `criar-pagina-institucional` — create institutional pages
- `css-comparison-workflow` — compare DEV vs LIVE
- `otimizar-imagens` — optimize images
- `seo-otimization` — technical SEO knowledge
- `harness-engineering-reference` — harness maintenance

### Direct action commands

- `/adicionar-depoimento` — `.opencode/commands/adicionar-depoimento.md`
- `/adicionar-servico` — `.opencode/commands/adicionar-servico.md`
- `/otimizar-seo` — `.opencode/commands/otimizar-seo.md`
- `/revisar` — `.opencode/commands/revisar.md`
- `/refatorar-css` — `.opencode/commands/refatorar-css.md`
