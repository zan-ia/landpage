# Plano de Implementação — Issue #53: improve: performance restante — assets órfãos, carrossel DOM/blur, rAF/scroll, cache e fontes

**Data:** 2026-12-09
**Tipo:** melhoria
**Complexidade:** Média
**Branch:** `improve/perf-leftovers`
**Issue:** [#53](https://github.com/zan-ia/landpage/issues/53)

---

## 1. Resumo da Abordagem

Remover os assets órfãos publicados (≈1,58 MB, incluindo `logo.png`) e atacar o custo de composição do carrossel removendo o `backdrop-filter` por card (18 camadas → 0), mantendo os 3 blocos e toda a lógica de loop infinito. Trocar o autoplay de `requestAnimationFrame` perpétuo por `setTimeout` recursivo, agrupar o handler de scroll em um único rAF e eliminar o read-after-write no `pointermove`; por fim, substituir os listeners de scroll de `Header` e `FloatingWhatsApp` por sentinelas de `IntersectionObserver` (P2-10).

O item de cache **não é resolvível no GitHub Pages** (headers fixos de `max-age=600`, sem headers customizados). Esta PR documenta a limitação, registra a evidência e deixa a issue aberta com follow-up de infraestrutura. As fontes self-hosted do #59 permanecem intocadas.

---

## 2. Contexto Verificado (2026-12-09)

| Verificação | Resultado |
|---|---|
| Branch atual | `improve/perf-leftovers` (criada de `main`, working tree limpo) |
| Build atual | **2.279.036 B (~2,17 MiB)** em `build/` |
| `static/` atual | **1.986.578 B** |
| Cards no DOM | **18** (`displayBlock` = 6 itens × `tripleBlock` = 3 blocos) |
| `Testimonials` — blur | `backdrop-filter: blur(24px)` em cada um dos 18 cards + `contain: layout style paint` |
| `Testimonials` — autoplay | rAF perpétuo a 60 fps apenas para checar intervalo de 4 s |
| `Testimonials` — scroll | `onscroll` lê `scrollLeft` sem throttle; `pointermove` escreve e lê `scrollLeft` na sequência (layout thrash) |
| `Header` / `FloatingWhatsApp` | Um listener de `scroll` global cada (`Header` sem `passive`; FAB com `passive`) |
| Headers live | `cache-control: max-age=600` em HTML, `_app/immutable/assets/*.css` e `assets/images/*.avif`; `etag`/`last-modified` presentes |
| Fontes (#59) | 4 woff2 locais; zero requests a `fonts.googleapis.com`/`fonts.gstatic.com` — **não alterar** |
| Referências órfãs | `git grep` = **0** referências runtime para os 7 arquivos listados (prova na §4.1) |

### 2.1 Escopo desta PR

1. **Assets órfãos** — remover 6 arquivos de `static/` + 1 de `src/lib/assets/`.
2. **Carrossel** — remover o blur por card; manter 3 blocos; **não** adicionar `content-visibility`.
3. **rAF/scroll** — `setTimeout` no autoplay, rAF-throttle no scroll, `pointermove` sem leitura síncrona; remover promoção `will-change` dos 18 cards.
4. **Cache** — documentar a limitação do GitHub Pages; follow-up de infra; `Refs #53`.

**Fora de escopo:** #41 (SEO), #43 (ScrollAnimation), #44–#49 (a11y/UX), #50 (design system), #54 (refactor), #55 (CI), self-hosting de fontes (concluído no #59).

---

## 3. Arquivos a Modificar / Remover

| Arquivo | Ação | Justificativa |
|---|---|---|
| `static/assets/images/logo.png` | **DELETAR** | 1.475.317 B; zero referências runtime |
| `static/assets/images/hero-bg.webp` | **DELETAR** | 18.648 B; zero referências runtime |
| `static/assets/images/zania-landing-page-code.html` | **DELETAR** | 28.809 B; protótipo legado (Tailwind CDN/Google Fonts), zero referências |
| `static/assets/images/zania-landing-page-screenshot.png` | **DELETAR** | 17.645 B; zero referências |
| `static/assets/images/zania.favicon.ico` | **DELETAR** | 26.835 B; variante não referenciada (hash diferente do ícone usado) |
| `static/favicon.ico` | **DELETAR** | 9.257 B; **byte-idêntico** a `zania.logo.ico` (mesmo SHA-256), que é o referenciado em `app.html` |
| `src/lib/assets/favicon.svg` | **DELETAR** | 1.569 B; asset default do SvelteKit, sem import |
| `src/lib/components/Testimonials.svelte` | **MODIFICAR** | Blur por card, autoplay `setTimeout`, rAF no scroll, `pointermove` sem read-after-write, remoção de `will-change` e código morto |
| `src/lib/components/Header.svelte` | **MODIFICAR** | Trocar listener de `scroll` por sentinela `IntersectionObserver` (P2-10) |
| `src/lib/components/FloatingWhatsApp.svelte` | **MODIFICAR** | Trocar listener de `scroll` por sentinela `IntersectionObserver` (P2-10) |
| `.github/plans/issue-53-perf-leftovers.md` | **CRIAR** | Este plano (única escrita desta fase) |

### 3.1 Não modificar

| Arquivo / área | Motivo |
|---|---|
| `src/lib/app.css` (`@font-face`, `--font-*`, `.glass-panel`) | Fontes concluídas no #59; `.glass-panel` continua sendo o padrão global |
| `src/app.html` (comentário de fontes, preload do hero, favicon) | Fontes concluídas no #59; o favicon referenciado (`zania.logo.ico`) é mantido |
| `static/assets/fonts/*.woff2` | Concluído no #59 — não tocar |
| `static/assets/images/cover-*`, `authority-circuit.webp`, `zania.logo.ico` | Em uso — manter |
| `build/**` | Saída gerada; nunca editar |
| `.github/ISSUES.md` | Documento histórico; menções a assets antigos não são runtime (opcional atualizar depois) |

---

## 4. Item 1 — Assets Órfãos

### 4.1 Prova de zero referências (executada antes do plano)

```bash
for f in static/assets/images/logo.png \
         static/assets/images/hero-bg.webp \
         static/assets/images/zania-landing-page-code.html \
         static/assets/images/zania-landing-page-screenshot.png \
         static/assets/images/zania.favicon.ico \
         static/favicon.ico \
         src/lib/assets/favicon.svg; do
  n=$(git grep -l -F "$(basename "$f")" -- \
        src svelte.config.js vite.config.ts package.json static/robots.txt .github/workflows \
        ':!*.md' 2>/dev/null | wc -l)
  echo "$n refs  $f"
done
```

Resultado verificado:

```
0 refs  static/assets/images/logo.png
0 refs  static/assets/images/hero-bg.webp
0 refs  static/assets/images/zania-landing-page-code.html
0 refs  static/assets/images/zania-landing-page-screenshot.png
0 refs  static/assets/images/zania.favicon.ico
0 refs  static/favicon.ico
0 refs  src/lib/assets/favicon.svg
```

Comandos de conferência pós-remoção (devem falhar / sair 1):

```bash
git grep -n -E 'logo\.png|hero-bg\.webp|zania-landing-page|zania\.favicon|favicon\.svg' -- \
  src static svelte.config.js vite.config.ts package.json .github/workflows ':!*.md'
test ! -e static/assets/images/logo.png
test ! -e static/assets/images/hero-bg.webp
```

> `zania.logo.ico` **não** entra em nenhum padrão acima. `app.html:19` continua apontando para `%sveltekit.assets%/assets/images/zania.logo.ico`.

### 4.2 Remoções exatas e ganho

| Arquivo removido | Bytes | Natureza |
|---|---:|---|
| `static/assets/images/logo.png` | 1.475.317 | Logo antigo sem uso |
| `static/assets/images/hero-bg.webp` | 18.648 | Fundo antigo substituído por `cover-*` |
| `static/assets/images/zania-landing-page-code.html` | 28.809 | Protótipo Tailwind legado |
| `static/assets/images/zania-landing-page-screenshot.png` | 17.645 | Screenshot do protótipo |
| `static/assets/images/zania.favicon.ico` | 26.835 | Variante de favicon |
| `static/favicon.ico` | 9.257 | Duplicata byte-idêntica de `zania.logo.ico` |
| `src/lib/assets/favicon.svg` | 1.569 | Asset default sem import (não vai para `build/`) |
| **Total** | **1.578.080** | **1.576.511 B saem do build** (o SVG não é copiado) |

### 4.3 Contagem de build esperada

```
build atual:        2.279.036 B
build pós-remoção:    702.525 B  (~686 KiB) — estimativa sobre o build atual
margem para 1 MB:     346.051 B
```

> Após `npm run build`, o total pode variar alguns KB por causa dos hashes/conteúdo dos chunks; o gate é `< 1.048.576 B`.

Cálculo: `2.279.036 − 1.475.317 − 18.648 − 28.809 − 17.645 − 26.835 − 9.257 = 702.525`.

Comando de verificação (falha se ≥ 1 MB):

```bash
find build -type f -printf '%s\n' | awk '{s+=$1} END {
  printf "%d bytes (%.0f KiB)\n", s, s/1024;
  exit !(s < 1048576)
}'
```

### 4.4 Decisão sobre favicons

- **Manter:** `static/assets/images/zania.logo.ico` (9.257 B, SHA-256 `f4c2d92e…`), referenciado por `src/app.html:19`.
- **Remover:** `static/favicon.ico` (mesmo SHA-256) e `zania.favicon.ico` (variante diferente).
- **Trade-off:** requisições diretas a `https://www.zan.ia.br/favicon.ico` passarão a retornar 404. Navegadores que renderizam a página usam o `<link rel="icon">` absoluto e **não** fazem essa requisição; crawlers/ferramentas antigas podem fazer. O custo é 9 KB e um 404 cosmético.
- **Mitigação:** se o owner quiser preservar o fallback raiz, manter `static/favicon.ico` (9.257 B, mesmos bytes) e registrar no PR; o ganho de build continua > 1,57 MB. **Decisão padrão deste plano: remover**, mantendo apenas uma fonte de favicon (a referenciada).

### 4.5 Nota de segurança

`zania-landing-page-code.html` é servido publicamente em `/assets/images/…` e carrega Tailwind CDN + Google Fonts. Removê-lo elimina uma superfície legada não intencional (não é linkada em nenhum lugar).

---

## 5. Item 2 — Carrossel: DOM e Blur

### 5.1 Comparação das duas alternativas

| Critério | 3 → 2 blocos (12 cards) | Manter 3 blocos + remover blur (18 cards) |
|---|---|---|
| DOM | 18 → 12 cards (≈250 → ≈170 nós, −33%) | 18 → 18 cards (sem mudança) |
| Camadas de composição | 12 `backdrop-filter` | **0 `backdrop-filter`** |
| Lógica de loop | Precisa ser reescrita (init, `goToReal`, `scrollHandler`, `finishDrag`) | **Intocada** |
| Risco de regressão funcional | **Alto** (drag, momentum, dots, autoplay, mobile) | **Baixo** |
| Risco visual | Baixo (idêntico) | Baixo/médio (blur removido) |
| Ganho medido pelo audit | −~130 ms Style & Layout (one-time) | Remove custo recorrente de composição/paint no scroll |

### 5.2 Por que 2 blocos foi rejeitado (matemática de alcance)

Com 2 blocos, o bloco do meio não tem conteúdo de “folga” suficiente para alinhar o último card à esquerda:

- **Mobile 390 px:** card `min(350px, 80vw)` = 312 px; `step` = 336 px. 12 cards + gaps + padding = 4.040 px; `clientWidth` do carrossel = 358 px → `max scrollLeft` = 3.682 px. O último card do bloco do meio começa em `16 + 11×336` = **3.712 px** → **30 px além do alcance**.
- **Desktop 1440 px:** card 450 px; `step` = 474 px. 12 cards = 5.696 px; `clientWidth` = 1.408 px → `max scrollLeft` = 4.288 px. O último card do bloco do meio começa em `16 + 11×474` = **5.230 px** → **~942 px além do alcance**.

O terceiro bloco existe justamente para fornecer essa folga. Para usar 2 blocos seria necessário: (a) mudar a base dos alvos de `goToReal` para o bloco 1, (b) normalizar a posição após cada settle, (c) tratar o “prev” do índice 0 com um salto instantâneo + scroll curto, (d) adicionar padding/folga à direita, e (e) revalidar drag/momentum/snap em mobile. É uma reescrita do núcleo do carrossel — **não é uma mudança de boundary**. Fica como follow-up separado, se ainda houver necessidade de reduzir DOM.

### 5.3 Mudança escolhida: remover o blur por card

**DOM:** permanece **18 cards** (3 blocos × 6). Não há mudança em `displayBlock`/`tripleBlock`.

**CSS atual (`Testimonials.svelte`, `.testimonial__card`):**

```css
background: rgba(255, 255, 255, 0.03);
backdrop-filter: blur(24px);
-webkit-backdrop-filter: blur(24px);
```

**Novo CSS:**

```css
background: rgba(255, 255, 255, 0.03);
/* 18 cards no carrossel: cada backdrop-filter cria uma camada de composição
   durante o scroll. O fundo atrás do carrossel é uniforme (dark surface),
   então o blur não agrega — o vidro é definido por borda + transparência. */
backdrop-filter: none;
-webkit-backdrop-filter: none;
```

- O `.glass-panel` global continua na markup, mas seu `blur(12px)` é sobrescrito pelo seletor scoped (`.testimonial__card.svelte-…` tem especificidade maior). O comentário documenta a exceção.
- **Ganho:** 18 camadas de `backdrop-filter` → 0; elimina a leitura do backdrop e o blur por card a cada frame de scroll.
- **Risco visual:** baixo/médio. Atrás do carrossel há apenas `--color-surface-container-lowest` e glows distantes; o blur de 24 px sobre um fundo quase uniforme é praticamente imperceptível. **Validação obrigatória:** screenshot before/after em 390 px e 1440 px.
- **Fallback (1 linha):** se a definição do card piorar, trocar `none` por `blur(12px)` (herda o padrão do `.glass-panel`) ou elevar o fundo para `rgba(255, 255, 255, 0.05)`. Não fazer os dois sem reavaliar.

### 5.4 `content-visibility`: não adicionar

`content-visibility: auto` implica **size containment** e pula layout de conteúdo fora da tela. No carrossel isso quebra:

- `carouselEl.clientWidth` e `firstCard.offsetWidth` podem ser 0/incorretos enquanto a seção está pulada;
- `ResizeObserver`/`initDone` podem inicializar `step`/`scrollLeft` errados;
- `scroll-snap`, loop infinito e posição inicial dependem de medidas reais;
- possível CLS quando a seção entra na tela.

Não adicionar nesta PR. Se desejado no futuro, aplicar apenas em seções estáticas (Solutions/Differential) com `contain-intrinsic-size` e testes dedicados (#43 é o lugar natural).

### 5.5 Remoção de `will-change` (bônus de baixo risco)

Durante o drag, o código promove os 18 cards com `will-change: transform` — mas os cards não sofrem transform durante o drag (quem rola é o container). Isso cria 18 camadas de GPU e 36 escritas de estilo por interação. Remover os dois blocos:

```js
// remover de onPointerDown
carouselEl.querySelectorAll('.testimonial__card').forEach(card => {
	(card as HTMLElement).style.willChange = 'transform';
});
```

```js
// remover de finishDrag
carouselEl.querySelectorAll('.testimonial__card').forEach(card => {
	(card as HTMLElement).style.willChange = '';
});
```

O comentário `/* will-change aplicado via JS somente durante drag */` no CSS também sai. A transição de `box-shadow` no hover continua igual.

---

## 6. Item 3 — Autoplay, Scroll e `pointermove`

### 6.1 Autoplay: rAF perpétuo → `setTimeout` recursivo

**Problema:** o rAF roda a 60 fps só para comparar `now - lastTime >= 4000`; mantém o main thread acordado e gera frames mesmo sem mudança visual.

**Novo estado (substituir `animationFrameId`):**

```ts
const AUTOPLAY_INTERVAL = 4000;
let autoPlayTimer: ReturnType<typeof setTimeout> | undefined;
```

**Novas funções:**

```ts
function startAutoPlay() {
	if (prefersReducedMotion) return;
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

function stopAutoPlay() {
	if (autoPlayTimer) {
		clearTimeout(autoPlayTimer);
		autoPlayTimer = undefined;
	}
}
```

**Semântica preservada:**

- pausa no hover (`onSectionEnter` → `stopAutoPlay`);
- retomada ao sair, se `isInViewport` e sem `prefers-reduced-motion`;
- para fora do viewport (IO da seção);
- após navegação por teclado, `autoPlayActive = false` continua impedindo o próximo tick (o guard dentro do callback é mantido);
- retomada após drag só com `!isHovering && autoPlayActive` (inalterado);
- `prefers-reduced-motion` não agenda nada.

**Cuidado:** sempre `stopAutoPlay()` antes de agendar; nunca manter dois timers. O cleanup do `$effect` já chama `stopAutoPlay()`.

### 6.2 Scroll: rAF-throttle

Hoje `onscroll` lê `scrollLeft` e faz boundary detection em cada evento. Passa a agendar no máximo 1 frame:

```ts
let scrollFrameId: number | undefined;

function onCarouselScroll() {
	if (scrollFrameId !== undefined) return;
	scrollFrameId = requestAnimationFrame(processScroll);
}

function processScroll() {
	scrollFrameId = undefined;
	if (!carouselEl || isDragging || isJumping) return;

	const currentScroll = carouselEl.scrollLeft; // única leitura do frame
	scrollLeft = currentScroll;

	const blockWidth = blockLen * step;
	if (!blockWidth) return;

	// Block 1 → Block 2 (inalterado)
	if (currentScroll < blockWidth) {
		// ... mesmo corpo atual ...
	}
	// Block 3 → Block 2 (inalterado)
	else if (currentScroll >= 2 * blockWidth) {
		// ... mesmo corpo atual ...
	}
}
```

- A lógica de boundary (3 blocos) **não muda**.
- A escrita de `scrollLeft` nos saltos continua após a leitura — sem read-after-write.
- Markup: `onscroll={onCarouselScroll}`.
- Cleanup: `cancelAnimationFrame(scrollFrameId)` se definido.

### 6.3 `pointermove`: eliminar leitura síncrona

**Problema:** `carouselEl.scrollLeft = …` seguido de `scrollLeft = carouselEl.scrollLeft` força layout síncrono a cada movimento.

**Solução:** guardar o limite no `pointerdown` e usar o valor calculado no `pointermove`.

```ts
let scrollLeftMax = 0;

function onPointerDown(e: PointerEvent) {
	if (!carouselEl || e.button !== 0) return;
	isDragging = true;
	startX = e.clientX;
	scrollLeftStart = carouselEl.scrollLeft;
	scrollLeftMax = carouselEl.scrollWidth - carouselEl.clientWidth;
	lastMoveX = e.clientX;
	lastMoveTime = performance.now();
	carouselEl.setPointerCapture(e.pointerId);
	carouselEl.style.cursor = 'grabbing';
	carouselEl.style.userSelect = 'none';
	stopAutoPlay();
}

function onPointerMove(e: PointerEvent) {
	if (!isDragging || !carouselEl) return;
	e.preventDefault();
	const dx = startX - e.clientX;
	const nextScroll = Math.min(Math.max(0, scrollLeftStart - dx), scrollLeftMax);
	carouselEl.scrollLeft = nextScroll;
	scrollLeft = nextScroll;
	lastMoveX = e.clientX;
	lastMoveTime = performance.now();
}
```

- `finishDrag` continua lendo `scrollLeft` **uma vez** para calcular o snap (não há escrita antes no mesmo task).
- `scrollLeftMax` é recalculado a cada novo drag; resize durante o drag é raro.
- O clamp evita que o estado `scrollLeft` (usado pelos dots) fique fora dos limites.

### 6.4 Estado e cleanup

Substituições no bloco de estado não reativo:

```ts
// remover
let momentumFrame: number | undefined;
let animationFrameId: number | undefined;

// adicionar
let autoPlayTimer: ReturnType<typeof setTimeout> | undefined;
let scrollFrameId: number | undefined;
let scrollLeftMax = 0;
```

`momentumFrame` é **código morto** (declarado e cancelado, mas nunca atribuído). Remover as duas referências (`onPointerDown` e cleanup).

Cleanup final:

```ts
$effect(() => {
	return () => {
		stopAutoPlay();
		if (scrollFrameId !== undefined) cancelAnimationFrame(scrollFrameId);
		if (jumpFallbackTimer) clearTimeout(jumpFallbackTimer);
	};
});
```

### 6.5 Listeners de `Header` e `FloatingWhatsApp` (P2-10) — incluir

Ambos são triviais, mas rodam a cada evento de scroll. Sentinelas de `IntersectionObserver` eliminam os listeners globais.

#### Header (threshold exato de 20 px)

Remover `handleScroll` e o `$effect` que adiciona `window.addEventListener('scroll', handleScroll)`.

Adicionar estado + observer:

```ts
let scrollSentinel = $state<HTMLElement>();

$effect(() => {
	if (!scrollSentinel) return;
	const observer = new IntersectionObserver(
		([entry]) => {
			scrolled = !entry.isIntersecting;
		},
		{ threshold: 0 }
	);
	observer.observe(scrollSentinel);
	return () => observer.disconnect();
});
```

Markup (antes de `<header>`):

```svelte
<div class="header__scroll-sentinel" bind:this={scrollSentinel} aria-hidden="true"></div>
```

CSS:

```css
.header__scroll-sentinel {
	position: absolute;
	top: 0;
	left: 0;
	width: 1px;
	height: 21px; /* sai da viewport em scrollY > 20px */
	pointer-events: none;
}
```

- Equivale a `window.scrollY > 20` com tolerância de 1 px (subpixel).
- `position: absolute` no topo do documento (não há ancestral posicionado no layout).
- O listener condicional de fechamento do menu (`menuOpen`) permanece.

#### FloatingWhatsApp (threshold de 70% do viewport)

Remover o `$effect` com `handleScroll` e o listener.

Adicionar estado + observer:

```ts
let visibilitySentinel = $state<HTMLElement>();

$effect(() => {
	if (!visibilitySentinel) return;
	const observer = new IntersectionObserver(
		([entry]) => {
			isVisible = !entry.isIntersecting;
		},
		{ threshold: 0 }
	);
	observer.observe(visibilitySentinel);
	return () => observer.disconnect();
});
```

Markup (antes do `<a>`):

```svelte
<div class="floating-whatsapp__sentinel" bind:this={visibilitySentinel} aria-hidden="true"></div>
```

CSS:

```css
.floating-whatsapp__sentinel {
	position: absolute;
	top: 70vh;
	top: 70dvh; /* acompanha a URL bar no mobile; 70vh é fallback */
	left: 0;
	width: 1px;
	height: 1px;
	pointer-events: none;
}
```

- Equivale a `window.scrollY > window.innerHeight * 0.7`: o sentinela fica oculto no topo e cruza a borda superior após 70% do viewport.
- `dvh` evita a diferença entre `100vh` (large viewport) e `innerHeight` no mobile; se o threshold divergir > 5% em QA mobile, reverter **apenas** este componente para o listener passivo original (sem risco funcional).
- Verificar nas 4 rotas prerenderizadas (`/`, `/sistemas`, `/agentes`, `/fabrica-midia`).

---

## 7. Item 4 — Cache: o que é possível no GitHub Pages

### 7.1 Evidência live (2026-12-09)

```bash
curl -sI https://www.zan.ia.br/ | grep -iE 'cache-control|etag|last-modified'
# cache-control: max-age=600
# etag: "6b199847-871e"
# last-modified: Wed, 09 Dec 2026 18:04:55 GMT

curl -sI https://www.zan.ia.br/_app/immutable/assets/0.BawUrdq8.css | grep -i cache-control
# cache-control: max-age=600

curl -sI https://www.zan.ia.br/assets/images/cover-768.avif | grep -i cache-control
# cache-control: max-age=600
```

GitHub Pages (Fastly) aplica `max-age=600` a **todos** os arquivos, inclusive `_app/immutable/*` com hash. **Não há suporte a headers customizados** (`_headers`, `netlify.toml`, `vercel.json` são ignorados; `_headers` em `static/` só seria copiado para o build sem efeito).

### 7.2 Opções avaliadas

| Opção | O que resolve | Custo / risco | Nesta PR? |
|---|---|---|---|
| **Cloudflare proxy** + Cache Rules | Browser TTL longo/`immutable` para `/_app/immutable/*` e `/assets/*`; HTML curto | Mudança de DNS/SSL (Full), risco de loop de redirect, conta Cloudflare | ❌ Infra |
| **Cloudflare Pages / Netlify / Vercel** | Headers nativos (`_headers`/`netlify.toml`/`vercel.json`) | Migração de deploy/DNS, muda workflow (conflita com #55) | ❌ Infra |
| **Aceitar `max-age=600`** | Nada muda; repeat views em <10 min são cache hit; após 10 min há revalidação por `ETag` (304 barato); HTML propaga rápido | Revalidação periódica; sem `immutable` | ✅ Documentar |
| **Service worker / Cache API** | Cache runtime de longa duração | Complexidade, versionamento, risco de stale deploy, sem infra de SW | ❌ Fora de escopo |
| **`<meta http-equiv="cache-control">`** | Nada (browsers ignoram para HTTP cache) | — | ❌ Não usar |

### 7.3 Decisão

- **Nenhum código desta PR altera headers** — isso é impossível no GitHub Pages.
- Documentar a limitação no PR e na issue, com a evidência do `curl`.
- Criar **issue de follow-up** (`infra: cache de longa duração para assets — GitHub Pages limita a 600s`) propondo Cloudflare proxy ou migração de host; a decisão depende de DNS/conta, fora do repo.
- **Não** adicionar `static/_headers` (seria copiado ao build e ignorado, criando falsa impressão de configuração).

### 7.4 `Refs #53` vs `Closes #53`

**Decisão padrão: `Refs #53`** (não fechar automaticamente).

Motivo: o critério “headers de cache longos para `_app/immutable`/`assets`” **não é atendido** no GitHub Pages; fechar a issue sinalizaria conclusão falsa. A issue permanece aberta até:

1. o owner aceitar explicitamente os 600 s como limitação aceita (HITL do PR), **ou**
2. a migração de infraestrutura ser concluída.

Se o owner aprovar o aceite no HITL, o orquestrador pode trocar para `Closes #53` antes do merge e linkar o follow-up. Caso contrário, manter `Refs #53` e mergear com a issue aberta.

> Exceção consciente à convenção padrão de `Closes #N`: o critério de cache não foi resolvido, apenas documentado. Não usar `Closes #53` por padrão nesta PR.

---

## 8. Ordem de Implementação

1. **Assets** — deletar os 7 arquivos da §4.2; rodar o `git grep` de prova.
2. **Testimonials (CSS)** — remover `backdrop-filter` (24 px → `none`), remover o comentário de `will-change` do CSS.
3. **Testimonials (JS)** — `setTimeout` no autoplay, `onCarouselScroll`/`processScroll`, `pointermove` com clamp, remoção de `will-change`, `momentumFrame`, `animationFrameId`; atualizar `onscroll` e cleanup.
4. **Header** — sentinela IO de 21 px; remover `handleScroll`/listener.
5. **FloatingWhatsApp** — sentinela IO de 70 dvh; remover listener.
6. **`npm run check`** — 0 erros.
7. **`npm run build`** — build limpo; conferir tamanho, DOM e ausência dos órfãos.
8. **Preview + QA** — comportamento do carrossel, reduced motion, thresholds de header/FAB, screenshots 390/1440, Lighthouse local mobile (LCP/CLS/TBT).
9. **Cache** — registrar evidência no PR; abrir issue de follow-up.
10. **PR** — corpo com resumo, evidências, `Refs #53` e link do follow-up.

---

## 9. Riscos Identificados

| Risco | Probabilidade | Impacto | Mitigação |
|---|---|---|---|
| `/favicon.ico` passa a 404 após remover a duplicata | Alta (requisições diretas) | Baixo | Manter `zania.logo.ico` referenciado; validar `/assets/images/zania.logo.ico` 200; se o owner exigir fallback raiz, manter `static/favicon.ico` (9 KB) |
| Blur removido altera a percepção visual dos cards | Média | Baixo | Screenshots before/after 390/1440; fallback `blur(12px)` ou fundo `rgba(255,255,255,0.05)` |
| Remoção de `will-change` piora o hover | Baixa | Baixo | Hover só anima `box-shadow` (composited); validar visualmente |
| Timer do autoplay duplica/atrasa | Baixa | Médio | `stopAutoPlay()` antes de agendar; guard `autoPlayActive`; teste de hover/in-view/reduced-motion |
| rAF do scroll atrasa dots em 1 frame | Certa | Baixo | ≤16 ms; aceitável; validar atualização dos dots |
| Sentinela do Header/FAB mal posicionada em alguma rota | Baixa | Médio | Testar as 4 rotas; `position:absolute` no topo do documento; fallback para listener passivo |
| Threshold do FAB divergir no mobile (`dvh`) | Média | Baixo | `70dvh` + fallback `70vh`; QA em 390 px; reverter só o FAB se necessário |
| `content-visibility` omitido não gera ganho extra | Certa | Baixo | Documentado; não é seguro no carrossel; follow-up em seções estáticas |
| 3→2 blocos não implementado mantém 18 cards | Certa | Baixo | Decisão documentada (§5.2); follow-up se necessário |
| Cache continua em 600 s | Certa | Médio | Documentado + issue de infra; issue #53 permanece aberta |
| Lighthouse local variar | Alta | Baixo | Comparar before/after na mesma máquina; usar mediana de 2–3 execuções; live é a referência final |
| Regressão nas fontes do #59 | Baixa | Alto | `git diff --name-only` não pode incluir `static/assets/fonts/*`, `app.css` (`@font-face`) ou o comentário de fontes do `app.html` |

---

## 10. Verificação

### 10.1 Estática / build

- [ ] `npm run check` → **0 erros, 0 avisos**.
- [ ] `npm run build` → conclui sem erros.
- [ ] Build < 1 MB: `find build -type f -printf '%s\n' | awk '{s+=$1} END {print s; exit !(s<1048576)}'` → esperado **702.525 B**.
- [ ] `build/assets/images/` contém apenas `authority-circuit.webp`, `cover-*` (8) e `zania.logo.ico`.
- [ ] `build/favicon.ico`, `build/assets/images/logo.png`, `hero-bg.webp`, `zania-landing-page-*`, `zania.favicon.ico` **não existem**.
- [ ] `grep -o 'zania.logo.ico' build/index.html` → presente.
- [ ] Nenhum arquivo de fonte alterado: `git diff --name-only main...HEAD | grep -E 'fonts/|app\.css|app\.html'` → vazio.

### 10.2 DOM e carrossel (browser MCP/Playwright ou DevTools)

- [ ] `document.querySelectorAll('.testimonial__card').length` → **18**.
- [ ] `getComputedStyle(document.querySelector('.testimonial__card')).backdropFilter` → `none`.
- [ ] Nenhum rAF contínuo com a seção parada: Performance por 5 s sem scroll → sem frames de JS do componente.
- [ ] Autoplay: aguardar ~4 s → próximo depoimento; hover → pausa; sair → retoma; fora do viewport → pausa; `prefers-reduced-motion: reduce` → não inicia.
- [ ] Loop infinito para os dois lados: arrastar até o início e até o fim → conteúdo continua, sem “pulo” visível nem posição travada.
- [ ] Drag: pointer down/move/up; momentum de swipe rápido; snap no card correto; sem seleção de texto.
- [ ] Setas do teclado (←/→) e dots navegam para o índice correto; após teclado, autoplay não retoma sozinho (comportamento #24).
- [ ] Dots atualizam durante o scroll (máx. 1 frame de atraso).
- [ ] Redimensionar (mobile ↔ desktop) → `step`/`cardsPerView` recalculados; posição preservada.
- [ ] Foco visível no carrossel e nos dots.

### 10.3 Header / FAB

- [ ] `scrollY = 0` → header sem `header--scrolled`; `scrollY = 21` → com a classe; voltar a 0 → remove.
- [ ] FAB oculto no topo; visível após ~70% do viewport; voltar ao topo → oculto; testar em 390 px e 1440 px.
- [ ] Testar em `/`, `/sistemas.html`, `/agentes.html`, `/fabrica-midia.html`.
- [ ] Menu mobile continua fechando no scroll (listener condicional preservado).

### 10.4 Lighthouse local (mobile)

```bash
npm run build
npm run preview -- --port 4173
npx lighthouse http://localhost:4173 --form-factor=mobile \
  --throttling-method=simulate --quiet --chrome-flags="--headless"
```

- [ ] Registrar **LCP, CLS, TBT** antes/depois na mesma máquina; sem regressão (TBT não deve subir; LCP/CLS estáveis).
- [ ] INP não é medido em lab pelo Lighthouse; usar TBT como proxy + Performance panel durante drag/autoplay (sem long tasks > 50 ms).
- [ ] Comparar com o baseline live pós-#59 (score 94, LCP 2,2 s) apenas como referência, não como gate local.

### 10.5 Visual

- [ ] Screenshots do carrossel em 390 px e 1440 px antes/depois; diferença restrita ao envidraçado (sem mudança de layout, espaçamento, tipografia ou cores de texto).
- [ ] Header e FAB sem deslocamento/CLS.
- [ ] `prefers-reduced-motion: reduce` → sem animação de autoplay/dots, sem smooth scroll.

---

## 11. Critérios de Aceitação

- [ ] **Build < 1 MB** — esperado ~702 KB (~686 KiB, estimativa), contra 2.279.036 B atuais.
- [ ] **Zero assets órfãos** em `static/` e no `build/`; `git grep` de prova retorna vazio.
- [ ] `zania.logo.ico` preservado e referenciado por `app.html`; `/assets/images/zania.logo.ico` responde 200.
- [ ] **Sem rAF perpétuo**; autoplay via `setTimeout`; scroll agrupado em 1 rAF; `pointermove` sem read-after-write.
- [ ] **Carrossel sem regressão**: drag, momentum, dots, setas, autoplay, loop infinito, reduced motion, resize.
- [ ] **Blur por card removido** (18 → 0 camadas) e ausência de regressão visual relevante.
- [ ] **Header/FAB** com thresholds equivalentes aos anteriores (20 px / 70% do viewport).
- [ ] **Fontes do #59 intocadas** (sem diff em fontes, `@font-face` ou comentário do `app.html`).
- [ ] **Cache**: limitação do GitHub Pages documentada com evidência `curl`; follow-up de infra aberto. Critério “headers longos” **não aplicável** no host atual.
- [ ] `npm run check` passa sem erros.
- [ ] `npm run build` gera build limpo.
- [ ] PR usa **`Refs #53`** (não `Closes`) até o aceite explícito do cache ou a migração de host.

---

## 12. Referências

- Issue: [#53](https://github.com/zan-ia/landpage/issues/53) — inclui o comentário pós-merge do #59 (fontes concluídas).
- PR #59: `improve(fonts): self-host woff2 fonts and remove Google Fonts from critical path`.
- PR #58: `improve(hero): otimiza LCP com AVIF/WebP e subset do Material Symbols`.
- Plano anterior: [`.github/plans/issue-42-hero-lcp.md`](./issue-42-hero-lcp.md) (assuntos órfãos ficaram como follow-up).
- Convenções: `.opencode/skills/css-conventions/SKILL.md`, `.opencode/skills/otimizar-imagens/SKILL.md`, `.opencode/skills/project-organization/SKILL.md`.
- Harness: `.opencode/instructions/tool-usage.md`, `.opencode/instructions/pipeline-workflow.md`, `.opencode/instructions/skills-usage.md`.
