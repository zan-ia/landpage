# Plano de Implementação — Issue #51: navegação e layout mobile

**Data:** 2026-12-09
**Tipo:** melhoria
**Complexidade:** Média
**Branch:** `improve/mobile-nav-layout`

---

## 1. Resumo da Abordagem

Tornar o drawer mobile do `Header` um menu realmente modal: foco inicial no primeiro link, focus trap incluindo o botão de toggle, retorno de foco ao toggle no Escape, `aria-controls`, navegação fora da tela não tabulável e `inert` no conteúdo de fundo (main/footer/FAB) enquanto aberto. Em paralelo, centralizar a altura do header em um token `--header-height`, aplicar esse valor ao offset do layout e ao `scroll-margin-top` das âncoras, corrigir o grid `/agentes` para 1 coluna no mobile, e reservar a área do FAB com `safe-area-inset-bottom` + padding nas últimas seções/footer. O comportamento desktop e a lógica de visibilidade/tabindex do FAB da #64 permanecem intactos.

## 2. Arquivos a Modificar

| Arquivo | Ação | Justificativa |
|---------|------|---------------|
| `src/lib/app.css` | modificar | Adicionar tokens `--header-height` e `--fab-clearance`; aplicar `scroll-margin-top` global aos alvos de âncora. |
| `src/routes/+layout.svelte` | modificar | Subir o estado `menuOpen` para o layout, aplicar `inert` no wrapper de main/footer/FAB e trocar o padding fixo de 48 px pelo token do header. |
| `src/lib/components/Header.svelte` | modificar | Estado bindable, `aria-controls`, foco inicial, focus trap, retorno de foco, `inert` via layout, fechamento em resize/rota, correção de `aria-current` e visibilidade do nav fechado. |
| `src/routes/agentes/+page.svelte` | modificar | Grid `--2col` mobile-first (1 coluna no mobile, 2 no tablet) e `4col` apenas em desktop; impedir quebra do valor das métricas. |
| `src/lib/components/FloatingWhatsApp.svelte` | modificar | `bottom` com `env(safe-area-inset-bottom)` (sem alterar `isVisible`, `aria-hidden` ou `tabindex` da #64). |
| `src/lib/components/Footer.svelte` | modificar | Padding inferior mobile para o conteúdo final não ficar sob o FAB. |
| `src/lib/components/PageCTA.svelte` | modificar | Padding inferior mobile da última seção de `/agentes`, `/sistemas` e `/fabrica-midia` para liberar a zona do FAB. |

> Nenhum outro arquivo deve ser alterado. `src/routes/+error.svelte` continua funcionando porque permanece dentro do `<main>` do layout, agora com o padding do header e sem estado próprio de menu.

## 3. Padrões a Seguir

- **CSS:** tokens de `src/lib/app.css` (`--color-*`, `--spacing-*`, `--font-*`); BEM `componente__elemento--modificador`; sem `!important`; breakpoint único em 768 px e, para o grid de 4 colunas, 1024 px.
- **Svelte 5 (Runes):** `$state`, `$props`, `$bindable`, `$effect` com cleanup; nada de `export let`, `onMount`, `onDestroy` ou `$:`.
- **HTML/ARIA:** `nav` com `aria-label` já existente; `aria-controls` aponta para um `id` real; `aria-expanded` no toggle; `aria-current="page"` apenas para rotas, nunca para âncoras `/#...`; overlay decorativo com `aria-hidden="true"`.
- **Design:** manter `glass-panel`/`glass-panel-light`, paleta MD3, tipografia existente; apenas espaçamentos e comportamento mudam.
- **Acessibilidade:** foco visível global já existe (`:focus-visible`); o trap deve respeitar a ordem DOM; `inert` remove o fundo da árvore de foco/acessibilidade.

## 4. Ordem de Implementação

### Passo 1 — Tokens e offset global (`src/lib/app.css`)

No `:root`, junto ao bloco de espaçamentos:

```css
/* Layout fixo (issue #51) */
--header-height: 72px;   /* altura real do header: 16px topo + 16px base + conteúdo ~40px */
--fab-clearance: 80px;   /* FAB 56px + offset inferior 24px */
```

No `html`, manter o `scroll-behavior: smooth` e adicionar o offset de âncoras:

```css
/* Compensa o header fixo em qualquer alvo de âncora (#contato, #capacidades, #servicos) */
[id] {
	scroll-margin-top: calc(var(--header-height) + var(--spacing-md)); /* 88px */
}
```

- `--header-height: 72px` é o valor justificado: o header atual mede ~70,4 px (padding 16+16 e linha do título de 24 px × 1.6). O token fixa 72 px com `min-height` no componente.
- `scroll-margin-top` de 88 px = 72 px do header + 16 px de respiro, exatamente o valor proposto na issue.
- Não usar `scroll-padding-top` em paralelo para evitar offset duplicado.
- `[id]` cobre `#main-content`, `#contato`, `#capacidades` e `#servicos` sem CSS por componente.

### Passo 2 — Estado do menu e `inert` no layout (`src/routes/+layout.svelte`)

Script:

```svelte
<script lang="ts">
	import '$lib/app.css';
	import Header from '$lib/components/Header.svelte';
	import Footer from '$lib/components/Footer.svelte';
	import FloatingWhatsApp from '$lib/components/FloatingWhatsApp.svelte';

	let { children } = $props();
	let menuOpen = $state(false);
</script>
```

Template:

```svelte
<a href="#main-content" class="skip-link">Pular para conteúdo</a>
<Header bind:menuOpen />
<div
	class="layout__content"
	class:layout__content--menu-open={menuOpen}
	inert={menuOpen || undefined}
>
	<main id="main-content" class="layout__main">
		{@render children()}
	</main>
	<Footer />
	<FloatingWhatsApp />
</div>
```

CSS:

```css
.layout__main {
	padding-top: var(--header-height);
}

/* Enquanto o drawer está aberto, o FAB não deve pintar sobre o overlay. */
.layout__content--menu-open :global(.floating-whatsapp) {
	opacity: 0;
	pointer-events: none;
}
```

- `inert={menuOpen || undefined}` no wrapper tira `main`, `footer` e FAB da ordem de foco e da árvore de acessibilidade (o `undefined` garante a remoção do atributo quando fechado). O `Header` fica fora do wrapper, então o drawer e o toggle continuam interativos.
- `inert` não altera os atributos `tabindex`/`aria-hidden` do FAB (#64); apenas o ancestral fica inerte.
- O wrapper é um `<div>` neutro: não altera os landmarks `main`/`footer` nem o posicionamento `fixed` do FAB (o wrapper não cria containing block por `transform`/`filter`).
- O `skip-link` fica fora do wrapper e continua sendo o primeiro elemento focável; o trap impede alcançá-lo com o menu aberto.
- O padding de 48 px (`--spacing-2xl`) é substituído por `--header-height`; isso corrige o conteúdo que ficava ~23 px sob o header.

### Passo 3 — Header: foco, trap, `aria-controls` e fechamento (`src/lib/components/Header.svelte`)

#### 3.1 Estado, refs e prop bindable

```ts
import { afterNavigate } from '$app/navigation';

let { menuOpen = $bindable(false) }: { menuOpen?: boolean } = $props();

let headerEl = $state<HTMLElement>();
let navEl = $state<HTMLElement>();
let toggleEl = $state<HTMLButtonElement>();

const NAV_ID = 'primary-navigation';
```

- O estado do menu passa a ser do layout via `bind:menuOpen`; o Header continua sendo o único dono da lógica de abrir/fechar.
- Manter `scrolled`, `scrollSentinel` e o observer como estão.

#### 3.2 Funções de fechamento e trap

```ts
function closeMenu(restoreFocus = false) {
	if (!menuOpen) return;
	menuOpen = false;
	if (restoreFocus) toggleEl?.focus();
}

function getHeaderFocusables(): HTMLElement[] {
	if (!headerEl) return [];
	return Array.from(
		headerEl.querySelectorAll<HTMLElement>('a[href], button:not([disabled])')
	);
}

function onKeydown(e: KeyboardEvent) {
	if (!menuOpen) return;

	if (e.key === 'Escape') {
		e.preventDefault();
		closeMenu(true); // foco volta ao toggle
		return;
	}

	if (e.key !== 'Tab') return;

	const focusables = getHeaderFocusables();
	if (focusables.length === 0) return;

	const first = focusables[0];
	const last = focusables[focusables.length - 1];
	const active = document.activeElement as HTMLElement | null;

	// Se o foco escapou (ou está no body), devolve para o primeiro elemento.
	if (!active || !headerEl?.contains(active)) {
		e.preventDefault();
		first.focus();
		return;
	}

	if (e.shiftKey && active === first) {
		e.preventDefault();
		last.focus();
	} else if (!e.shiftKey && active === last) {
		e.preventDefault();
		first.focus();
	}
}
```

- O trap inclui **marca (`header__brand`), links do nav e o toggle** (a ordem DOM é brand → links → toggle). Isso garante que o Tab não escape para o conteúdo inerte nem para o skip link.
- O primeiro foco ao abrir é o **primeiro link da nav** (não a marca), conforme a issue.
- Escape só age quando o menu está aberto; caso contrário, é no-op (não interfere em outros handlers).

#### 3.3 Foco inicial, resize e rota

```ts
// Foco inicial: primeiro link do nav quando o drawer abre.
$effect(() => {
	if (!menuOpen || !navEl) return;
	const firstLink = navEl.querySelector<HTMLElement>('a[href]');
	firstLink?.focus();
});

// Ao cruzar para desktop, fecha o drawer e restaura o scroll lock.
$effect(() => {
	const mq = window.matchMedia('(max-width: 767px)');
	const onChange = () => {
		if (!mq.matches) closeMenu(false);
	};
	mq.addEventListener('change', onChange);
	return () => mq.removeEventListener('change', onChange);
});

// Fecha em qualquer navegação (inclusive links do header e back/forward).
afterNavigate(() => closeMenu(false));
```

- `$effect` roda após a atualização do DOM, então o nav já está com `visibility: visible` e o foco é aplicado.
- `afterNavigate` cobre navegação por clique, back/forward e troca de rota; não devolve foco porque a página mudou.
- Ao fechar por resize, não devolver foco ao toggle (ele está oculto no desktop).
- O efeito de scroll lock existente deve ser mantido, preservando o valor anterior:

```ts
$effect(() => {
	if (!menuOpen) return;
	const previous = document.body.style.overflow;
	document.body.style.overflow = 'hidden';
	return () => {
		document.body.style.overflow = previous;
	};
});
```

- Manter o fechamento por scroll (`once`) e por clique fora; o overlay chama `closeMenu(true)` (foco volta ao toggle), e o clique fora pode continuar chamando `closeMenu(false)`.
- **Não passar `closeMenu` diretamente para `addEventListener` nem para `onclick`**: com o novo parâmetro, o objeto `Event` seria interpretado como `restoreFocus` (truthy). Trocar `onclick={closeMenu}` (brand e links do nav) por `onclick={() => closeMenu(false)}` e registrar `() => closeMenu(false)` no scroll/clique fora.

#### 3.4 Markup e ARIA

```svelte
<svelte:window onkeydown={onKeydown} />

<header class="header" class:header--scrolled={scrolled} bind:this={headerEl}>
	<div class="header__inner">
		<a href={resolveHref('/')} class="header__brand" onclick={() => closeMenu(false)}>
			...
		</a>

		<nav
			id={NAV_ID}
			bind:this={navEl}
			class="header__nav"
			class:header__nav--open={menuOpen}
			aria-label="Navegação principal"
		>
			...
		</nav>

		<button
			bind:this={toggleEl}
			class="header__menu-toggle"
			onclick={(e) => { e.stopPropagation(); menuOpen = !menuOpen; }}
			aria-label={menuOpen ? 'Fechar menu' : 'Abrir menu'}
			aria-expanded={menuOpen}
			aria-controls={NAV_ID}
		>
			...
		</button>
	</div>
</header>

{#if menuOpen}
	<!-- svelte-ignore a11y_click_events_have_key_events a11y_no_static_element_interactions -->
	<div
		class="header__overlay"
		aria-hidden="true"
		onclick={() => closeMenu(true)}
	></div>
{/if}
```

- Remover o `onkeydown` do overlay: o Escape já é tratado no `svelte:window`; o overlay não é focável. A diretiva de ignore cobre o clique sem handler de teclado (a ação equivalente é o Escape global).
- `aria-controls` referencia o `nav` sempre renderizado; `aria-expanded` reflete o estado.
- `aria-current`: alterar `isActive` para âncoras nunca retornarem `true`:

```ts
function isActive(itemRef: string): boolean {
	const current = page.url.pathname;
	if (itemRef === '/') return current === base + '/' || current === base || current === '/';
	if (itemRef.startsWith('/#')) return false; // âncoras não são "page"
	return current.startsWith(base + itemRef) || current === base + itemRef;
}
```

  - `contactHref()` continua usando `isActive('/')` para decidir entre `/#contato` e WhatsApp.
  - Na home, INÍCIO continua com `aria-current="page"` e CONTATO deixa de receber `aria-current` duplicado; a classe `header__link--active` também deixa de marcar CONTATO (mudança visual intencional).
  - Não adicionar `aria-current="location"` sem rastreamento de seção por scroll; seria incorreto.

#### 3.5 Nav fora da tela não tabulável (CSS)

No bloco `@media (max-width: 767px)` do `.header__nav`:

```css
.header__nav {
	/* ...regras existentes... */
	visibility: hidden;
	transition:
		transform 0.3s cubic-bezier(0.4, 0, 0.2, 1),
		visibility 0s linear 0.3s;
}

.header__nav--open {
	visibility: visible;
	transition:
		transform 0.3s cubic-bezier(0.4, 0, 0.2, 1),
		visibility 0s;
}
```

- `visibility: hidden` remove o nav fechado da ordem de tabulação e da árvore de acessibilidade sem depender de JS.
- A transição de `visibility` com atraso preserva a animação de saída; na abertura é imediata para o foco poder entrar.
- No desktop, as regras fora do media query continuam com o nav inline; nenhuma mudança de comportamento.
- Adicionar `min-height: var(--header-height)` ao `.header` para que a altura real case com o token e o offset do layout/âncoras.

### Passo 4 — Grid de `/agentes` (`src/routes/agentes/+page.svelte`)

Alterar apenas o CSS scoped da página:

```css
.page-section__grid--2col {
	grid-template-columns: 1fr; /* mobile: 1 coluna */
}

@media (min-width: 768px) {
	/* ...regras existentes de título... */

	.page-section__grid--2col {
		grid-template-columns: repeat(2, 1fr);
	}
}

@media (min-width: 1024px) {
	.page-section__grid--4col-desktop {
		grid-template-columns: repeat(4, 1fr);
	}
}
```

- Remover `--4col-desktop` do bloco de 768 px e movê-lo para 1024 px: o resultado é 1 coluna → 2 colunas (768 px) → 4 colunas (1024 px).
- No mobile, cada métrica/card de conectividade ocupa a largura disponível (~343 px em 375 px de viewport), eliminando os cards de ~152 px.
- Adicionar `white-space: nowrap` em `.metric-card__value` (o valor + unidade é curto: `< 200 ms`, `99.9 %`, `12B +`, `SOC2`; não há risco de overflow em 1 coluna). Não aplicar `nowrap` no label, que pode quebrar naturalmente.
- Não alterar os grids equivalentes de `sistemas`/`fabrica-midia`: eles já são mobile-first com 1 coluna e 2 colunas a partir de 768 px.

### Passo 5 — FAB e folga inferior

#### 5.1 `src/lib/components/FloatingWhatsApp.svelte`

Somente CSS:

```css
.floating-whatsapp {
	/* ...regras existentes... */
	bottom: 24px; /* fallback */
	bottom: calc(24px + env(safe-area-inset-bottom, 0px));
}
```

- Não alterar `isVisible`, `aria-hidden`, `tabindex`, o sentinel ou o fallback da #62/#64.
- `env(..., 0px)` mantém o valor atual quando não há safe area (inclusive desktop e navegadores sem suporte).
- Não adicionar `viewport-fit=cover` ao `app.html` nesta issue: isso exigiria tratar safe areas do topo/laterais e ampliaria o escopo. O `env()` fica como melhoria progressiva.

#### 5.2 `src/lib/components/PageCTA.svelte` (última seção de `/agentes`, `/sistemas`, `/fabrica-midia`)

Aplicar o reforço apenas no mobile, preservando o layout desktop:

```css
@media (max-width: 767px) {
	.page-cta {
		padding-bottom: calc(80px + var(--fab-clearance) + env(safe-area-inset-bottom, 0px));
	}
}
```

#### 5.3 `src/lib/components/Footer.svelte`

Aplicar o reforço apenas no mobile, sem tocar no padding desktop existente:

```css
@media (max-width: 767px) {
	.footer {
		padding-bottom: calc(48px + var(--fab-clearance) + env(safe-area-inset-bottom, 0px));
	}
}
```

- O `--fab-clearance` de 80 px (56 px do botão + 24 px do offset) garante que o conteúdo final (CTA e links do footer) possa ficar acima da zona do FAB quando a página está no fim, em 375/390 px.
- O escopo `max-width: 767px` mantém o desktop pixel-perfect; o problema reportado na issue é mobile.
- Não mover o FAB nem usar `position: absolute`; a posição fixa e a semântica de foco permanecem as da #64.

### Passo 6 — Verificação final

1. `npm run check`
2. `npm run build`
3. Testes de navegador nos viewports e cenários da seção 7.

## 5. Riscos Identificados

| Risco | Probabilidade | Mitigação |
|-------|---------------|-----------|
| Focus trap com link externo (CONTATO → WhatsApp em rotas internas), `target="_blank"` ou navegação por back/forward deixar o foco preso/escapar | média | Trap recalculado a cada Tab a partir do DOM do header; `afterNavigate` fecha em qualquer navegação; testar CONTATO em `/sistemas`, Escape e back/forward. |
| `inert` sem suporte em navegador antigo (Safari < 15.5, Firefox < 112) | baixa | O nav fechado usa `visibility: hidden` (não tabulável) e o trap por Tab impede o fundo; overlay cobre o conteúdo. Documentar suporte baseline; não adicionar polyfill. |
| Altura do header divergir do token (fonte carregando, zoom de texto, conteúdo maior) | média | `min-height: var(--header-height)` no `.header`; medir `getBoundingClientRect().height` no navegador e testar 200% de zoom; se necessário, ajustar apenas o token. |
| Âncoras ainda caírem sob o header por causa de navegação SPA/timing do SvelteKit | baixa | `scroll-margin-top` de 88 px em `[id]`; testar carga direta (`/agentes#capacidades`) e navegação client-side; o `scroll-behavior: smooth` já existe. |
| Padding extra de FAB/CTA/footer gerar whitespace excessivo ou regressão visual | média | Comparar screenshots em 375×667 e 1440×900; o padding é deliberado para a zona do FAB; reduzir apenas se o conteúdo ainda estiver protegido. |
| `bind:menuOpen` quebrar o Header se reutilizado em outro lugar | baixa | Header só é usado em `+layout.svelte`; o valor default `false` mantém o componente funcional isoladamente. |
| Wrapper `inert` alterar stacking/containing block do FAB fixo | baixa | O wrapper não tem `transform`/`filter`/`perspective`; verificar posição do FAB em `/agentes` e `/sistemas` após a mudança. |
| `visibility` com transição atrasar o foco na abertura ou deixar links tabuláveis nos 300 ms de fechamento | baixa | `visibility 0s` na abertura e foco no primeiro link via `$effect` após o DOM; no fechamento o foco já foi movido ao toggle. |
| Scroll lock com `overflow: hidden` não funcionar no iOS Safari | baixa | Comportamento pré-existente; testar em emulação iOS se disponível e documentar como limitação, sem introduzir `position: fixed` nesta issue. |
| `aria-current` deixar de destacar CONTATO na home | baixa | Mudança intencional para eliminar duplicidade; validar que INÍCIO continua ativo e que nenhuma âncora recebe `aria-current="page"`. |

## 6. Critérios de Aceitação

Mapeados diretamente da issue #51:

- [ ] **Menu operável por teclado; foco não escapa:** ao abrir, foco vai para o primeiro link; Tab/Shift+Tab ciclam brand → links → toggle; Escape fecha e devolve o foco ao toggle; nav fechado no mobile não é tabulável; `main`, footer e FAB ficam `inert` enquanto aberto.
- [ ] **`/agentes` sem overflow em 375 px:** grid de 1 coluna no mobile e 2 colunas em ≥768 px; valores das métricas sem quebra; `document.documentElement.scrollWidth <= window.innerWidth`.
- [ ] **Conteúdo não fica sob o header; âncoras corretas:** `--header-height` aplicado ao padding do layout; `#contato`, `#capacidades` e `#servicos` pousam abaixo do header (offset de 88 px) em carga direta e navegação SPA.
- [ ] **FAB não cobre conteúdo:** `safe-area-inset-bottom` aplicado; CTA final e footer de `/agentes` e `/sistemas` ficam acima da zona do FAB ao rolar até o fim; FAB mantém `tabindex`/`aria-hidden` da #64.
- [ ] **Desktop inalterado:** nav inline, toggle oculto, sem trap; redimensionar de mobile com menu aberto fecha o menu e restaura o scroll.
- [ ] **`aria-current` sem duplicidade:** INÍCIO ativo na home; CONTATO (âncora) sem `aria-current="page"`.
- [ ] `npm run check` passa sem erros.
- [ ] `npm run build` gera build limpo.

## 7. Verificação no Navegador

Executar com `npm run dev` e Playwright (skill `playwright-cli` ou `npx playwright` efêmero; não adicionar dependência ao `package.json`) nos viewports **375×667, 390×844, 768×1024 e 1440×900**.

1. **Drawer mobile (375×667 e 390×844):** abrir o menu; conferir `document.activeElement` = primeiro link; percorrer todos os links e o toggle com Tab; Shift+Tab no primeiro e Tab no último devem ciclar; tentar alcançar links do CTA/footer (não deve ser possível); Escape deve fechar, devolver foco ao toggle e zerar `document.body.style.overflow`.
2. **Fundo inerte:** com menu aberto, verificar `document.querySelector('#main-content').closest('[inert]') !== null` e que footer/FAB também estão no wrapper; axe/`agent-browser_a11y` não deve reportar foco em conteúdo de fundo.
3. **Menu fechado:** no mobile, a partir do toggle, Tab não deve entrar nos links ocultos; no desktop, os links devem ser tabuláveis normalmente.
4. **Resize:** abrir o menu em 375 px e redimensionar para 1024/1440 px; menu deve fechar, scroll lock deve ser liberado e o nav deve voltar ao modo inline.
5. **Âncoras:** abrir `/`, `/agentes#capacidades`, `/fabrica-midia#servicos` e `/#contato`; medir `getBoundingClientRect().top` do alvo ≥ 88 px (ou ≥ header + 16 px); testar também clique em link de âncora a partir de outra rota.
6. **Grid:** em `/agentes`, `getComputedStyle(grid).gridTemplateColumns` deve ter 1 coluna em 375, 2 em 768 e 4 em 1440 (para `--4col-desktop`); nenhum card de 152 px; verificar overflow horizontal.
7. **FAB:** rolar até o fim de `/agentes` e `/sistemas` em 375×667 e 390×844; comparar bounding boxes do FAB com o botão do CTA e os links do footer (sem interseção); conferir `aria-hidden`/`tabindex` do FAB quando visível/oculto e que, com menu aberto, ele não recebe foco nem clique.
8. **Regressão:** home em 1440×900 e mobile; `+error.svelte` (404) deve continuar centralizado e sem conteúdo sob o header; sem erros no console; `npm run check` e `npm run build` limpos.
9. **Axe (se disponível):** rodar auditoria na home e com o drawer aberto; não deve haver violação séria relacionada a foco, ARIA ou região inerte.

## 8. Fora do Escopo

- Issues #41, #54, #56 (itens remanescentes), #60 e #65.
- Alterações de conteúdo, dados (`site.json`, `agentes.json`), SEO ou design system além dos tokens citados.
- Refatorar os grids de `sistemas`/`fabrica-midia` (já são mobile-first) ou o `CTA` da home (não citado na issue).
- Alterar a lógica de visibilidade, `aria-hidden` ou `tabindex` do `FloatingWhatsApp` da #64; a única mudança é `bottom` com safe area.
- Adicionar dependências, polyfills de `inert`, Playwright ao projeto ou `viewport-fit=cover`.
- Alterar `src/routes/+error.svelte`, `ScrollAnimation.svelte` ou qualquer arquivo fora da tabela da seção 2.
- Editar `build/` (gerado) ou arquivos de harness/CI.

## 9. Referências

- Issue: [#51](https://github.com/zan-ia/landpage/issues/51) — `improve: navegação e layout mobile — focus trap, /agentes 2 colunas, header offset, scroll-margin e FAB overlap`
- PR: incluir `Closes #51` no corpo para fechamento automático no merge.
- Docs: [`docs/INSTITUCIONAL.md`](../../docs/INSTITUCIONAL.md)
- Componentes: [`Header.svelte`](../../src/lib/components/Header.svelte), [`FloatingWhatsApp.svelte`](../../src/lib/components/FloatingWhatsApp.svelte), [`Footer.svelte`](../../src/lib/components/Footer.svelte), [`PageCTA.svelte`](../../src/lib/components/PageCTA.svelte)
- Layout e página: [`+layout.svelte`](../../src/routes/+layout.svelte), [`agentes/+page.svelte`](../../src/routes/agentes/+page.svelte)
- Tokens/utilitários: [`app.css`](../../src/lib/app.css)
- Skills: `svelte-conventions`, `css-conventions`, `html-conventions`, `style-architecture`
- Issue relacionada: #64 (semântica de foco/tabindex do FAB), #62 (guardas de IntersectionObserver), #67 (estado atual do repositório)
