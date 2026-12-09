# Skills Usage — Mandatory Loading Map

OpenCode 2 has **no `applyTo`**. Instructions are always-on or skills are on-demand. To keep context lean, code conventions live in skills and MUST be loaded before the matching work starts.

---

## Rule

**Before editing files that match a row below, load the listed skill with the `skill` tool.**

```
skill({ id: "svelte-conventions" })
```

- Load every applicable skill — not just the first match
- Load the skill before planning, reviewing, or editing
- Do not rely on memory of a convention; load the current version
- If no row matches, follow `AGENTS.md`
- If a skill contradicts `AGENTS.md`, `AGENTS.md` wins — report the conflict

Skills can also be referenced explicitly in a prompt with `@skill-id`.

---

## File → Skill Map

| Files / task | Load these skills | Why |
|--------------|-------------------|-----|
| `src/**/*.svelte` | `svelte-conventions` + `html-conventions` | Runes, semantic markup, ARIA |
| `src/**/*.svelte` (styles) | `css-conventions` | Scoped CSS, tokens, BEM, breakpoints |
| New visual component or section | `style-architecture` + `criar-section` | Glass-panel, gradients, section patterns |
| New page or route | `criar-pagina-institucional` + `project-organization` | Page template and folder layout |
| `src/lib/app.css` | `css-conventions` + `style-architecture` | Tokens, shared utilities, animations |
| `src/**/*.ts` | `typescript-conventions` | Types, interfaces, SvelteKit config |
| `src/app.html` | `html-conventions` | Meta tags, fonts, language, head order |
| `src/**` (new files/folders) | `project-organization` | Structure, naming, dependencies |
| `.github/workflows/**`, deploy config | `deploy-github-pages` | Build output, static adapter, Pages |
| Image assets | `otimizar-imagens` | WebP/AVIF, srcset, lazy loading |
| SEO task | `seo-otimization` | Meta tags, Open Graph, JSON-LD |
| DEV vs LIVE visual diff | `css-comparison-workflow` | Computed styles and comparison workflow |
| Pipeline orchestration | `pipeline-orquestracao` | Phases, HITL, review loop |
| Harness changes | `harness-engineering-reference` | OpenCode primitives, audit rules |

---

## Task → Skill Map

| Task | Load these skills |
|------|-------------------|
| Bugfix through the full pipeline | `pipeline-orquestracao` |
| Code review | `svelte-conventions`, `css-conventions`, `html-conventions`, `style-architecture` |
| CSS refactor | `css-conventions`, `style-architecture` |
| Performance audit | `css-conventions` (animations), `otimizar-imagens` (assets) |
| Content update in a Svelte component | `svelte-conventions` |
| New testimonial or service card | `svelte-conventions` + the matching command |
| Harness audit or migration | `harness-engineering-reference` |

---

## Agent Responsibilities

| Agent | Must load |
|-------|-----------|
| `orquestrador` | `pipeline-orquestracao` when the flow is not already in context |
| `planejador` | The skills for every file type the plan will touch |
| `implementador` | The skills for every edited file |
| `revisor` | The conventions for every reviewed dimension |
| `criador-conteudo` | `svelte-conventions` before editing a component |
| `refactor-css` | `css-conventions` + `style-architecture` |
| `designer-de-layout` | `style-architecture` + `css-conventions` + `html-conventions` |
| `performance-auditor` | `css-conventions` + `otimizar-imagens` |
| `engenheiro-de-harness` | `harness-engineering-reference` |

---

## Maintenance

When adding or renaming a convention skill:

1. Update this map
2. Update `AGENTS.md` if the primitive map or agent table changes
3. Update the affected agent constraints
4. Run the harness static audit (`harness-engineering-reference` checklist)
5. Run `npm run check` and `npm run build`

Do not add a new always-on instruction for file-type conventions. Add a skill and map it here.
