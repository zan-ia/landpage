# Plano de Implementação — Issues #44–#49: lote de acessibilidade

**Data:** 2026-12-09
**Tipo:** bug (lote de 6 issues)
**Complexidade:** Média (o carrossel concentra a única mudança de estado não trivial)
**Branch:** `fix/a11y-batch` (já criada a partir de `main`)

**Issues:**
- [#44](https://github.com/zan-ia/landpage/issues/44) — token inexistente remove fundos em `/sistemas`
- [#45](https://github.com/zan-ia/landpage/issues/45) — CTA do hero colide com “Descubra” em mobile
- [#46](https://github.com/zan-ia/landpage/issues/46) — foco de teclado invisível
- [#47](https://github.com/zan-ia/landpage/issues/47) — contraste do CTA WhatsApp
- [#48](https://github.com/zan-ia/landpage/issues/48) — FAB focável quando invisível
- [#49](https://github.com/zan-ia/landpage/issues/49) — carrossel sem pausa por foco/controle

---

## 1. Resumo da Abordagem

O lote é dividido em duas camadas: **(A) fundação visual/acessível** — corrigir o token de superfície em `/sistemas`, adicionar um `:focus-visible` global, ocultar o indicador “Descubra” em viewports baixas/estreitas, ajustar o token de texto do WhatsApp e remover o FAB invisível da ordem de tabulação; **(B) carrossel** — trocar o autoplay por uma máquina de estados explícita com `userPaused`, pausa por foco (`focusin`), toque (`touchstart`), aba oculta (`visibilitychange`) e um botão textual Pausar/Retomar, mantendo hover, in-view, reduced motion, teclado, drag e loop. A camada A vem primeiro para que o novo botão e o FAB já herdem o foco global e o contraste corrigido; a camada B é isolada em `Testimonials.svelte`.

Nenhum ícone novo será usado: o botão do carrossel será textual. Portanto, `scripts/material-symbols-icons.txt` e o woff2 do subset **não precisam ser regenerados**.

## 2. Arquivos a Modificar

| Arquivo | Ação | Justificativa |
|---------|------|---------------|
| `src/lib/app.css` | **MODIFICAR** | Corrigir `--color-on-whatsapp` (#47) e adicionar a regra global `:focus-visible` (#46); não criar token novo para #44 |
| `src/routes/sistemas/+page.svelte` | **MODIFICAR** | Trocar as duas referências a `--color-surface-container-low` (#44, linhas 347 e 892) |
| `src/lib/components/Hero.svelte` | **MODIFICAR** | Ocultar `.hero__discovery` em viewports móveis/baixas; marcar como decorativo (#45) |
| `src/lib/components/FloatingWhatsApp.svelte` | **MODIFICAR** | `tabindex` e `aria-hidden` dinâmicos; blur defensivo se o FAB sumir focado (#48) |
| `src/lib/components/Testimonials.svelte` | **MODIFICAR** | Autoplay com pausa explícita, botão Pausar/Retomar, `aria-live` apenas manual e foco/visibilidade/toque (#49) |
| `src/lib/components/CTA.svelte` | **VERIFICAR (sem alteração)** | Consome `--color-whatsapp`/`--color-on-whatsapp`; o contraste é corrigido no token (#47) |
| `src/lib/components/PageCTA.svelte` | **VERIFICAR (sem alteração)** | Idem; usado em `/sistemas`, `/agentes` e `/fabrica-midia` (#47) |
| `scripts/material-symbols-icons.txt` + `static/assets/fonts/material-symbols-outlined-subset.woff2` | **NÃO MODIFICAR** | Botão textual não adiciona ligadura; evita regenerar o subset (#49) |
| `build/**` | **NÃO MODIFICAR** | Saída gerada pelo `@sveltejs/adapter-static` |

## 3. Padrões a Seguir

- **Svelte 5 Runes:** `$state()`, `$derived()`, `$effect()` com cleanup; sem `onMount`, `onDestroy`, `export let` ou `$:`. Toda escuta de `document`/`window` fica dentro de `$effect` e retorna cleanup.
- **CSS:** estilos no `<style>` scoped, BEM `bloco__elemento--modificador`, tokens `var(--color-*)`/`var(--spacing-*)`/`var(--radius-*)`; sem hex hardcoded em componentes e sem `!important`. Hex novo só em token de `app.css`.
- **HTML/ARIA:** `<button type="button">` para o controle do carrossel; `aria-label` com o texto visível incluído; `aria-live="polite" aria-atomic="true"` apenas para navegação manual; `aria-controls` apontando para o carrossel.
- **Acessibilidade/WCAG:** 2.4.7 (foco visível), 1.4.3 (contraste), 2.2.2 (pausar/parar/ocultar conteúdo auto-atualizado), 4.1.2 (nome, função, valor).
- **Responsividade:** breakpoint do projeto em 768 px; mobile-first quando possível; #45 oculta o indicador apenas abaixo de 768 px para não alterar o desktop.
- **Ícones:** não adicionar Material Symbols. Se no futuro o botão ganhar ícone, ele **deve** entrar em `scripts/material-symbols-icons.txt`, o woff2 deve ser regenerado e `npm run check:icons` precisa passar.
- **Deploy:** nada de runtime server-side; tudo em `src/`, saída estática em `build/`.

## 4. Estado Atual Verificado (2026-12-09)

| Verificação | Resultado |
|---|---|
| `src/lib/app.css:80-83` | Existem `-lowest`, `-container`, `-high`, `-highest`; **não existe `--color-surface-container-low`** |
| `src/routes/sistemas/+page.svelte:347,892` | `.stats-strip` e `.missing-card` usam `var(--color-surface-container-low)`; o computed background cai para `rgba(0, 0, 0, 0)` |
| `src/lib/app.css:112-113` | `--color-whatsapp: #1EB856` e `--color-on-whatsapp: #ffffff`; contraste calculado = **2,61:1** |
| `src/lib/app.css` (todo) | Não existe regra global `:focus-visible`; o único foco local é `.testimonials__carousel:focus-visible` (2 px / offset 4) |
| `src/lib/components/Hero.svelte:53-56,197-208` | `.hero__discovery` é `position: absolute; bottom: 32px`; não há media query de mobile para ele |
| `src/lib/components/FloatingWhatsApp.svelte:32-45,58-99` | IO sentinel controla `.floating-whatsapp--visible`; oculto fica `opacity: 0; pointer-events: none`, mas **sem** `tabindex`/`aria-hidden` |
| `src/lib/components/Testimonials.svelte:27-29,63-68,328-374` | `autoPlayActive` é `$state(true)`; autoplay recursivo de 4 s; `liveRegionText` deriva de `realIndex` e anuncia o autoplay; sem pausa por foco/visibilidade/toque e sem botão |
| `src/lib/components/Testimonials.svelte:312-326` | Setas esquerda/direita param o autoplay via `autoPlayActive = false`, mas não há UI de retomada |
| `scripts/material-symbols-icons.txt` | 53 ícones; **não** contém `pause`/`play_arrow`; `scripts/check-icons.mjs` compara os usos em `src/` com a lista |
| `package.json` | `check`, `build` e `check:icons` existem; não há Playwright/axe/Lighthouse como dependências (verificação runtime fora do repo) |

Contrastes calculados (fórmula WCAG relative luminance):

| Combinação | Razão | Situação |
|---|---:|---|
| `#ffffff` sobre `#1EB856` | 2,61:1 | ❌ falha AA (texto e ícone) |
| `#062b16` sobre `#1EB856` | **5,89:1** | ✅ passa AA (texto e ícone) |
| `#0f7a3d` com `#ffffff` | 5,42:1 | ✅ alternativa, mas escurece a marca |
| `#baf2ff` sobre `#070d1f` | 15,86:1 | ✅ referência do anel de foco em superfície escura |

## 5. Implementação Detalhada

### 5.1 #44 — Token de superfície em `/sistemas`

**Decisão:** substituir as duas referências por `var(--color-surface-container)` (`#191f31`), que já existe e é opaco. Não criar `--color-surface-container-low`.

Por quê:
- `--color-surface-container` mantém a hierarquia visual sobre o fundo `#070d1f` e é usado no restante do sistema.
- `--color-surface-container-lowest` seria idêntico ao fundo da página (`#070d1f`), corrigindo o “transparente” mas eliminando a distinção visual que a issue quer recuperar.
- Criar um token novo exigiria inventar um passo de paleta fora do conjunto MD3 atual e não é necessário para o aceite.

**Patch exato:**

- `src/routes/sistemas/+page.svelte:347` (`.stats-strip`):
  ```diff
  - background: var(--color-surface-container-low);
  + background: var(--color-surface-container);
  ```
- `src/routes/sistemas/+page.svelte:892` (`.missing-card`):
  ```diff
  - background: var(--color-surface-container-low);
  + background: var(--color-surface-container);
  ```

**Aceite técnico:** `getComputedStyle` de ambos deve retornar `rgb(25, 31, 49)` (ou equivalente `#191f31`), nunca `rgba(0, 0, 0, 0)`. Screenshot de `/sistemas` nas larguras 375, 768 e 1440.

### 5.2 #45 — Indicador “Descubra” no hero mobile

**Decisão:** esconder `.hero__discovery` apenas abaixo de 768 px de largura; manter em desktop. A sobreposição ocorre porque o indicador é absoluto e o CTA cresce em altura no mobile; esconder o indicador em todas as larguras móveis cobre 375×667, 375×812 e 320 px sem mexer no layout de desktop. Não usar guarda de altura para não esconder o indicador em janelas baixas de desktop.

> Se QA encontrar o mesmo overlap em um viewport de desktop muito baixo (ex.: 1024×600), aí sim avaliar uma guarda `max-height` separada; ela não faz parte deste escopo para preservar o desktop como está.

**Markup (`src/lib/components/Hero.svelte:53`):** marcar o indicador como decorativo, pois é apenas uma pista visual de scroll:

```svelte
<div class="hero__discovery" aria-hidden="true">
```

**CSS:** manter o bloco base (`display: flex`, `bottom: 32px`, animação) e adicionar, depois das regras atuais de `.hero__discovery` (`:197-208`) e antes do `@keyframes`, a media query:

```css
@media (max-width: 767px) {
	.hero__discovery {
		display: none;
	}
}
```

- 375×667, 375×812 e 320×568: `display: none`.
- 768×1024 (tablet retrato) e 1440×900 (desktop): `display: flex`; sem alteração visual.
- A animação `discovery-bounce` e o bloco `prefers-reduced-motion` permanecem intactos.

### 5.3 #46 — Foco visível global

**Decisão:** uma única regra global em `app.css`; todos os interativos (links, botões, dots, FAB e o novo botão do carrossel) herdam. Remover a regra local duplicada do carrossel para uniformizar o offset em 3 px.

**Onde inserir:** logo após o reset de `img` (depois da linha 249, antes de `/* ── Glass Panel ── */`):

```css
/* ── Foco visível global (WCAG 2.4.7) ── */
:focus-visible {
	outline: 2px solid var(--color-primary);
	outline-offset: 3px;
}
```

**Testimonials:** remover o bloco local:

```css
/* remover */
.testimonials__carousel:focus-visible {
	outline: 2px solid var(--color-primary);
	outline-offset: 4px;
	border-radius: var(--radius-lg);
}
```

A regra global garante 2 px/3 px no carrossel, nos dots e no botão Pausar/Retomar. O `--color-primary` (#baf2ff) tem 15,86:1 sobre `--color-surface-container-lowest`; em botões claros (CTA ciano ou WhatsApp verde), o `outline-offset: 3px` separa o anel do fundo do próprio botão e o desenha sobre a superfície escura ao redor.

**Não fazer:** `outline: none`, `:focus { outline: none }` ou um anel apenas com `box-shadow` (sobrescreveria `--shadow-whatsapp`/`--shadow-glow-primary` enquanto o elemento estivesse focado).

### 5.4 #47 — Contraste do WhatsApp

**Decisão:** manter o verde de marca `--color-whatsapp: #1EB856` e escurecer o texto para `--color-on-whatsapp: #062b16`. Razão calculada: **5,89:1**, acima de 4,5:1 para texto e 3:1 para ícones.

Por quê esta opção e não `#0f7a3d` + branco:
- `#062b16` preserva o verde exato usado hoje em CTA, PageCTA e FAB; muda apenas o token de conteúdo.
- `#0f7a3d` + branco também passaria (5,42:1), mas escureceria a superfície da marca e criaria descompasso com `--shadow-whatsapp`, que continua tingida de `#1EB856`.
- O texto escuro sobre verde é o padrão que melhor preserva o reconhecimento do WhatsApp (o verde oficial `#25D366` com branco tem apenas 1,98:1).

**Patch exato em `src/lib/app.css:113`:**

```diff
- --color-on-whatsapp: #ffffff;
+ /* Texto escuro sobre o verde: 5,89:1 (WCAG AA para texto e ícones) */
+ --color-on-whatsapp: #062b16;
```

**Não alterar:** `--color-whatsapp`, `--shadow-whatsapp`, `CTA.svelte`, `PageCTA.svelte` ou `FloatingWhatsApp.svelte` para cor. Os três componentes já usam os dois tokens e passam a herdar o contraste automaticamente. Verificar também `PageCTA` nas rotas `/sistemas`, `/agentes` e `/fabrica-midia`.

### 5.5 #48 — FAB fora da ordem de tabulação quando invisível

**Decisão:** tornar `tabindex` e `aria-hidden` função de `isVisible`; quando oculto, o link sai da ordem sequencial e da árvore de acessibilidade. Adicionar um blur defensivo caso o FAB perca a visibilidade enquanto está focado (ex.: usuário pressiona Home/scroll para o topo com o FAB focado).

**Script (`FloatingWhatsApp.svelte`):**

```ts
let fabEl = $state<HTMLAnchorElement>();
```

Adicionar um effect de hardening, depois do effect do sentinel:

```ts
// Se o FAB sumir enquanto está focado, devolve o foco ao fluxo normal
$effect(() => {
	if (!isVisible && fabEl && document.activeElement === fabEl) {
		fabEl.blur();
	}
});
```

**Markup (`:35-43`):**

```svelte
<a
	bind:this={fabEl}
	href={whatsappUrl}
	target="_blank"
	rel="noopener noreferrer"
	class="floating-whatsapp"
	class:floating-whatsapp--visible={isVisible}
	class:floating-whatsapp--reduced={prefersReducedMotion}
	aria-label="Falar com especialista no WhatsApp"
	aria-hidden={!isVisible}
	tabindex={isVisible ? 0 : -1}
>
```

**SSR:** `isVisible` inicia `false`, então o HTML pré-renderizado já sai com `tabindex="-1"` e `aria-hidden="true"`. Quando o IO marca visível (>70% de scroll), os atributos mudam para `0`/`false`. O `aria-hidden` não deve ser aplicado a um elemento focado; o blur defensivo cobre a transição de volta ao topo.

### 5.6 #49 — Carrossel: pausa explícita, foco, toque e visibilidade

#### 5.6.1 Princípio

O autoplay deixa de ser um estado imperativo espalhado (`autoPlayActive = true/false`) e passa a ser **derivado** de todas as condições que o mantêm ativo. `userPaused` representa apenas a intenção explícita do usuário (botão, teclado ou toque); hover, foco, in-view e aba oculta são pausas temporárias.

```ts
let isFocusWithin = $state(false);
let isDocumentVisible = $state(true);
let userPaused = $state(false);
let liveMessage = $state('');
let isMounted = $state(false);

let autoPlayActive = $derived(
	isInViewport &&
		!isHovering &&
		!isFocusWithin &&
		isDocumentVisible &&
		!prefersReducedMotion &&
		!userPaused &&
		!isDragging
);
```

Remover:
- `let autoPlayActive = $state(true);` (linha 27)
- O `liveRegionText` derivado de `realIndex` (linhas 63-68)

`isDragging` entra na expressão para o efeito parar o timer já no `pointerdown` e religar apenas quando o drag terminar — sem chamadas manuais de `startAutoPlay()` no `finishDrag`.

#### 5.6.2 Visibilidade da aba

Adicionar um effect com cleanup (junto dos effects de lifecycle):

```ts
$effect(() => {
	const updateVisibility = () => {
		isDocumentVisible = document.visibilityState === 'visible';
	};
	updateVisibility();
	document.addEventListener('visibilitychange', updateVisibility);
	return () => document.removeEventListener('visibilitychange', updateVisibility);
});
```

Aba oculta → `isDocumentVisible = false` → derived desliga e `stopAutoPlay()` limpa o timer. Ao voltar, o timer recomeça do zero (4 s), não do tempo restante.

#### 5.6.3 Anúncio apenas manual

Substituir o texto derivado por uma função chamada **somente** em navegação manual:

```ts
function announceSlide(index: number) {
	const t = typed[index];
	if (!t) return;
	liveMessage = `Depoimento ${index + 1} de ${total}: ${t.name}, ${t.role}`;
}
```

Alterar `goToReal` para aceitar o terceiro parâmetro:

```ts
function goToReal(index: number, smooth = true, manual = false) {
	if (!carouselEl || !blockLen) return;
	// ... guarda de INPUT/TEXTAREA/SELECT existente ...
	if (manual) announceSlide(index);
	// ... scroll existente ...
}
```

Callers:
- `goNext()` (autoplay): `goToReal(next, true)` — **não** anuncia.
- Setas do teclado: `goToReal(..., true, true)` — anuncia.
- Dots: `goToReal(i, true, true)` — anuncia.
- Drag: anunciar o índice normalizado no `finishDrag` (ver 5.6.5); o scroll direto não passa por `goToReal`.

O `<div class="testimonials__sr-only" aria-live="polite" aria-atomic="true">{liveMessage}</div>` continua igual, mas agora começa vazio e só muda em ação manual. Não trocar `aria-live` para `off`: a região precisa estar ativa antes da atualização para o leitor anunciar; a garantia vem de não escrever nela durante o autoplay.

#### 5.6.4 Pausa por foco e toque

O foco que pausa é o foco **dentro da seção**, exceto no próprio botão Pausar/Retomar. Essa exceção é obrigatória: se o botão também pausasse por foco, clicar em “Retomar” manteria `isFocusWithin = true` e o autoplay nunca voltaria (especialmente por teclado).

```ts
function onSectionFocusIn(e: FocusEvent) {
	const target = e.target as Element | null;
	if (!target) return;
	isFocusWithin = !target.closest('.testimonials__autoplay');
}

function onSectionFocusOut(e: FocusEvent) {
	const next = e.relatedTarget as Node | null;
	if (!next || !sectionEl?.contains(next)) {
		isFocusWithin = false;
	}
}

function onSectionTouchStart(e: TouchEvent) {
	const target = e.target as Element | null;
	if (target?.closest('.testimonials__autoplay')) return;
	userPaused = true;
	stopAutoPlay();
}
```

- Foco no carrossel (`tabindex="0"`) ou nos dots → pausa enquanto o foco permanecer na seção.
- Foco no botão Pausar/Retomar → não pausa por foco; o botão controla `userPaused`.
- Toque em qualquer área da seção, exceto o botão → `userPaused = true` (pausa persistente, com “Retomar” visível). Toque no próprio botão é ignorado para o `click` seguinte alternar corretamente.
- O handler de toque **não** usa `preventDefault`; o scroll vertical da página continua funcionando.

Handlers no `<section>` (`:389-396`):

```svelte
<section
	class="testimonials"
	aria-label="Depoimentos de parceiros"
	aria-roledescription="carrossel"
	bind:this={sectionEl}
	onmouseenter={onSectionEnter}
	onmouseleave={onSectionLeave}
	onfocusin={onSectionFocusIn}
	onfocusout={onSectionFocusOut}
	ontouchstart={onSectionTouchStart}
>
```

Se o `svelte-check` emitir `a11y_no_noninteractive_element_interactions` para `ontouchstart`, adicionar o `<!-- svelte-ignore ... -->` já usado no carrossel, com justificativa de que a seção é um carrossel com `aria-roledescription`.

#### 5.6.5 Teclado, drag e loop

**Teclado (`onKeyDown`):** preservar as setas e o comportamento de parar o autoplay, agora com estado explícito e anúncio:

```ts
function onKeyDown(e: KeyboardEvent) {
	if (!carouselEl) return;
	if (e.key !== 'ArrowLeft' && e.key !== 'ArrowRight') return;
	e.preventDefault();
	userPaused = true;
	stopAutoPlay();
	const delta = e.key === 'ArrowLeft' ? -1 : 1;
	goToReal((realIndex + delta + total) % total, true, true);
}
```

**Drag/pointer:** manter todos os handlers e o loop de três blocos. Ajustes:
- `onPointerDown` continua `stopAutoPlay()` (resposta imediata) e `isDragging = true`.
- `finishDrag` **remove** `if (!isHovering && autoPlayActive) startAutoPlay();`; o derived reativa o timer quando `isDragging` volta a `false` e as demais condições permitirem.
- Após normalizar `targetIdx` para o bloco do meio, anunciar o slide de destino:
  ```ts
  const targetReal = (((targetIdx % blockLen) + blockLen) % blockLen) % total;
  announceSlide(targetReal);
  ```
  Colocar o anúncio depois do cálculo de `targetIdx` normalizado e antes/depois do `scrollTo` (o texto é o destino, não o frame intermediário).
- Em mobile, o `touchstart` da seção já marca `userPaused = true`; o swipe continua funcionando e o autoplay permanece pausado até “Retomar”.
- Em desktop, o hover já mantém o autoplay pausado enquanto o mouse está sobre a seção; ao sair, o derived religa se `userPaused` for falso.

**Loop:** `goToReal` e a lógica de blocos/`scrollend` não mudam. O autoplay continua usando `goNext()` → índice real seguinte com wraparound.

#### 5.6.6 Lifecycle do autoplay (substituir o bloco atual)

```ts
function startAutoPlay() {
	if (!autoPlayActive || prefersReducedMotion) return;
	stopAutoPlay();
	scheduleNext();
}

function scheduleNext() {
	autoPlayTimer = setTimeout(() => {
		autoPlayTimer = undefined;
		if (!autoPlayActive || prefersReducedMotion) return;
		goNext();
		scheduleNext();
	}, AUTOPLAY_INTERVAL);
}

function onSectionEnter() {
	isHovering = true;
	stopAutoPlay();
}

function onSectionLeave() {
	isHovering = false;
}

$effect(() => {
	if (autoPlayActive) startAutoPlay();
	else stopAutoPlay();
});
```

- `startAutoPlay` sempre limpa o timer anterior antes de agendar (nunca dois timers).
- `onSectionLeave` deixa de chamar `startAutoPlay()` diretamente; o effect reage a `isHovering`.
- O effect de cleanup existente (`:376-383`) continua parando o timer, cancelando rAF e o fallback de jump.

#### 5.6.7 Botão Pausar/Retomar

**Estado:** `userPaused` só é alternado pelo botão (além de ser ligado por toque/teclado). `aria-label` sempre contém o texto visível:

```ts
function toggleUserPaused() {
	userPaused = !userPaused;
	if (userPaused) stopAutoPlay();
}
```

**Markup:** novo wrapper de controles na área dos dots (`:464-475`), com o botão depois dos dots:

```svelte
<div class="testimonials__controls">
	<div class="testimonials__dots">
		{#each typed as _, i}
			<button
				class="testimonials__dot"
				class:testimonials__dot--active={i === realIndex}
				class:testimonials__dot--pulsing={i === realIndex && autoPlayActive}
				onclick={() => goToReal(i, true, true)}
				aria-label={`Depoimento ${i + 1}`}
			></button>
		{/each}
	</div>

	<button
		type="button"
		class="testimonials__autoplay"
		class:testimonials__autoplay--ready={isMounted}
		onclick={toggleUserPaused}
		aria-controls="testimonials-carousel"
		aria-label={userPaused
			? 'Retomar reprodução automática dos depoimentos'
			: 'Pausar reprodução automática dos depoimentos'}
	>
		{userPaused ? 'Retomar' : 'Pausar'}
	</button>
</div>
```

Adicionar `id="testimonials-carousel"` ao `<div class="testimonials__carousel">` (`:409-424`). O `isMounted` (`$effect(() => { isMounted = true; })`) evita que o botão apareça inerte no HTML sem JS: a classe `--ready` só é aplicada após a hidratação. A classe `--pulsing` pode perder o `!isHovering` (o derived já inclui hover) ou mantê-lo; manter é inofensivo.

**Nome acessível:** “Pausar reprodução automática dos depoimentos” / “Retomar reprodução automática dos depoimentos”. O texto visível (“Pausar”/“Retomar”) está contido no nome, atendendo ao critério 2.5.3 (Label in Name).

**Estilos (substituir/estender na área dos dots):**

```css
.testimonials__controls {
	display: flex;
	flex-wrap: wrap;
	align-items: center;
	justify-content: center;
	gap: var(--spacing-sm) var(--spacing-md);
	margin-top: var(--spacing-md);
}

.testimonials__dots {
	display: flex;
	justify-content: center;
	gap: 8px;
	margin-top: 0;
}

.testimonials__autoplay {
	display: none;
	align-items: center;
	justify-content: center;
	min-height: 32px;
	padding: 6px 14px;
	border: 1px solid var(--color-outline-variant);
	border-radius: var(--radius-full);
	background: transparent;
	color: var(--color-on-surface-variant);
	font-family: var(--font-code);
	font-size: var(--font-size-label-sm);
	letter-spacing: var(--letter-spacing-label-sm);
	text-transform: uppercase;
	transition: border-color 0.2s, color 0.2s, background 0.2s;
}

.testimonials__autoplay--ready {
	display: inline-flex;
}

.testimonials__autoplay:hover {
	border-color: var(--color-primary);
	color: var(--color-primary);
	background: rgba(186, 242, 255, 0.06);
}
```

No bloco `@media (prefers-reduced-motion: reduce)` existente (`:734-747`), adicionar:

```css
.testimonials__autoplay--ready {
	display: none;
}
```

Assim, com reduced motion não existe autoplay nem botão inútil; sem JS o botão fica oculto; o foco global (#46) já cobre o botão quando visível. Não adicionar ícone de pausa/play — o texto evita mexer no subset.

#### 5.6.8 `aria-live` e acessibilidade do carrossel

- `liveMessage` só muda em `goToReal(..., manual=true)` e no `finishDrag`; autoplay chama `goNext()` sem `manual`.
- O carrossel mantém `role="group"`, `aria-label="Depoimentos"` e `tabindex="0"`; os cards do bloco do meio mantêm `role="group"`/`aria-roledescription="slide"` e os blocos 1/3 continuam `aria-hidden`.
- O botão tem `aria-controls="testimonials-carousel"` e nome acessível dinâmico.
- Não usar `aria-live` na região dos dots nem no botão; o anúncio é centralizado na região sr-only.

## 6. Ordem de Implementação e Interações

1. **Baseline:** `git status` limpo; `npm run check` antes de editar; confirmar branch `fix/a11y-batch`.
2. **`src/lib/app.css` (fundação):**
   - trocar `--color-on-whatsapp` para `#062b16` (#47);
   - adicionar `:focus-visible` global (#46).
   - `npm run check`.
3. **`src/routes/sistemas/+page.svelte`:** trocar as duas referências de token (#44). `npm run check`.
4. **`src/lib/components/Hero.svelte`:** `aria-hidden` + media query (#45). `npm run check`.
5. **`src/lib/components/FloatingWhatsApp.svelte`:** `fabEl`, blur defensivo, `tabindex`/`aria-hidden` (#48). `npm run check`.
6. **`src/lib/components/Testimonials.svelte`:** script (derived, effects, handlers, anúncio), markup (controles/`id`), CSS (controles, botão, remoção do foco local); `npm run check`.
7. **Verificação estática:** `npm run check && npm run build`; `npm run check:icons` (não deve haver mudança de ícones, mas confirma que o subset segue íntegro).
8. **Verificação runtime:** preview + matriz da seção 7; screenshots mobile/desktop; Lighthouse.
9. **Commit/PR:** `fix(a11y): corrige token, foco, contraste, FAB e autoplay`; PR com um `Closes` por issue.

**Interações importantes entre as issues:**

- #46 antes de #48/#49: o anel global precisa existir para o FAB e o novo botão já nascerem com foco visível. O `outline-offset: 3px` também evita que o anel se confunda com a borda do botão.
- #47 no token, antes da verificação visual: CTA, PageCTA e FAB usam o mesmo par; um único patch cobre os três. O botão do carrossel não usa verde WhatsApp e não é afetado.
- #48 depois de #46: o FAB visível precisa exibir o anel; o FAB oculto (`tabindex=-1`) não deve ser alcançado pelo Tab.
- #45 independente de #46/#47/#48; não altera o CTA, apenas remove o indicador decorativo abaixo de 768 px. Em desktop ≥768 px, permanece intacto.
- #49 por último: depende do foco global para o botão/dots e é a única mudança de estado; qualquer regressão fica isolada em um arquivo.
- #44 independente; pode ser o primeiro patch de CSS para validar que o computed background deixou de ser transparente.

## 7. Verificação

### 7.1 Estática

```bash
npm run check
npm run build
npm run check:icons

# #44: nenhuma referência ao token inexistente
grep -n "var(--color-surface-container-low)" src/routes/sistemas/+page.svelte && echo "ERRO" || echo "OK: token antigo removido"

# #46: regra global presente
grep -n ":focus-visible" src/lib/app.css

# #47: token escuro e razão esperada
grep -n "color-on-whatsapp\|color-whatsapp" src/lib/app.css

# #48: atributos dinâmicos no FAB
grep -n "tabindex\|aria-hidden\|fabEl" src/lib/components/FloatingWhatsApp.svelte

# #49: controles e anúncio manual
grep -n "userPaused\|isFocusWithin\|visibilitychange\|announceSlide\|testimonials__autoplay" src/lib/components/Testimonials.svelte
```

Checar no HTML pré-renderizado (`build/index.html`):
- FAB com `tabindex="-1"` e `aria-hidden="true"` (estado inicial);
- botão do carrossel sem a classe `--ready` (sem JS ele fica oculto);
- região `aria-live` começando vazia.

### 7.2 Runtime — Playwright/agent-browser

Pré-requisitos fora do repositório (não alterar `package.json`/lockfile), como no plano #43:

```bash
mkdir -p /tmp/zan-verify && cd /tmp/zan-verify
npm init -y
PLAYWRIGHT_SKIP_BROWSER_DOWNLOAD=1 npm i playwright-core
# usar chromium.launch({ channel: 'chrome' })
```

Rodar `npm run preview -- --port 4173` e verificar:

| Verificação | Método | Resultado esperado |
|---|---|---|
| **#44 fundo** | `getComputedStyle` de `.stats-strip` e `.missing-card` em `/sistemas` | `backgroundColor` = `rgb(25, 31, 49)`; nunca `rgba(0, 0, 0, 0)` |
| **#45 mobile** | viewport 375×667, 375×812 e 320×568; `boundingBox` do CTA e do `.hero__discovery` | `display: none` no discovery; nenhuma interseção de retângulos |
| **#45 desktop** | viewport 1440×900 e 768×1024 | `display: flex`; indicador visível e sem sobreposição |
| **#46 tab order** | Tab do topo ao footer; em cada `document.activeElement` ler `outlineWidth`, `outlineStyle`, `outlineColor`, `outlineOffset` | `2px`, `solid`, `rgb(186, 242, 255)`, `3px`; inclui header, CTA do hero, carrossel, dots, botão Pausar, FAB visível e footer |
| **#46 screenshot** | foco por teclado em CTA ciano e CTA WhatsApp | anel ciano visível no fundo escuro; sem clipping |
| **#47 contraste** | calcular luminância do `color` vs `backgroundColor` de `.cta__button`, `.page-cta__button` e `.floating-whatsapp` | razão ≥ 4,5:1 (esperado 5,89:1) |
| **#48 FAB oculto** | no topo, coletar links/botões com `tabIndex >= 0`; tentar Tab até o fim | `.floating-whatsapp` ausente; `tabindex="-1"`, `aria-hidden="true"` |
| **#48 FAB visível** | `window.scrollTo(0, document.body.scrollHeight)`; aguardar IO | `tabindex="0"`, `aria-hidden="false"`; Tab alcança o FAB |
| **#49 autoplay** | rolar até a seção; esperar ~5 s | slide avança automaticamente (índice/dot ativo muda) |
| **#49 hover** | `mouseenter` na seção; esperar ~5 s; `mouseleave` | não avança durante hover; volta a avançar depois |
| **#49 foco** | `carousel.focus()`; esperar ~5 s; `blur()` | não avança com foco no carrossel; volta depois |
| **#49 botão** | clicar em “Pausar”; esperar ~5 s; clicar em “Retomar” | não avança pausado; volta a avançar; nome acessível contém “Pausar/Retomar reprodução automática” |
| **#49 teclado** | focar carrossel e pressionar ArrowRight/ArrowLeft | navega; `userPaused` fica true; botão vira “Retomar” |
| **#49 touch** | contexto mobile com `hasTouch`; tap no carrossel; esperar ~5 s; tap em “Retomar” | pausa persistente; retoma ao tocar no botão |
| **#49 aba oculta** | sobrescrever `document.visibilityState` para `'hidden'`, disparar `visibilitychange`; esperar; restaurar `'visible'` | não avança oculto; retoma quando visível |
| **#49 reduced motion** | contexto `reducedMotion: 'reduce'`; esperar ~5 s | não inicia autoplay; botão com `display: none`; setas/dots continuam navegando |
| **#49 aria-live** | ler `.testimonials__sr-only` após autoplay e após clique em dot/seta | vazio durante autoplay; texto “Depoimento N de M: Nome, cargo” apenas em ação manual |
| **#49 drag/loop** | arrastar/swipe e navegar até o último slide; avançar novamente | drag funciona; loop continua (volta ao primeiro) |

Para o contraste computado, usar a função WCAG no browser (não confiar em valores hardcoded do CSS):

```js
const lum = (rgb) => {
	const [r, g, b] = rgb.match(/\d+/g).slice(0, 3).map(Number).map((v) => {
		const s = v / 255;
		return s <= 0.03928 ? s / 12.92 : Math.pow((s + 0.055) / 1.055, 2.4);
	});
	return 0.2126 * r + 0.7152 * g + 0.0722 * b;
};
const ratio = (a, b) => {
	const [hi, lo] = [lum(a), lum(b)].sort((x, y) => y - x);
	return (hi + 0.05) / (lo + 0.05);
};
```

### 7.3 axe / Lighthouse

- **axe:** rodar via `agent-browser` (`agent_browser_a11y`) ou `npx --yes @axe-core/cli` em `/` e `/sistemas`, nos estados: topo, FAB visível, carrossel pausado e carrossel em autoplay. Sem violações `aria-hidden-focus`, `color-contrast`, `focus-order-semantics` ou `aria-live`.
- **Lighthouse local** (mobile e desktop):
  ```bash
  npx --yes lighthouse http://localhost:4173/ \
    --only-categories=accessibility,performance \
    --chrome-flags="--headless --no-sandbox" \
    --output=json --output-path=/tmp/lh-home.json
  npx --yes lighthouse http://localhost:4173/sistemas \
    --only-categories=accessibility \
    --chrome-flags="--headless --no-sandbox" \
    --output=json --output-path=/tmp/lh-sistemas.json
  ```
  Esperado: acessibilidade 100 (ou sem novos itens de contraste/foco) e performance sem regressão relevante. Se o Lighthouse não estiver disponível no ambiente, registrar a limitação e usar o axe + DevTools como evidência alternativa.

### 7.4 `npm run check:icons`

Não há ícone novo, então a lista e o woff2 permanecem intactos. Rodar mesmo assim para garantir que o botão textual não introduziu nenhuma ligadura acidental e que o subset declarado continua cobrindo todos os usos.

## 8. Riscos Identificados

| Risco | Probabilidade | Impacto | Mitigação |
|---|---|---|---|
| Texto escuro no CTA verde parecer “fora da marca” | Média | Baixo/Médio | O verde `#1EB856` permanece; só o token de texto muda. Validar screenshots dos 3 CTAs; se a marca vetar, o plano B é `--color-whatsapp: #0f7a3d` + `--color-on-whatsapp: #ffffff` (5,42:1), também um patch de token |
| Anel de foco global ficar grosso/recortado em algum componente | Baixa | Médio | `outline-offset: 3px`; testar tab order completo; nenhum `overflow: hidden` nos ancestrais dos focáveis (carrossel usa wrapper sem overflow; FAB é fixed); não usar `box-shadow` |
| Botão Pausar/Retomar adicionar ruído visual na área dos dots | Baixa | Baixo | Botão textual discreto (outline, 12 px, 32 px de altura), `flex-wrap` no mobile, espaçamento de 16 px; screenshots 320/375/desktop |
| Regressão na máquina de autoplay (timer duplicado, retomada após pausa, pausa ignorada) | Média | Alto | Condições centralizadas em `autoPlayActive`; `startAutoPlay` sempre limpa o timer; `scheduleNext` revalida; matriz de teste hover/foco/toque/visibilidade/reduced motion/botão |
| Foco no botão Pausar impedir “Retomar” | Média | Alto | Exceção explícita do botão em `onSectionFocusIn`/`onSectionTouchStart`; testar retomada por mouse e por teclado |
| `aria-live` continuar anunciando autoplay | Baixa | Médio | `liveMessage` só é escrito em navegação manual; conferir o texto da região após 5–10 s de autoplay |
| FAB sumir enquanto focado (scroll para o topo) | Baixa | Médio | Effect de blur defensivo; axe no estado oculto e visível |
| Botão do carrossel inerte no HTML sem JS | Baixa | Baixo | Botão começa `display: none`; classe `--ready` só após hidratação; reduz motion também oculta |
| Indicador “Descubra” desaparecer em algum dispositivo móvel maior (ex.: 767 px) | Baixa | Baixo | O critério de aceite é abaixo de 768 px; 768×1024 mantém o indicador. Validar 375×667, 375×812, 320×568 e 768×1024. Se um dispositivo específico precisar do indicador, revisar o breakpoint com screenshot |
| Troca de token em `/sistemas` alterar o brilho da faixa/cards | Baixa | Baixo | `#191f31` é o container já usado no sistema; screenshot antes/depois e comparação com `FeatureCard`/`glass-panel` |
| Playwright/axe/Lighthouse não são dependências | Baixa | Baixo | Rodar de `/tmp` com `playwright-core` e usar agent-browser/DevTools; não alterar `package.json` |
| Regeneração acidental do subset de ícones | Baixa | Médio | Não adicionar ícones; `npm run check:icons` deve passar sem alterar `scripts/material-symbols-icons.txt` nem o woff2 |

## 9. Critérios de Aceitação (mapeados por issue)

### #44 — token em `/sistemas`
- [ ] Nenhuma ocorrência de `var(--color-surface-container-low)` em `src/` (o token `-lowest` continua válido e não deve ser removido).
- [ ] `.stats-strip` e `.missing-card` com background computado opaco (`rgb(25, 31, 49)`).
- [ ] Screenshot de `/sistemas` validado em 375, 768 e 1440 px.
- [ ] `npm run check` e `npm run build` passam.

### #45 — hero mobile
- [ ] `.hero__discovery` oculto em 375×667, 375×812 e 320×568; sem sobreposição com o CTA.
- [ ] Em 768×1024 e 1440×900 o indicador continua visível e sem sobreposição.
- [ ] `aria-hidden="true"` no indicador decorativo.
- [ ] `npm run check` e `npm run build` passam.

### #46 — foco visível
- [ ] Regra `:focus-visible` global em `src/lib/app.css` com 2 px `var(--color-primary)` e offset 3 px.
- [ ] Tab por header, hero, cards, carrossel, dots, botão Pausar, FAB e footer produz foco visível.
- [ ] axe/Lighthouse sem novas falhas de foco.
- [ ] `npm run check` e `npm run build` passam.

### #47 — contraste WhatsApp
- [ ] `--color-on-whatsapp` ajustado para `#062b16` (ou decisão equivalente aprovada).
- [ ] Contraste computado ≥ 4,5:1 em `CTA.svelte`, `PageCTA.svelte` e `FloatingWhatsApp.svelte` (esperado 5,89:1).
- [ ] Identidade WhatsApp preservada (fundo verde `#1EB856` mantido).
- [ ] `npm run check` e `npm run build` passam.

### #48 — FAB
- [ ] Antes do scroll: `tabindex="-1"`, `aria-hidden="true"`; Tab não alcança o FAB.
- [ ] Após >70% de scroll: `tabindex="0"`, `aria-hidden="false"`; Tab alcança e o foco é visível.
- [ ] axe sem `aria-hidden-focus`.
- [ ] `npm run check` e `npm run build` passam.

### #49 — carrossel
- [ ] Pausa em `focusin` (foco na seção, exceto o próprio botão), `touchstart` (toque na seção, exceto o botão) e `visibilitychange` (aba oculta).
- [ ] Botão Pausar/Retomar acessível, com nome que contém o texto visível, `aria-controls` e área de toque ≥ 24×24 px (32 px de altura).
- [ ] `aria-live="polite"` anuncia apenas navegação manual (dots, setas e drag); autoplay não escreve na região.
- [ ] Hover, in-view, reduced motion, teclado, drag e loop preservados.
- [ ] Nenhum Material Symbol novo; `npm run check:icons` passa.
- [ ] `npm run check` e `npm run build` passam.

### Global
- [ ] `npm run check` sem erros.
- [ ] `npm run build` gera `build/` limpo.
- [ ] `npm run check:icons` passa (lista/woff2 inalterados).
- [ ] axe e Lighthouse local sem novas violações de acessibilidade.
- [ ] Nenhuma alteração em `build/**` ou em arquivos fora do escopo.

## 10. Commit, PR e Encerramento

**Commit sugerido (Conventional Commits, < 72 caracteres):**

```
fix(a11y): corrige token, foco, contraste, FAB e autoplay
```

Corpo do commit (opcional, em português):

```
- /sistemas: troca token de superfície inexistente
- app.css: focus-visible global e texto acessível no WhatsApp
- Hero: oculta indicador decorativo em viewports baixas
- FAB: remove da tabulação quando invisível
- Testimonials: pausa explícita, foco/toque/visibilidade e aria-live manual

Closes #44
Closes #45
Closes #46
Closes #47
Closes #48
Closes #49
```

**PR:** base `main`, head `fix/a11y-batch`, título `fix: lote de acessibilidade (#44–#49)`. No corpo, usar **um `Closes` por issue, em linhas separadas** — é a forma inequívoca; o GitHub também aceita uma lista após um único keyword (`Closes #44, #45, ...`), mas repetir evita qualquer ambiguidade do parser. Incluir a matriz de verificação e os screenshots/medições de contraste. Não fazer merge automático; aguardar o HITL.

Após o merge, confirmar que as 6 issues foram fechadas; se alguma não fechar, fechar manualmente com `state=closed`, `reason=completed`.

## 11. Referências

- Issues: [#44](https://github.com/zan-ia/landpage/issues/44), [#45](https://github.com/zan-ia/landpage/issues/45), [#46](https://github.com/zan-ia/landpage/issues/46), [#47](https://github.com/zan-ia/landpage/issues/47), [#48](https://github.com/zan-ia/landpage/issues/48), [#49](https://github.com/zan-ia/landpage/issues/49)
- Template: [`.github/plans/_template.md`](./_template.md)
- Docs institucionais: [`docs/INSTITUCIONAL.md`](../../docs/INSTITUCIONAL.md)
- Instruções: [`AGENTS.md`](../../AGENTS.md), [`.opencode/instructions/skills-usage.md`](../../.opencode/instructions/skills-usage.md)
- Skills: `svelte-conventions`, `css-conventions`, `html-conventions`, `style-architecture`
- Referências externas: WCAG 2.2 — 1.4.3 (contraste), 2.2.2 (pausar/parar/ocultar), 2.4.7 (foco visível), 2.5.3 (label in name), 2.5.8 (target size); MDN `:focus-visible`; GitHub Docs — “Linking a pull request to an issue”.
