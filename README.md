# ZAN.IA — Landing Institucional

[![CI](https://github.com/zan-ia/landpage/actions/workflows/ci.yml/badge.svg?branch=main)](https://github.com/zan-ia/landpage/actions/workflows/ci.yml)

Landing page institucional da Zan.IA: websites e sistemas de IA, agentes/automação
e fábrica de mídia assistida por IA.

> Documento institucional completo: [`docs/INSTITUCIONAL.md`](docs/INSTITUCIONAL.md).

## Stack

| Camada        | Tecnologia                                                               |
| ------------- | ------------------------------------------------------------------------ |
| Framework     | SvelteKit 5 (Runes) + Vite                                               |
| Build         | `@sveltejs/adapter-static` → `build/`                                    |
| Estilos       | CSS escopado por componente + tokens em `src/lib/app.css` (sem Tailwind) |
| Fontes/ícones | Self-hosted (woff2) em `static/assets/fonts`                             |
| Deploy        | GitHub Pages via `.github/workflows/deploy.yml`                          |

## Requisitos

- Node.js >= 22.13 (mesma versão do CI, definida em `.nvmrc`)
- npm

## Setup e desenvolvimento

```bash
npm ci
npm run dev        # http://localhost:5173
```

## Scripts

| Script                 | Descrição                                                                  |
| ---------------------- | -------------------------------------------------------------------------- |
| `npm run dev`          | Servidor de desenvolvimento (HMR)                                          |
| `npm run build`        | Build estático em `build/`                                                 |
| `npm run preview`      | Preview local do build                                                     |
| `npm run check`        | `svelte-kit sync` + `svelte-check` (TypeScript/Svelte)                     |
| `npm run check:icons`  | Valida ligaduras usadas vs. subset em `scripts/material-symbols-icons.txt` |
| `npm run check:css`    | Valida o contrato prefixado/padrão de `backdrop-filter` no build           |
| `npm run check:watch`  | `svelte-check` em watch                                                    |
| `npm run lint`         | ESLint (flat config em `eslint.config.js`)                                 |
| `npm run format`       | Prettier — escreve a formatação em todo o repositório                      |
| `npm run format:check` | Prettier — valida a formatação sem alterar arquivos                        |
| `npm run test:e2e`     | Playwright + axe (smoke de UI, navegação e acessibilidade)                 |
| `npm run test:e2e:ui`  | Playwright em modo UI (debug local)                                        |

## Qualidade e CI

O workflow [`.github/workflows/ci.yml`](.github/workflows/ci.yml) roda em `pull_request`
e em `push` para `main`, com dois jobs:

- **`check`** — `format:check`, `lint`, `check` (svelte-check), `check:icons`, `build` e `check:css`.
- **`smoke`** — Playwright em Chromium com axe-core. Roda em PR e `workflow_dispatch`
  (não em `push`, porque o deploy já faz o build).

Para rodar o smoke localmente (uma vez para baixar o Chromium):

```bash
npx playwright install chromium
npm run test:e2e
```

O merge em `main` exige os checks `check` e `smoke` verdes — a regra de branch
protection (ruleset) é aplicada pelo owner do repositório após o primeiro run verde.

## Suporte de navegadores e limitações conhecidas

O site funciona em navegadores modernos (evergreen), com `IntersectionObserver`
nativo. Em ambientes que removem essa API (WebViews embarcadas, navegadores
antigos ou um contexto que apague `window.IntersectionObserver` antes do boot),
o app hidrata e os fallbacks dos componentes funcionam, mas o prefetch do
SvelteKit emite **1 erro de página por carregamento** e a navegação SPA degrada
para full reload. É uma limitação upstream, sem workaround local por decisão —
um stub mascararia os fallbacks dos componentes.

Detalhes, reprodução e monitoramento:
[`docs/UPSTREAM-LIMITATIONS.md`](docs/UPSTREAM-LIMITATIONS.md).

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
O workflow usa actions em Node 24 (`checkout@v7`, `setup-node@v7`,
`upload-pages-artifact@v5`, `deploy-pages@v5`) e a versão do Node definida em `.nvmrc`.
O domínio customizado (`static/CNAME` → `www.zan.ia.br`) é servido na raiz
(`BASE_PATH: ''`). Para project page sem domínio customizado, definir
`BASE_PATH` no workflow conforme o comentário existente.

## Ícones

Todo ícone Material Symbols usado no markup deve estar em
`scripts/material-symbols-icons.txt` (subset self-hosted). `npm run check:icons`
falha se faltar ícone.

## Manutenção

- Dependabot ([`.github/dependabot.yml`](.github/dependabot.yml)) abre semanalmente
  PRs agrupados para dependências npm e GitHub Actions; majors de `svelte`,
  `@sveltejs/kit`, `vite` e `typescript` são ignorados (exigem migração manual).

## Harness de agentes

O projeto usa um pipeline Plan → Implement → Review com agentes em `.opencode/`
(orquestrador, planejador, implementador, revisor, especialistas). Regras,
comandos (`/iniciar-feature`, `/revisar`, …) e skills estão documentados em
[`AGENTS.md`](AGENTS.md).
