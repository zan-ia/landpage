# Plano de Implementação — Issue #54 (fase 2): refactor — itens deferidos

**Data:** 2026-12-10
**Tipo:** melhoria (refactor)
**Complexidade:** Média
**Branch:** `improve/refactor-deferred` (a partir de `main` @ `2b8f122`)
**Issue:** [#54](https://github.com/zan-ia/landpage/issues/54)
**PR:** usar **`Refs #54`** — o critério "componentes < 300 linhas" continua não atingido para `Testimonials` e `PhoneMockup`; ver §9.3.
**Fase 1:** PR #70 (merge `c081b65`) — `PhoneMockup`, `FeatureCard`, dedup do `Differential`, `whatsapp.ts`, gap do carrossel.

---

## 1. Resumo da Abordagem

Executar os deferimentos do §8 do plano da fase 1 que hoje têm solução limpa, sem `:global` e sem tocar na lógica de estado do carrossel (#49/#56) nem no focus trap (#51): (1) extrair `TestimonialCard` com o estado de reduced motion chegando por **prop** (`reduced` → `class:testimonial__card--reduced`), eliminando o seletor que cruzava a fronteira do componente; (2) extrair `HeaderNav` com o elemento `navEl` exposto por **`$bindable`** e `onNavigate` por callback, mantendo o trap inteiro no pai; (3) reduzir `sistemas/+page.svelte` extraindo 4 blocos BEM autocontidos (`StatsStrip`, `MissingCard`, `StackCard`, `PreviewFeatures`); (4) centralizar `resolveHref` em `$lib/utils/paths.ts` (5 cópias → 1). `PhoneMockup` e a state machine do carrossel permanecem como **exceções documentadas**.

Nenhuma mudança visual intencional, nenhuma dependência nova, nenhuma alteração de copy, SEO ou ARIA.

---

## 2. Estado Atual Verificado (pós #70–#80)

Todos os números de linha abaixo são do commit `2b8f122` (pré-edição).

| Arquivo | Linhas | Estrutura verificada |
|---|---|---|
| `src/lib/components/Testimonials.svelte` | **904** | script 1–466; markup 468–581; CSS 583–904 |
| `src/lib/components/Header.svelte` | **410** | script 1–155; markup 157–209; CSS 211–410 |
| `src/lib/components/PhoneMockup.svelte` | **579** | script 1–3 (sem props); markup 5–108; CSS 110–579 |
| `src/routes/sistemas/+page.svelte` | **556** | script 1–13; markup 15–190; CSS 192–556 |
| `src/lib/components/FeatureCard.svelte` | 218 | `svelte:element` da fase 1 |
| `src/lib/utils/whatsapp.ts` | 11 | `getWhatsAppUrl()` da fase 1 |

### 2.1 Evidências específicas para as decisões

**Carrossel (`Testimonials.svelte`)**

- 18 cards no DOM: 6 reais (`role="group"`, `aria-roledescription="slide"`, `aria-hidden="false"`) + 12 clones (`aria-hidden="true"`). Confirmado no `build/index.html`.
- Markup do card: linhas **518–541**, dentro do `{#each tripleBlock as t, idx}` (513–542).
- CSS do card: **679–776** (base, hover, media 768, stars, text, author). O pai também tem:
  - **674–677** `.testimonials__carousel--reduced .testimonial__card` → seletor que cruza a fronteira;
  - **892–894** `.testimonial__card { transition: none }` dentro de `@media (prefers-reduced-motion: reduce)`.
- Compilado atual (prova do problema): `.testimonials__carousel--reduced.svelte-1jhcrt0 .testimonial__card:where(.svelte-1jhcrt0)`. O composto descendente exige o hash **do pai** no elemento do card — comportamento de compilador em que não se deve confiar após extrair o card para outro componente.
- Medição de largura: `carouselEl.querySelector('.testimonial__card')` em **133** (`offsetWidth` + `getComputedStyle(carouselEl).columnGap`). Como o nome da classe não muda (só ganha hash de escopo), `querySelector` continua funcionando.
- `blockLen`/`realIndex`/autoplay/pointer/keyboard/aria-live: **não serão tocados**.

**Header (`Header.svelte`)**

- Estado do trap: `headerEl` (162), `navEl` (169), `toggleEl` (190), `menuOpen` ($bindable, 9).
- `onKeydown` (47–79) usa `headerEl.querySelectorAll('a[href], button:not([disabled])')`; `Escape` → `closeMenu(true)` → `toggleEl.focus()`.
- Foco inicial dependente de `navEl`: `$effect` em **88–92** (`navEl.querySelector('a[href]')?.focus()`).
- Markup do nav: **167–188**. CSS do nav: **315–345** (`__nav`, `__link`, hover, `--active`) + **347–393** (mobile: drawer fixo, `--open`, links).
- `isActive` **19–28** e `contactHref` **30–34** são funções puras de `page.url`/`getWhatsAppUrl` — únicos consumidores são os links do nav (175, 180–181).
- Overlay: **207–209** (fora de `<header>`) + CSS 396–409. **Não mover**: `.header` tem `transform: translateX(-50%)` (216), que o torna containing block de descendentes `position: fixed`; mover o overlay para dentro do header quebraria a cobertura da viewport.
- O nav fica sempre montado (mobile esconde por `transform`/`visibility`, não por `{#if}`), então `bind:this` está resolvido antes de qualquer abertura.
- e2e depende de `button[aria-controls="primary-navigation"]` e `getByRole('navigation', { name: 'Navegação principal' })` — ambos preservados.

**PhoneMockup**

- 470 das 579 linhas são CSS (110–579). Zero props, zero estado, `aria-hidden="true"` na raiz.
- Paleta local `--mockup-*` declarada em `.phone-mockup` (111–150) e herdada por todo o subtree (custom properties herdam no DOM).
- Blocos CSS: shell 111–186, status bar 200–265, Maps 266–438, WhatsApp 440–579, `@keyframes bounce` 341–350 + guarda reduced motion 351–356.

**sistemas (`+page.svelte`)**

- Stats: markup 39–53; CSS 242–301 + media 509–522.
- Preview: markup 90–103 (`<ul>` 92–102); CSS `.preview` 304–309, `.preview__features*` 311–365; media 528–530 e 547–550/552–554.
- Missing: markup 118–133; CSS `.missing-grid` 368–372, `.missing-card*` 374–436; media 524–526 e 543–545.
- Stack cards: markup 147–157; CSS 438–485.
- **Não há duplicação real entre páginas**: `.page-section` tem `padding: 64px` em sistemas e `80px` em `agentes`/`fabrica-midia`; `.page-section__header` tem `margin-bottom: 56px`/`gap: 16px` em sistemas e `48px`/`8px` nas outras; o subtítulo usa `--color-on-surface-variant` + `body-lg` em sistemas e `--color-on-surface` + `opacity: 0.7` + `body-md` nas outras. Um `SectionHeader` compartilhado mudaria o visual → **rejeitado** (§5.4).

**Helpers**

- `resolveHref` duplicado byte-a-byte em **Header 153–154**, **Solutions 7–8**, **PageHero 34–35**, **Footer 5–6**; `HeaderNav` seria a 5ª cópia.

---

## 3. Arquivos a Modificar

| Arquivo | Ação | Justificativa |
|---|---|---|
| `src/lib/utils/paths.ts` | **criar** | `resolveHref()` — fonte única do prefixo de base path |
| `src/lib/components/TestimonialCard.svelte` | **criar** | Card do depoimento; dono do CSS `.testimonial__card*` e do estado `reduced` |
| `src/lib/components/HeaderNav.svelte` | **criar** | Nav do header; dono do markup/CSS/ativo; `navEl` bindable |
| `src/lib/components/StatsStrip.svelte` | **criar** | Seção de estatísticas de `sistemas` |
| `src/lib/components/MissingCard.svelte` | **criar** | Card "Sinal de Alerta" de `sistemas` |
| `src/lib/components/StackCard.svelte` | **criar** | Card de soluções de `sistemas` |
| `src/lib/components/PreviewFeatures.svelte` | **criar** | Lista de features do preview de `sistemas` |
| `src/lib/components/Testimonials.svelte` | modificar | Remove card (markup + CSS) e o seletor cruzado; usa `TestimonialCard` |
| `src/lib/components/Header.svelte` | modificar | Remove nav; mantém trap/overlay/brand/toggle; usa `HeaderNav` + helper |
| `src/lib/components/Solutions.svelte` | modificar | Usa `resolveHref` do helper |
| `src/lib/components/PageHero.svelte` | modificar | Usa `resolveHref` do helper |
| `src/lib/components/Footer.svelte` | modificar | Usa `resolveHref` do helper |
| `src/routes/sistemas/+page.svelte` | modificar | Usa os 4 componentes extraídos |
| `tests/e2e/smoke.spec.ts` | modificar | Novos testes de contrato: focus trap, reduced motion e 18 cards |

**Não modificar:** `PhoneMockup.svelte` (exceção), `src/lib/app.css` (nenhum token novo), `src/routes/+page.svelte` (JSON-LD), `docs/`, `package.json`, `build/`.

---

## 4. Padrões a Seguir

- **Svelte 5 Runes:** `$props()` tipado; `$bindable()` para `navEl`; `$derived`/`$effect` com cleanup; sem `export let`/`onMount`.
- **Regra de fronteira de CSS (crítica neste PR):** todo elemento renderizado por um componente filho deve ter seu estilo **no próprio filho** ou usar classe global (`.glass-panel`, `.glass-panel-light`). Nunca depender de CSS do pai para elementos do filho — o hash de escopo do pai em raízes de filho é detalhe de compilador, não contrato. Aplicação: `TestimonialCard` leva `.testimonial__card*`; `HeaderNav` leva `.header__nav*`/`.header__link*`; `StackCard` usa `glass-panel-light` (global) + `.stack-card*` próprios.
- **CSS:** BEM `componente__elemento--modificador`; tokens `var(--color-*)`/`var(--font-*)`/`var(--spacing-*)`; breakpoints 768/1024; sem `!important`; sem hex novo; `@keyframes` específicos ficam no componente.
- **HTML/ARIA:** preservar exatamente `role="group"`/`aria-roledescription="slide"`/`aria-label`/`aria-hidden` do carrossel; `<nav aria-label="Navegação principal">`; `aria-controls`/`aria-expanded` do toggle; hierarquia h2 → h3; `role="list"` no `<ul>` do preview (decisão do #56).
- **TS:** `interface`/tipos inline nos props; `import type`; retorno explícito em `resolveHref`.
- **Ícones:** Material Symbols literais já existentes; `check:icons` varre todos os `.svelte`.
- **Formatação:** Prettier (tabs, single quotes, `printWidth: 100`, trailing comma) — rodar `npm run format` antes da verificação.

---

## 5. Decisões por Deferimento

### 5.1 `TestimonialCard` — **EXTRAIR** ✅

**Decisão:** extrair. O único bloqueio do §8 (seletor `.testimonials__carousel--reduced .testimonial__card`) é resolvido com uma **prop `reduced`** que aplica `class:testimonial__card--reduced` dentro do filho. Sem `:global`, sem confiar no hash do pai em raiz de filho.

**Props (exatas):**

```ts
let {
	testimonial,      // Testimonial — item do JSON
	index,            // number — índice real 0-based (0..total-1)
	total,            // number — 6
	isClone = false,  // boolean — cópia de bloco: aria-hidden="true", sem role/label
	reduced = false,  // boolean — prefers-reduced-motion vindo do pai
}: {
	testimonial: Testimonial;
	index: number;
	total: number;
	isClone?: boolean;
	reduced?: boolean;
} = $props();
```

`isClone` encapsula o invariante atual (`aria-hidden` ⇔ sem `role`/`aria-roledescription`/`aria-label`), evitando dois props que poderiam divergir. O pai calcula `isClone = idx < blockLen || idx >= 2 * blockLen` (equivalente a `isBlock1 || isBlock3`).

**Markup do filho (raiz idêntica ao atual):**

```svelte
<div
	class="testimonial__card glass-panel"
	class:testimonial__card--reduced={reduced}
	aria-hidden={isClone}
	role={isClone ? null : 'group'}
	aria-roledescription={isClone ? null : 'slide'}
	aria-label={isClone ? null : `Depoimento ${index + 1} de ${total}`}
>
	<!-- stars / text / author — linhas 525–540 movidas sem alteração -->
</div>
```

> `aria-hidden={isClone}` mantém o DOM atual: cards do meio renderizam `aria-hidden="false"` (atributo presente), clones `aria-hidden="true"`.

**Tipo `Testimonial`:** exportar do `<script module lang="ts">` do card e importar com `import type` no pai (Svelte 5 suporta tipos exportados do module script). **Fallback** se `svelte-check` reclamar: manter a interface duplicada no pai e no filho (estruturalmente checada na chamada) — sem criar pasta nova de tipos.

**Renderização no pai (3 blocos):** continua um único `{#each tripleBlock as t, idx}` (o "triple block" é a técnica de loop infinito; não são 3 blocos separados no markup):

```svelte
{#each tripleBlock as t, idx}
	{@const idxInBlock = idx % blockLen}
	{@const isClone = idx < blockLen || idx >= 2 * blockLen}
	<TestimonialCard
		testimonial={t}
		index={idxInBlock % total}
		{total}
		{isClone}
		reduced={prefersReducedMotion}
	/>
{/each}
```

**CSS movido (pai → filho):**

| Origem (`Testimonials.svelte`) | Conteúdo |
|---|---|
| 679–776 | `.testimonial__card`, `:hover`, media 768 (450px), `.testimonial__stars/__star/__text/__author/__avatar/__name/__role/__company` |
| 892–894 | `.testimonial__card { transition: none }` dentro de `@media (prefers-reduced-motion: reduce)` |
| novo | `.testimonial__card--reduced { scroll-snap-align: none; transition: none; }` |

**CSS removido do pai:** 674–677 (seletor cruzado) e 892–894. O pai **mantém** `class:testimonials__carousel--reduced` (669–672, `scroll-snap-type: none; scroll-behavior: auto`), que estiliza o próprio carrossel.

**Preservação de comportamento:**

- Autoplay/drag/scroll/aria-live/dots/pause: intocados.
- Medição em 133: o nome `.testimonial__card` não muda → `querySelector` continua. `offsetWidth` lê `width: min(350px, 80vw)` / `450px` definidos no filho.
- 18 cards, 6 slides reais, 12 clones: cobertos por teste novo (§7.3).
- Reduced motion: classe `--reduced` (JS) + media query (CSS) no filho ⇒ mesmo efeito de antes.

**Resultado:** `Testimonials` 904 → ≈ 784; `TestimonialCard` ≈ 145 (< 300).

### 5.2 `HeaderNav` — **EXTRAIR com `$bindable`** ✅

**Decisão:** extrair o nav completo (`<nav>` + links + CSS + `isActive`/`contactHref`). É a única forma de tirar ~110 linhas; a alternativa parcial (`HeaderNavLinks` só com o `{#each}`) economizaria ~35 linhas de CSS e ~14 de markup e obrigaria a manter `isActive`/hrefs no pai de qualquer jeito — menos ganho, sem risco menor.

**Avaliação "bindable ref + handlers" vs. monólito:**

| Abordagem | Refs | Handlers | Header final | Risco no trap |
|---|---|---|---|---|
| Monólito (atual) | — | — | 410 | zero |
| `HeaderNavLinks` (parcial) | nenhum | `onNavigate` | ~360 | muito baixo |
| **`HeaderNav` (completo)** | `navEl` bindable | `onNavigate` | **≈ 298** | baixo (1 binding) |
| `HeaderNav` + overlay | + overlay | — | ~290 | **alto — rejeitado** (overlay precisa ficar fora de `<header>`; ver §2.1) |

O trap continua 100% no pai: `headerEl`, `toggleEl`, `menuOpen`, `getHeaderFocusables()`, `Escape` e `closeMenu(true)` não mudam. O único vínculo novo é `navEl`.

**Props (exatas):**

```ts
let {
	navEl = $bindable(),           // HTMLElement | undefined — bind:this do <nav>
	open = false,                  // boolean — menuOpen
	navId = 'primary-navigation',  // string — id do nav (aria-controls do toggle)
	onNavigate,                    // (() => void) | undefined — clique em link (closeMenu(false))
}: {
	navEl?: HTMLElement;
	open?: boolean;
	navId?: string;
	onNavigate?: () => void;
} = $props();
```

**Markup/CSS movidos:** linhas **167–188** (nav + `{#each}` com `{@const}` de `href`/`isExternal`) e CSS **315–345 + 347–393**. O filho importa `site`, `base`, `page`, `getWhatsAppUrl` e `resolveHref`, e move `isActive` (19–28) e `contactHref` (30–34) — são funções puras sem dependência do trap.

**Pai (script):** remove `site`, `base`, `page`, `getWhatsAppUrl`, `isActive`, `contactHref` e `resolveHref` local; importa `HeaderNav` + `resolveHref` do helper. Mantém `NAV_ID` (usado no `aria-controls` do toggle) e passa `navId={NAV_ID}`.

**Pai (markup):**

```svelte
<HeaderNav navId={NAV_ID} open={menuOpen} bind:navEl onNavigate={() => closeMenu(false)} />
```

**Preservação do focus trap (checklist de implementação):**

1. `bind:this={navEl}` no `<nav>` do filho grava no prop `$bindable`; o `$effect` 88–92 do pai continua lendo `navEl` reativo.
2. O nav está sempre montado → binding disponível antes da primeira abertura.
3. `onKeydown`/`Escape`/`getHeaderFocusables()` intocados (DOM idêntico: brand → nav links → toggle).
4. `document` outside-click (`target.closest('.header')`) continua funcionando (nav dentro do header).
5. Overlay permanece no pai, fora de `<header>` (transform).
6. `aria-expanded`, `aria-controls="primary-navigation"`, `aria-label="Navegação principal"` e `class:header__nav--open` preservados.
7. `bind:menuOpen` do `+layout.svelte` intocado.

**Fallback** se `bind:this` em prop bindable não compilar: manter `navEl` local no filho e expor `onNavReady={(el) => (navEl = el)}` num `$effect` — mesmo contrato.

**Resultado:** `Header` 410 → ≈ 298 (limite; pode variar ±3 com o wrap do Prettier); `HeaderNav` ≈ 135 (< 300).

### 5.3 `PhoneMockup` — **MANTER (exceção documentada)** ✅

**Decisão:** não subdividir em `MapScreen`/`ChatScreen`.

Justificativa honesta:

- É uma **folha apresentacional**: zero props, zero estado, zero lógica, `aria-hidden="true"` na raiz. O tamanho é especificação visual, não complexidade.
- 470/579 linhas são CSS de blocos já comentados; os seletores descendentes (`.result-screen__map-marker .material-symbols-outlined` etc.) são internos e continuariam funcionando, mas o split criaria um contrato implícito novo: a paleta `--mockup-*` declarada no shell e consumida por dois filhos (herança de custom property) sem declaração no arquivo que a usa.
- Não há reuso, não há ganho de performance (o CSS total é o mesmo), não há testabilidade a ganhar.
- O boundary natural (`.result-screen__maps` × `.result-screen__whatsapp`) são dois `flex: 1` de um layout único; dividir separa uma composição que só faz sentido junta.

Registrar no PR como exceção aceita. Reavaliar apenas se o mockup virar configurável (props/screens).

### 5.4 `sistemas/+page.svelte` — **EXTRAIR 4 BLOCOS** ✅

Critério: um bloco BEM completo ↔ um arquivo com seu CSS completo (grids que posicionam o bloco ficam na página). Todos são repetidos ou seções autocontidas; nenhum depende de classe do pai.

| Componente | Props | Markup (linhas) | CSS (linhas) | Permanece na página |
|---|---|---|---|---|
| `StatsStrip.svelte` | `items: { icon: string; value: string; label: string }[]` | 39–53 | 242–301 + 509–522 | nada (seção inteira) |
| `MissingCard.svelte` | `icon: string; problem: string` | 118–133 (card) | 374–436 | `.missing-grid` 368–372 + media 524–526, 543–545 |
| `StackCard.svelte` | `icon: string; title: string; description: string` | 147–157 | 438–485 | `.page-section__grid--3col` |
| `PreviewFeatures.svelte` | `items: { icon: string; title: string; description: string }[]` | 90–103 (`<ul>` 92–102) | 311–365 + 528–530, 552–554 | `.preview` 304–309 + media 547–550 |

**Uso na página:**

```svelte
<StatsStrip items={sistemas.stats.items} />

<div class="missing-grid">
	{#each sistemas.missing.items as item}
		<MissingCard icon={item.icon} problem={item.problem} />
	{/each}
</div>

{#each sistemas.solutions.cards as card}
	<StackCard icon={card.icon} title={card.title} description={card.description} />
{/each}

<div class="preview">
	<PhoneMockup />
	<PreviewFeatures items={sistemas.preview.items} />
</div>
```

Detalhes obrigatórios:

- `StatsStrip` mantém `<section class="stats-strip" aria-label="Estatísticas-chave">` como raiz.
- `MissingCard` mantém `<article class="missing-card">` e o label "Sinal de Alerta".
- `StackCard` mantém `class="stack-card glass-panel-light"` (classe global) e o `<h3>`.
- `PreviewFeatures` mantém `<ul class="preview__features" role="list">` e os `<h3>` dos itens (decisão do #56).
- Classes BEM mantidas (`stats-strip*`, `missing-card*`, `stack-card*`, `preview__feature*`) — zero renomeação para o diff ficar mecânico.

**Rejeitado:** `SectionHeader`/`PageSection` compartilhados entre `sistemas`/`agentes`/`fabrica-midia` — os estilos divergem (padding 64×80, margin 56×48, subtítulo `body-lg`/`on-surface-variant` × `body-md`/`on-surface + 0.7`); compartilhar exigiria props de variante e arriscaria regressão visual nas 3 rotas. Fica fora do escopo.

**Resultado:** `sistemas` 556 → ≈ 271 (< 300). Novos arquivos: ~95, ~84, ~66, ~80 linhas.

### 5.5 Helper `resolveHref` — **EXTRAIR** ✅

Pré-requisito do `HeaderNav` (o pai e o filho precisariam da mesma função) e dedup real de 4 cópias existentes.

`src/lib/utils/paths.ts`:

```ts
import { base } from '$app/paths';

/** Prefixa caminhos internos (`/...`) com o base path configurado no SvelteKit. */
export function resolveHref(href: string): string {
	return href.startsWith('/') ? base + href : href;
}
```

Consumidores: `Header` (brand), `HeaderNav` (links), `Solutions` (3 cards), `PageHero` (2 CTAs), `Footer` (nav). Em cada um: remover o `const resolveHref = ...` local e o `import { base }` quando não houver outro uso. `Header` deixa de importar `base` (só o usava em `resolveHref`/`isActive`); `HeaderNav` mantém `base` (usado por `isActive`).

---

## 6. Ordem de Implementação

**Passo 0 — Baseline.** `npm run build` + `npm run preview`; screenshots 375×812 e 1440×900 de `/`, `/sistemas`, `/agentes`, `/fabrica-midia`; rodar `npm run test:e2e` (baseline verde); anotar `wc -l` dos 4 arquivos-alvo.

**Passo 1 — `$lib/utils/paths.ts`** (independente, mecânico). Criar o helper e migrar `Header`, `Solutions`, `PageHero`, `Footer`. Rodar `npm run check`.

**Passo 2 — `TestimonialCard`.** Criar o componente (§5.1); atualizar `Testimonials.svelte` (import + `{#each}` + remoção de CSS/seletor). `npm run check` + screenshot da home.

**Passo 3 — `HeaderNav`.** Criar o componente (§5.2); atualizar `Header.svelte` (import, tag, remoção de script/markup/CSS). `npm run check` + teste manual do menu mobile.

**Passo 4 — sistemas.** 4 sub-passos independentes, um commit lógico cada se possível: `StatsStrip` → `MissingCard` → `StackCard` → `PreviewFeatures`. Após cada um, `npm run check`.

**Passo 5 — Testes e2e de contrato** (§7.3): focus trap, reduced motion, 18 cards.

**Passo 6 — Formatação e verificação final.** `npm run format`; os 6 gates (§7.1); greps (§7.2); screenshots e axe (§7.4).

---

## 7. Verificação

### 7.1 Gates obrigatórios (CI `.github/workflows/ci.yml`)

```bash
npm run format:check
npm run lint
npm run check
npm run check:icons
npm run build
npm run test:e2e
```

Nenhum gate pode ser pulado; `test:e2e` reconstrói e sobe o preview na porta 4173.

### 7.2 Provas por grep / contagem

```bash
wc -l src/lib/components/Testimonials.svelte src/lib/components/TestimonialCard.svelte \
      src/lib/components/Header.svelte src/lib/components/HeaderNav.svelte \
      src/lib/components/PhoneMockup.svelte src/routes/sistemas/+page.svelte \
      src/lib/components/StatsStrip.svelte src/lib/components/MissingCard.svelte \
      src/lib/components/StackCard.svelte src/lib/components/PreviewFeatures.svelte

grep -rn "testimonials__carousel--reduced .testimonial__card" src   # 0
grep -rn ":global" src/lib/components/Testimonials.svelte src/lib/components/TestimonialCard.svelte  # 0
grep -rn "!important" src --include='*.svelte' --include='*.css'    # 0
git diff -U0 -- src | grep -E '^\+.*#[0-9a-fA-F]{3,8}[;,) ]'        # 0 (sem hex novo)
git diff -U0 -- src | grep -E '^\+.*:global'                        # 0
grep -rn "const resolveHref" src                                    # 0
grep -rn "wa.me" src                                                # só utils/whatsapp.ts + JSON-LD da home
```

### 7.3 Testes e2e novos (`tests/e2e/smoke.spec.ts`)

1. **Focus trap (mobile 390×844):** abrir o menu → `getByRole('link', { name: 'INÍCIO' })` recebe foco; `Tab` 5× chega ao toggle (`aria-controls="primary-navigation"`); `Tab` seguinte volta ao link da brand (wrap); `Shift+Tab` a partir da brand volta ao toggle; `Escape` devolve foco ao toggle e `aria-expanded="false"`.
2. **Reduced motion** (`test.use({ reducedMotion: 'reduce' })`): `#testimonials-carousel` tem a classe `--reduced`; `.testimonial__card` com `scroll-snap-align: none` e `transition-duration: 0s`; botão "Pausar" oculto.
3. **Estrutura do carrossel:** 18 `.testimonial__card`; 12 com `aria-hidden="true"`; 6 com `role="group"`.
4. **Autoplay/pausa (já existente):** mantém o teste atual do botão Pausar/Retomar.

### 7.4 Verificação visual e a11y

- Screenshots after em 375×812 e 1440×900 das 4 rotas; comparar com o baseline (mockup, nav desktop/mobile, cards, stats, missing, stack, preview).
- Menu mobile: abrir/fechar (Escape, clique fora, scroll, resize para desktop), scroll lock do body, `inert` do conteúdo.
- Carrossel: autoplay avança (~4 s), hover pausa, drag/snap funcionam, setas do teclado navegam, dots refletem `realIndex`, largura do card 350 (mobile) / 450 (≥768) — mede o `step` corretamente.
- `/sistemas`: 5 `<h2>`, stats com 3 itens, 6 missing cards, 3 stack cards, 4 features de preview, grid 5fr/6fr em 1024.
- axe (`@axe-core/playwright` ou `agent-browser_a11y`) em `/`, `/sistemas`, `/agentes`, `/fabrica-midia`: nenhuma violação serious/critical (baseline da home já é zero).

---

## 8. Riscos e Mitigações

| Risco | Probabilidade | Impacto | Mitigação |
|---|---|---|---|
| Reduced motion do card não aplicar após a extração | média | médio | Prop `reduced` + media query no filho; teste e2e com `reducedMotion: 'reduce'` + computed style |
| `navEl` bindable não propagar a tempo do foco inicial | baixa | alto (#51) | Nav sempre montado; teste de foco inicial e wrap; fallback `onNavReady` |
| Classe do pai usada em markup do filho (perde estilo) | média | alto (visual) | Regra de fronteira (§4); cada componente dono do seu CSS; checklist por componente; screenshots |
| Overlay movido/alterado por engano | baixa | alto (cobertura da viewport) | Overlay fica no pai, fora de `<header>`; nota explícita no código/PR |
| `bind:this` em prop `$bindable` não compilar | baixa | médio | Fallback documentado (§5.2); `npm run check` após o passo |
| Tipo `Testimonial` exportado do module script falhar no `svelte-check` | baixa | baixo | Fallback: interface duplicada nos dois arquivos (estruturalmente checada) |
| Prettier/lint acusarem após mover blocos | média | baixo | `npm run format` antes dos gates; `lint --fix` se necessário |
| `check:icons` quebrar por ícone movido | muito baixa | baixo | Ícones já estão no subset; o script varre todos os `.svelte` |
| Regressão no autoplay/scroll do carrossel | baixa | alto (#49/#56) | Nenhuma lógica tocada; teste de 18 cards + pausa + autoplay manual |
| Página `sistemas` com grid quebrado (filhos como grid items) | baixa | médio | Grids permanecem no pai; screenshots 375/768/1024/1440 |

---

## 9. Critérios de Aceitação e decisão `Closes` × `Refs`

### 9.1 Checklist deste PR

- [ ] `TestimonialCard.svelte` extraído; 18 cards (6 slides + 12 clones) e ARIA preservados.
- [ ] Reduced motion do card via prop `reduced` + media query no filho; **sem `:global`**.
- [ ] `HeaderNav.svelte` extraído; focus trap, `Escape`, foco inicial, clique fora, scroll lock e `aria-controls` preservados (teste e2e novo).
- [ ] `Header` sem `isActive`/`contactHref`/`navEl` local.
- [ ] `sistemas/+page.svelte` < 300 linhas com os 4 componentes extraídos.
- [ ] `resolveHref` em `$lib/utils/paths.ts`; zero cópias locais.
- [ ] `PhoneMockup` inalterado e registrado como exceção.
- [ ] `npm run format:check`, `lint`, `check`, `check:icons`, `build`, `test:e2e` verdes.
- [ ] Sem `!important`, sem hex novo, sem `:global` novo, sem dependência nova.
- [ ] Screenshots 375/1440 sem regressão nas 4 rotas; axe sem serious/critical.
- [ ] PR body com `Refs #54` + tabela de exceções.

### 9.2 Critérios da issue #54

| Critério | Status neste PR |
|---|---|
| Componentes < 300 linhas | **Parcial** — `sistemas` ≈ 271 ✅, `TestimonialCard`/`HeaderNav` ✅, `Header` ≈ 298 (borderline ±3); `Testimonials` ≈ 784 ❌ e `PhoneMockup` 579 ❌ (exceções) |
| Sem CSS duplicado | ✅ — card sai do pai; `resolveHref` 5→1; nav sai do header |
| Sem `!important` | ✅ (já era 0 desde o #70) |
| Sem hex solto no mockup | ✅ (já era 0 desde o #70) |
| `npm run check`/`build` sem regressão | ✅ |

### 9.3 Decisão: **`Refs #54`**

O critério "componentes < 300 linhas" **não** é integralmente atingível neste escopo:

| Componente | Linhas após | Motivo da exceção |
|---|---|---|
| `Testimonials.svelte` | ≈ 784 | A complexidade real é a state machine de autoplay/loop infinito (#49/#56) — ~460 linhas de script. Extrair para um módulo `.svelte.ts` exigiria cobertura de testes dedicada e é um refactor de comportamento, não de manutenibilidade. |
| `PhoneMockup.svelte` | 579 | Folha apresentacional sem lógica; split cosmético adicionaria contrato implícito de paleta entre arquivos (§5.3). |
| `Header.svelte` | ≈ 298 | Dentro do limite (borderline; pode variar ±3 com o Prettier). |
| `sistemas/+page.svelte` | ≈ 271 | Dentro do limite. |

O PR body deve usar `Refs #54` e incluir a tabela acima. Follow-ups sugeridos (não neste PR): (a) extrair a state machine do carrossel para `$lib/utils/carousel.svelte.ts` com testes e2e de autoplay/loop; (b) reavaliar o mockup apenas se ele ganhar props.

---

## 10. Fora do Escopo

- `SectionHeader`/`PageSection` compartilhados entre rotas (estilos divergentes — §5.4).
- Tokenização de `gap: 24px` nos grids das páginas (`--spacing-gutter` já existe; mudança de 1 linha × 4, sem ganho de manutenção relevante agora).
- Qualquer mudança em `app.css`, tokens, SEO, copy, imagens ou dependências.
- Extração do controlador do carrossel (follow-up dedicado).

---

## 11. Referências

- Issue: [#54](https://github.com/zan-ia/landpage/issues/54) · Plano da fase 1: [`issue-54-maintainability-refactor.md`](./issue-54-maintainability-refactor.md) (§8)
- Docs: [`docs/INSTITUCIONAL.md`](../../docs/INSTITUCIONAL.md)
- Skills: `svelte-conventions`, `css-conventions`, `html-conventions`, `style-architecture`, `typescript-conventions`, `project-organization`
- Padrões de extração: `Seo.svelte` (#69), `PhoneMockup.svelte` (#70), `PageHero.svelte`/`PageCTA.svelte`
- Helper existente: `src/lib/utils/whatsapp.ts`
- Tokens: `src/lib/app.css` (`--color-primary-a10`, `--color-on-surface-variant`, `--font-body`, `--spacing-gutter`)
- CI: `.github/workflows/ci.yml` · e2e: `tests/e2e/smoke.spec.ts`
