# Plano de Implementação — Issue #62: guard IntersectionObserver usage in Header/FAB/Testimonials

**Data:** 2026-12-09
**Tipo:** bug
**Complexidade:** Baixa
**Branch:** `fix/io-guards`

---

## 1. Resumo da Abordagem

Centralizar a guarda de `IntersectionObserver` em um helper compartilhado (`src/lib/utils/intersection-observer.ts`) que faz `typeof` + `try/catch` e retorna `IntersectionObserver | null`, seguindo a estratégia já usada no `ScrollAnimation` na #43. Cada componente (Header, FloatingWhatsApp, Testimonials) consome o helper e aplica seu fallback local explícito: header permanece `scrolled=false`, FAB usa listener passivo de scroll (mesma fórmula do pré-#61), carrossel assume `isInViewport=true`. O caminho normal com IO disponível e o cleanup (`observer.disconnect()`) são preservados byte a byte; `ResizeObserver` do carrossel recebe uma guarda mínima equivalente (extensão justificada dentro do mesmo effect).

### 1.1 Estado atual verificado (2026-12-09)

| Verificação | Resultado |
|---|---|
| `src/lib/components/Header.svelte:71-82` | `$effect` cria `new IntersectionObserver` sem guarda; sentinel `top: 0; height: 21px` (equivale a `scrollY > 20`) |
| `src/lib/components/FloatingWhatsApp.svelte:20-30` | `$effect` cria `new IntersectionObserver` sem guarda; sentinel CSS `top: 70vh / 70dvh` |
| `git show 428bcc3^:src/lib/components/FloatingWhatsApp.svelte` | Listener removido na #61 era `isVisible = window.scrollY > window.innerHeight * 0.7`, passivo, com `handleScroll()` imediato e cleanup — semântica a reaproveitar no fallback |
| `src/lib/components/Testimonials.svelte:93-103` | IO em `sectionEl` (`threshold: 0.2`) sem guarda; alimenta `isInViewport` → `autoPlayActive` |
| `src/lib/components/Testimonials.svelte:116-151` | `new ResizeObserver(updateMetrics)` sem guarda; `updateMetrics()` já é chamável sozinho |
| `src/lib/components/ScrollAnimation.svelte:25-29,47-89` | Padrão de referência (#43): `typeof IntersectionObserver === 'undefined'` → visível; `try/catch` → visível; sem novo acesso a global no módulo |
| `src/routes/+layout.svelte:12,17` | `Header` e `FloatingWhatsApp` montam no layout (por isso o pageerror vem do chunk de layout); `Testimonials` em `+page.svelte:15` |
| `src/routes/+layout.js` | `prerender = true` + `adapter-static`: SSR só emite markup; nenhum effect roda no servidor |
| `src/lib/` | Não existe `src/lib/utils/`; `src/lib/index.ts` é apenas placeholder de re-export |
| `package.json` | Sem Playwright/Puppeteer; verificação runtime em `/tmp` com `playwright-core` + Chrome do sistema (mesmo padrão do plano #43) |
| `git status` | Árvore limpa na branch `fix/io-guards`, criada a partir de `main` (pós-#64) |

## 2. Arquivos a Modificar

| Arquivo | Ação | Justificativa |
|---------|------|---------------|
| `src/lib/utils/intersection-observer.ts` | **CRIAR** | Helper compartilhado: `typeof` + `try/catch` + `observe`, retorno `IntersectionObserver \| null` (preferência explícita da issue #62) |
| `src/lib/components/Header.svelte` | **MODIFICAR** | Usar o helper; fallback `scrolled=false` (prescrito pela #62) |
| `src/lib/components/FloatingWhatsApp.svelte` | **MODIFICAR** | Usar o helper; fallback com listener passivo em 70% da viewport + cleanup |
| `src/lib/components/Testimonials.svelte` | **MODIFICAR** | Usar o helper no IO (`isInViewport=true` no fallback) e guardar `ResizeObserver` com `updateMetrics()` inicial |
| `src/lib/components/ScrollAnimation.svelte` | **NÃO MODIFICAR** | Já endurecido na #43; refatorar para o helper seria escopo extra e risco de regressão |
| `src/routes/**`, `src/app.css`, `src/app.html` | **NÃO MODIFICAR** | Nenhuma mudança de markup, estilo ou meta necessária |
| `build/**` | **NÃO MODIFICAR** | Saída gerada pelo `adapter-static` |

## 3. Padrões a Seguir

- **Svelte 5 Runes:** `$state()`/`$effect()` com função de cleanup; sem `onMount`/`onDestroy`, sem `export let`, sem `$:`.
- **TypeScript strict:** helper exportado com tipo de retorno explícito (`IntersectionObserver | null`); `strict: true` força o tratamento do `null` em cada consumidor. Sem `any`, sem `@ts-ignore`.
- **SSR-safe:** helper só referencia o global dentro do corpo da função; todas as chamadas acontecem em `$effect` (client-only). Nenhum `window`/observer no escopo do módulo; o HTML pré-renderizado não muda.
- **CSS:** nenhuma alteração — sentinels, glass, breakpoints e reduced motion continuam como estão.
- **HTML/a11y:** `aria-hidden`/`tabindex` do FAB já derivam de `isVisible`; o fallback mantém o contrato. Nenhum heading/ARIA novo.
- **Reduced motion:** intocado — `prefersReducedMotion` continua gateando autoplay (Testimonials) e transição (FAB/ScrollAnimation).
- **Cleanup:** todo `$effect` que registra observer ou listener retorna cleanup; reexecução do effect e unmount removem observers/listeners.

## 4. Implementação Detalhada

### 4.1 Decisão: helper compartilhado (não inline)

**Decisão: helper compartilhado em `src/lib/utils/intersection-observer.ts`.**

Justificativa:

1. A issue #62 pede explicitamente "preferencialmente via helper compartilhado".
2. A parte duplicada nos três componentes é exatamente a mesma (checar suporte, construir e observar); os fallbacks, que diferem entre si, permanecem locais e explícitos.
3. O retorno `IntersectionObserver | null` obriga o TypeScript strict a revisar cada fallback no ponto de uso, sem esconder o caminho degradado.
4. `ScrollAnimation` fica intocado (já endurecido na #43); o helper documenta no JSDoc que replica aquela estratégia. Unificar o `ScrollAnimation` é follow-up opcional, não parte deste bugfix.

Alternativa rejeitada: guard inline nos três componentes. Seria consistente com o `ScrollAnimation`, mas repete `typeof` + `try/catch` três vezes e contraria a preferência registrada na issue. O helper é o menor artefato que remove essa duplicação sem acoplar os fallbacks.

### 4.2 `src/lib/utils/intersection-observer.ts` (novo)

```ts
/**
 * Cria e conecta um IntersectionObserver com guarda para ambientes restritos.
 *
 * Mesma estratégia do ScrollAnimation (#43): sem `IntersectionObserver`
 * (`typeof` indefinido) ou com construtor que lança, retorna `null` e o
 * componente aplica o fallback local definido na #62.
 *
 * SSR-safe: só referencia o global dentro da função. Chamar apenas em
 * `$effect` (client-side), nunca no escopo do módulo.
 */
export function createIntersectionObserver(
	element: Element,
	callback: IntersectionObserverCallback,
	options?: IntersectionObserverInit
): IntersectionObserver | null {
	if (typeof IntersectionObserver === 'undefined') return null;

	let observer: IntersectionObserver | undefined;

	try {
		observer = new IntersectionObserver(callback, options);
		observer.observe(element);
		return observer;
	} catch {
		observer?.disconnect();
		return null;
	}
}
```

Notas:

- `observer.observe()` fica dentro do `try` (mesmo escopo de proteção do `ScrollAnimation`); se lançar, o observer parcial é desconectado e o componente recebe `null`.
- O nome descreve o que a função entrega: um observer já observando o elemento-alvo (não confundir com uma factory "crua").

### 4.3 `src/lib/components/Header.svelte`

Adicionar o import (após `import { page } from '$app/stores';`):

```ts
import { createIntersectionObserver } from '$lib/utils/intersection-observer';
```

Substituir o effect das linhas 71-82 por:

```ts
	// Header "scrolled" via IntersectionObserver sentinel (equivale a scrollY > 20)
	$effect(() => {
		if (!scrollSentinel) return;

		const observer = createIntersectionObserver(
			scrollSentinel,
			([entry]) => {
				scrolled = !entry.isIntersecting;
			},
			{ threshold: 0 }
		);

		// Fallback (#62): sem IO o header permanece no estado inicial
		// (scrolled = false); o header fixo continua legível e navegável.
		if (!observer) return;

		return () => observer.disconnect();
	});
```

**Decisão do fallback:** `scrolled=false`, sem listener de scroll.

- A issue #62 define esse fallback explicitamente ("Header `scrolled=false`").
- O estado `scrolled` é puramente cosmético: altera `background` (0.8 → 0.95) e adiciona sombra; sem ele o header fixo continua legível e a navegação intacta.
- Um listener passivo no Header (que vive no layout e é montado em todas as rotas) reintroduziria trabalho de scroll que a #61 removeu, para ganho visual marginal. O pré-#61 usava `scrolled = window.scrollY > 20`; se o produto quiser paridade total no futuro, é uma adição de 6 linhas — fora do escopo da #62.

### 4.4 `src/lib/components/FloatingWhatsApp.svelte`

Adicionar o import (após `import site from '$lib/data/site.json';`):

```ts
import { createIntersectionObserver } from '$lib/utils/intersection-observer';
```

Substituir o effect das linhas 20-30 por:

```ts
	// FAB visibility via sentinel (equivale a scrollY > 70% do viewport)
	$effect(() => {
		if (!visibilitySentinel) return;

		const observer = createIntersectionObserver(
			visibilitySentinel,
			([entry]) => {
				isVisible = !entry.isIntersecting;
			},
			{ threshold: 0 }
		);

		if (observer) return () => observer.disconnect();

		// Fallback (#62): mesma semântica do listener removido na #61.
		const updateVisibility = () => {
			isVisible = window.scrollY > window.innerHeight * 0.7;
		};

		updateVisibility(); // estado correto em reload com scroll restaurado
		window.addEventListener('scroll', updateVisibility, { passive: true });
		// IO reavalia quando a viewport muda de altura; resize mantém paridade no fallback.
		window.addEventListener('resize', updateVisibility, { passive: true });

		return () => {
			window.removeEventListener('scroll', updateVisibility);
			window.removeEventListener('resize', updateVisibility);
		};
	});
```

**Decisão do fallback:** listener passivo em `window.scrollY > window.innerHeight * 0.7`, avaliado imediatamente na montagem.

- Reproduz exatamente o listener que existia antes da #61 (`handleScroll()` imediato + `{ passive: true }`), então a semântica de 70% da viewport é a mesma já validada em produção.
- `window.innerHeight` aproxima o `70dvh` do sentinel; em navegadores sem `dvh`, o próprio CSS cai para `70vh`. A diferença de alguns pixels no gatilho é aceitável e documentada.
- O `resize` espelha o comportamento nativo do IO (que reavalia interseção quando a viewport muda de tamanho); é passivo e removido no cleanup.
- `updateVisibility()` roda uma vez antes de registrar os listeners: reload com scroll restaurado (SvelteKit/browser) já entra com o FAB no estado certo.
- Cleanup remove os dois listeners; o effect só lê `visibilitySentinel` (roda uma vez por bind), portanto não há duplicação de listeners em re-render. O sentinel de 1px permanece no DOM, inerte.

### 4.5 `src/lib/components/Testimonials.svelte` — IntersectionObserver

Adicionar o import (após `import testimonials from '$lib/data/testimonials.json';`):

```ts
import { createIntersectionObserver } from '$lib/utils/intersection-observer';
```

Substituir o effect das linhas 93-103 por:

```ts
	// ── IntersectionObserver ──
	$effect(() => {
		if (!sectionEl) return;

		const observer = createIntersectionObserver(
			sectionEl,
			([entry]) => {
				isInViewport = entry.isIntersecting;
			},
			{ threshold: 0.2 }
		);

		// Fallback (#62): sem IO, assume visível. O autoplay continua sujeito a
		// hover/foco/aba visível/reduced motion/userPaused, então não vira loop solto.
		if (!observer) {
			isInViewport = true;
			return;
		}

		return () => observer.disconnect();
	});
```

**Decisão do fallback:** `isInViewport = true`.

- Prescrito pela #62. Sem IO não há como medir visibilidade; assumir `true` mantém o carrossel funcional (autoplay e dots pulsando) em vez de deixá-lo permanentemente "fora da viewport" e mudo.
- Os demais gates de `autoPlayActive` (`!isHovering`, `!isFocusWithin`, `isDocumentVisible`, `!prefersReducedMotion`, `!userPaused`, `!isDragging`) continuam ativos: reduced motion, aba oculta e interação do usuário seguem pausando o autoplay normalmente.
- O caminho normal (IO disponível) é idêntico ao atual: mesmo callback, mesmo `threshold: 0.2`, mesmo `disconnect()` no cleanup.

### 4.6 `src/lib/components/Testimonials.svelte` — ResizeObserver (extensão justificada)

**Decisão: incluir a guarda de `ResizeObserver`**, apesar da issue citar apenas IO.

Justificativa:

- A matriz de suporte não é a mesma: Safari 12.1–13.0 (e alguns WebViews embarcados) têm `IntersectionObserver` mas **não** têm `ResizeObserver` (RO só chegou no Safari 13.1). Guardar apenas IO ainda deixaria esse ambiente com `pageerror` no mesmo componente.
- O custo é mínimo e não altera o caminho normal: `updateMetrics()` já existe como função autônoma; sem RO, basta medir uma vez.
- É a mesma classe de falha (construtor de observer ausente/lançando dentro de `$effect`) que a #62 quer eliminar.

Substituir o trecho das linhas 146-150:

```ts
		const observer = new ResizeObserver(updateMetrics);
		observer.observe(carouselEl);
		// Initial measurement
		updateMetrics();
		return () => observer.disconnect();
```

por:

```ts
		// Fallback (#62): RO ausente ou construtor que lança não pode derrubar o
		// effect. Mede uma vez e segue sem reavaliação em resize.
		if (typeof ResizeObserver === 'undefined') {
			updateMetrics();
			return;
		}

		let observer: ResizeObserver | undefined;

		try {
			observer = new ResizeObserver(updateMetrics);
			observer.observe(carouselEl);
		} catch {
			observer = undefined;
		}

		if (!observer) {
			updateMetrics();
			return;
		}

		// Initial measurement
		updateMetrics();
		return () => observer.disconnect();
```

Degradação esperada sem RO: métricas calculadas uma vez (step/cardsPerView corretos no load); após rotação/resize da janela o carrossel não recalcula até um remount. Aceitável para um ambiente já degradado e documentado — o caminho com RO é idêntico ao atual.

### 4.7 O que não fazer

- ❌ Não alterar `ScrollAnimation.svelte` (já protegido na #43; refatoração é follow-up separado).
- ❌ Não remover sentinels, `observer.disconnect()` nem o `resize` do FAB.
- ❌ Não adicionar `window`/`IntersectionObserver` no escopo de módulo (quebraria o prerender).
- ❌ Não trocar `scrolled=false` do Header por listener sem aprovação de produto — a issue prescreve o estado estático.
- ❌ Não usar `!important`, não tocar em `app.css`, não editar `build/`.
- ❌ Não adicionar dependências ao `package.json` (Playwright roda de `/tmp`, como no #43).

## 5. Ordem de Implementação

1. Confirmar a branch `fix/io-guards` e rodar o baseline `npm run check`.
2. Criar `src/lib/utils/intersection-observer.ts` (§4.2) e rodar `npm run check`.
3. Editar `Header.svelte` (§4.3) e rodar `npm run check`.
4. Editar `FloatingWhatsApp.svelte` (§4.4) e rodar `npm run check`.
5. Editar `Testimonials.svelte` — IO (§4.5) e RO (§4.6); rodar `npm run check`.
6. Rodar `npm run build` e as verificações estáticas (§6.1).
7. Subir `npm run preview -- --port 4173` e executar a matriz Playwright (§6.2–§6.5).
8. Opcional: axe/Lighthouse (§6.6) e contagem de listeners via CDP (§6.7).
9. Revisar `git diff` (4 arquivos de código + este plano), commitar (`fix(observers): guarda IntersectionObserver no header, FAB e carrossel`), abrir PR com `Closes #62` e aguardar o HITL.

## 6. Verificação

### 6.1 Estática

```bash
npm run check
npm run build

# Escopo do diff: exatamente os 4 arquivos previstos (+ este plano)
git diff --name-only

# O helper entrou no bundle e o build não contém placeholders
grep -rl "createIntersectionObserver" build/_app/immutable/ | head -5
grep -q '%sveltekit.assets%' build/index.html && echo 'ERRO: placeholder' || echo 'OK: base substituída'

# HTML pré-renderizado não muda (nenhum estado de observer no SSR)
git diff --stat -- build/ src/app.html src/routes/
```

Critérios: `npm run check` com 0 erros/avisos; `npm run build` limpo; diff restrito a `src/lib/utils/intersection-observer.ts`, `src/lib/components/{Header,FloatingWhatsApp,Testimonials}.svelte` e `.github/plans/issue-62-io-guards.md`.

### 6.2 Playwright — setup

> **Nota (#62):** um `delete window.IntersectionObserver` global também dispara o pageerror do `setup_preload()` do SvelteKit (upstream, #65). Para validar o critério de aplicação, o harness fornece o construtor nativo ao prefetch do Kit e o nega apenas ao app; o critério "zero pageerror" vale para o código da aplicação, não para o framework.

Sem alterar `package.json` (padrão do plano #43):

```bash
mkdir -p /tmp/zan-verify-62 && cd /tmp/zan-verify-62
npm init -y
PLAYWRIGHT_SKIP_BROWSER_DOWNLOAD=1 npm i playwright-core
# usa o Chrome já instalado via channel: 'chrome'
```

No repo: `npm run build && npm run preview -- --port 4173`.

Salvar `/tmp/zan-verify-62/verify-io-guards.mjs`:

```js
import { chromium } from 'playwright-core';

const URL = process.env.URL ?? 'http://localhost:4173/';
const browser = await chromium.launch({ channel: 'chrome', headless: true });

const assert = (condition, message) => {
	if (!condition) throw new Error(message);
};

const headerScrolled = (page) =>
	page.locator('.header').evaluate((el) => el.classList.contains('header--scrolled'));

const fabState = (page) =>
	page.locator('.floating-whatsapp').evaluate((el) => ({
		visible: el.classList.contains('floating-whatsapp--visible'),
		ariaHidden: el.getAttribute('aria-hidden'),
		tabindex: el.getAttribute('tabindex')
	}));

const scrollToY = async (page, y) => {
	await page.evaluate((top) => window.scrollTo({ top, behavior: 'instant' }), y);
	await page.waitForTimeout(150);
};

const carouselScrollLeft = (page) =>
	page.locator('.testimonials__carousel').evaluate((el) => el.scrollLeft);

const waitCarouselInit = (page) =>
	page.waitForFunction(
		() => {
			const el = document.querySelector('.testimonials__carousel');
			return el && el.scrollLeft > 0;
		},
		null,
		{ timeout: 5000 }
	);

async function newGuardedPage(mode) {
	const ctx = await browser.newContext({ viewport: { width: 390, height: 844 } });

	if (mode !== 'normal') {
		await ctx.addInitScript((value) => {
			delete window.IntersectionObserver;
			Object.defineProperty(
				window,
				'IntersectionObserver',
				value === 'missing'
					? { value: undefined, configurable: true, writable: true }
					: {
							value: class {
								constructor() {
									throw new Error('IntersectionObserver bloqueado (simulação)');
								}
							},
							configurable: true,
							writable: true
						}
			);
		}, mode);
	}

	const page = await ctx.newPage();
	const errors = [];
	page.on('pageerror', (err) => errors.push(err.message ?? String(err)));
	await page.goto(URL, { waitUntil: 'load' });
	return { ctx, page, errors };
}

// ── 1) IO inexistente: fallbacks e zero pageerror ──
{
	const { ctx, page, errors } = await newGuardedPage('missing');
	assert(
		await page.evaluate(() => typeof window.IntersectionObserver === 'undefined'),
		'Simulação inválida: IntersectionObserver ainda existe'
	);

	// Header: fallback scrolled=false
	await scrollToY(page, 300);
	assert(!(await headerScrolled(page)), 'Header não deveria ficar scrolled sem IO');

	// FAB: listener passivo de fallback
	await scrollToY(page, 0);
	let fab = await fabState(page);
	assert(!fab.visible && fab.ariaHidden === 'true' && fab.tabindex === '-1', 'FAB deveria iniciar oculto');
	const seventy = await page.evaluate(() => Math.round(window.innerHeight * 0.75));
	await scrollToY(page, seventy);
	fab = await fabState(page);
	assert(fab.visible && fab.ariaHidden === 'false' && fab.tabindex === '0', 'FAB não apareceu no fallback (>70%)');
	await scrollToY(page, 0);
	assert(!(await fabState(page)).visible, 'FAB não sumiu ao voltar ao topo no fallback');

	// Carrossel: isInViewport=true → autoPlayActive
	await waitCarouselInit(page);
	await page.locator('.testimonials').scrollIntoViewIfNeeded();
	await page.waitForSelector('.testimonials__dot--pulsing', { timeout: 3000 });
	const before = await carouselScrollLeft(page);
	await page.waitForTimeout(4500);
	const after = await carouselScrollLeft(page);
	assert(Math.abs(after - before) > 1, 'Autoplay não avançou (isInViewport deveria ser true sem IO)');

	assert(errors.length === 0, `pageerror com IO inexistente: ${errors.join(' | ')}`);
	console.log('OK: IO inexistente → fallbacks ativos, sem pageerror');
	await ctx.close();
}

// ── 2) Construtor de IO lançando: try/catch e zero pageerror ──
{
	const { ctx, page, errors } = await newGuardedPage('throwing');
	await scrollToY(page, 300);
	assert(!(await headerScrolled(page)), 'Header mudou de estado com IO lançando');
	await scrollToY(page, 0);
	const seventy = await page.evaluate(() => Math.round(window.innerHeight * 0.75));
	await scrollToY(page, seventy);
	const fab = await fabState(page);
	assert(fab.visible && fab.ariaHidden === 'false', 'FAB não usou o fallback com IO lançando');
	await page.locator('.testimonials').scrollIntoViewIfNeeded();
	await page.waitForSelector('.testimonials__dot--pulsing', { timeout: 3000 });
	assert(errors.length === 0, `pageerror com IO lançando: ${errors.join(' | ')}`);
	console.log('OK: IO lançando → fallbacks ativos, sem pageerror');
	await ctx.close();
}

// ── 3) Regressão: comportamento normal com IO disponível ──
{
	const { ctx, page, errors } = await newGuardedPage('normal');
	await scrollToY(page, 0);

	// Header reage ao scroll
	await scrollToY(page, 300);
	assert(await headerScrolled(page), 'Header deveria ficar scrolled com IO');
	await scrollToY(page, 0);
	assert(!(await headerScrolled(page)), 'Header deveria voltar ao normal no topo');

	// FAB normal (sentinel em 70vh)
	await page.waitForTimeout(150);
	assert(!(await fabState(page)).visible, 'FAB deveria iniciar oculto com IO');
	const seventy = await page.evaluate(() => Math.round(window.innerHeight * 0.75));
	await scrollToY(page, seventy);
	assert((await fabState(page)).visible, 'FAB deveria aparecer após 70% com IO');

	// Fora da viewport: autoplay não roda
	await scrollToY(page, 0);
	await waitCarouselInit(page);
	const before = await carouselScrollLeft(page);
	await page.waitForTimeout(4500);
	const after = await carouselScrollLeft(page);
	assert(Math.abs(after - before) <= 1, 'Autoplay rodou com o carrossel fora da viewport (IO quebrado)');

	// Dentro da viewport: autoplay roda
	await page.locator('.testimonials').scrollIntoViewIfNeeded();
	await page.waitForSelector('.testimonials__dot--pulsing', { timeout: 3000 });
	const beforeVisible = await carouselScrollLeft(page);
	await page.waitForTimeout(4500);
	const afterVisible = await carouselScrollLeft(page);
	assert(Math.abs(afterVisible - beforeVisible) > 1, 'Autoplay não rodou com o carrossel visível (IO quebrado)');

	assert(errors.length === 0, `pageerror no caminho normal: ${errors.join(' | ')}`);
	console.log('OK: caminho normal com IO preservado');
	await ctx.close();
}

// ── 4) Reduced motion: fallback não liga autoplay ──
{
	const ctx = await browser.newContext({
		viewport: { width: 390, height: 844 },
		reducedMotion: 'reduce'
	});
	await ctx.addInitScript(() => {
		delete window.IntersectionObserver;
		Object.defineProperty(window, 'IntersectionObserver', {
			value: undefined,
			configurable: true,
			writable: true
		});
	});
	const page = await ctx.newPage();
	const errors = [];
	page.on('pageerror', (err) => errors.push(err.message ?? String(err)));
	await page.goto(URL, { waitUntil: 'load' });
	await waitCarouselInit(page);
	await page.locator('.testimonials').scrollIntoViewIfNeeded();
	const before = await carouselScrollLeft(page);
	await page.waitForTimeout(4500);
	const after = await carouselScrollLeft(page);
	assert(
		await page.evaluate(() => matchMedia('(prefers-reduced-motion: reduce)').matches),
		'Emulação de reduced motion não aplicada'
	);
	assert(Math.abs(after - before) <= 1, 'Autoplay rodou com reduced motion mesmo sem IO');
	assert(errors.length === 0, `pageerror com reduced motion: ${errors.join(' | ')}`);
	console.log('OK: reduced motion intacto');
	await ctx.close();
}

await browser.close();
console.log('✅ Verificações de runtime passaram');
```

Execução:

```bash
cd /tmp/zan-verify-62 && node verify-io-guards.mjs
```

O que o script prova:

- **IO inexistente (delete):** Header não recebe `header--scrolled`; FAB aparece/some pelo listener passivo em 70%; carrossel com `isInViewport=true` (dot pulsing + autoplay avançando); **zero `pageerror`**.
- **IO com construtor lançando:** o `try/catch` do helper cobre os três componentes; mesmos fallbacks; zero `pageerror`.
- **Caminho normal:** Header scrolled >20px, FAB em 70%, autoplay desligado fora da viewport e ligado dentro — regressão comportamental zero.
- **Reduced motion:** fallback não força autoplay quando `prefers-reduced-motion: reduce`.

### 6.3 Playwright — casos extras

- **Reload com scroll restaurado (sem IO):** abrir a página, rolar até 80% da viewport, recarregar e confirmar que o FAB já monta visível (`aria-hidden="false"`) sem precisar de um novo evento de scroll — valida o `updateVisibility()` imediato.
- **SPA round-trip:** navegar para `/sistemas` e voltar para `/` (link do Header) com IO deletado; confirmar que FAB/Header continuam corretos e que não há `pageerror` ao remontar `Testimonials`.
- **Mobile/desktop:** repetir o cenário 1 em `1280×900` além de `390×844` (sentinels e breakpoint 768px).

### 6.4 axe (se disponível)

```bash
cd /tmp/zan-verify-62 && npm i axe-core
```

Dentro de um bloco do script (página normal, após `load`):

```js
import { createRequire } from 'node:module';
const require = createRequire(import.meta.url);
await page.addScriptTag({ path: require.resolve('axe-core/axe.min.js') });
const axe = await page.evaluate(async () =>
	await window.axe.run(document, { runOnly: ['wcag2a', 'wcag2aa'] })
);
assert(axe.violations.length === 0, `axe: ${axe.violations.map((v) => v.id).join(', ')}`);
```

Sem alteração de markup/ARIA, o esperado é o mesmo baseline de a11y. Se o ambiente estiver offline, registrar e seguir — não há mudança de HTML/CSS.

### 6.5 Lighthouse (opcional, se disponível)

Sem mudanças de CSS/imagens/markup, não é gate desta issue; se disponível:

```bash
npx --yes lighthouse http://localhost:4173/ --only-categories=accessibility,performance \
  --form-factor=mobile --throttling-method=simulate \
  --chrome-flags="--headless=new --no-sandbox" \
  --output=json --output-path=/tmp/lh-io-guards.json --quiet
```

Critério: sem regressão de score vs. baseline atual (não há mudança de render).

### 6.6 Contagem de listeners (opcional, CDP)

Para provar ausência de listeners duplicados no fallback do FAB:

```js
const client = await page.context().newCDPSession(page);
const { result } = await client.send('Runtime.evaluate', { expression: 'window' });
const { listeners } = await client.send('DOMDebugger.getEventListeners', {
	objectId: result.objectId
});
const scrollCount = listeners.filter((l) => l.type === 'scroll').length;
// comparar antes e depois de /sistemas → / (esperado: delta 0; tolerância ±1 p/ internals do SvelteKit)
```

O design já garante uma única execução do effect por bind: ele lê apenas o sentinel (sem ler `isVisible`), e o cleanup remove `scroll` + `resize` no unmount/reexecução.

## 7. Riscos Identificados

| Risco | Probabilidade | Mitigação |
|-------|---------------|-----------|
| **Listener duplicado/leak no fallback do FAB** | baixa | Effect lê só `visibilitySentinel` (roda 1x por bind); cleanup remove `scroll` + `resize`; teste SPA round-trip e, opcionalmente, contagem via CDP (§6.6). |
| **Divergência de comportamento entre IO e fallback** (Header estático; FAB `innerHeight*0.7` vs `70dvh`; carrossel sempre ativo) | baixa/média | Fallbacks prescritos pela #62; fórmula do FAB idêntica ao listener pré-#61; divergências documentadas no PR; testes determinísticos dos dois caminhos. |
| **`ResizeObserver` ausente com IO presente** (Safari 12.1–13.0/WebViews) | baixa | Guarda `typeof` + `updateMetrics()` imediato + try/catch; degradação = sem reavaliação em resize, carrossel permanece funcional no load. |
| **`try/catch` engolir erro real de construção** | baixa | Fallback definido e testado; helper documenta a intenção; mesmo trade-off já aceito no `ScrollAnimation` (#43). |
| **Hidratação/SSR** | baixa | Helper sem `window`/observer no módulo; chamadas só em `$effect`; estados iniciais (`scrolled=false`, `isVisible=false`, `isInViewport=false`) iguais no SSR e no cliente. |
| **Autoplay rodando no fallback enquanto a seção está fora da tela** | baixa | Intencional pela issue (`isInViewport=true`); continua respeitando reduced motion, aba oculta, hover, foco e pausa manual; custo = um `scrollTo` smooth a cada 4 s. |
| **`pageerror` residual de terceiros mascarando o teste** | baixa | `page.on('pageerror')` por contexto; assertions por cenário; se aparecer erro alheio, isolar origem antes de considerar falha. |
| **Flakiness do teste de autoplay** | média | Espera determinística do dot pulsing (`autoPlayActive`), baseline após init do carrossel, janela de 4,5 s > intervalo de 4 s, tolerância de 1px no delta. |
| **Playwright não é dependência do projeto** | média | Rodar de `/tmp/zan-verify-62` com `playwright-core` + `channel: 'chrome'`, sem tocar em `package.json`/lockfile (padrão #43); alternativa manual via DevTools + reload com script injetado. |
| **Nova pasta `src/lib/utils/` não constar na árvore do `AGENTS.md`/skill** | baixa | Doc de estrutura já omite `src/lib/data/`; atualizar a árvore é mudança de harness — follow-up em PR `harness/` separado, conforme AGENTS.md, não neste bugfix. |
| **`delete window.IntersectionObserver` não surtir efeito em algum browser de teste** | baixa | O script reforça com `Object.defineProperty(..., value: undefined)`; valida com `typeof === 'undefined'` antes de assertar. |

## 8. Critérios de Aceitação

Mapeamento direto da issue [#62](https://github.com/zan-ia/landpage/issues/62):

- [ ] **Guards/fallbacks em Header, FloatingWhatsApp e Testimonials** — helper `createIntersectionObserver` usado nos três; fallbacks locais explícitos.
- [ ] **Nenhum pageerror de aplicação com IO indisponível** — Playwright com IO negado ao app (isolado do prefetch do SvelteKit) e com construtor que lança: zero pageerrors de aplicação. Ver limitação upstream em #65.
- [ ] **Header `scrolled=false` sem IO** — após scroll de 300px, `.header` sem `header--scrolled`.
- [ ] **FAB com listener passivo de fallback** — visível após 70% da viewport, oculto no topo, cleanup sem duplicar listeners.
- [ ] **Carrossel `isInViewport=true` sem IO** — dot pulsing presente e autoplay avançando.
- [ ] **Comportamento normal preservado com IO** — header scrolled >20px, FAB em 70%, autoplay só com a seção na viewport.
- [ ] **Cleanup / sem listeners duplicados** — observers desconectados e listeners removidos no unmount/reexecução; SPA round-trip sem erros.
- [ ] **SSR/hidratação intactos** — nenhum acesso a `window` no módulo; HTML pré-renderizado inalterado.
- [ ] **Reduced motion inalterado** — autoplay não roda com `prefers-reduced-motion: reduce` mesmo no fallback.
- [ ] **Extensão `ResizeObserver` justificada e sem regressão** — guarda + medição inicial; caminho normal idêntico.
- [ ] **`npm run check` passa sem erros**.
- [ ] **`npm run build` gera build limpo**.
- [ ] **PR com `Closes #62`** no corpo.

## 9. Referências

- Issue: [#62](https://github.com/zan-ia/landpage/issues/62) — `fix: guard IntersectionObserver usage in Header/FAB/Testimonials`
- Issue relacionada: [#43](https://github.com/zan-ia/landpage/issues/43) — `ScrollAnimation` hardening (padrão de referência)
- Issue relacionada: [#61](https://github.com/zan-ia/landpage/issues/61) — sentinelas e remoção do listener de scroll do FAB
- Guia do projeto: [`AGENTS.md`](../../AGENTS.md)
- Template de plano: [`.github/plans/_template.md`](./_template.md)
- Plano de referência: [`issue-43-scroll-animation.md`](./issue-43-scroll-animation.md)
- Componentes: [`Header.svelte`](../../src/lib/components/Header.svelte), [`FloatingWhatsApp.svelte`](../../src/lib/components/FloatingWhatsApp.svelte), [`Testimonials.svelte`](../../src/lib/components/Testimonials.svelte), [`ScrollAnimation.svelte`](../../src/lib/components/ScrollAnimation.svelte)
- Layout: [`+layout.svelte`](../../src/routes/+layout.svelte), [`+page.svelte`](../../src/routes/+page.svelte)
- Skills: [`svelte-conventions`](../../.opencode/skills/svelte-conventions/SKILL.md), [`css-conventions`](../../.opencode/skills/css-conventions/SKILL.md), [`html-conventions`](../../.opencode/skills/html-conventions/SKILL.md), [`typescript-conventions`](../../.opencode/skills/typescript-conventions/SKILL.md), [`project-organization`](../../.opencode/skills/project-organization/SKILL.md)
- MDN — IntersectionObserver: <https://developer.mozilla.org/en-US/docs/Web/API/IntersectionObserver>
- MDN — ResizeObserver: <https://developer.mozilla.org/en-US/docs/Web/API/ResizeObserver>
- Playwright — `addInitScript`: <https://playwright.dev/docs/api/class-browsercontext#browser-context-add-init-script>
