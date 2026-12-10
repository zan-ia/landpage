# ZAN.IA — Landing Institucional

Landing page institucional da Zan.IA: websites e sistemas de IA, agentes/automação
e fábrica de mídia assistida por IA.

> Documento institucional completo: [`docs/INSTITUCIONAL.md`](docs/INSTITUCIONAL.md).

## Stack

| Camada | Tecnologia |
|--------|-----------|
| Framework | SvelteKit 5 (Runes) + Vite |
| Build | `@sveltejs/adapter-static` → `build/` |
| Estilos | CSS escopado por componente + tokens em `src/lib/app.css` (sem Tailwind) |
| Fontes/ícones | Self-hosted (woff2) em `static/assets/fonts` |
| Deploy | GitHub Pages via `.github/workflows/deploy.yml` |

## Requisitos

- Node.js >= 22 (mesma versão do CI)
- npm

## Setup e desenvolvimento

```bash
npm ci
npm run dev        # http://localhost:5173
```

## Scripts

| Script | Descrição |
|--------|-----------|
| `npm run dev` | Servidor de desenvolvimento (HMR) |
| `npm run build` | Build estático em `build/` |
| `npm run preview` | Preview local do build |
| `npm run check` | `svelte-kit sync` + `svelte-check` (TypeScript/Svelte) |
| `npm run check:icons` | Valida ligaduras usadas vs. subset em `scripts/material-symbols-icons.txt` |
| `npm run check:watch` | `svelte-check` em watch |

## Estrutura

- `src/lib/components/` — componentes Svelte com `<style>` escopado
- `src/lib/data/` — conteúdo institucional em JSON (`site`, `sistemas`, `agentes`, `fabrica-midia`, `testimonials`)
- `src/lib/utils/` — helpers compartilhados (ex.: `intersection-observer.ts`)
- `src/routes/` — home + `/sistemas`, `/agentes`, `/fabrica-midia` (prerender) e `+error.svelte`
- `static/` — `CNAME`, `robots.txt`, fontes e imagens
- `.github/plans/` — planos de implementação do pipeline
- `.opencode/` — harness de agentes (ver `AGENTS.md`)

## Deploy

Push em `main` dispara o workflow de build + deploy para GitHub Pages.
O domínio customizado (`static/CNAME` → `www.zan.ia.br`) é servido na raiz
(`BASE_PATH: ''`). Para project page sem domínio customizado, definir
`BASE_PATH` no workflow conforme o comentário existente.

## Ícones

Todo ícone Material Symbols usado no markup deve estar em
`scripts/material-symbols-icons.txt` (subset self-hosted). `npm run check:icons`
falha se faltar ícone.

## Harness de agentes

O projeto usa um pipeline Plan → Implement → Review com agentes em `.opencode/`
(orquestrador, planejador, implementador, revisor, especialistas). Regras,
comandos (`/iniciar-feature`, `/revisar`, …) e skills estão documentados em
[`AGENTS.md`](AGENTS.md).
