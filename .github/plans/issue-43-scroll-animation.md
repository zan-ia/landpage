# Plano de Implementação — Issue #43: fix: ScrollAnimation esconde a home sem JS e atrasa o LCP

**Data:** 2026-12-09
**Tipo:** bug
**Complexidade:** Média
**Branch:** `fix/scroll-animation-no-js`

---

## 1. Resumo da Abordagem

Inverter a lógica do `ScrollAnimation`: o conteúdo passa a ser **visível por padrão** (SSR, no-JS e primeiro paint) e a animação vira um enhancement aplicado por JS. O browser adiciona a classe `scroll-animation--armed` somente depois da hidratação e **apenas para blocos que estão inteiramente fora da viewport**; qualquer bloco já visível é marcado como visível sem animação, eliminando o flash de conteúdo escondido. O `<Hero />` já está fora do wrapper (verificado no código atual), o `IntersectionObserver`/`disconnect` e o `prefers-reduced-motion` são preservados, e um `<noscript>` em `src/app.html` funciona como rede de segurança extra para o caso de JS desabilitado.

### 1.1 Estado atual verificado (2026-12-09)

| Verificação | Resultado |
|---|---|
| `src/lib/components/ScrollAnimation.svelte:42-53` | Base com `animation: fade-in-up 0.6s ease-out both; animation-play-state: paused;` — o `from` (`opacity: 0`) vale até o JS rodar |
| `src/routes/+page.svelte:11-16` | `<Hero />` **já está fora** do wrapper; apenas `Authority`, `Solutions`, `Differential`, `Testimonials` e `CTA` estão embrulhados |
| `src/app.html:8-21` | Preload do hero (linhas 8–17) e comentário das fontes self-hosted (linha 20) presentes; **não existe `<noscript>`** |
| `src/lib/app.css:276-279` | `@keyframes fade-in-up` já é global; não é necessário criar keyframes |
| `src/routes/+layout.js:1` | `prerender = true` + `adapter-static`: o HTML é útil antes de qualquer JS |
| `src/lib/components/Hero.svelte:8-33,60-71` | `<picture>` AVIF/WebP com `width`/`height`, `loading="eager"`, `fetchpriority="high"`; hero com `min-height: 90vh` |
| `src/routes/+layout.svelte:42-44` | `<main>` com `padding-top: var(--spacing-2xl)` (48 px): o topo da primeira seção embrulhada “espia” no rodapé da viewport inicial |
| `grep -R "ScrollAnimation" src/` | Uso exclusivo em `src/routes/+page.svelte` (5 wrappers); nenhuma outra rota é afetada |
| `package.json` | Sem Playwright/Puppeteer como dependência; a verificação runtime usa `playwright-core` em `/tmp` + Chrome instalado (ver §7) |

> O relato da issue (“home inteira, incluindo o Hero, dentro de wrappers”) descreve o estado anterior ao merge do #42/#58. O código atual já removeu o wrapper do Hero; esta issue fecha o restante: visibilidade sem JS + hardening do observer.

## 2. Arquivos a Modificar

| Arquivo | Ação | Justificativa |
|---------|------|---------------|
| `src/lib/components/ScrollAnimation.svelte` | **MODIFICAR** | Base visível, `isArmed`/`--armed`, guarda contra flash, fallback de observer, reduced motion e print |
| `src/app.html` | **MODIFICAR** | Adicionar `<noscript>` com CSS de visibilidade; preservar preload do hero e comentário das fontes |
| `src/routes/+page.svelte` | **VERIFICAR (sem alteração)** | `<Hero />` já está fora do wrapper; as 5 seções restantes continuam animadas |
| `src/lib/app.css` | **NÃO MODIFICAR** | `@keyframes fade-in-up` já existe; nenhum token novo é necessário |
| `build/**` | **NÃO MODIFICAR** | Saída gerada pelo `adapter-static`; nunca editar manualmente |

## 3. Padrões a Seguir

- **Svelte 5 Runes:** `$props()`, `$state()`, `$effect()` com cleanup; sem `onMount`/`onDestroy`, sem `export let`, sem `$:`.
- **CSS scoped:** estilos no `<style>` do componente, BEM `scroll-animation--armed`/`--visible`/`--reduced`, sem hex hardcoded, sem `!important` no componente (a exceção fica no `<noscript>` de `app.html`, que é fallback).
- **Animações:** `@keyframes` global já definida em `app.css`; animar apenas `opacity` e `transform`; respeitar `prefers-reduced-motion`.
- **HTML:** `<noscript>` no `<head>` (conteúdo permitido: `style`), depois de `%sveltekit.head%`; não tocar no preload nem no comentário das fontes.
- **Prerender/SSR:** nenhum acesso a `window`/`IntersectionObserver` fora de `$effect`; o HTML pré-renderizado deve sair sem `--armed`.
- **Deploy:** estático em `build/`; nada de runtime server-side.

## 4. Implementação Detalhada

### 4.1 `src/lib/components/ScrollAnimation.svelte` — código final

Substituir o arquivo inteiro por:

```svelte
<script lang="ts">
	let { children } = $props();

	let el = $state<HTMLElement>();
	let isArmed = $state(false);
	let isVisible = $state(false);
	let prefersReducedMotion = $state(false);

	$effect(() => {
		const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
		prefersReducedMotion = mq.matches;
		const handler = () => prefersReducedMotion = mq.matches;
		mq.addEventListener('change', handler);
		return () => mq.removeEventListener('change', handler);
	});

	$effect(() => {
		// Lê o matchMedia diretamente também: garante que nenhum bloco seja
		// armado antes do primeiro effect de reduced motion rodar.
		if (!el || prefersReducedMotion || window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
			isArmed = false;
			return;
		}

		// Sem IntersectionObserver: o conteúdo continua visível e sem animação.
		if (typeof IntersectionObserver === 'undefined') {
			isVisible = true;
			return;
		}

		// Só arma o que está inteiramente fora da viewport. Armar um bloco
		// já visível faria o conteúdo piscar (visível -> opacity 0 -> fade).
		const rect = el.getBoundingClientRect();
		const intersectsViewport = rect.top < window.innerHeight && rect.bottom > 0;

		if (intersectsViewport) {
			isVisible = true;
			return;
		}

		isArmed = true;

		// threshold 0.1; para blocos mais altos que a viewport, usa metade da
		// fração máxima visível, garantindo um alvo alcançável com folga.
		const threshold = Math.min(0.1, (window.innerHeight / Math.max(rect.height, 1)) * 0.5);

		let observer: IntersectionObserver | undefined;
		let fallback: number | undefined;
		let receivedCallback = false;

		try {
			observer = new IntersectionObserver(
				(entries, obs) => {
					receivedCallback = true;

					if (fallback !== undefined) {
						window.clearTimeout(fallback);
						fallback = undefined;
					}

					if (entries.some((entry) => entry.isIntersecting)) {
						isVisible = true;
						obs.disconnect();
					}
				},
				{ threshold }
			);

			// Se o observer não entregar nem o callback inicial em 1 s,
			// revela o conteúdo sem animação em vez de deixá-lo escondido.
			fallback = window.setTimeout(() => {
				if (receivedCallback) return;
				isArmed = false;
				isVisible = true;
				observer?.disconnect();
			}, 1000);

			observer.observe(el);
		} catch {
			if (fallback !== undefined) window.clearTimeout(fallback);
			isArmed = false;
			isVisible = true;
			return;
		}

		return () => {
			if (fallback !== undefined) window.clearTimeout(fallback);
			observer?.disconnect();
		};
	});
</script>

<div
	bind:this={el}
	class="scroll-animation"
	class:scroll-animation--armed={isArmed && !prefersReducedMotion}
	class:scroll-animation--visible={isVisible}
	class:scroll-animation--reduced={prefersReducedMotion}
>
	{@render children()}
</div>

<style>
	/* Base: visível no SSR, sem JS e antes da hidratação. */
	.scroll-animation {
		opacity: 1;
	}

	/* Aplicada somente via JS, em blocos ainda fora da viewport. */
	.scroll-animation--armed {
		animation: fade-in-up 0.6s ease-out both;
		animation-play-state: paused;
	}

	.scroll-animation--visible {
		animation-play-state: running;
	}

	.scroll-animation--reduced {
		animation: none;
	}

	@media (prefers-reduced-motion: reduce) {
		.scroll-animation--armed {
			animation: none;
		}
	}

	/* Seções ainda não vistas não podem sair em branco no print. */
	@media print {
		.scroll-animation--armed {
			animation: none;
		}
	}
</style>
```

#### Por que isso resolve o flash

1. **SSR/no-JS:** o HTML sai com `class="scroll-animation svelte-…"` (sem estados) e o CSS base só declara `opacity: 1`; nenhum `from`/`fill-mode` é aplicado. O conteúdo é pintado imediatamente.
2. **Hidratação:** `isArmed` começa `false`; o estado inicial do cliente é idêntico ao HTML do servidor, então não há mismatch de hidratação.
3. **Arming seguro:** o `$effect` mede `getBoundingClientRect()`. Se o bloco intersecta a viewport (inclusive a “espia” da primeira seção no rodapé), ele é marcado como visível e **nunca** recebe `--armed`. Só blocos 100% fora da viewport são armados — e, como não estão sendo pintados, escondê-los não gera flash.
4. **Animação:** ao entrar na viewport, o observer adiciona `--visible`; o `animation-play-state` muda de `paused` para `running` e o `fade-in-up` roda uma vez. O `fill-mode: both` mantém o estado final (`opacity: 1`, `translateY(0)`).
5. **Reduced motion:** o JS não arma e o CSS de mídia zera a animação mesmo que o estado mude no meio da execução.
6. **Observer ausente/quebrado:** fallback visível imediato (sem IO) ou após 1 s sem callback inicial; o conteúdo nunca fica escondido para sempre.

#### Decisões de implementação

- `isArmed` existe apenas para o estado “pré-animação”; `isVisible` é o estado final. Manter `--armed` depois do fim da animação é intencional: o `fill-mode: both` segura o estado final e evita um salto para a base.
- O `threshold` é limitado a metade de `window.innerHeight / rect.height` (com teto de `0.1`). Com `0.1` fixo, uma seção mais alta que 10× a viewport nunca atingiria o threshold e ficaria invisível para sempre; a metade da fração máxima dá folga para o observer disparar.
- **Trade-off da primeira seção:** `Authority` normalmente começa parcialmente visível (hero `min-height: 90vh` + 48 px de padding do `<main>`). Pela regra “nunca armar conteúdo visível”, ela é revelada sem `fade-in-up` no primeiro load; as outras 4 seções animam. É intencional: zero flash tem prioridade sobre animar 100% dos blocos. Se o produto quiser animar a Authority, ajustar o layout (ex.: hero `min-height: 100vh`) ou aceitar esconder só o padding superior — o que reintroduz um flash mínimo.
- O fallback de 1 s usa `receivedCallback`: o `IntersectionObserver` entrega um callback inicial mesmo quando o elemento não está intersectando. Se esse callback chegar, o observer está funcional e o timer é cancelado; se não chegar, o conteúdo é revelado sem animação.
- O `matchMedia` é consultado diretamente no effect de arming, além do estado reativo, para cobrir a ordem de execução dos effects na hidratação.
- Nenhuma alteração de markup semântico: o wrapper continua sendo uma `div` sem papel ARIA, apenas um contêiner visual.

### 4.2 `src/app.html` — `<noscript>` de segurança

Inserir **depois de `%sveltekit.head%`** e **antes de `</head>`**:

```html
		<!-- Fallback sem JS: o ScrollAnimation nunca é armado, mas garante
		     visibilidade mesmo se a base do componente regredir. -->
		<noscript>
			<style>
				:root .scroll-animation {
					animation: none !important;
					opacity: 1 !important;
					transform: none !important;
				}
			</style>
		</noscript>
```

Contexto exato (não alterar as linhas 8–20):

```html
		<!-- Fontes self-hosted: @font-face em src/lib/app.css (sem requests externos) -->
		%sveltekit.head%
		<noscript>
			<style>
				:root .scroll-animation {
					animation: none !important;
					opacity: 1 !important;
					transform: none !important;
				}
			</style>
		</noscript>
	</head>
```

Por que aqui e por que é seguro:

- **`<head>` é o local válido:** `<noscript>` em `<head>` aceita `style`; o navegador só parseia/aplica o conteúdo quando o scripting está desabilitado. Com JS habilitado, o bloco é inerte.
- **Não interfere no preload nem nas fontes:** o `<link rel="preload">` (linhas 8–17) e o comentário das fontes (linha 20) ficam intactos. O fallback não referencia `cover-*` nem `@font-face`.
- **Especificidade:** `:root .scroll-animation` (0,2,0) empata com o seletor scoped do Svelte (`.scroll-animation.svelte-hash`, 0,2,0) e, por vir depois de `%sveltekit.head%`, vence no cascade. O `!important` garante a vitória sobre regras normais futuras; se algum dia surgir outra regra `!important` com ID, subir para `#main-content .scroll-animation`.
- **Rede de segurança, não a solução principal:** sem JS, o `--armed` nunca é adicionado e a base já é visível. O `<noscript>` protege contra uma regressão futura que volte a esconder a base. Ele **não** cobre o caso “JS habilitado, mas o bundle falhou” — para esse caso, a garantia é a base visível do componente.
- **Custo:** ~140 bytes em todas as rotas pré-renderizadas; nas rotas sem `ScrollAnimation` o seletor não encontra elementos.

### 4.3 `src/routes/+page.svelte` — verificar, não alterar

O estado atual já atende ao critério “Hero fora do wrapper”:

```svelte
<Hero />
<ScrollAnimation><Authority /></ScrollAnimation>
<ScrollAnimation><Solutions /></ScrollAnimation>
<ScrollAnimation><Differential /></ScrollAnimation>
<ScrollAnimation><Testimonials /></ScrollAnimation>
<ScrollAnimation><CTA /></ScrollAnimation>
```

Não mover o Hero de volta para dentro do wrapper e não remover os wrappers das demais seções. A verificação de runtime deve confirmar `document.querySelectorAll('.scroll-animation .hero').length === 0`.

### 4.4 O que não fazer

- ❌ Não manter `animation: fade-in-up ... both; animation-play-state: paused;` na classe base.
- ❌ Não adicionar um script inline no `<head>` que esconda a página antes da hidratação: se o bundle falhar, o conteúdo fica invisível para sempre.
- ❌ Não remover o `IntersectionObserver` nem o cleanup `disconnect()`.
- ❌ Não colocar `!important` no CSS scoped do componente; o único `!important` é o fallback `<noscript>`.
- ❌ Não alterar o preload do hero, o subset de fontes ou os assets.
- ❌ Não editar `build/`.

## 5. Casos de Borda

| Cenário | Comportamento garantido |
|---|---|
| **SSR / HTML pré-renderizado** | `isArmed=false`, `isVisible=false`; sem `--armed`/`--visible`/`--reduced` no HTML; CSS base visível. Nenhum acesso a `window` no módulo. |
| **JS desabilitado** | Base visível; `<noscript>` reforça `opacity: 1`/`animation: none`; Hero e 5 seções visíveis. |
| **JS habilitado, bundle falha/erro antes da hidratação** | HTML/CSS base continua visível; a animação simplesmente não acontece. |
| **`IntersectionObserver` indisponível** | `typeof IntersectionObserver === 'undefined'` → `isVisible=true`, sem animação; conteúdo visível. |
| **Construtor/observe lança exceção** | `try/catch` → `isArmed=false`, `isVisible=true`; conteúdo visível. |
| **Observer não entrega nem o callback inicial** | Timer de 1 s revela o conteúdo sem animação (`isArmed=false`, `isVisible=true`). |
| **Observer entrega callback inicial (não intersectando)** | Timer é cancelado; observer segue ativo até a interseção. |
| **Cleanup** | Effect retorna função que limpa o timer e chama `observer.disconnect()`; Svelte executa no unmount e antes de reexecutar o effect. O callback também chama `disconnect()` após a primeira interseção. |
| **`prefers-reduced-motion: reduce`** | Não arma; CSS `@media` zera `animation` mesmo se `--armed` existir; listener de `change` reexecuta o effect e desarma em runtime. |
| **Múltiplas instâncias** | Cada wrapper tem seu próprio `$state`, observer e timer; 5 observers no home, todos desconectados após a interseção/unmount. Sem IDs ou estado global compartilhado. |
| **Seção mais alta que a viewport** | `threshold` limitado a metade de `innerHeight / rect.height` (teto `0.1`), garantindo um alvo alcançável com folga. |
| **Navegação SPA / âncora / voltar** | O componente remonta e reavalia o rect. Se o alvo já estiver visível no mount, não é armado; se estava fora, entra em fade normalmente ao ser alcançado. |
| **Print** | `@media print` remove a animação dos blocos armados, evitando seções em branco no papel/PDF. |
| **Viewport muito alta (todas as seções visíveis)** | Nenhum bloco é armado; tudo visível sem animação. Correto: não há “entrada” a animar. |
| **Fontes/imagens carregando** | Hero tem `width`/`height` explícitos e fontes são self-hosted; a guarda de interseção é medida após a hidratação, com o layout já estável. |

## 6. Ordem de Implementação

1. Confirmar a branch `fix/scroll-animation-no-js` e rodar o baseline `npm run check`.
2. Editar `src/lib/components/ScrollAnimation.svelte` conforme §4.1 e rodar `npm run check`.
3. Editar `src/app.html` conforme §4.2 (somente após `%sveltekit.head%`; não tocar nas linhas 8–20) e rodar `npm run check`.
4. Verificar `src/routes/+page.svelte` (§4.3): `<Hero />` continua na linha 11 e os 5 wrappers nas linhas 12–16. Nenhuma edição.
5. Rodar `npm run check && npm run build`.
6. Executar as verificações estáticas do HTML construído (§7.1).
7. Subir `npm run preview -- --port 4173` e executar o script Playwright sem JS (§7.2).
8. Executar o script Playwright com JS normal (§7.3), reduced motion (§7.4) e a checagem manual/DevTools (§7.5).
9. Rodar Lighthouse local mobile (§7.6) e conferir LCP/CLS.
10. Revisar `git diff` (somente 2 arquivos de código + este plano), commitar (`fix(scroll-animation): mantém conteúdo visível sem JS e arma animação só no browser`), abrir PR com `Closes #43` e aguardar o HITL.

## 7. Verificação

### 7.1 Estática — build e HTML pré-renderizado

```bash
npm run check
npm run build

# 1) O SSR não pode conter a classe --armed no atributo class
grep -o 'class="[^"]*scroll-animation[^"]*"' build/index.html
# Esperado: class="scroll-animation svelte-..." (sem scroll-animation--armed)
if grep -q 'class="[^"]*scroll-animation--armed' build/index.html; then
  echo 'ERRO: --armed presente no HTML SSR'; exit 1
fi

# 2) O <noscript> chegou ao HTML final
grep -n '<noscript>' build/index.html
grep -n 'scroll-animation' build/index.html | head -5

# 3) Preload intacto no build e comentário das fontes intacto na fonte
grep -n 'rel="preload"' build/index.html
grep -n 'cover-1536.avif' build/index.html
grep -n 'Fontes self-hosted' src/app.html
git diff -- src/app.html   # esperado: somente a adição do <noscript>

# 4) Nenhum placeholder sobrou e o Hero não está dentro do wrapper
grep -q '%sveltekit.assets%' build/index.html && echo 'ERRO: placeholder não substituído' || echo 'OK: base substituída'
grep -n '<Hero />' src/routes/+page.svelte
grep -n 'ScrollAnimation' src/routes/+page.svelte
```

Também conferir no console do navegador (com JS normal):

```js
document.querySelectorAll('.scroll-animation .hero').length // 0
```

### 7.2 Playwright — JavaScript desabilitado

Pré-requisitos (fora do repo, sem alterar `package.json`):

```bash
mkdir -p /tmp/zan-verify && cd /tmp/zan-verify
npm init -y
PLAYWRIGHT_SKIP_BROWSER_DOWNLOAD=1 npm i playwright-core
# Usa o Chrome já instalado via channel: 'chrome'
```

Salvar `/tmp/zan-verify/verify-scroll.mjs`:

```js
import { chromium } from 'playwright-core';

const URL = process.env.URL ?? 'http://localhost:4173/';
const browser = await chromium.launch({ channel: 'chrome', headless: true });

const wrapperStyles = () =>
	[...document.querySelectorAll('.scroll-animation')].map((el) => {
		const cs = getComputedStyle(el);
		const r = el.getBoundingClientRect();
		return {
			opacity: cs.opacity,
			visibility: cs.visibility,
			animationName: cs.animationName,
			animationPlayState: cs.animationPlayState,
			armed: el.classList.contains('scroll-animation--armed'),
			visible: el.classList.contains('scroll-animation--visible'),
			top: Math.round(r.top),
			height: Math.round(r.height)
		};
	});

const assert = (condition, message) => {
	if (!condition) throw new Error(message);
};

// ── 1) Sem JavaScript ─────────────────────────────────────────────
{
	const ctx = await browser.newContext({
		javaScriptEnabled: false,
		viewport: { width: 390, height: 844 }
	});

	let delayedImage = false;
	await ctx.route('**/assets/images/cover-*', async (route) => {
		delayedImage = true;
		await new Promise((resolve) => setTimeout(resolve, 700));
		await route.continue();
	});

	const page = await ctx.newPage();
	await page.goto(URL, { waitUntil: 'domcontentloaded' });
	await page.evaluate(async () => { await document.fonts.ready; return true; });

	const before = await page.evaluate(() => {
		const hero = document.querySelector('.hero').getBoundingClientRect();
		const wrappers = [...document.querySelectorAll('.scroll-animation')].map((el) => {
			const r = el.getBoundingClientRect();
			return { top: +r.top.toFixed(1), height: +r.height.toFixed(1) };
		});
		return {
			heroTop: +hero.top.toFixed(1),
			heroHeight: +hero.height.toFixed(1),
			wrappers,
			scrollHeight: document.documentElement.scrollHeight
		};
	});

	await page.waitForLoadState('load');
	await page.waitForTimeout(150);

	const after = await page.evaluate(() => {
		const img = document.querySelector('.hero__image');
		const hero = document.querySelector('.hero').getBoundingClientRect();
		const wrappers = [...document.querySelectorAll('.scroll-animation')].map((el) => {
			const r = el.getBoundingClientRect();
			return { top: +r.top.toFixed(1), height: +r.height.toFixed(1) };
		});
		return {
			heroTop: +hero.top.toFixed(1),
			heroHeight: +hero.height.toFixed(1),
			heroImage: {
				complete: img.complete,
				naturalWidth: img.naturalWidth,
				currentSrc: img.currentSrc
			},
			wrappers,
			scrollHeight: document.documentElement.scrollHeight
		};
	});

	const styles = await page.locator('.scroll-animation').evaluateAll(wrapperStyles);

	console.log('NO-JS before:', before);
	console.log('NO-JS after:', after);
	console.log('NO-JS styles:', styles);

	assert(delayedImage, 'A rota da imagem do hero não foi interceptada');
	assert(styles.length === 5, `Esperadas 5 seções; encontradas ${styles.length}`);
	assert(
		styles.every((s) => s.opacity === '1' && s.visibility === 'visible' && s.animationName === 'none'),
		'Seção invisível ou animada sem JS'
	);
	assert(styles.every((s) => !s.armed), 'Classe --armed não deveria existir sem JS');
	assert(after.heroImage.complete && after.heroImage.naturalWidth > 0, 'Imagem do hero não carregou sem JS');
	assert(!after.heroImage.currentSrc.includes('cover.png'), 'Hero ainda usa cover.png');
	assert(
		Math.abs(after.heroTop - before.heroTop) <= 1 && Math.abs(after.heroHeight - before.heroHeight) <= 1,
		'Geometria do hero mudou ao carregar a imagem (layout shift)'
	);
	assert(JSON.stringify(after.wrappers) === JSON.stringify(before.wrappers), 'Layout das seções mudou ao carregar a imagem');
	assert(after.scrollHeight === before.scrollHeight, 'Altura do documento mudou ao carregar a imagem');

	await page.screenshot({ path: '/tmp/zan-verify/nojs-mobile.png', fullPage: true });
	await ctx.close();
}

// ── 2) JS normal: sem flash + fade-in funcionando ─────────────────
{
	const ctx = await browser.newContext({ viewport: { width: 390, height: 844 } });
	const page = await ctx.newPage();

	await page.addInitScript(() => {
		window.__armChecks = [];
		window.__animations = [];
		window.__cls = 0;

		const armedSeen = new WeakSet();
		new MutationObserver((mutations) => {
			for (const mutation of mutations) {
				if (mutation.type !== 'attributes' || mutation.attributeName !== 'class') continue;
				const el = mutation.target;
				if (!(el instanceof HTMLElement) || !el.classList.contains('scroll-animation--armed')) continue;
				if (armedSeen.has(el)) continue;
				armedSeen.add(el);
				const r = el.getBoundingClientRect();
				window.__armChecks.push({
					intersects: r.top < window.innerHeight && r.bottom > 0,
					top: Math.round(r.top),
					innerHeight: window.innerHeight
				});
			}
		}).observe(document, { subtree: true, attributes: true, attributeFilter: ['class'] });

		document.addEventListener(
			'animationstart',
			(event) => {
				if (event.target instanceof Element && event.target.classList.contains('scroll-animation')) {
					window.__animations.push(event.target.className);
				}
			},
			true
		);

		new PerformanceObserver((list) => {
			for (const entry of list.getEntries()) {
				if (!entry.hadRecentInput) window.__cls += entry.value;
			}
		}).observe({ type: 'layout-shift', buffered: true });
	});

	await page.goto(URL, { waitUntil: 'load' });
	await page.waitForTimeout(500);

	const viewportHeight = await page.evaluate(() => window.innerHeight);
	const initial = await page.locator('.scroll-animation').evaluateAll(wrapperStyles);
	const armChecks = await page.evaluate(() => window.__armChecks);
	const cls = await page.evaluate(() => window.__cls);

	console.log('JS initial:', initial);
	console.log('armChecks:', armChecks, 'CLS:', cls);

	assert(armChecks.length > 0, 'Nenhuma seção foi armada (observer não ativou?)');
	assert(armChecks.every((c) => !c.intersects), 'Uma seção visível foi armada (flash de conteúdo escondido)');
	assert(initial.some((s) => s.armed && s.opacity === '0'), 'Seção abaixo do fold deveria estar armada/oculta');
	assert(
		initial
			.filter((s) => s.top < viewportHeight && s.top + s.height > 0)
			.every((s) => !s.armed && s.opacity === '1'),
		'Conteúdo visível na hidratação não pode ser armado'
	);
	assert(cls < 0.1, `CLS alto na hidratação: ${cls}`);

	await page.locator('.scroll-animation').nth(2).scrollIntoViewIfNeeded();
	await page.waitForTimeout(900);

	const afterScroll = await page.locator('.scroll-animation').evaluateAll(wrapperStyles);
	const animations = await page.evaluate(() => window.__animations);

	console.log('JS after scroll:', afterScroll);
	console.log('animations:', animations);

	assert(animations.length > 0, 'A animação fade-in-up não rodou ao entrar na viewport');
	assert(
		afterScroll.some((s) => s.visible && s.opacity === '1' && s.animationName === 'fade-in-up'),
		'Seção não ficou visível/animada após o observer'
	);
	await ctx.close();
}

// ── 3) prefers-reduced-motion: reduce ─────────────────────────────
{
	const ctx = await browser.newContext({
		viewport: { width: 390, height: 844 },
		reducedMotion: 'reduce'
	});
	const page = await ctx.newPage();

	await page.addInitScript(() => {
		window.__armChecks = [];
		window.__animations = [];

		new MutationObserver((mutations) => {
			for (const mutation of mutations) {
				if (
					mutation.type === 'attributes' &&
					mutation.attributeName === 'class' &&
					mutation.target.classList?.contains('scroll-animation--armed')
				) {
					window.__armChecks.push(true);
				}
			}
		}).observe(document, { subtree: true, attributes: true, attributeFilter: ['class'] });

		document.addEventListener(
			'animationstart',
			(event) => {
				if (event.target instanceof Element && event.target.classList.contains('scroll-animation')) {
					window.__animations.push(event.target.className);
				}
			},
			true
		);
	});

	await page.goto(URL, { waitUntil: 'load' });
	await page.locator('.scroll-animation').last().scrollIntoViewIfNeeded();
	await page.waitForTimeout(500);

	const styles = await page.locator('.scroll-animation').evaluateAll(wrapperStyles);
	const checks = await page.evaluate(() => ({
		arms: window.__armChecks.length,
		animations: window.__animations.length,
		matches: matchMedia('(prefers-reduced-motion: reduce)').matches
	}));
	const heroDiscovery = await page.locator('.hero__discovery').evaluate((el) => getComputedStyle(el).animationName);

	console.log('REDUCED:', styles, checks);
	console.log('Hero discovery animation:', heroDiscovery);

	assert(checks.matches, 'Emulação de reduced motion não aplicada');
	assert(checks.arms === 0, 'Seção foi armada com prefers-reduced-motion');
	assert(checks.animations === 0, 'Animação rodou com prefers-reduced-motion');
	assert(styles.every((s) => s.opacity === '1' && s.animationName === 'none'), 'Conteúdo invisível/animado com reduced motion');
	assert(heroDiscovery === 'none', 'Hero discovery anima com reduced motion');
	await ctx.close();
}

await browser.close();
console.log('✅ Verificações de runtime passaram');
```

Execução:

```bash
cd /tmp/zan-verify && node verify-scroll.mjs
```

O que o script prova:
- **Sem JS:** 5 wrappers com `opacity: 1`, `visibility: visible`, `animation-name: none`, sem `--armed`; imagem do hero carregada (AVIF/WebP, nunca `cover.png`); geometria do hero e das seções idêntica antes/depois do carregamento da imagem (sem layout shift).
- **Com JS:** toda classe `--armed` foi aplicada quando o bloco **não** intersectava a viewport; nenhum bloco visível foi escondido; a animação `fade-in-up` dispara ao rolar; CLS < 0,1.
- **Reduced motion:** nenhum `--armed`, nenhum `animationstart`, tudo visível; o `discovery-bounce` do hero também não anima.

### 7.3 Playwright — comportamento normal (resumo)

Coberto pelo bloco 2 do script acima. Pontos de aceite:

```text
armChecks.every(c => !c.intersects)  → true   (sem flash)
initial.some(s => s.armed)           → true   (blocos abaixo do fold armados)
initial visível                      → opacity 1, sem --armed
afterScroll.some(s => s.visible)     → true
animations.length > 0                → true   (fade-in-up rodou)
CLS                                   → < 0.1
```

Se quiser inspecionar o estado visualmente, rode `npm run preview -- --port 4173`, abra o DevTools, role até uma seção e observe em Elements a sequência `scroll-animation--armed` → `scroll-animation--visible`; em Performance, a animação de 600 ms deve aparecer no frame em que a seção cruza a viewport.

### 7.4 Reduced motion — DevTools manual

1. Abra `http://localhost:4173/`.
2. DevTools → `Ctrl+Shift+P` → “Show Rendering”.
3. Em **Emulate CSS media feature prefers-reduced-motion**, selecione `reduce`.
4. Recarregue e role a página.
5. Em Elements, os wrappers não devem receber `scroll-animation--armed`; em Computed, `animation-name: none` e `opacity: 1`.
6. Console: `matchMedia('(prefers-reduced-motion: reduce)').matches` → `true`.

### 7.5 JavaScript desabilitado — DevTools manual

1. Abra `http://localhost:4173/`.
2. DevTools → `F1` (Settings) → Preferences → Debugger → marque **Disable JavaScript**; ou `Ctrl+Shift+P` → “Disable JavaScript”. Recarregue.
3. Console:
   ```js
   [...document.querySelectorAll('.scroll-animation')].map(
     (el) => getComputedStyle(el).opacity
   );
   // Esperado: ['1', '1', '1', '1', '1']
   document.querySelector('.hero__image').naturalWidth; // > 0
   document.querySelector('.hero__image').currentSrc;    // .../cover-*.avif ou .webp
   ```
4. Elements: nenhuma classe `scroll-animation--armed`.
5. Network: filtro `cover-` deve mostrar 200 para o AVIF/WebP; `cover.png` não deve existir.
6. Screenshot mobile (390×844) em tela cheia: header + hero + 5 seções visíveis.
7. Reabilite o JavaScript antes de seguir para os testes normais.

### 7.6 Lighthouse local — LCP e CLS

Com o build de produção:

```bash
npm run build
npm run preview -- --port 4173
# em outro terminal:
npx --yes lighthouse http://localhost:4173/ \
  --only-categories=performance \
  --form-factor=mobile \
  --throttling-method=simulate \
  --chrome-flags="--headless=new --no-sandbox" \
  --output=json --output-path=/tmp/lh-scroll.json --quiet

node - <<'NODE'
const r = require('/tmp/lh-scroll.json');
const lcp = r.audits['largest-contentful-paint'];
const lcpEl = r.audits['largest-contentful-paint-element'];
const cls = r.audits['cumulative-layout-shift'];
const node = lcpEl?.details?.items?.[0]?.items?.[0]?.node;
console.log('LCP:', lcp?.displayValue, '| CLS:', cls?.displayValue, '| score:', Math.round(r.categories.performance.score * 100));
console.log('LCP element:', node?.selector, '|', node?.snippet);
NODE
```

Critérios:
- **LCP element** deve ser o hero (`.hero__image`, `h1.hero__title` ou texto dentro de `.hero`), **nunca** um `.scroll-animation`.
- **LCP sem regressão** em relação ao build atual e, se possível, **< 2,5 s** no mobile simulado; comparar com o baseline da issue #42 (16,8–17,0 s) e com o resultado pós-#58/#59.
- **CLS < 0,1** (se o baseline atual já estiver acima por fontes, registrar e comparar antes/depois, sem atribuir à mudança).
- **Score** de performance não pode regredir em relação ao build atual.

Se o LCP element vier de `.scroll-animation`, verificar imediatamente: (a) o `<Hero />` voltou para dentro do wrapper; (b) o preload de `cover-1536.avif` desapareceu; (c) o CSS base voltou a esconder as seções.

> Se o Lighthouse não estiver disponível/offline no ambiente, usar o Performance panel (Experiência → Layout shifts) e um `PerformanceObserver` de `largest-contentful-paint` via Playwright; registrar valor e elemento. O Lighthouse local não substitui a medição live, mas é suficiente para detectar regressão do LCP element.

## 8. Riscos Identificados

| Risco | Probabilidade | Mitigação |
|-------|---------------|-----------|
| **Flash de conteúdo escondido após a hidratação** — armar um bloco que já estava pintado | média | A base é visível; o effect só arma blocos com `rect` totalmente fora da viewport; qualquer interseção é marcada como visível sem animação. O script Playwright registra `intersects:false` em toda adição de `--armed`. Testar com 6× CPU/4G no DevTools. |
| **Corrida do observer** — callback antes da classe `--armed` ser aplicada | baixa | `isArmed` e o observer são criados no mesmo effect síncrono; o callback do `IntersectionObserver` é assíncrono e a classe já foi aplicada no flush do Svelte. Além disso, `--visible` só muda `animation-play-state`; se o callback chegar primeiro, o estado final é visível. |
| **`IntersectionObserver` indisponível ou lançando exceção** | baixa | Checagem `typeof`, `try/catch` e fallback visível imediato. Sem IO, o conteúdo fica visível e sem animação. |
| **Observer silenciosamente quebrado** — nunca entrega callback | baixa | Timer de 1 s baseado em `receivedCallback`; o callback inicial (mesmo não intersectando) cancela o timer em operação normal. |
| **Seção muito alta nunca atinge `threshold: 0.1`** | baixa | Threshold limitado a metade de `innerHeight / rect.height` (teto `0.1`); qualquer seção tem um alvo alcançável. |
| **`<noscript>` com especificidade insuficiente** | baixa | `:root .scroll-animation` + `!important`, posicionado depois de `%sveltekit.head%`; se surgir regra `!important` com ID, subir para `#main-content .scroll-animation`. Testar o HTML construído e o no-JS. |
| **`<noscript>` não cobre “JS habilitado, bundle falhou”** | média | O fallback real é a base visível: sem `--armed`, sem animação, conteúdo pintado. O `<noscript>` é apenas defesa contra regressão da base. |
| **Animação em navegação SPA/âncora** | baixa | O componente remonta e reavalia o rect; alvo já visível não é armado; alvo que estava fora entra em fade ao ser alcançado. Testar `/#solutions`, voltar/avançar e reload com scroll restaurado. |
| **Reduced motion alterado em runtime** | baixa | Listener de `change` desarma; `@media (prefers-reduced-motion: reduce)` zera a animação mesmo se o estado estiver defasado. Testar com emulação DevTools. |
| **Print de seções ainda não vistas** | baixa/média | `@media print` remove a animação dos blocos armados; conferir “Print preview” com a página no topo. |
| **Regressão de LCP** | baixa | Hero já está fora do wrapper; preload e `<picture>` intactos; Lighthouse confere que o LCP element está em `.hero`. |
| **Múltiplas instâncias / observers demais** | baixa | 5 observers no home, um por wrapper, desconectados na interseção/unmount; custo desprezível. |
| **Mismatch de hidratação** | baixa | `isArmed`/`isVisible` começam `false` no SSR e no cliente; `$effect` só roda no browser; nenhum `window` no escopo do módulo. |
| **Playwright não é dependência do projeto** | média | Rodar de `/tmp/zan-verify` com `playwright-core` e Chrome instalado (`channel: 'chrome'`), sem alterar `package.json`/lockfile; alternativa manual no DevTools. |

## 9. Critérios de Aceitação

Mapeamento direto da issue [#43](https://github.com/zan-ia/landpage/issues/43):

- [ ] **Base CSS visível; classe `--armed` aplicada só via JS** — `ScrollAnimation.svelte` sem `animation`/`opacity: 0` na classe base; `--armed` só é adicionada pelo `$effect`; HTML SSR sem `--armed`.
- [ ] **`<Hero />` fora do `ScrollAnimation`** — `src/routes/+page.svelte:11` permanece `<Hero />`; `document.querySelectorAll('.scroll-animation .hero').length === 0`.
- [ ] **`<noscript>` garante visibilidade** — `src/app.html` contém o bloco após `%sveltekit.head%`; o build contém `<noscript>` e o CSS de fallback.
- [ ] **Reduced motion sem animação** — sem `--armed`, `animation-name: none` e `opacity: 1` com `prefers-reduced-motion: reduce`; `discovery-bounce` do hero também desativado.
- [ ] **Teste com JS desabilitado mostra hero e seções** — Playwright `javaScriptEnabled: false`: 5 seções visíveis, hero carregado, screenshot full page; sem layout shift na geometria.
- [ ] **Comportamento normal preservado** — fade-in-up roda ao entrar na viewport; nenhum bloco visível na hidratação é armado (sem flash); observer desconecta.
- [ ] **Fallbacks de observer** — IO ausente, construtor com erro ou ausência de callback inicial resultam em conteúdo visível.
- [ ] **LCP/CLS** — Lighthouse mobile: LCP element dentro de `.hero`, LCP sem regressão (alvo < 2,5 s), CLS < 0,1, score sem regressão.
- [ ] **`npm run check` passa sem erros** — 0 erros/avisos.
- [ ] **`npm run build` gera build limpo** — sem placeholders `%sveltekit.assets%`, preload e comentário das fontes intactos.
- [ ] **PR com `Closes #43`** — se todos os critérios acima forem atendidos, o corpo do PR fecha a issue automaticamente no merge.

## 10. Referências

- Issue: [#43](https://github.com/zan-ia/landpage/issues/43) — `fix: ScrollAnimation esconde a home sem JS e atrasa o LCP`
- Guia do projeto: [`AGENTS.md`](../../AGENTS.md)
- Docs institucionais: [`docs/INSTITUCIONAL.md`](../../docs/INSTITUCIONAL.md)
- Componente: [`src/lib/components/ScrollAnimation.svelte`](../../src/lib/components/ScrollAnimation.svelte)
- Página inicial: [`src/routes/+page.svelte`](../../src/routes/+page.svelte)
- Layout/SSR: [`src/routes/+layout.js`](../../src/routes/+layout.js)
- Template HTML: [`src/app.html`](../../src/app.html)
- Tokens/keyframes: [`src/lib/app.css`](../../src/lib/app.css)
- Hero/LCP: [`src/lib/components/Hero.svelte`](../../src/lib/components/Hero.svelte)
- Plano anterior de LCP: [`issue-42-hero-lcp.md`](./issue-42-hero-lcp.md)
- Skills: [`svelte-conventions`](../../.opencode/skills/svelte-conventions/SKILL.md), [`css-conventions`](../../.opencode/skills/css-conventions/SKILL.md), [`html-conventions`](../../.opencode/skills/html-conventions/SKILL.md)
- MDN — IntersectionObserver: <https://developer.mozilla.org/en-US/docs/Web/API/IntersectionObserver>
- MDN — `prefers-reduced-motion`: <https://developer.mozilla.org/en-US/docs/Web/CSS/@media/prefers-reduced-motion>
- MDN — `<noscript>`: <https://developer.mozilla.org/en-US/docs/Web/HTML/Element/noscript>
- Playwright — `javaScriptEnabled`: <https://playwright.dev/docs/api/class-browser#browser-new-context-option-java-script-enabled>
- Lighthouse — LCP element audit: <https://developer.chrome.com/docs/lighthouse/performance/largest-contentful-paint-element>
