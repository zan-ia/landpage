---
description: "Audita e refatora CSS scoped em componentes Svelte, extrai padrões compartilhados para app.css e reforça os design tokens."
agent: refactor-css
subagent: true
---

# Refactor CSS

**Target:** $ARGUMENTS (if empty, audit all components under `src/lib/components/`).

Run the `refactor-css` agent procedure in a background child session.

## Procedure

1. Load the `css-conventions` and `style-architecture` skills.
2. Read `src/lib/app.css` for the available design tokens and global utilities.
3. Audit the target component(s):
   - Hardcoded colors, fonts, spacing, radii
   - Duplicated patterns appearing in 3+ components
   - Deep selectors, `!important`, ID selectors
   - Animations using non-composited properties
   - `will-change` applied permanently
   - Missing `contain` on scroll containers
   - Missing `prefers-reduced-motion`
   - Breakpoint consistency (768px)
4. Apply surgical edits with `edit`; do not change markup structure.
5. Extract a shared pattern to `app.css` only when it appears in 3+ components.
6. Run `npm run check`.
7. Return a summary: issues found, fixes applied, patterns extracted, tokens created or updated.

## Constraints

- NEVER introduce Tailwind or any CSS framework.
- NEVER add CDN dependencies.
- NEVER edit `build/`.
- ALWAYS use design tokens from `src/lib/app.css`.
- ALWAYS keep component-specific styles scoped in the `.svelte` file.
