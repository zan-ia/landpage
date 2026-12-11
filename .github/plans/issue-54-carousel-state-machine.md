# Plano de Implementação — Issue #54 (fase 3): extrair a state machine do carrossel

**Data:** 2026-12-10
**Tipo:** melhoria (refactor)
**Complexidade:** Média
**Branch:** `improve/carousel-state-machine` (a partir de `main` @ `802237d`)
**Issue:** [#54](https://github.com/zan-ia/landpage/issues/54) — decisão de fechamento em §12
**Follow-up de:** `.github/plans/issue-54-refactor-deferred.md` §9.3, item (a)
**Fases anteriores:** PR #70 (merge `c081b65`, fase 1) e PR #81 (merge `802237d`, fase 2)

---

## 1. Resumo da Abordagem

Extrair **toda** a state machine do carrossel de `Testimonials.svelte` para uma **classe rune** em `src/lib/utils/carousel.svelte.ts`, instanciada uma única vez no `<script>` do componente. A classe concentra estado reativo, derivados, efeitos (autoplay, IO, RO, visibilidade, reduced motion), handlers de pointer/teclado/scroll e o cleanup — o componente fica só com dados + markup + CSS.

A verificação mostrou que **isso sozinho não atinge < 300 linhas** (script atual tem 458 linhas; pai cairia para ≈ 325). Por isso o plano inclui uma segunda extração **necessária**: `TestimonialsControls.svelte` (dots + botão Pausar/Retomar + região `aria-live` + CSS correspondente), que remove ≈ 105 linhas do pai sem alterar o DOM renderizado. Com as duas extrações, `Testimonials.svelte` fica em **≈ 210–230 linhas**.

Nenhuma mudança visual, de copy, ARIA ou de dependências. Nenhum runner de teste novo: a matriz de comportamento é guardada por **Playwright e2e** (decisão em §4).

---

## 2. Estado Atual Verificado (pós #81, `802237d`)

`wc -l src/lib/components/Testimonials.svelte` → **769 linhas**.

| Bloco | Linhas | Conteúdo |
|---|---|---|
| `<script>` | **1–458** (458) | imports, 13 `$state`, 6 `$derived`, 8 `$effect`, ~25 funções |
| Markup | **460–554** (95) | guarda vazia, section, carousel, 18 cards, fades, `aria-live`, controles |
| `<style>` | **556–769** (214) | carrossel, fades, dots, autoplay, `sr-only`, keyframes, reduced motion |

> A estimativa inicial de "script ~320 linhas" não confere: o script real tem **458 linhas**. A diferença é decisiva para o critério < 300 e está endereçada pela extração de `TestimonialsControls` (§6.3).

Outros fatos verificados:

- `TestimonialCard.svelte` (166 linhas) exporta `interface Testimonial` do `<script module>` — já importado com `import type` no pai (linha 6).
- `src/lib/utils/` tem `intersection-observer.ts`, `paths.ts`, `whatsapp.ts`; **não existe** nenhum `.svelte.ts` no projeto (este será o primeiro).
- `tests/e2e/smoke.spec.ts` cobre: pausa/retomada, 18 cards (6 reais + 12 clones), reduced motion, axe, menu mobile, 404. Playwright 1.65 + Chromium, `webServer` = `npm run build && npm run preview -- --port 4173`.
- **Sem vitest** e sem config de unit tests; `package.json` só tem `test:e2e`/`test:e2e:ui`.
- CI (`.github/workflows/ci.yml`): job `check` (format/lint/check/check:icons/build) em push+PR; job `smoke` (`test:e2e`) em PR.
- `PhoneMockup.svelte` (579 linhas): 25 hex, **todos** centralizados como `--mockup-*` no bloco de paleta documentado (linhas 111–150) — critério "sem hex solto" já cumprido (confirmado no #81).
- `createIntersectionObserver` já é SSR-safe (só referencia o global dentro da função).
- Nenhum `onMount`/`onDestroy`/`:global`/`!important` em `src`.

---

## 3. Arquivos a Modificar

| Arquivo | Ação | Justificativa |
|---|---|---|
| `src/lib/utils/carousel.svelte.ts` | **criar** | `CarouselController` — state machine completa (módulo rune) |
| `src/lib/components/Testimonials.svelte` | **modificar** | Script mínimo (dados + instância + controls); markup e CSS do carrossel |
| `src/lib/components/TestimonialsControls.svelte` | **criar** | Dots + botão Pausar/Retomar + `aria-live` + CSS (necessário para < 300) |
| `tests/e2e/testimonials.spec.ts` | **criar** | Matriz de comportamento do carrossel (guarda a extração) |

**Não modificar:** `TestimonialCard.svelte` (só é importado), `PhoneMockup.svelte` (exceção), `src/lib/app.css` (nenhum token novo), `tests/e2e/smoke.spec.ts` (seletores preservados), `package.json`, `playwright.config.ts`, `svelte.config.js`, `docs/`, `build/`, workflows.

---

## 4. Decisão sobre Testes: **e2e-only** (sem vitest)

**Decisão:** não adicionar vitest. Cobrir a extração com Playwright e2e (arquivo dedicado `tests/e2e/testimonials.spec.ts`).

Justificativa:

1. **A state machine é DOM-bound por natureza**: `scrollTo`/`scrollLeft`, `scrollend`, `ResizeObserver`, `IntersectionObserver`, `matchMedia`, `visibilitychange`, pointer capture. Testá-la em unidade exigiria jsdom/happy-dom + mocks de scroll/layout/observers — baixa fidelidade e manutenção alta. O valor real está no comportamento no navegador.
2. **A matemática pura é pequena e indireta**: normalização de índice (`realIndex`, `targetIdx`), anúncio textual e pulso de autoplay são exercitados de ponta a ponta (dots sync, loop nos dois sentidos, `aria-live`).
3. **Custo de tooling**: vitest exigiria dependência nova, `vitest.config.ts`, script e um passo de CI (ou job novo), contrariando o princípio de menor ferramenta e o precedente do §9.3 ("com testes e2e de autoplay/loop").
4. Playwright já está configurado, com Chromium cacheado no CI e retries=2 no runner — a matriz nova entra sem mudança de infra.

Se no futuro houver lógica pura relevante, extrair para um helper `.ts` sem runes e testá-lo com o runner que o time adotar — fora deste escopo.

---

## 5. API do Módulo `src/lib/utils/carousel.svelte.ts`

### 5.1 Contrato e regras de runes

- Exporta **classe** `CarouselController` + `interface CarouselOptions`. Classe (em vez de factory) porque:
  - `$state` em campos de classe é o padrão documentado do Svelte 5 e o compilador gera getter/setter — `bind:this={carousel.el}` e `bind:this={carousel.sectionEl}` funcionam direto;
  - handlers usados no template são **arrow fields** (preservam `this` quando passados como callback);
  - o contrato fica explícito e tipado (sem objeto anônimo).
  - *Fallback aceitável*: factory `createCarousel(options)` com getters/setters — mesmo contrato; só migrar se a classe apresentar problema no `svelte-check`.
- **Runes no módulo**: `$state`/`$derived` em campos de classe; `$effect` **apenas dentro do construtor** (documentado: só é válido durante a inicialização de componente — `effect_orphan` fora disso). O construtor é chamado no topo do `<script>` do componente, portanto os efeitos pertencem à árvore de efeitos do componente e são limpos no unmount.
- **SSR-safe**: zero referência a `window`/`document`/`matchMedia`/`ResizeObserver` no escopo do módulo. Tudo dentro de `$effect` (no-op no servidor) ou de métodos chamados no cliente. O módulo é importado durante o prerender (adapter-static) — `npm run build` é o gate que prova isso.
- **Disposal**: não há `destroy()` manual; cada `$effect` retorna seu cleanup (timers, listeners, observers, rAF). O efeito final de cleanup do componente atual é preservado.
- **Sem `onMount`/`onDestroy`** e sem importar APIs de ciclo de vida de componente.
- Comentário de cabeçalho do arquivo deve documentar: "instanciar somente durante a inicialização de componente; efeitos pertencem ao componente; sem DOM no escopo do módulo; módulo não é componente — a regra < 300 linhas do AGENTS vale para componentes".

### 5.2 Contrato exato

```ts
// src/lib/utils/carousel.svelte.ts
import { tick } from 'svelte';
import { createIntersectionObserver } from '$lib/utils/intersection-observer';
import type { Testimonial } from '$lib/components/TestimonialCard.svelte';

const AUTOPLAY_INTERVAL = 4000;
const GAP_FALLBACK = 24;
const SWIPE_VELOCITY_THRESHOLD = 0.3;
const BOUNDARY_RELEASE_MS = 80;
const SMOOTH_RELEASE_MS = 500;
const CAROUSEL_PADDING = 32; // padding lateral total (16px × 2)

export interface CarouselOptions {
	items: readonly Testimonial[];
	autoplayInterval?: number; // default 4000 — injetável para testes futuros
	cardSelector?: string; // default '.testimonial__card' — mede o step
}

export class CarouselController {
	// ── Elementos (bind:this) ──
	el = $state<HTMLElement>();
	sectionEl = $state<HTMLElement>();

	// ── Estado reativo (contrato público lido pelo template) ──
	scrollLeft = $state(0);
	cardsPerView = $state(1);
	step = $state(0);
	isHovering = $state(false);
	prefersReducedMotion = $state(false);
	isInViewport = $state(false);
	isFocusWithin = $state(false);
	isDocumentVisible = $state(true);
	userPaused = $state(false);
	liveMessage = $state('');
	isMounted = $state(false);
	isDragging = $state(false);
	noSnap = $state(false);

	readonly total: number;

	// ── Derivados ──
	autoPlayActive = $derived(
		this.isInViewport && !this.isHovering && !this.isFocusWithin &&
		this.isDocumentVisible && !this.prefersReducedMotion &&
		!this.userPaused && !this.isDragging,
	);
	displayBlock = $derived.by(() => { /* lógica atual, verbatim */ });
	blockLen = $derived(this.displayBlock.length);
	tripleBlock = $derived([...this.displayBlock, ...this.displayBlock, ...this.displayBlock]);
	realIndex = $derived.by(() => { /* lógica atual, verbatim */ });

	// ── Internos não reativos ──
	#items: readonly Testimonial[];
	#autoplayInterval: number;
	#cardSelector: string;
	#startX = 0; #scrollLeftStart = 0; #lastMoveX = 0; #lastMoveTime = 0;
	#isJumping = false; #autoPlayTimer?: ReturnType<typeof setTimeout>;
	#scrollFrameId?: number; #scrollLeftMax = 0;
	#jumpFallbackTimer?: ReturnType<typeof setTimeout>; #initDone = false;

	constructor(options: CarouselOptions) { /* registra os 8 $effects (§5.3) */ }

	// ── Métodos usados no markup (arrow fields — `this` preservado) ──
	goToReal = (index: number, smooth = true, manual = false): void => {};
	handleScroll = (): void => {};
	handlePointerDown = (e: PointerEvent): void => {};
	handlePointerMove = (e: PointerEvent): void => {};
	handlePointerUp = (_e: PointerEvent): void => {};
	handlePointerLeave = (_e: PointerEvent): void => {};
	handlePointerCancel = (_e: PointerEvent): void => {};
	handleKeydown = (e: KeyboardEvent): void => {};
	handleSectionEnter = (): void => {};
	handleSectionLeave = (): void => {};
	handleSectionFocusIn = (e: FocusEvent): void => {};
	handleSectionFocusOut = (e: FocusEvent): void => {};
	handleSectionTouchStart = (e: TouchEvent): void => {};
	toggleUserPaused = (): void => {};

	// ── Internos (privados) ──
	#announceSlide(index: number): void {}   // texto idêntico ao atual
	#goNext(): void {}
	#processScroll(): void {}                 // boundary math verbatim
	#finishDrag(): void {}                    // velocity/target math verbatim
	#updateMetrics(): void {}                 // movido de dentro do effect de RO
	#checkReducedMotion(): void {}
	#startAutoPlay(): void {} #scheduleNext(): void {} #stopAutoPlay(): void {}
}
```

**Pontos de contrato que não podem mudar:**

- `#announceSlide`: `` `Depoimento ${index + 1} de ${total}: ${item.name}, ${item.role}` ``.
- `#processScroll`: condições `currentScroll < blockWidth` e `currentScroll >= 2 * blockWidth`, saltos `± blockWidth`, `noSnap` on/off, release por `rAF` + fallback 80 ms.
- `#finishDrag`: `velocity = (lastMoveX - startX) / dt` com janela `< 300 ms`, threshold `0.3`, `extraCards = Math.min(Math.floor(absVelocity * 8), total - 1)`, normalização para o bloco do meio, `announceSlide(targetReal)` e smooth scroll para `targetIdx * step`.
- `#updateMetrics`: largura do primeiro card via `querySelector(#cardSelector)`, gap via `columnGap` com fallback 24, `availableWidth = containerWidth - 32`, salva `realIndex` e restaura via `requestAnimationFrame` em `blockLen * step + savedIndex * step`.
- `goToReal`: guarda de foco (`INPUT`/`TEXTAREA`/`SELECT`), anúncio **somente manual**, `scrollend` once + fallback (500 ms smooth / 80 ms instant).
- Autoplay: `setTimeout` recursivo de 4000 ms, re-checando `autoPlayActive` a cada tick; `startAutoPlay`/`stopAutoPlay` com as mesmas guardas.

### 5.3 Efeitos que migram para o construtor (mesma ordem de hoje)

| # | Efeito (linhas atuais) | Cleanup |
|---|---|---|
| 1 | `isMounted = true` (446–448) | — (manter `eslint-disable-next-line svelte/prefer-writable-derived` com a justificativa atual, se a regra disparar no módulo) |
| 2 | `matchMedia('(prefers-reduced-motion: reduce)')` (78–84) | `removeEventListener('change')` |
| 3 | `IntersectionObserver` via `createIntersectionObserver` + fallback (#62) (87–106) | `observer.disconnect()` |
| 4 | `visibilitychange` (109–116) | `removeEventListener` |
| 5 | `ResizeObserver` com guarda `typeof`/try/catch + `#updateMetrics()` (119–175) | `observer.disconnect()` |
| 6 | Scroll inicial no bloco do meio via `tick()` (180–190) | — (`#initDone`) |
| 7 | Ciclo do autoplay `if (autoPlayActive) start else stop` (440–443) | — |
| 8 | Cleanup geral (451–457) | `#stopAutoPlay()`, `cancelAnimationFrame(#scrollFrameId)`, `clearTimeout(#jumpFallbackTimer)` |

### 5.4 Instanciação no componente (script final)

```svelte
<script lang="ts">
	import testimonials from '$lib/data/testimonials.json';
	import TestimonialCard from '$lib/components/TestimonialCard.svelte';
	import type { Testimonial } from '$lib/components/TestimonialCard.svelte';
	import TestimonialsControls from '$lib/components/TestimonialsControls.svelte';
	import { CarouselController } from '$lib/utils/carousel.svelte';

	const typed = testimonials as Testimonial[];
	const carousel = new CarouselController({ items: typed });
</script>
```

Nenhum `$effect`/`$state` local no pai. `typed` permanece apenas para o guard vazio e o `{#each}` dos dots (dentro de `TestimonialsControls` o `each` usa `total`).

**Mapeamento mecânico do markup** (sem mudança de DOM):

| Antes | Depois |
|---|---|
| `bind:this={sectionEl}` | `bind:this={carousel.sectionEl}` |
| `onmouseenter={onSectionEnter}` (idem leave/focusin/focusout/touchstart) | `carousel.handleSectionEnter` (idem) |
| `bind:this={carouselEl}` | `bind:this={carousel.el}` |
| `onpointerdown={onPointerDown}` (idem move/up/leave/cancel), `onscroll`, `onkeydown` | `carousel.handlePointerDown` (idem), `carousel.handleScroll`, `carousel.handleKeydown` |
| `class:...--reduced={prefersReducedMotion}` / `--no-snap={noSnap}` | `carousel.prefersReducedMotion` / `carousel.noSnap` |
| `{#each tripleBlock as t, idx}` / `blockLen` / `total` / `reduced={prefersReducedMotion}` | `carousel.tripleBlock` / `carousel.blockLen` / `total={carousel.total}` / `carousel.prefersReducedMotion` |
| `<div class="testimonials__sr-only" ...>{liveMessage}</div>` + bloco `.testimonials__controls` (522–551) | `<TestimonialsControls ... />` (§6.3) |

### 5.5 Fallbacks de implementação (se algo não compilar)

1. `bind:this` em campo `$state` da classe falhar → manter `let el = $state<HTMLElement>()` no pai e um `$effect(() => { carousel.attach(el) })` com método `attach` no controller (contrato idêntico).
2. `$effect` no construtor lançar `effect_orphan` em runtime → mover os efeitos para um método `bind()` chamado no topo do `<script>` (continua sendo inicialização de componente).
3. `import type { Testimonial } from '$lib/components/TestimonialCard.svelte'` falhar no `svelte-check` → duplicar a interface `Testimonial` no módulo (checagem estrutural no call site com `TestimonialCard`) — sem criar pasta de tipos nova.
4. `svelte/prefer-writable-derived` reclamar do `isMounted` → manter o `eslint-disable-next-line` com o comentário já existente.

---

## 6. Inventário de Movimentação

### 6.1 Sai de `Testimonials.svelte` → `carousel.svelte.ts`

**Estado reativo (13 `$state`):** `carouselEl`→`el`, `sectionEl`, `scrollLeft`, `cardsPerView`, `step`, `isHovering`, `prefersReducedMotion`, `isInViewport`, `isFocusWithin`, `isDocumentVisible`, `userPaused`, `liveMessage`, `isMounted`, `isDragging`, `noSnap`.

**Derivados (6):** `autoPlayActive`, `displayBlock`, `blockLen`, `tripleBlock`, `realIndex`.

**Não reativos:** `startX`, `scrollLeftStart`, `lastMoveX`, `lastMoveTime`, `isJumping`, `autoPlayTimer`, `scrollFrameId`, `scrollLeftMax`, `jumpFallbackTimer`, `initDone`.

**Funções (25):** `checkReducedMotion`, `updateMetrics`, `announceSlide`, `goToReal`, `goNext`, `onCarouselScroll`, `processScroll`, `onPointerDown`, `onPointerMove`, `finishDrag`, `onPointerUp`, `onPointerLeave`, `onPointerCancel`, `onKeyDown`, `startAutoPlay`, `scheduleNext`, `stopAutoPlay`, `onSectionEnter`, `onSectionLeave`, `onSectionFocusIn`, `onSectionFocusOut`, `onSectionTouchStart`, `toggleUserPaused`.

**Efeitos (8):** tabela §5.3. Imports `tick` e `createIntersectionObserver` migram junto.

### 6.2 Fica em `Testimonials.svelte`

- Import do JSON + cast `typed` + instância do controller.
- Guarda vazia `{#if !testimonials || testimonials.length === 0}`.
- `<section class="testimonials">` com handlers do controller.
- Título/subtítulo, wrapper, fades, `<div id="testimonials-carousel">` + 18 `TestimonialCard`.
- CSS do carrossel: `.testimonials`, `__inner`, `__header`, `__title`, `__subtitle`, `__carousel-wrapper`, `__fade*`, `__carousel`, `:active`, `::-webkit-scrollbar`, `--no-snap`, `--reduced`, e a regra `scroll-behavior: auto` dentro de `@media (prefers-reduced-motion: reduce)`.

### 6.3 `TestimonialsControls.svelte` (novo — necessário para < 300)

**Por quê:** só a extração do controller deixa o pai em ≈ 325 linhas (95 de markup + 214 de CSS + ~13 de script). O bloco de controles é autocontido (dots + pausa + `aria-live`) e responde por ~100 linhas de CSS + ~29 de markup. Extraí-lo é o único corte natural que leva o pai para < 300 sem tocar em comportamento.

**Props exatas:**

```ts
let {
	total,            // number
	realIndex,        // number
	autoPlayActive,   // boolean → dot --pulsing
	userPaused,       // boolean → texto/label do botão
	liveMessage,      // string  → aria-live
	isMounted,        // boolean → --ready (evita flash antes da hidratação)
	onSelect,         // (index: number) => void  → goToReal(i, true, true)
	onTogglePause,    // () => void                → toggleUserPaused()
}: {
	total: number;
	realIndex: number;
	autoPlayActive: boolean;
	userPaused: boolean;
	liveMessage: string;
	isMounted: boolean;
	onSelect: (index: number) => void;
	onTogglePause: () => void;
} = $props();
```

**Markup movido (linhas 522–551 do pai, classes e ARIA idênticas):**

```svelte
<div class="testimonials__sr-only" aria-live="polite" aria-atomic="true">{liveMessage}</div>

<div class="testimonials__controls">
	<div class="testimonials__dots">
		{#each Array(total) as _, i}
			<button
				class="testimonials__dot"
				class:testimonials__dot--active={i === realIndex}
				class:testimonials__dot--pulsing={i === realIndex && autoPlayActive}
				onclick={() => onSelect(i)}
				aria-label={`Depoimento ${i + 1}`}
			></button>
		{/each}
	</div>

	<button
		type="button"
		class="testimonials__autoplay"
		class:testimonials__autoplay--ready={isMounted}
		onclick={onTogglePause}
		aria-controls="testimonials-carousel"
		aria-label={userPaused
			? 'Retomar reprodução automática dos depoimentos'
			: 'Pausar reprodução automática dos depoimentos'}
	>
		{userPaused ? 'Retomar' : 'Pausar'}
	</button>
</div>
```

> O componente renderiza dois elementos-raiz; o Svelte não envolve em wrapper, então a posição no DOM é idêntica à atual (região `sr-only` logo após o wrapper do carrossel, controles em seguida). `id="testimonials-carousel"` permanece no pai; `aria-controls` continua válido.

**CSS movido (pai → filho):** `647–655` (`.testimonials__controls`), `657–662` (`__dots`), `664–686` (`__autoplay`, `--ready`), `688–692` (hover), `694–707` (`__dot`), `709–718` (`::before`), `720–723` (`--active`), `725–736` (`sr-only`), `738–753` (`--pulsing` + `@keyframes dot-pulse`), e as regras da media query `prefers-reduced-motion` para `--pulsing` (761–763) e `--ready` (765–767). O pai mantém somente `scroll-behavior: auto` no carrossel (757–759).

**Estimativas:** pai ≈ 210–230; `TestimonialsControls` ≈ 140–160; `carousel.svelte.ts` ≈ 450–520 (módulo controlador, não componente — regra de 300 linhas do AGENTS se aplica a componentes).

---

## 7. Padrões a Seguir

- **Svelte 5 Runes:** `$props()` tipado no filho; `$state`/`$derived` em campos de classe; `$effect` só em inicialização de componente; cleanup sempre retornado; sem `export let`/`$:`/`onMount`/`onDestroy`.
- **Módulo rune:** `.svelte.ts` com TypeScript estrito; `import type`; sem DOM no escopo do módulo; instância única por componente; arrow fields para handlers de template.
- **Fronteira de CSS (regra do §4 da fase 2):** cada componente é dono do CSS dos elementos que renderiza. `TestimonialsControls` leva `.testimonials__controls*`/`.testimonials__dot*`/`.testimonials__autoplay*`/`.testimonials__sr-only`; o pai mantém `.testimonials__carousel*`. Sem `:global`, sem depender de hash do pai.
- **CSS:** BEM `componente__elemento--modificador`; tokens existentes; nenhum token novo; sem `!important`; sem hex novo; `@keyframes dot-pulse` fica no componente que o usa.
- **HTML/ARIA:** preservar exatamente `role="group"`, `aria-roledescription="carousel"/"slide"`, `aria-label`, `aria-hidden` dos clones, `aria-live="polite"`, `aria-atomic="true"`, `aria-controls="testimonials-carousel"`, labels do botão e hierarquia h2 da seção. Nenhum role novo nos dots (igual ao atual).
- **TS:** `strict`; retornos explícitos nos métodos exportados; `import type`; sem `any`.
- **Formatação:** Prettier (tabs, single quotes, printWidth 100) — rodar `npm run format` antes dos gates.

---

## 8. Ordem de Implementação

**Passo 0 — Baseline.** Rodar `npm run test:e2e` (deve estar verde); `npm run build && npm run preview`; screenshots 375×812 e 1440×900 da home; anotar `wc -l` de `Testimonials.svelte` (769) e a matriz manual (autoplay, hover, drag, setas, dots).

**Passo 1 — `carousel.svelte.ts`.** Criar a classe movendo o código **verbatim** (só prefixar `this.`/`#` e trocar `let` por campos). Rodar `npm run check` e `npm run lint`.

**Passo 2 — Rewire de `Testimonials.svelte`.** Remover o script antigo, instanciar o controller, aplicar o mapeamento de markup (§5.4). `npm run check`. Validar autoplay/drag/setas manualmente em `npm run dev`.

**Passo 3 — `TestimonialsControls.svelte`.** Criar o filho com markup + CSS movidos; substituir o bloco no pai. `npm run check` + screenshot da região de controles.

**Passo 4 — e2e novo.** Criar `tests/e2e/testimonials.spec.ts` com a matriz do §9. Rodar `npx playwright test tests/e2e/testimonials.spec.ts`.

**Passo 5 — Formatação e verificação final.** `npm run format`; os 6 gates do §10.1; provas de grep/contagem (§10.2); screenshots + axe + matriz touch (§10.3–10.4).

---

## 9. Estratégia de Testes e2e

### 9.1 Casos novos — `tests/e2e/testimonials.spec.ts`

Helper local: `const activeDot = (page) => page.locator('.testimonials__dot').evaluateAll((dots) => dots.findIndex((d) => d.classList.contains('testimonials__dot--active')));` e `beforeEach: page.goto('/'); await page.locator('#testimonials-carousel').scrollIntoViewIfNeeded(); await page.mouse.move(1, 1);` (mouse fora da seção).

| # | Caso | Asserções (resumo) |
|---|---|---|
| 1 | **Autoplay avança** | índice ativo inicial lido; `expect.poll(activeDot, { timeout: 7000 })` chega a `(inicial + 1) % 6`; garante timer de 4 s vivo após a extração |
| 2 | **Hover pausa** | `section.hover()`; índice lido; `waitForTimeout(4500)`; índice inalterado |
| 3 | **Foco pausa + teclado + aria-live** | `carousel.focus()`; `ArrowRight` → dot `nth(1)` com `--active`, `.testimonials__sr-only` contém `Depoimento 2 de 6`, botão vira "Retomar"; `ArrowLeft` → volta ao dot 0 |
| 4 | **Dots + anúncio manual** | clique `Depoimento 4` → dot `nth(3)` ativo; `aria-live` contém `Depoimento 4 de 6`; `scrollLeft > 0` |
| 5 | **Loop: bloco 1 → 2** | `el.scrollLeft = 5` (dispara `scroll`); `expect.poll(scrollLeft)` `> 1000` (salto `+ blockWidth`) |
| 6 | **Loop: bloco 3 → 2** | `el.scrollLeft = el.scrollWidth`; `expect.poll(scrollLeft - scrollWidth + clientWidth)` `< -1000` (salto `- blockWidth`) |
| 7 | **Drag/snap** | mouse down no centro-direita, move 40% da largura em 12 steps, up; poll `scrollLeft` mudou; poll `abs(scrollLeft % step) <= 2` (com `step = card.offsetWidth + columnGap` calculado via `evaluate`) |
| 8 | **Resize preserva índice** | viewport 1280; clique dot 4 (índice 3); `setViewportSize({ width: 480, height: 800 })`; dot 3 continua ativo (auto-retry) |
| 9 | **Toque pausa** (`hasTouch: true`, 390×844) | `touchscreen.tap` no carrossel; botão vira "Retomar" |

Notas anti-flake: usar `expect.poll` com timeouts generosos; só o teste 2 usa `waitForTimeout` (asserção negativa); CI já roda com `retries: 2`; todos os testes usam página própria (sem estado compartilhado).

### 9.2 Casos existentes mantidos (não alterar `smoke.spec.ts`)

- Pausa/retomada pelo botão (linhas 87–95) — guarda o fluxo `toggleUserPaused`.
- 18 cards / 6 reais / 12 clones `aria-hidden` (97–103).
- Reduced motion: classe `--reduced`, `scroll-snap-align: none`, `transition-duration: 0s`, botão oculto (105–120).
- axe sem serious/critical na home (20–36) — cobre a nova árvore de `TestimonialsControls`.

### 9.3 Comandos

```bash
npx playwright test tests/e2e/testimonials.spec.ts   # iteração (webServer builda + preview na 4173)
npm run test:e2e                                      # gate completo (smoke + nova matriz)
```

---

## 10. Verificação

### 10.1 Gates obrigatórios (todos, sem pular)

```bash
npm run format:check
npm run lint
npm run check
npm run check:icons
npm run build
npm run test:e2e
```

### 10.2 Provas de contagem e grep

```bash
wc -l src/lib/components/Testimonials.svelte            # < 300 (alvo ≈ 210–230)
wc -l src/lib/components/TestimonialsControls.svelte    # < 300
wc -l src/lib/utils/carousel.svelte.ts                  # informativo (módulo, não componente)

grep -rn ":global" src/lib/components/Testimonials.svelte src/lib/components/TestimonialsControls.svelte src/lib/utils/carousel.svelte.ts   # 0
grep -rn "!important" src --include='*.svelte' --include='*.css'                                   # 0
grep -rn "onMount\|onDestroy" src                                                                   # 0
grep -rn "setTimeout\|requestAnimationFrame\|ResizeObserver\|matchMedia\|addEventListener" src/lib/components/Testimonials.svelte   # 0 (tudo no módulo)
grep -rn "new CarouselController" src                                                              # só Testimonials.svelte
grep -nE "^(const|let) .*(window|document)" src/lib/utils/carousel.svelte.ts                       # 0 (SSR-safe)
grep -nE "window\.|document\.|matchMedia" src/lib/utils/carousel.svelte.ts                         # ocorrências apenas dentro de efeitos/métodos (revisão manual)
git diff -U0 -- src | grep -E '^\+.*#[0-9a-fA-F]{3,8}[;,) ]'                                       # 0 (sem hex novo)
```

### 10.3 Matriz de comportamento (Playwright + inspeção manual)

| Comportamento | Cobertura |
|---|---|
| Autoplay ~4 s avança 1 card | e2e #1 |
| Hover pausa / retoma no leave | e2e #2 + manual |
| Foco dentro da seção pausa | e2e #3 |
| Aba oculta pausa (`visibilitychange`) | manual (trocar aba; código movido verbatim) |
| Botão Pausar/Retomar | smoke existente |
| Drag com momentum + snap | e2e #7 |
| Loop nos dois sentidos (boundary jump) | e2e #5/#6 |
| Setas do teclado + `aria-live` (manual apenas) | e2e #3 |
| Dots sincronizados / clique anuncia | e2e #4 |
| Resize salva e restaura índice | e2e #8 |
| Reduced motion (sem autoplay, sem snap) | smoke existente |
| Toque pausa | e2e #9 |
| `scrollend` fallback (80/500 ms) | inspeção de código (Chromium suporta `scrollend`; fallback preservado) |

### 10.4 Visual, a11y e touch

- Screenshots **375×812** e **1440×900** da home antes/depois; comparar região do carrossel, dots, botão Pausar e estado reduzido.
- axe: manter o teste da home verde (zero serious/critical); opcional rodar `agent-browser_a11y` após interagir (dot 4, "Retomar").
- Touch: contexto `hasTouch` (e2e #9) + smoke manual em viewport mobile.
- Console: o teste da home já falha em erro de console/pageerror — qualquer leak/erro do módulo aparece.

---

## 11. Riscos Identificados

| Risco | Probabilidade | Impacto | Mitigação |
|---|---|---|---|
| Drift na matemática do loop infinito (boundary jump) | média | alto | Mover `processScroll`/`finishDrag`/`goToReal` **verbatim**; e2e #5/#6 nos dois sentidos; revisão de diff bloco a bloco |
| Vazamento de timers/listeners/rAF | média | alto | 8 efeitos com cleanups idênticos; efeito de cleanup final preservado; e2e sem console errors; teste do botão pausar |
| `effect_orphan` / criação de efeitos fora da init | baixa | alto | `CarouselController` instanciado só no topo do `<script>`; nenhum `$effect`/método chamado em handler/async; comentário no módulo; fallback `bind()` (§5.5) |
| Quebra de SSR/prerender (DOM no escopo do módulo) | baixa | alto | Grep §10.2; `npm run build` (adapter-static prerenderiza) como gate |
| `bind:this` em campo `$state` de classe não compilar | baixa | médio | Padrão documentado do Svelte 5 (get/set no prototype); fallback `attach(el)` (§5.5) |
| `this` perdido em handlers passados ao template | média | alto | Todos os handlers de template são **arrow fields**; revisão de cada binding |
| `import type` de `.svelte` dentro de `.ts` falhar no `svelte-check` | baixa | baixo | Fallback: interface duplicada no módulo (§5.5) |
| e2e de tempo (4 s) instável no CI | média | médio | `expect.poll` com timeout 7 s, `waitForTimeout` só em asserção negativa, retries=2 já configurados, mouse fora da seção no `beforeEach` |
| `TestimonialsControls` alterar DOM/ARIA | baixa | alto | Markup movido sem renomear classe/atributo; posição idêntica (sem wrapper); smoke de 18 cards, axe e screenshots |
| `< 300` não atingido por estimativa | média | alto | Contagem obrigatória no gate (`wc -l`); projeção ≈ 220; se estourar, cortar CSS do `sr-only` para utilitário global em `app.css` (último recurso, avaliado no review) |
| Regra `svelte/prefer-writable-derived` no `isMounted` | baixa | baixo | Manter o `eslint-disable-next-line` com a justificativa atual |
| Prettier/lint após mover blocos | média | baixo | `npm run format` antes dos gates; `lint --fix` se necessário |
| `check:icons` (varre só `.svelte`) | muito baixa | baixo | Nenhum ícone é movido/renomeado |

---

## 12. Critérios de Aceitação e decisão `Closes` × `Refs`

### 12.1 Checklist deste PR

- [ ] `src/lib/utils/carousel.svelte.ts` criado com `CarouselController` + `CarouselOptions`; módulo rune, SSR-safe, efeitos no construtor.
- [ ] `Testimonials.svelte` **< 300 linhas** (prova `wc -l`), sem estado/efeitos/handlers locais.
- [ ] `TestimonialsControls.svelte` extraído; DOM/ARIA idênticos; CSS de controles no filho.
- [ ] Comportamento com paridade: autoplay, hover, foco, visibilidade, pausa, drag/snap, loops nos dois sentidos, teclado, dots, resize, reduced motion, toque.
- [ ] Nenhuma mudança visual, de copy ou de acessibilidade.
- [ ] Sem `:global`, sem `!important`, sem `onMount`/`onDestroy`, sem dependência nova, sem hex novo.
- [ ] `npm run format:check`, `lint`, `check`, `check:icons`, `build`, `test:e2e` verdes.
- [ ] Screenshots 375/1440 sem regressão; axe sem serious/critical.
- [ ] PR body com `Closes #54` + tabela de exceções (abaixo).

### 12.2 Decisão: **`Closes #54`** (com exceção documentada do `PhoneMockup`)

A issue #54 lista como critérios: componentes < 300 linhas, sem CSS duplicado, sem `!important`, sem hex solto no mockup e check/build verdes. Situação após este PR:

| Item da issue | Status |
|---|---|
| Extrair `PhoneMockup` | ✅ fase 1 (PR #70) |
| Extrair `TestimonialCard`/controles | ✅ fase 2 (#81) + **este PR** (`TestimonialsControls`) |
| Quebrar `Header` em `HeaderNav` | ✅ fase 2 (#81) |
| `FeatureCard` com `svelte:element` | ✅ fase 1 |
| CSS duplicado removido | ✅ (#81 + este PR) |
| `!important` ×2 no mockup | ✅ 0 desde #70 |
| Hex solto no mockup | ✅ 0 solto — 25 hex centralizados como paleta local `--mockup-*` documentada em `PhoneMockup.svelte` |
| `check`/`build` sem regressão | ✅ |
| Componentes < 300 linhas | ✅ exceto `PhoneMockup` (579), **exceção documentada e aceita** no §5.3 do plano da fase 1, no §9.3 do plano da fase 2 e nos PRs #70/#81: folha apresentacional (zero props/estado/lógica, `aria-hidden`), 470/579 linhas são CSS de especificação visual; o split foi rejeitado por criar contrato implícito de paleta sem ganho de manutenibilidade |

**Decisão:** usar **`Closes #54`**. Todos os itens acionáveis da issue foram entregues e os itens restantes são exceções explicitamente documentadas e aceitas em dois PRs anteriores; manter a issue aberta apenas para um split cosmético já rejeitado geraria ruído. A tabela de exceções acima deve ir no corpo do PR. Alternativa (não recomendada): `Refs #54` + nova issue estritamente para o mockup — só se o time exigir o critério literal de < 300 sem exceções.

Após o merge, confirmar o fechamento automático da issue; se não fechar, fechar manualmente (`state=closed`, `reason=completed`).

---

## 13. Fora do Escopo

- Mudanças em `PhoneMockup.svelte` (exceção permanente até ganhar props/screens).
- Tokenização de `gap: 24px` em grid de páginas, `SectionHeader` compartilhado, mudanças em `app.css`.
- Alteração de autoplay interval (permanece 4000 ms), copy, SEO ou ARIA.
- Adoção de vitest/unit runner.
- `tests/e2e/smoke.spec.ts` (só muda se um seletor quebrar — não deve acontecer).

---

## 14. Referências

- Issue: [#54](https://github.com/zan-ia/landpage/issues/54) · Plano da fase 2: [`issue-54-refactor-deferred.md`](./issue-54-refactor-deferred.md) (§9.3, follow-up a)
- Docs: [`docs/INSTITUCIONAL.md`](../../docs/INSTITUCIONAL.md)
- Skills: `svelte-conventions`, `css-conventions`, `html-conventions`, `typescript-conventions`, `project-organization`
- Svelte 5 docs — runes em `.svelte.ts`, classes e `$effect` apenas em inicialização: https://svelte.dev/docs/svelte/$effect
- Padrões de extração: `TestimonialCard.svelte`/`HeaderNav.svelte` (#81), `PhoneMockup.svelte` (#70)
- Util SSR-safe existente: `src/lib/utils/intersection-observer.ts`
- e2e: `tests/e2e/smoke.spec.ts` · config: `playwright.config.ts` · CI: `.github/workflows/ci.yml`
- Tokens: `src/lib/app.css` (`--spacing-gutter`, `--color-primary*`, `--font-code`, `--radius-full`)
