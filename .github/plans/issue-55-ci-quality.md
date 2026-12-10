# Plano de Implementação — Issue #55: CI e qualidade — check/build em PR, testes, lint, Dependabot e branch protection

**Data:** 2026-12-10
**Tipo:** melhoria
**Complexidade:** Alta
**Branch:** `improve/ci-quality`

---

## 1. Resumo da Abordagem

Criar um workflow de CI em `pull_request` que executa formatação, lint, `svelte-check`, validação do subset de ícones, build e um smoke E2E/acessibilidade com Playwright + axe em Chromium. Atualizar as actions do deploy para majors que rodam em Node 24 (eliminando os warnings de deprecação), adicionar Dependabot, Prettier/ESLint com scripts npm e atualizar README/PR template. Branch protection e metadados do repositório exigem permissão de **admin** que o token atual não tem (`push`, sem `admin`), então ficam como ações do owner com comandos exatos e HITL — por isso o PR usa `Refs #55`, não `Closes #55`.

### 1.1 Estado atual verificado (2026-12-10)

| Verificação | Resultado |
|---|---|
| `.github/workflows/deploy.yml` | Só `push` em `main` + `workflow_dispatch`; `checkout@v4`, `setup-node@v4` (`node-version: 22`), `upload-pages-artifact@v4`, `deploy-pages@v4`; `BASE_PATH: ''`; jobs `build` + `deploy`. |
| Warnings de Node 20 (comentários da issue) | Runs `48331525233` (#40) e `48369334858` (#59): `checkout@v4`, `setup-node@v4`, `upload-artifact` (transitivo do `upload-pages-artifact`) e `deploy-pages@v4`. |
| `package.json` | `version 1.1.0`; `engines.node >=22.0.0`; scripts `dev`, `build`, `preview`, `prepare`, `check`, `check:icons`, `check:watch`; sem `lint`, `format`, `test`. |
| DevDependencies | `@sveltejs/adapter-static`, `@sveltejs/kit`, `@sveltejs/vite-plugin-svelte`, `svelte`, `svelte-check`, `typescript`, `vite`. Sem `eslint`, `prettier`, `playwright`, `@axe-core/playwright`, `vitest`. |
| Baseline local | `npm run check` → **0 errors / 0 warnings**; `npm run check:icons` → **53 usados / 53 declarados**. |
| `README.md` | README real (pós-#67), mas sem badge de CI, sem comandos de lint/format/testes e sem menção a branch protection/Dependabot. Diz “Node.js >= 22”. |
| `.github/PULL_REQUEST_TEMPLATE/template.md` | Boilerplate (“Sample Pull Request Template Description”), 245 B, sem checklist do projeto. |
| Metadados do repo | `description: ""`, `homepageUrl: ""`, `repositoryTopics: null`; `visibility: PUBLIC`; default branch `main`. |
| Token ativo (`ZanettiLG`) | Scopes `gist`, `read:org`, `repo`, `workflow`; `permissions` do repo: `{admin:false, maintain:false, push:true, triage:true, pull:true}`. `gh api repos/zan-ia/landpage/actions/permissions` → **403** (exige admin). |
| Branch protection | `GET /branches/main/protection` → **404** (sem proteção clássica). Existe o **ruleset ativo “ShouldNotPass”** (`id 18189390`): `deletion`, `non_fast_forward`, `required_linear_history`, `pull_request` (0 aprovações, resolve threads, dismiss stale reviews), **sem `required_status_checks`**; `bypass_actors: null`. |
| `.npmrc` | `engine-strict=true` (um mismatch de `engines` quebra `npm ci`). |
| `package-lock.json` | Presente, `lockfileVersion: 3`. |
| Actions do repo | Workflows ativos: só `Deploy to GitHub Pages`. Actions habilitado (runs recentes com `success`). |
| Node local | `v25.2.1` (satisfaz `>=22`); CI/deploy usam Node 22. |

### 1.2 Versões-alvo das actions (verificadas em 2026-12-10)

| Action | Versão atual | Alvo | Runtime verificado em `action.yml` |
|---|---|---|---|
| `actions/checkout` | `v4` | `v7` (v7.0.1) | `using: node24` |
| `actions/setup-node` | `v4` | `v7` (v7.2.0) | `using: node24` |
| `actions/upload-pages-artifact` | `v4` | `v5` (v5.0.0) | Composite → usa `actions/upload-artifact@v7.0.0` (`node24`) |
| `actions/deploy-pages` | `v4` | `v5` (v5.0.1) | `using: node24` |
| `actions/upload-artifact` (novo uso no CI) | — | `v7` (v7.0.2) | `using: node24` |
| `actions/cache` (novo uso no CI) | — | `v6` (v6.1.0) | `using: node24` |

> Todos os runtimes-alvo são Node 24. **Não é necessário** `FORCE_JAVASCRIPT_ACTIONS_TO_NODE24`; a atualização das actions resolve os warnings na origem.

### 1.3 Versões-alvo das ferramentas (npm, verificadas em 2026-12-10)

| Pacote | Versão | Observação |
|---|---|---|
| `prettier` | `^3.10.2` | — |
| `prettier-plugin-svelte` | `^4.2.0` | peer `svelte ^5`, `prettier ^3` |
| `eslint` | `^10.16.0` | flat config; engines `^20.19 || ^22.13 || >=24` |
| `eslint-plugin-svelte` | `^3.24.1` | peer `eslint ^8.57.1 || ^9 || ^10`, já traz `svelte-eslint-parser` |
| `typescript-eslint` | `^8.75.0` | peer `typescript >=4.8.4 <6.1` (projeto usa 6.0.3) |
| `@eslint/js` | `^10.0.1` | — |
| `globals` | `^17.15.0` | — |
| `@types/node` | `^22.20.8` | alinhado ao Node 22 do CI; usado pelo `playwright.config.ts` |
| `@playwright/test` | `^1.65.2` | engines `node >=20` |
| `@axe-core/playwright` | `^4.14.1` | peer `playwright-core >=1.0.0` |

### 1.4 Decisões de escopo

| Tema | Decisão | Justificativa |
|---|---|---|
| **Playwright** | **Adotar** `@playwright/test` + `@axe-core/playwright`, somente Chromium, 5 testes focados. | O probe local rodou a suíte contra `npm run build && npm run preview`: **5/5 passaram em ~4,5 s**, incluindo axe com **0 violações serious/critical** e 404 real. Cobre exatamente as regressões recentes (menu mobile #51, carrossel #56) que um smoke via `node`/`fetch` não pegaria. Custo em CI: download do Chromium (~1–2 min) mitigado por cache. |
| **ESLint** | **Adotar** ESLint 10 flat config, com 2 ajustes de regra e 4 correções pequenas. | Probe: config “recommended” pura gera **30 erros**; com `svelte/require-each-key` off + `_` ignorado restam **5**; as 4 correções abaixo levam a **0** e `eslint .` passa limpo. Fricção baixa e valor real (pega `{@html}`, unused vars, etc.). |
| **Prettier** | **Adotar e formatar o repo inteiro** em commit dedicado. | Probe com `useTabs`, `singleQuote`, `printWidth 100`, `trailingComma all`: 28 arquivos fora do padrão, ~480 linhas de diff mecânico. Formatar só config e deixar `format:check` falhando não é opção; formatar agora deixa o CI exigindo o padrão daqui pra frente. Commit isolado mantém o diff funcional limpo. |
| **`npm audit` no CI** | **Não incluir.** | O projeto não tem dependências de produção (todas em `devDependencies`); `npm audit --omit=dev` seria vazio. Dependabot cobre alertas de segurança e o lockfile fixa a árvore. Evita flakiness de rede/registry em PRs. |
| **`Closes` vs `Refs`** | **`Refs #55`** no PR. | Branch protection (ruleset) e metadados do repo exigem admin; o token ativo não tem. O PR entrega todo o código/config; o owner aplica os ajustes de settings e fecha a #55 manualmente. |
| **`on:` do CI** | `pull_request` + `push` em `main` + `workflow_dispatch`. | `push` em `main` mantém o badge do README com status real e valida o merge; `smoke` só roda em PR/dispatch para não triplicar build no merge (deploy já builda). |
| **Node no CI** | `.nvmrc` com `22` + `node-version-file` nos dois workflows. | Fonte única; `engines` sobe para `>=22.13.0` por causa do ESLint 10. |

---

## 2. Arquivos a Modificar

| Arquivo | Ação | Justificativa |
|---|---|---|
| `.github/workflows/ci.yml` | **CRIAR** | Workflow de qualidade em PR: `check` + `smoke`. |
| `.github/workflows/deploy.yml` | **MODIFICAR** | Atualizar actions para majors Node 24 e usar `.nvmrc`. |
| `.github/dependabot.yml` | **CRIAR** | Updates semanais de npm e GitHub Actions, agrupados. |
| `.github/PULL_REQUEST_TEMPLATE/template.md` | **MODIFICAR** | Substituir boilerplate por template real com checklist. |
| `README.md` | **MODIFICAR** | Badge de CI, requisito Node 22.13+, scripts novos, seção de qualidade. |
| `AGENTS.md` | **MODIFICAR** | Refletir scripts/CI novos na seção “Build & Deploy”. |
| `package.json` | **MODIFICAR** | `engines`, scripts `lint`/`format`/`format:check`/`test:e2e`, devDependencies. |
| `package-lock.json` | **MODIFICAR** | Regenerado por `npm install` (não editar à mão). |
| `.nvmrc` | **CRIAR** | `22`; usado por `setup-node` nos dois workflows. |
| `.prettierrc` | **CRIAR** | Config única (tabs, single quotes, 100 cols, plugin Svelte). |
| `.prettierignore` | **CRIAR** | Evitar diff em build, docs, harness e `opencode.json`. |
| `eslint.config.js` | **CRIAR** | Flat config ESM (o projeto é `"type": "module"`). |
| `playwright.config.ts` | **CRIAR** | Chromium, `webServer` com build + preview, retries em CI. |
| `tests/e2e/smoke.spec.ts` | **CRIAR** | 5 testes: home/console, axe, menu mobile, carrossel, 404. |
| `.gitignore` | **MODIFICAR** | Ignorar `playwright-report/`, `test-results/`, `blob-report/`. |
| `src/lib/components/Header.svelte` | **MODIFICAR** | Remover `svelte-ignore` não utilizado (ESLint). |
| `src/lib/components/Seo.svelte` | **MODIFICAR** | `eslint-disable-next-line` justificado no `{@html}` do JSON-LD. |
| `src/lib/components/Testimonials.svelte` | **MODIFICAR** | `eslint-disable` justificado no `isMounted`; remover `blockWidth` morto em `finishDrag`. |
| 28 arquivos de `src/**`, `scripts/check-icons.mjs`, `svelte.config.js`, `vite.config.ts` | **FORMATAR** | Somente Prettier (whitespace, quotes, trailing commas). Lista no item 4.2. |

<details>
<summary>Arquivos que o Prettier altera (28)</summary>

```
scripts/check-icons.mjs
src/lib/app.css
src/lib/components/Authority.svelte
src/lib/components/CTA.svelte
src/lib/components/Differential.svelte
src/lib/components/FeatureCard.svelte
src/lib/components/FloatingWhatsApp.svelte
src/lib/components/Footer.svelte
src/lib/components/Header.svelte
src/lib/components/Hero.svelte
src/lib/components/PageCTA.svelte
src/lib/components/PageHero.svelte
src/lib/components/PhoneMockup.svelte
src/lib/components/ProcessStep.svelte
src/lib/components/ScrollAnimation.svelte
src/lib/components/Seo.svelte
src/lib/components/Solutions.svelte
src/lib/components/Testimonials.svelte
src/lib/data/fabrica-midia.json
src/lib/data/sistemas.json
src/lib/utils/intersection-observer.ts
src/routes/+error.svelte
src/routes/+page.svelte
src/routes/agentes/+page.svelte
src/routes/fabrica-midia/+page.svelte
src/routes/sistemas/+page.svelte
svelte.config.js
vite.config.ts
```

</details>

---

## 3. Padrões a Seguir

- **Workflows:** `name` explícito; `permissions: contents: read` no topo; `concurrency` com `cancel-in-progress`; ações em major tags (`@v7`), sem SHA pinning (Dependabot atualiza); Node sempre via `node-version-file: .nvmrc`; comandos do CI chamam scripts npm (`npm run ...`) — a lógica fica no `package.json`, não duplicada no YAML.
- **Scripts npm:** nomes no padrão do projeto (`check:*`), sem `postinstall` novo; `format` escreve, `format:check` só valida; `lint` sem `--fix` no CI.
- **ESLint:** flat config ESM (`eslint.config.js`), sem `eslintrc` legado; sem regras de formatação (Prettier cuida disso); `svelte-eslint-parser` via `typescript-eslint` para `.svelte`.
- **Prettier:** tabs, single quotes, `printWidth 100`, `trailingComma "all"` — alinhado ao estilo atual (tabs + single quotes), minimizando o diff.
- **Playwright:** seletores por papel/atributo ARIA (`getByRole`, `aria-controls`), nunca classe CSS; `webServer` sobe `vite preview`; sem `waitForTimeout`; `retries` só em CI.
- **Commits:** Conventional Commits (`chore(ci):`, `ci:`, `test:`, `docs:`); formatar em commit separado do funcional.
- **Sem mudanças em `build/`:** o build é gerado; edições sempre em `src/`, `.github/` e configs.
- **Svelte/TS:** não introduzir `onMount`/`onDestroy` (runes only); as correções de ESLint usam `eslint-disable-next-line` justificado, não refactor de lifecycle.

---

## 4. Ordem de Implementação

> Ordem pensada para manter cada commit verificável. O implementador deve rodar `npm run check` após os passos 4.1–4.3 e a suíte completa no passo 4.10.

### 4.1 `package.json`, `.nvmrc` e dependências

**`.nvmrc`:**
```
22
```

**`package.json`** — `engines` e scripts:
```json
{
	"engines": {
		"node": ">=22.13.0"
	},
	"scripts": {
		"dev": "vite dev",
		"build": "vite build",
		"preview": "vite preview",
		"prepare": "svelte-kit sync || echo ''",
		"check": "svelte-kit sync && svelte-check --tsconfig ./tsconfig.json",
		"check:icons": "node scripts/check-icons.mjs",
		"check:watch": "svelte-kit sync && svelte-check --tsconfig ./tsconfig.json --watch",
		"lint": "eslint .",
		"format": "prettier --write .",
		"format:check": "prettier --check .",
		"test:e2e": "playwright test",
		"test:e2e:ui": "playwright test --ui"
	}
}
```

Instalar as devDependencies (o lockfile é atualizado automaticamente):
```bash
npm install --save-dev \
  prettier@^3.10.2 prettier-plugin-svelte@^4.2.0 \
  eslint@^10.16.0 eslint-plugin-svelte@^3.24.1 typescript-eslint@^8.75.0 \
  @eslint/js@^10.0.1 globals@^17.15.0 @types/node@^22.20.8 \
  @playwright/test@^1.65.2 @axe-core/playwright@^4.14.1
```

> `engines >=22.13.0` é necessário porque o ESLint 10 não aceita 22.0–22.12; com `engine-strict=true`, um Node antigo falharia no `npm ci`. O `README` deve refletir o mesmo requisito.

### 4.2 Prettier + formatação do repo

**`.prettierrc`:**
```json
{
	"useTabs": true,
	"singleQuote": true,
	"trailingComma": "all",
	"printWidth": 100,
	"plugins": ["prettier-plugin-svelte"]
}
```

**`.prettierignore`:**
```
# Gerados
build/
.svelte-kit/
node_modules/
playwright-report/
test-results/
blob-report/

# Lockfile e binários
package-lock.json
static/

# Documentação histórica e harness (evita diff massivo fora do escopo)
docs/
.github/plans/
.github/agents/
.github/instructions/
.github/prompts/
.github/skills/
.github/ISSUES.md
.github/copilot-instructions.md
.opencode/
AGENTS.md
opencode.json
```

Rodar:
```bash
npm run format
```

Resultado esperado: **28 arquivos** alterados, ~**480 linhas** de diff (medido em probe), somente whitespace/quotes/trailing commas. Conferir com:
```bash
git diff --stat
npm run format:check
npm run check
```
Commit sugerido (isolado, para revisão mecânica): `chore(ci): add prettier config and format codebase`.

> `src/app.html`, `tsconfig.json`, `package.json` e `.vscode/extensions.json` já estão no padrão — não mudam. `opencode.json` usa 2 espaços e fica no ignore para não tocar no harness.

### 4.3 ESLint + correções pontuais

**`eslint.config.js`:**
```js
import js from '@eslint/js';
import svelte from 'eslint-plugin-svelte';
import globals from 'globals';
import ts from 'typescript-eslint';

export default ts.config(
	{
		ignores: ['build/', '.svelte-kit/', 'node_modules/', 'playwright-report/', 'test-results/'],
	},
	js.configs.recommended,
	...ts.configs.recommended,
	...svelte.configs.recommended,
	{
		languageOptions: {
			globals: { ...globals.browser, ...globals.node },
		},
		rules: {
			// Handlers usam `_e`/`_` de propósito para argumentos ignorados.
			'@typescript-eslint/no-unused-vars': [
				'error',
				{ argsIgnorePattern: '^_', varsIgnorePattern: '^_' },
			],
			// Listas estáticas de conteúdo (nav, cards, slides): key não agrega e
			// a regra dispara em 12 blocos sem risco real de diffing.
			'svelte/require-each-key': 'off',
		},
	},
	{
		files: ['**/*.svelte'],
		languageOptions: {
			parserOptions: { parser: ts.parser },
		},
	},
);
```

**Correção 1 — `src/lib/components/Header.svelte`:** remover a linha (o compilador não emite mais esses warnings; o ESLint acusa `svelte/no-unused-svelte-ignore`):
```svelte
<!-- svelte-ignore a11y_click_events_have_key_events a11y_no_static_element_interactions -->
```
Manter o `<div class="header__overlay" ...>` e o restante intactos.

**Correção 2 — `src/lib/components/Seo.svelte`:** o comentário de disable deve ficar **imediatamente** antes do `{@html}` (se ficar antes do comentário explicativo, o `disable-next-line` não pega a linha do `{@html}`):
```svelte
		<!-- Svelte 5 trata filhos de <script> como texto cru; injetar a tag inteira é a única forma de o JSON-LD ser emitido. -->
		<!-- eslint-disable-next-line svelte/no-at-html-tags -- JSON-LD serializado de dados controlados; sem entrada de usuário. -->
		{@html `<script type="application/ld+json">${jsonLdText}</script>`}
```

**Correção 3 — `src/lib/components/Testimonials.svelte`:**
- `isMounted` (linha ~32) recebe o disable justificado:
```ts
	// eslint-disable-next-line svelte/prefer-writable-derived -- flag de montagem para habilitar o controle visual; derivar não expressa o ciclo de vida.
	let isMounted = $state(false);
```
- Remover **apenas** a declaração morta dentro de `finishDrag` (linha ~333). **Não** remover a de `processScroll` (~248), que é usada:
```ts
		// Normalize to middle block
		if (targetIdx < blockLen) {
```
(ou seja, apagar a linha `const blockWidth = blockLen * step;` que fica entre `// Normalize to middle block` e `if (targetIdx < blockLen)`, somente nesse trecho de `finishDrag`).

Verificar:
```bash
npm run lint
```
Esperado: **0 problemas** (`eslint .` também cobre `eslint.config.js`, `playwright.config.ts`, `tests/**` e `scripts/*.mjs`).

> Evidência do probe: config recommended pura = 30 erros; após os ajustes acima = 0; `eslint .` limpo inclusive depois de `prettier --write`.

Commit sugerido: `chore(lint): add eslint flat config and fix baseline issues`.

### 4.4 Playwright + axe

**`.gitignore`** — adicionar:
```
# Playwright
playwright-report/
test-results/
blob-report/
```

**`playwright.config.ts`:**
```ts
import { defineConfig, devices } from '@playwright/test';

const PORT = 4173;
const baseURL = `http://localhost:${PORT}`;

export default defineConfig({
	testDir: 'tests/e2e',
	fullyParallel: true,
	forbidOnly: !!process.env.CI,
	retries: process.env.CI ? 2 : 0,
	workers: process.env.CI ? 2 : undefined,
	reporter: process.env.CI ? [['github'], ['html', { open: 'never' }]] : 'list',
	use: {
		baseURL,
		trace: 'on-first-retry',
		screenshot: 'only-on-failure',
	},
	projects: [{ name: 'chromium', use: { ...devices['Desktop Chrome'] } }],
	webServer: {
		command: `npm run build && npm run preview -- --port ${PORT} --strictPort`,
		url: baseURL,
		reuseExistingServer: !process.env.CI,
		timeout: 120_000,
	},
});
```

**`tests/e2e/smoke.spec.ts`:**
```ts
import AxeBuilder from '@axe-core/playwright';
import { expect, test } from '@playwright/test';

test.describe('home', () => {
	test('carrega sem erros de console e exibe o hero', async ({ page }) => {
		const errors: string[] = [];
		page.on('console', (msg) => {
			if (msg.type() === 'error') errors.push(msg.text());
		});
		page.on('pageerror', (err) => errors.push(err.message));

		const response = await page.goto('/');
		expect(response?.ok()).toBe(true);
		await expect(page).toHaveTitle(/ZAN\.IA/);
		await expect(page.getByRole('heading', { level: 1 })).toBeVisible();
		await expect(page.getByRole('navigation', { name: 'Navegação principal' })).toBeVisible();
		expect(errors).toEqual([]);
	});

	test('não tem violações axe serious/critical', async ({ page }) => {
		await page.goto('/');
		const results = await new AxeBuilder({ page })
			.withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa'])
			.analyze();
		const serious = results.violations.filter(
			(v) => v.impact === 'serious' || v.impact === 'critical',
		);
		expect(
			serious,
			JSON.stringify(
				serious.map((v) => ({ id: v.id, nodes: v.nodes.length })),
				null,
				2,
			),
		).toEqual([]);
	});
});

test.describe('menu mobile', () => {
	test.use({ viewport: { width: 390, height: 844 } });

	test('abre, fecha com Escape e restaura aria-expanded', async ({ page }) => {
		await page.goto('/');
		const toggle = page.locator('button[aria-controls="primary-navigation"]');
		await expect(toggle).toHaveAttribute('aria-label', 'Abrir menu');
		await toggle.click();
		await expect(toggle).toHaveAttribute('aria-expanded', 'true');
		await expect(toggle).toHaveAttribute('aria-label', 'Fechar menu');
		await expect(page.getByRole('navigation', { name: 'Navegação principal' })).toBeVisible();
		await page.keyboard.press('Escape');
		await expect(toggle).toHaveAttribute('aria-expanded', 'false');
		await expect(toggle).toHaveAttribute('aria-label', 'Abrir menu');
	});
});

test('carrossel pode ser pausado', async ({ page }) => {
	await page.goto('/');
	const pause = page.getByRole('button', {
		name: /Pausar reprodução automática/,
	});
	await pause.scrollIntoViewIfNeeded();
	await pause.click();
	await expect(page.getByRole('button', { name: /Retomar reprodução automática/ })).toBeVisible();
});

test('404 renderiza a página de erro', async ({ page }) => {
	const response = await page.goto('/rota-que-nao-existe');
	expect(response?.status()).toBe(404);
	await expect(page.getByRole('heading', { name: 'Página não encontrada' })).toBeVisible();
});
```

Notas de calibração (evidência do probe):
- O botão do menu **troca de nome acessível** ao abrir (`Abrir menu` → `Fechar menu`); por isso o locator usa `button[aria-controls="primary-navigation"]`, que é estável, e as asserções cobrem `aria-expanded` + `aria-label`.
- `vite preview` serve `404.html` com **status 404** (confirmado); o heading “Página não encontrada” existe.
- Axe com as tags 2.0/2.1 AA: **0 violações serious/critical** no baseline atual.
- A suíte completa passou **5/5 em ~4,5 s** contra `npm run build && npm run preview` (Chrome do sistema; no CI o Chromium é o bundled).

Rodar localmente (uma vez):
```bash
npx playwright install chromium
npm run test:e2e
```

Commit sugerido: `test(e2e): add playwright smoke and axe checks`.

### 4.5 `.github/workflows/ci.yml` (novo)

```yaml
name: CI

on:
  push:
    branches: ['main']
  pull_request:
  workflow_dispatch:

permissions:
  contents: read

concurrency:
  group: ci-${{ github.workflow }}-${{ github.ref }}
  cancel-in-progress: true

jobs:
  check:
    name: check
    runs-on: ubuntu-latest
    timeout-minutes: 15
    steps:
      - name: Checkout
        uses: actions/checkout@v7

      - name: Setup Node.js
        uses: actions/setup-node@v7
        with:
          node-version-file: .nvmrc
          cache: npm

      - name: Install dependencies
        run: npm ci

      - name: Check formatting
        run: npm run format:check

      - name: Lint
        run: npm run lint

      - name: Svelte and TypeScript check
        run: npm run check

      - name: Check icon subset
        run: npm run check:icons

      - name: Build
        run: npm run build

  smoke:
    name: smoke
    if: github.event_name != 'push'
    runs-on: ubuntu-latest
    timeout-minutes: 20
    steps:
      - name: Checkout
        uses: actions/checkout@v7

      - name: Setup Node.js
        uses: actions/setup-node@v7
        with:
          node-version-file: .nvmrc
          cache: npm

      - name: Install dependencies
        run: npm ci

      - name: Cache Playwright browsers
        uses: actions/cache@v6
        with:
          path: ~/.cache/ms-playwright
          key: playwright-${{ runner.os }}-${{ hashFiles('package-lock.json') }}
          restore-keys: |
            playwright-${{ runner.os }}-

      - name: Install Playwright Chromium
        run: npx playwright install --with-deps chromium

      - name: E2E and accessibility smoke
        run: npm run test:e2e

      - name: Upload Playwright report
        if: failure()
        uses: actions/upload-artifact@v7
        with:
          name: playwright-report
          path: playwright-report/
          retention-days: 7
          if-no-files-found: ignore
```

Decisões embutidas:
- `smoke` não roda em `push` (deploy já builda; evita build duplicado no merge) — em PR e `workflow_dispatch`, roda.
- `check` roda em PR e em `push` main, mantendo o badge do README verde/vermelho de verdade.
- Nenhum `npm audit` (justificado em 1.4).
- Nenhum `FORCE_JAVASCRIPT_ACTIONS_TO_NODE24`: todas as actions acima usam Node 24 nativo.

### 4.6 `.github/workflows/deploy.yml` — atualização das actions

Diff exato:
```diff
-      - name: Checkout
-        uses: actions/checkout@v4
+      - name: Checkout
+        uses: actions/checkout@v7

-      - name: Setup Node.js
-        uses: actions/setup-node@v4
+      - name: Setup Node.js
+        uses: actions/setup-node@v7
         with:
-          node-version: 22
+          node-version-file: .nvmrc
           cache: npm

-      - name: Upload artifact
-        uses: actions/upload-pages-artifact@v4
+      - name: Upload artifact
+        uses: actions/upload-pages-artifact@v5
         with:
           path: './build'

       - name: Deploy to GitHub Pages
         id: deployment
-        uses: actions/deploy-pages@v4
+        uses: actions/deploy-pages@v5
```

- `upload-pages-artifact@v5` internamente usa `upload-artifact@v7.0.0` (Node 24) — o warning transitivo desaparece.
- `deploy-pages@v5` é Node 24 — o warning direto desaparece.
- Não adicionar `npm run check` ao deploy: o gate de qualidade é o CI obrigatório no PR; o deploy continua enxuto e rápido (decisão consciente).
- `BASE_PATH: ''` e o comentário existente permanecem.

### 4.7 `.github/dependabot.yml` (novo)

```yaml
version: 2

updates:
  - package-ecosystem: npm
    directory: '/'
    schedule:
      interval: weekly
      day: monday
      time: '06:00'
      timezone: America/Sao_Paulo
    open-pull-requests-limit: 5
    commit-message:
      prefix: 'chore(deps)'
    labels:
      - dependencies
    groups:
      svelte-toolchain:
        patterns:
          - svelte
          - '@sveltejs/*'
          - vite
        update-types:
          - minor
          - patch
      quality-tooling:
        patterns:
          - prettier
          - prettier-plugin-svelte
          - eslint
          - eslint-plugin-svelte
          - typescript-eslint
          - '@eslint/js'
          - globals
          - '@types/node'
        update-types:
          - minor
          - patch
      playwright:
        patterns:
          - '@playwright/test'
          - '@axe-core/playwright'
        update-types:
          - minor
          - patch
      dev-minor-patch:
        dependency-type: development
        update-types:
          - minor
          - patch
    ignore:
      - dependency-name: '@sveltejs/kit'
        update-types:
          - version-update:semver-major
      - dependency-name: svelte
        update-types:
          - version-update:semver-major
      - dependency-name: vite
        update-types:
          - version-update:semver-major
      - dependency-name: typescript
        update-types:
          - version-update:semver-major

  - package-ecosystem: github-actions
    directory: '/'
    schedule:
      interval: weekly
      day: monday
      time: '06:00'
      timezone: America/Sao_Paulo
    open-pull-requests-limit: 3
    commit-message:
      prefix: 'chore(ci)'
    labels:
      - dependencies
      - ci
    groups:
      github-actions:
        patterns:
          - '*'
```

Decisões:
- **Ignorar major** de `svelte`, `@sveltejs/kit`, `vite` e `typescript`: são a base do build e exigem migração manual; minors/patchs continuam agrupados.
- Grupos por ordem; o `dev-minor-patch` captura o restante (ex.: `svelte-check`, `@sveltejs/adapter-static` já cai em `svelte-toolchain` pelo padrão `@sveltejs/*`).
- Actions agrupadas em um único PR semanal.
- `commit-message` sem `include: scope` para evitar prefixos como `chore(deps)(deps-dev)`.

### 4.8 README + PR template

**`README.md`** — adicionar no topo o badge:
```markdown
[![CI](https://github.com/zan-ia/landpage/actions/workflows/ci.yml/badge.svg?branch=main)](https://github.com/zan-ia/landpage/actions/workflows/ci.yml)
```
- Requisitos: `Node.js >= 22.13` (mesma versão do CI, via `.nvmrc`).
- Tabela de scripts: adicionar `format`, `format:check`, `lint`, `test:e2e`, `test:e2e:ui`.
- Nova seção **“Qualidade e CI”**: o que roda no `ci.yml` (`check` + `smoke`), como rodar localmente (`npx playwright install chromium`, `npm run test:e2e`) e que o merge exige os checks `check`/`smoke` (branch protection aplicada pelo owner).
- Deploy: mencionar que o workflow atualizado usa actions Node 24 e Node do `.nvmrc`.
- Dependabot: uma linha em “Manutenção” explicando updates semanais agrupados.

**`.github/PULL_REQUEST_TEMPLATE/template.md`** — substituir todo o conteúdo por:
```markdown
## Resumo

<!-- O que muda e por quê (1-3 linhas). -->

## Issue

Refs #N <!-- use "Closes #N" quando a issue puder ser fechada no merge -->

## Checklist

- [ ] `npm run format:check`
- [ ] `npm run lint`
- [ ] `npm run check`
- [ ] `npm run check:icons`
- [ ] `npm run build`
- [ ] `npm run test:e2e` (quando tocar UI, navegação ou interação)
- [ ] Sem alterações em `build/`
- [ ] Responsivo em 390 / 768 / 1024 px (quando UI)
- [ ] Acessibilidade: headings, ARIA e foco (quando UI)

## Evidências

<!-- Screenshots, link do run de CI, observações de risco. -->
```

### 4.9 `AGENTS.md` — manter coerente

Atualizar apenas a seção **Build & Deploy** para incluir:
```bash
npm run lint         # ESLint (flat config)
npm run format:check # Prettier
npm run test:e2e     # Playwright + axe (requer npx playwright install chromium)
```
E uma linha citando `.github/workflows/ci.yml` (PR → check + smoke) e `.nvmrc`. Não reescrever o restante do documento.

### 4.10 Ações do owner (fora do PR, HITL)

> O token ativo tem `push`, **não** `admin`; os comandos abaixo tendem a retornar 403/404. São ações do owner do repositório, depois do merge e de pelo menos um run verde do CI.

**A) Repo metadata** (Settings → General → Description/Website/Topics):
```bash
gh repo edit zan-ia/landpage \
  --description 'Landing page institucional da ZAN.IA — sites, sistemas de IA, agentes de automação e fábrica de mídia.' \
  --homepage 'https://www.zan.ia.br' \
  --add-topic sveltekit --add-topic svelte --add-topic typescript \
  --add-topic landing-page --add-topic github-pages --add-topic ai-agents
```

**B) Branch protection — exigir `check` e `smoke` no ruleset “ShouldNotPass”**

UI: **Settings → Rules → Rulesets → ShouldNotPass → Edit → “Require status checks to pass”** → adicionar `check` e `smoke` → salvar. O picker só lista checks que já rodaram em PR, então faça isso **depois** de o CI rodar verde na PR.

API (admin):
```bash
# 1) Conferir os nomes exatos dos checks (após um run verde)
gh api "repos/zan-ia/landpage/commits/$(git rev-parse HEAD)/check-runs?per_page=100" \
  --jq '.check_runs[] | "\(.name) [\(.app.slug)]"'
# Esperado: check [github-actions] e smoke [github-actions]

# 2) Exportar o ruleset atual sem campos somente-leitura
gh api repos/zan-ia/landpage/rulesets/18189390 \
  --jq '{name, target, enforcement, conditions, bypass_actors: (.bypass_actors // []), rules}' \
  > /tmp/ruleset-18189390.json

# 3) Acrescentar required_status_checks
jq '.rules += [{
  "type": "required_status_checks",
  "parameters": {
    "strict_required_status_checks_policy": false,
    "do_not_enforce_on_create": false,
    "required_status_checks": [
      { "context": "check" },
      { "context": "smoke" }
    ]
  }
}]' /tmp/ruleset-18189390.json > /tmp/ruleset-18189390-updated.json

# 4) Aplicar
gh api -X PUT repos/zan-ia/landpage/rulesets/18189390 \
  -H 'Accept: application/vnd.github+json' \
  --input /tmp/ruleset-18189390-updated.json
```
- `strict_required_status_checks_policy: false` evita exigir rebase a cada push em `main`; pode ser endurecido depois.
- Se os contextos no ruleset aparecerem como `CI / check`, usar exatamente o que o `check-runs` retornar (o nome do check run é a fonte da verdade).
- O ruleset já tem `deletion`, `non_fast_forward`, `required_linear_history` e `pull_request`; o `PUT` preserva tudo porque parte do GET.
- Risco de lockout: aplicar **somente depois** do primeiro CI verde; se algo der errado, o owner pode desabilitar a regra no UI.

---

## 5. Verificação

### 5.1 Local (antes do push)

```bash
npm ci
npm run format:check
npm run lint
npm run check
npm run check:icons
npm run build
npx playwright install chromium   # uma vez
npm run test:e2e
```
Esperado:
- `format:check` → “All matched files use Prettier code style!”
- `lint` → 0 problemas
- `check` → 0 errors / 0 warnings
- `check:icons` → 53/53
- `build` → `build/` gerado sem erro
- `test:e2e` → 5 passed

### 5.2 Validação de YAML

```bash
npx prettier --check .github/workflows/*.yml .github/dependabot.yml
docker run --rm -v "$PWD:/repo" -w /repo rhysd/actionlint:latest
```
`actionlint` não está instalado localmente; via Docker é a forma disponível. Corrigir qualquer aviso antes do push.

### 5.3 Pós-push (PR)

```bash
gh run list --workflow=ci.yml --limit 3
gh pr checks <N>
```
Esperado: jobs `check` e `smoke` verdes na PR; o smoke não aparece em `push` main (skipped).
Conferir também que `deploy.yml` não roda em PR (só `push` main / dispatch).

### 5.4 Pós-merge (deploy)

Após o merge, o deploy roda com as actions novas. Verificar nas annotations/run:
```bash
gh run list --workflow=deploy.yml --limit 1
gh run view <run-id>
```
Esperado: **zero** warnings de “Node.js 20 actions are deprecated” para `checkout`, `setup-node`, `upload-artifact`, `deploy-pages`.

### 5.5 Pós-merge (owner)

- Aplicar `gh repo edit` (4.10 A) e conferir:
```bash
gh repo view zan-ia/landpage --json description,homepageUrl,repositoryTopics
```
- Aplicar o ruleset (4.10 B) e conferir:
```bash
gh api repos/zan-ia/landpage/rulesets/18189390 \
  --jq '.rules[] | select(.type == "required_status_checks")'
```
- Dependabot: Settings → Code security → Dependabot → “Last checked” (o primeiro run pode levar até 24 h). Conferir que o arquivo está no default branch.
- Fechar a #55 manualmente depois de A + B + deploy sem warnings (o PR usa `Refs #55`).

---

## 6. Riscos Identificados

| Risco | Probabilidade | Impacto | Mitigação |
|---|---|---|---|
| Diff grande do Prettier (~28 arquivos / ~480 linhas) polui a revisão | Alta | Médio | Commit isolado `chore(ci): ... format codebase`; revisar por `git diff --stat` + `npm run check`/`build`; nenhuma mudança semântica. |
| ESLint “recommended” acusar muitos erros no baseline | Média | Médio | Probe já mediu: 30 → 0 com 2 ajustes de regra + 4 correções pequenas; validar `npm run lint` antes do push. |
| Playwright flaky (menu/carrossel/timing) | Média | Médio | Seletores por ARIA/atributo estável; retries 2 em CI; trace/screenshot on failure; suíte passou 5/5 no probe. |
| Axe encontrar violações no baseline | Baixa | Médio | Probe: 0 serious/critical. Se surgir, corrigir no PR ou documentar `disableRules` com issue de follow-up — nunca silenciar sem justificativa. |
| Download do Chromium encarecer o CI | Média | Baixo | Só Chromium; cache `~/.cache/ms-playwright` keyed no lockfile; `--with-deps` instala só o necessário. |
| Token sem admin → branch protection/metadata não aplicáveis | Alta | Alto | Marcado como owner action com comandos exatos; PR usa `Refs #55`; issue só fecha após settings. |
| Branch protection travar `main` por engano | Baixa | Alto | Aplicar só após CI verde; `strict=false`; owner pode desabilitar a regra no UI; contexts conferidos via `check-runs`. |
| Nome do check divergir (`check` vs `CI / check`) | Média | Médio | Conferir `check-runs` antes; usar o `name` retornado; validar com `gh api .../rulesets/...`. |
| Node 20 ainda aparecer em alguma action | Baixa | Baixo | Versões verificadas em `action.yml` (`node24`); `upload-pages-artifact@v5` usa `upload-artifact@v7.0.0`; sem env var de fallback. |
| `npm ci` quebrar por `engines` (Node < 22.13) | Baixa | Médio | `.nvmrc` 22; `engines >=22.13.0`; README atualizado; `engine-strict` já existente. |
| `404` do `vite preview` retornar 200 em outro ambiente | Baixa | Baixo | Probe confirmou 404; se variar, manter só a asserção do heading (documentado). |
| Prettier reformatar docs/harness e gerar ruído | Baixa | Baixo | `.prettierignore` cobre `docs/`, `.github/plans/`, `.opencode/`, `AGENTS.md`, `opencode.json`, `static/`. |
| Dependabot abrir PRs de major quebrando build | Média | Médio | Majors de `svelte`/`@sveltejs/kit`/`vite`/`typescript` ignorados; minors/patchs agrupados; CI obrigatório. |

---

## 7. Critérios de Aceitação

| AC da #55 | Entregue por | Como verificar |
|---|---|---|
| PR executa check/build/testes | `.github/workflows/ci.yml` (jobs `check` e `smoke`) | `gh pr checks <N>` na PR deste branch: ambos verdes. |
| Branch protection exige checks | Ruleset `ShouldNotPass` + `required_status_checks` | **Owner action** (4.10 B); `gh api .../rulesets/18189390`. |
| README/PR template atualizados | `README.md` + `.github/PULL_REQUEST_TEMPLATE/template.md` | Diff; badge e checklist presentes. |
| Dependabot ativo | `.github/dependabot.yml` | Após merge: Settings → Code security → Dependabot; arquivo no default branch. |
| `npm run check`/`build` passam | Scripts existentes + CI | Local e job `check`. |

Checklist final:
- [ ] `npm run format:check` passa
- [ ] `npm run lint` passa (0 problemas)
- [ ] `npm run check` passa (0 errors / 0 warnings)
- [ ] `npm run check:icons` passa
- [ ] `npm run build` gera build limpo
- [ ] `npm run test:e2e` passa (5 testes)
- [ ] Workflows YAML válidos (Prettier + actionlint)
- [ ] `ci.yml` verde na PR (`check` + `smoke`)
- [ ] `deploy.yml` sem warnings de Node 20 após merge
- [ ] Owner aplicou repo metadata + ruleset; #55 fechada manualmente

---

## 8. Referências

- Issue: [#55](https://github.com/zan-ia/landpage/issues/55) — comentários sobre Node 20 nos runs `48331525233` (#40) e `48369334858` (#59).
- Deploy atual: [`.github/workflows/deploy.yml`](../workflows/deploy.yml)
- Template de plano: [`_template.md`](./_template.md)
- Documentação: [`docs/INSTITUCIONAL.md`](../../docs/INSTITUCIONAL.md)
- Skills consultadas: `deploy-github-pages`, `project-organization`, `typescript-conventions`, `svelte-conventions`, `html-conventions`
- Ruleset existente: `gh api repos/zan-ia/landpage/rulesets/18189390`
- Actions (release/runtime verificados): `actions/checkout@v7.0.1`, `actions/setup-node@v7.2.0`, `actions/upload-pages-artifact@v5.0.0`, `actions/deploy-pages@v5.0.1`, `actions/upload-artifact@v7.0.2`, `actions/cache@v6.1.0`
- Ferramentas: `prettier@3.10.2`, `prettier-plugin-svelte@4.2.0`, `eslint@10.16.0`, `eslint-plugin-svelte@3.24.1`, `typescript-eslint@8.75.0`, `@playwright/test@1.65.2`, `@axe-core/playwright@4.14.1`
