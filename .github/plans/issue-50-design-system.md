# Plano de Implementação — Issue #50: consolidar design system — CTA, glass, ritmo de seções, gutter e tipografia mobile

**Data:** 2026-12-11
**Tipo:** melhoria
**Complexidade:** Alta
**Branch:** `improve/design-system`

---

## 1. Resumo da Abordagem

Consolidar as receitas visuais duplicadas em dois níveis: utilitários globais no `app.css` (`.btn`, `.btn--primary`, `.btn--ghost`, `.btn--whatsapp`, `.btn--lg`, `.glass-panel`, `.glass-panel--elevated`) e tokens semânticos de layout (`--section-padding`, `--section-header-gap`, `--content-gutter` e variantes `-desktop`). Em seguida, migrar os componentes para usar os utilitários, apagando as regras locais duplicadas e mantendo apenas modificadores específicos (tamanho do CTA do hero, acento `border-top` dos cards de conversão, exceção de performance do carrossel). O resultado esperado é uma redução relevante de CSS duplicado, alinhamento do conteúdo com o header/footer em 64 px no desktop e h1/h2 de 32 px no mobile — com deltas visuais intencionais documentados na seção 9.

A implementação é **CSS-only**: nenhuma dependência nova, nenhum Tailwind, nenhuma mudança de lógica, rotas, dados ou acessibilidade semântica. A issue #50 está aberta e o checklist completo é alcançável, portanto o PR deve usar **`Closes #50`**.

---

## 2. Estado Atual Verificado (evidências)

> Tudo abaixo foi conferido no código na branch `improve/design-system` (HEAD `247df3a`), não apenas no texto da issue. Onde a issue diverge do código, a correção está registrada em 2.6.

### 2.1 CTAs — inventário real

| # | Componente / elemento | Link | Classes atuais | Background / texto | Fonte / peso | Padding | Raio | Hover / active |
|---|------------------------|------|----------------|--------------------|--------------|---------|------|----------------|
| 1 | `Hero.svelte:48` — `hero__cta` | WhatsApp | `hero__cta` | `--color-primary-container` / `--color-on-primary-container` | display 24 px / 700 | 16px 32px | `--radius-md` (12) | glow maior; ícone `translateX(4px)`; active `scale(.95)` |
| 2 | `Solutions.svelte:67` — `solutions__cta` | WhatsApp | `solutions__cta` | transparente / `--color-primary` | display 16 px / 400 (herdado) | 16px 32px | `--radius-full` | fundo `primary-a08`, borda `primary-a40` |
| 3 | `CTA.svelte:14` — `cta__button` | WhatsApp | `cta__button` | `--color-whatsapp` / `--color-on-whatsapp` | display 24 px / 400 (herdado) | 20px 32px | `--radius-sm` (8) | `scale(1.05)`; active `scale(.95)` |
| 4 | `PageHero.svelte:61` — `page-hero__cta--primary` | WhatsApp | `page-hero__cta page-hero__cta--primary` | `--color-primary-container` / `--color-on-primary-container` | display 16 px / 600 | 14px 28px | `--radius-sm` | `translateY(-2px)` + glow |
| 5 | `PageHero.svelte:71` — `page-hero__cta--secondary` | interno | `page-hero__cta page-hero__cta--secondary` | transparente / `--color-on-surface` + borda `--color-outline-variant` | display 16 px / 600 | 14px 28px | `--radius-sm` | borda `primary-container`; `translateY(-2px)` |
| 6 | `PageCTA.svelte:26` — `page-cta__button` | WhatsApp | `page-cta__button` | `--color-whatsapp` / `--color-on-whatsapp` | display 24 px / 600 | 18px 32px | `--radius-sm` | `scale(1.04)` |
| 7 | `+error.svelte:29` — `error-page__cta--primary` | interno (`/`) | `error-page__cta error-page__cta--primary` | `--color-primary-container` / `--color-on-primary-container` | display 16 px / 600 | 14px 28px | `--radius-sm` | `translateY(-2px)` + glow |
| 8 | `+error.svelte:31` — `error-page__cta--secondary` | WhatsApp | `error-page__cta error-page__cta--secondary` | transparente / `--color-on-surface` + borda `--color-outline-variant` | display 16 px / 600 | 14px 28px | `--radius-sm` | borda `primary-container`; `translateY(-2px)` |
| — | `FloatingWhatsApp.svelte:60` — FAB | WhatsApp | `floating-whatsapp` | `--color-whatsapp` / `--color-on-whatsapp` | ícone 28 px | 56×56 px | `--radius-full` | `scale(1.1)`; active `scale(.95)` |

**Contagem real:** 8 elementos de CTA + 1 FAB. Existem **4 receitas de CTA primário** (linhas 1, 3, 4 e 6 — a issue está correta) e **2 receitas de CTA ghost** (linhas 5 e 8 são idênticas entre si; a linha 2 é uma variante pill). O FAB não é CTA de conteúdo: é um botão flutuante exclusivo de WhatsApp e deve permanecer como está.

**CSS compartilhável identificado:** padding, raio, tipografia, transições, hover/active e foco de todos os 8 elementos. As diferenças legítimas são apenas: (a) tamanho (hero/finais maiores), (b) cor (WhatsApp verde), (c) acentos locais (wrapper do hero, actions do page hero).

**`app.css` hoje:** não existe nenhum utilitário de botão — confirmado por `grep` (`\.btn`, `--section-padding`, `--content-gutter` = 0 resultados). Os estilos de CTA vivem integralmente em cada componente.

### 2.2 Glass — receitas reais

| # | Origem | Definição atual | Borda / raio | Onde é usada |
|---|--------|------------------|--------------|--------------|
| 1 | `app.css:353-357` `.glass-panel` | `rgba(15,23,42,.7)` + `blur(12px)` | **sem borda, sem raio** | Solutions (3 cards), Authority (card), Differential, CTA, PageCTA, FeatureCard, TestimonialCard, +error, fusion card (`fabrica-midia`) |
| 2 | `app.css:359-364` `.glass-panel-light` | `rgba(255,255,255,.03)` + `blur(16px)` | borda 1px `rgba(255,255,255,.06)`; **sem raio** | `StackCard.svelte:13`; `agentes/+page.svelte:68,95` (metric/conn) |
| 3 | `TestimonialCard.svelte:56-79` | `rgba(255,255,255,.03)` | borda 1px `--color-primary-a10`; raio `--radius-lg`; `backdrop-filter: none` (perf, 18 cards) | Carrossel de depoimentos |
| 4 | `Authority.svelte:154-162` `.authority__stat` | `rgba(15,23,42,.7)` + `blur(12px)` | borda 1px `--color-primary-a10` + `border-left: 3px` primary; raio `--radius-md` | Stats 20+/100% |
| 5 | `ProcessStep.svelte:24-35` (adjacente, **não é glass**) | `rgba(12,19,36,.5)` | borda 1px `--color-primary-container-a10`; raio `--radius-md`; sem `backdrop-filter` | Etapas de processo |
| 6 | Skill `css-conventions` (linhas 114-121) e `style-architecture` (61-66) | `rgba(255,255,255,.03)` + `blur(24px)` | borda 1px `rgba(186,242,255,.1)`; raio `--radius-lg` | Documentação — **não corresponde ao código** |

**Contagem real:** 4 receitas de glass em código (`glass-panel`, `glass-panel-light`, TestimonialCard, Authority stat) + 1 receita desatualizada na skill. A issue diz "três"; o número correto é **4 + 1 doc**. `PageHero` badge é badge sólido (sem blur), `MissingCard` usa `--color-surface-container` sólido e `ProcessStep` é um card translúcido sem blur — nenhum deles entra no escopo de glass.

**Bug confirmado:** `.glass-panel` realmente não inclui `border` nem `border-radius`; todos os consumidores redefinem os dois localmente. `.glass-panel-light` também não tem raio.

### 2.3 Ritmo vertical das seções

| Escopo / arquivo | Padding vertical mobile | Padding vertical desktop | Padding inline mobile | Padding inline desktop |
|------------------|--------------------------|---------------------------|------------------------|-------------------------|
| Home — `Authority.svelte:47-52` | 96 px | 96 px | 16 px | **16 px** |
| Home — `Solutions.svelte:76-78` | 96 px | 96 px | 16 px | **16 px** |
| Home — `Differential.svelte:33-43` | 96 px | 96 px | 16 px | **16 px** |
| Home — `Testimonials.svelte:90-92` | 96 px | 96 px | 16 px | **16 px** |
| Home — `CTA.svelte:22-25` | 96 px | 96 px | 16 px | **16 px** |
| `PageHero.svelte:86-96` | 120 topo / 80 base | 120 / 80 | 16 px | **16 px** |
| `PageCTA.svelte:38-41` | 80 px | 80 px | 16 px | **16 px** |
| `+error.svelte:43-49` | 120 / 80 | 120 / 80 | 16 px | **16 px** |
| `sistemas/+page.svelte:158-160,222-225` | 64 px | 96 px | 16 px | 64 px |
| `agentes/+page.svelte:118-120` | 80 px | 80 px | 16 px | **16 px** |
| `fabrica-midia/+page.svelte:113-115` | 80 px | 80 px | 16 px | **16 px** |
| `StatsStrip.svelte:26-31,86-89` | 32 px | 48 px | 16 px | 64 px |
| `Header.svelte:177,205-209` | 16 px | 16 px | 16 px | 64 px |
| `Footer.svelte:28-38` | 48 px | 48 px | 16 px | 64 px |

**Gaps de header de seção:** home 64 px (`Solutions:85-91`, `Testimonials:99-105`); sistemas 56 px (`176-182`); agentes/fábrica 48 px (`127-133`, `122-128`); label do Differential 48 px (`45-51`). A issue está correta: **96/80/64 px de ritmo vertical + 48/56/64 px de gap**.

### 2.4 Gutter

| Token / uso | Valor | Evidência |
|-------------|-------|-----------|
| `--spacing-margin-mobile` | 16 px | `app.css:251` |
| `--spacing-margin-desktop` | 64 px | `app.css:252` |
| Usos de `--spacing-margin-desktop` | Header, Footer, StatsStrip e `sistemas` | `grep` = 4 ocorrências |
| Conteúdo no desktop | 16 px em home, PageHero, PageCTA, +error, agentes, fábrica | `padding: ... var(--spacing-margin-mobile)` sem override |

**Bug confirmado:** o conteúdo alinha a 16 px no desktop enquanto header/footer alinham a 64 px. Em viewport ≥ 768 px, a borda esquerda do conteúdo fica 48 px fora da linha do logo/nav.

### 2.5 Tipografia mobile (h1/h2)

| Componente | Token atual | Tamanho mobile | Tamanho ≥ 768 px | Evidência |
|-------------|-------------|----------------|-------------------|-----------|
| `Hero` h1 | `headline-lg-mobile` | 32 px | `display-lg` 64 px | `Hero.svelte:135-147` |
| `Authority` h2 | `headline-lg` | **40 px** | 40 px | `Authority.svelte:132-137` |
| `Solutions` h2 | `headline-lg` | **40 px** | 40 px | `Solutions.svelte:93-98` |
| `Testimonials` h2 | `headline-lg` | **40 px** | 40 px | `Testimonials.svelte:107-111` |
| `Differential` h2 | `headline-lg-mobile` | 32 px | `headline-lg` 40 px | `Differential.svelte:101-112` |
| `PageHero` h1 | `headline-lg` | **40 px** | `display-lg` 64 px | `PageHero.svelte:151-158,245-249` |
| `PageCTA` h2 | `headline-lg-mobile` | 32 px | 40 px | `PageCTA.svelte:56-62,99-103` |
| `+error` h1 | `headline-lg-mobile` | 32 px | 40 px | `+error.svelte:77-83,138-142` |
| Rotas (`page-section__title`) h2 | `headline-lg-mobile` | 32 px | 40 px | `sistemas:184-190`; `agentes:135-140`; `fabrica:130-135` |

**O token `--font-size-headline-lg-mobile: 32px` já existe** (`app.css:205`) desde antes da issue. O problema não é a ausência do token, e sim a **não adoção** em Authority, Solutions, Testimonials e PageHero. A issue está correta ao apontar os 40 px no mobile, mas a correção é aplicar o token existente, não criar outro.

### 2.6 Correções ao texto da issue

| Afirmação da issue | Realidade verificada |
|--------------------|----------------------|
| "Quatro tratamentos de CTA primário" | Correta para primários (Hero, CTA, PageHero/error, PageCTA); existem ainda 2 receitas ghost e o FAB. |
| "Três receitas de glass" | São 4 em código + 1 na skill; `.glass-panel-light` é uma segunda receita global. |
| "`.glass-panel` não inclui borda/raio" | Correta — confirmado em `app.css:353-357`. |
| "Ritmo 96/80/64" | Correta; adicionalmente há 120/80 no PageHero/error e 32/48 no StatsStrip. |
| "Gutter 16 vs 64" | Correta; 64 px só em header/footer/stats/sistemas. |
| "h2 de 40 px em Authority/Solutions/Testimonials" | Correta; PageHero h1 também está 40 px no mobile. |
| "`headline-lg-mobile`" | O token já existe; falta adoção. |

---

## 3. Arquivos a Modificar

| Arquivo | Ação | Justificativa |
|---------|------|---------------|
| `src/lib/app.css` | modificar | Tokens de ritmo/gutter, utilitários `.btn*`, glass base/elevado, remoção de `.glass-panel-light`. |
| `src/lib/components/Hero.svelte` | modificar | CTA → `.btn--primary .btn--lg`; gutter tokens; remoção de CSS local. |
| `src/lib/components/Solutions.svelte` | modificar | CTA → `.btn--ghost`; glass base; padding/header tokens; título mobile; hover border tokenizado. |
| `src/lib/components/CTA.svelte` | modificar | Card → `glass-panel--elevated`; botão → `.btn--whatsapp .btn--lg`; padding tokens. |
| `src/lib/components/PageHero.svelte` | modificar | CTAs → `.btn--primary` / `.btn--ghost`; gutter tokens; h1 mobile token. |
| `src/lib/components/PageCTA.svelte` | modificar | Card → elevated; botão → `.btn--whatsapp .btn--lg`; padding tokens. |
| `src/lib/components/Authority.svelte` | modificar | Padding/título mobile; glass base no card; stat → `glass-panel` + override de raio/borda. |
| `src/lib/components/Differential.svelte` | modificar | Card → elevated; padding/header tokens. |
| `src/lib/components/Testimonials.svelte` | modificar | Padding/header tokens; título mobile. |
| `src/lib/components/TestimonialCard.svelte` | modificar | Remover background/borda/raio locais; manter `backdrop-filter: none` (performance). |
| `src/lib/components/FeatureCard.svelte` | modificar | Remover borda/raio duplicados (glass base fornece). |
| `src/lib/components/StackCard.svelte` | modificar | `glass-panel-light` → `glass-panel`; remover borda/raio locais. |
| `src/lib/components/StatsStrip.svelte` | modificar | Gutter tokens (sem delta visual). |
| `src/lib/components/Header.svelte` | modificar | Gutter tokens (sem delta visual). |
| `src/lib/components/Footer.svelte` | modificar | Gutter tokens (sem delta visual). |
| `src/routes/+error.svelte` | modificar | Card → elevated; CTAs → utilitários; gutter tokens. |
| `src/routes/sistemas/+page.svelte` | modificar | `page-section` tokens; header gap token. |
| `src/routes/agentes/+page.svelte` | modificar | `page-section` tokens + gutter desktop; `glass-panel-light` → `glass-panel`; header gap. |
| `src/routes/fabrica-midia/+page.svelte` | modificar | `page-section` tokens; fusion card → elevated; header gap. |
| `.opencode/skills/css-conventions/SKILL.md` | modificar (doc) | Corrigir receita de glass e documentar `.btn*`; remover exemplo falso de CTA. |
| `.opencode/skills/style-architecture/SKILL.md` | modificar (doc) | Corrigir glass; documentar botões, ritmo e tipografia mobile. |
| `.opencode/agents/planejador.md` | modificar (doc) | Substituir `.glass-panel-light`/classes inexistentes pelas classes reais. |
| `.github/agents/planejador.agent.md` | modificar (doc, cópia legada) | Sincronizar a tabela de classes globais. |
| `.opencode/skills/criar-pagina-institucional/SKILL.md` | modificar (doc) | Linha 45: blur(24) → blur(12) + borda/raio. |
| `.opencode/skills/css-comparison-workflow/SKILL.md` | modificar (doc) | Linha 58: blur(24) → blur(12). |
| `.opencode/skills/html-conventions/SKILL.md` | modificar (doc) | Exemplo de CTA com `glass-panel` → `btn btn--whatsapp` (ou `btn--primary`). |

> Documentação: as skills são atualizadas porque a issue conta a skill como uma das "receitas" e porque `.glass-panel-light` será removida. Sem isso, o próximo agente reintroduz a receita antiga. As cópias legadas em `.github/skills/` não incluem `css-conventions`/`style-architecture`; por isso só o agente legado é sincronizado.

---

## 4. Design dos Tokens (`app.css`)

### 4.1 Ritmo de seções e gutter

Adicionar no bloco `:root` (após `--spacing-container-max`, antes de `Layout fixo`):

```css
/* Ritmo de seções e gutter (issue #50) */
--section-padding: 64px;              /* vertical mobile/tablet */
--section-padding-desktop: 96px;      /* vertical ≥ 768px */
--section-header-gap: 48px;           /* header → conteúdo no mobile */
--section-header-gap-desktop: 64px;   /* header → conteúdo ≥ 768px */
--content-gutter: var(--spacing-margin-mobile);        /* 16px */
--content-gutter-desktop: var(--spacing-margin-desktop); /* 64px */
```

**Justificativa de nomes:** seguem o padrão existente `-mobile`/`-desktop` (`--spacing-margin-mobile`, `--spacing-margin-desktop`) e o nome pedido na issue (`--section-padding`, `--section-header-gap`). `--content-gutter` é um alias semântico dos tokens de margem: evita repetir `--spacing-margin-*` em 10 componentes e torna explícito o contrato de alinhamento com header/footer. Os valores `-desktop` referenciam os tokens existentes, sem duplicar o literal 64.

**Aplicação padrão nos componentes:**

```css
.section {
	padding: var(--section-padding) var(--content-gutter);
}

@media (min-width: 768px) {
	.section {
		padding: var(--section-padding-desktop) var(--content-gutter-desktop);
	}
}
```

**Alinhamento resultante:** em ≥ 768 px, `padding-inline: 64px` + `max-width: 1440px` faz a borda do conteúdo coincidir com a borda interna do header/footer. Em 1440 px de viewport, ambos os conteúdos começam em x=64; em 1920 px, ambos começam em x=304 (centralização do container de 1440 + 64). Em < 768 px, ambos usam 16 px.

**Exceções mantidas:** PageHero/+error mantêm 120 px de topo e 80 px de base (compensam o header fixo; são heróis, não seções de conteúdo). StatsStrip mantém 32/48 px (é uma faixa, não uma seção). Differential usa o token de header gap no label.

### 4.2 Botões — utilitários globais

Adicionar ao `app.css` (depois de `.glass-panel` e antes das animações):

```css
/* ── Botões (issue #50) ── */
.btn {
	display: inline-flex;
	align-items: center;
	justify-content: center;
	gap: 8px;
	padding: 14px 28px;
	border: 1px solid transparent;
	border-radius: var(--radius-sm);
	font-family: var(--font-display);
	font-size: var(--font-size-body-md);
	font-weight: var(--font-weight-semibold);
	line-height: var(--line-height-body-md);
	text-decoration: none;
	color: inherit;
	transition:
		background-color 0.3s,
		border-color 0.3s,
		box-shadow 0.3s,
		transform 0.2s;
}

.btn--lg {
	gap: 12px;
	padding: 18px 32px;
	font-size: var(--font-size-headline-md);
}

.btn--primary {
	background: var(--color-primary-container);
	color: var(--color-on-primary-container);
	box-shadow: var(--shadow-glow-primary);
}

.btn--primary:hover {
	box-shadow: var(--shadow-glow-primary-hover);
	transform: translateY(-2px);
}

.btn--ghost {
	background: transparent;
	color: var(--color-primary);
	border-color: var(--color-primary-a20);
}

.btn--ghost:hover {
	background: var(--color-primary-a08);
	border-color: var(--color-primary-a40);
}

/* Exceção semântica: verde SÓ para links de WhatsApp. */
.btn--whatsapp {
	background: var(--color-whatsapp);
	color: var(--color-on-whatsapp);
	box-shadow: var(--shadow-whatsapp);
}

.btn--whatsapp:hover {
	transform: translateY(-2px);
}

.btn:active {
	transform: scale(0.97);
}

@media (prefers-reduced-motion: reduce) {
	.btn {
		transition: none;
	}

	.btn:hover,
	.btn:active {
		transform: none;
	}
}
```

**Decisões e justificativas:**

| Decisão | Justificativa |
|---------|---------------|
| `border: 1px solid transparent` no `.btn` base | Normaliza a altura entre sólidos e ghost (hoje o ghost é 2 px mais alto por causa da borda). Não altera a largura (`box-sizing: border-box` global). |
| Base 14×28, 16 px, peso 600 | É exatamente a receita atual de PageHero/error (linhas 4, 5, 7, 8) — o maior número de CTAs já está nesse padrão. |
| `.btn--lg` 18×32, 24 px, gap 12 | Ponto médio dos CTAs grandes atuais (16/32, 18/32, 20/32). Mantém PageCTA idêntico; Hero muda 2 px no padding vertical; CTA muda 2 px. |
| Raio único `--radius-sm` | 6 dos 8 CTAs já usam 8 px. Hero (12) e Solutions (pill) convergem — delta documentado. |
| Peso único 600 | Padrão da convenção de tipografia (`--font-weight-semibold`). Hero deixa de ser 700; CTA deixa de ser 400. |
| `line-height: var(--line-height-body-md)` | Reproduz a herança atual do body (1.6), sem alterar a altura dos botões existentes. |
| Hover: `translateY(-2px)` + glow (primary) / fundo+borda (ghost) / lift (WhatsApp) | Unifica a microinteração; remove `scale(1.04/1.05)` e o translate do ícone do hero. `:active` único `scale(.97)`. |
| Foco global, sem override por variante | O `:focus-visible` de `app.css:347-350` (2 px, `outline-offset: 3px`) desenha o anel **fora** do botão, sobre o fundo da página; o contraste é alto tanto para botões cyan quanto verdes. O par cyan/verde tem 2.14:1, mas não é o par adjacente ao anel por causa do offset. |
| Verde só via `.btn--whatsapp` | A regra "verde só para WhatsApp" é aplicada por intenção: nenhum outro componente deve usar a classe. Hero e PageHero continuam cyan porque são primários de marca, não CTAs de conversão verdes. |
| `@media (prefers-reduced-motion)` | Remove transição/transform para quem prefere movimento reduzido; sombras de hover continuam (não são movimento). |

**Por que não `.btn--sm`/`.btn--outline`?** Só existem dois tamanhos reais (base e grande). Criar variantes sem uso aumentaria a dívida que a issue quer reduzir.

### 4.3 Glass — duas classes

Substituir o bloco atual de `.glass-panel`/`.glass-panel-light` por:

```css
/* ── Glass Panel (issue #50) ── */
.glass-panel {
	background: rgba(15, 23, 42, 0.7);
	backdrop-filter: blur(12px);
	-webkit-backdrop-filter: blur(12px);
	border: 1px solid var(--color-primary-a10);
	border-radius: var(--radius-lg);
}

.glass-panel--elevated {
	border-color: var(--color-primary-a20);
	border-radius: var(--radius-xl);
}
```

**Justificativa:**

- Mantém os valores reais de background/blur já usados por 9 componentes (sem mudar a identidade visual dos cards existentes); adiciona apenas `border` e `radius` que estavam duplicados em cada consumidor.
- `.glass-panel--elevated` é um modificador BEM (não uma terceira receita): reutiliza o mesmo background/blur e eleva borda (a20) e raio (xl). É o padrão já usado por Differential (`a20` + `radius-xl`), PageCTA e +error (`radius-xl`) — ou seja, a classe descreve o que os cards de destaque já fazem.
- Remover `.glass-panel-light` elimina a segunda receita global. Os 3 consumidores passam a usar `.glass-panel`. Sobre o body `#070d1f`, a composição de `rgba(255,255,255,.03)` resulta em ~`#0e1426` e a de `rgba(15,23,42,.7)` em ~`#0d1427` — delta visual praticamente nulo; a borda passa de `a08` para `a10` e o blur de 16 para 12.
- `TestimonialCard` mantém `backdrop-filter: none` como **override de performance** (18 cards no carrossel), não como receita alternativa. Background/borda/raio vêm do `.glass-panel`.
- O literal `rgba(15,23,42,.7)` fica uma única vez no `app.css` (fonte dos tokens), conforme a exceção permitida para `rgba()` em glass.

### 4.4 Tipografia mobile

Não criar token: `--font-size-headline-lg-mobile: 32px` já existe (`app.css:205`). Aplicar o padrão já usado por Differential/PageCTA/+error:

```css
.title {
	font-size: var(--font-size-headline-lg-mobile);
}

@media (min-width: 768px) {
	.title {
		font-size: var(--font-size-headline-lg);
	}
}
```

Em Authority/Solutions/Testimonials (h2) e PageHero (h1, cujo override ≥ 768 continua `display-lg`). Isso elimina os 40 px no mobile sem criar token novo.

---

## 5. Mapa de Migração (por componente)

### 5.1 `Hero.svelte`

| Item | Mudança |
|------|---------|
| Markup (48) | `class="hero__cta"` → `class="btn btn--primary btn--lg"` |
| CSS `.hero` (61-72) | `padding-left/right: var(--spacing-margin-mobile)` → `padding-inline: var(--content-gutter)`; adicionar `@media (min-width: 768px) { padding-inline: var(--content-gutter-desktop); }` |
| CSS `.hero__cta` (167-198) | **Remover** todo o bloco (base, `:hover`, `:active`, `.hero__cta-icon`, `.hero__cta:hover .hero__cta-icon`). |
| Mantém | `.hero__cta-wrapper` (`padding-top: 32px`), título mobile (já 32/64), badge, discovery. |
| Delta | Raio 12→8; padding-y 16→18; peso 700→600; hover perde translate do ícone e ganha lift; active .95→.97. |

### 5.2 `Solutions.svelte`

| Item | Mudança |
|------|---------|
| Markup (67) | `class="solutions__cta"` → `class="btn btn--ghost"` (remover a classe local) |
| CSS `.solutions` (76-78) | `padding: var(--section-padding) var(--content-gutter);` + media 768 com tokens desktop |
| CSS `.solutions__header` (85-91) | `margin-bottom: var(--section-header-gap);` + media 768 desktop |
| CSS `.solutions__title` (93-98) | Base mobile token + media 768 `--font-size-headline-lg` |
| CSS `.solutions__card` (124-134) | Remover `border-radius` e `border` (glass base fornece); hover `border-color: rgba(186,242,255,.5)` → `var(--color-primary-a40)` |
| CSS `.solutions__cta` (212-232) | **Remover** todo o bloco. |
| Delta | Pill → 8 px; padding 16/32 → 14/28; gap 12→8; hover ganha lift; mobile: seção 96→64 vertical, header gap 64→48; título 40→32; desktop gutter 16→64; hover border 0.5→0.4. |

### 5.3 `CTA.svelte`

| Item | Mudança |
|------|---------|
| Markup (9) | `class="cta__card glass-panel"` → `class="cta__card glass-panel glass-panel--elevated"` |
| Markup (14) | `class="cta__button"` → `class="btn btn--whatsapp btn--lg"` |
| CSS `.cta` (22-25) | Tokens de padding + media 768 |
| CSS `.cta__card` (27-38) | Remover `border-radius` (elevated fornece 24); manter padding 40, `border-top: 4px`, shadow e layout |
| CSS `.cta__button` (54-75) | **Remover** todo o bloco. |
| Delta | Card: raio 16→24 + borda 1px a20 nas laterais/base (topo continua 4 px primary). Botão: padding-y 20→18; peso 400→600; hover scale→lift; active .95→.97. Mobile: seção 96→64; desktop gutter 64. |

### 5.4 `PageHero.svelte`

| Item | Mudança |
|------|---------|
| Markup (61) | `class="page-hero__cta page-hero__cta--primary"` → `class="btn btn--primary"` |
| Markup (71) | `class="page-hero__cta page-hero__cta--secondary"` → `class="btn btn--ghost"` |
| CSS `.page-hero` (86-96) | `padding: 120px var(--content-gutter) 80px;` + media 768 `padding-inline: var(--content-gutter-desktop);` |
| CSS `.page-hero__cta*` (187-224) | **Remover** base + primary + secondary (incluindo hovers). |
| CSS `.page-hero__title` (151-158) | Base `--font-size-headline-lg-mobile`; media 768 continua `display-lg` |
| Delta | Botões: primary ganha 2 px de altura (borda transparente) e `:active` .97; secundário ganha fundo `primary-a08` no hover. h1 mobile 40→32. Desktop gutter 16→64. |

### 5.5 `PageCTA.svelte`

| Item | Mudança |
|------|---------|
| Markup (20) | `class="page-cta__card glass-panel"` → `class="page-cta__card glass-panel glass-panel--elevated"` |
| Markup (26) | `class="page-cta__button"` → `class="btn btn--whatsapp btn--lg"` |
| CSS `.page-cta` (38-41) | Tokens de padding + media 768; mobile bottom `calc(var(--section-padding) + var(--fab-clearance) + env(...))` |
| CSS `.page-cta__card` (43-54) | Remover `border-radius`; manter padding 48/32, `border-top`, shadow |
| CSS `.page-cta__button` (71-91) | **Remover** todo o bloco. |
| Delta | Card ganha borda 1px a20 nas laterais/base. Botão: hover scale→lift; active .97. Seção 80→64 mobile / 80→96 desktop; gutter 64 desktop. |

### 5.6 `+error.svelte`

| Item | Mudança |
|------|---------|
| Markup (17) | `class="error-page__card glass-panel"` → `class="error-page__card glass-panel glass-panel--elevated"` |
| Markup (29, 31) | Primário → `class="btn btn--primary"`; secundário → `class="btn btn--ghost"` |
| CSS `.error-page` (43-49) | `padding: 120px var(--content-gutter) 80px;` + media 768 gutter desktop |
| CSS `.error-page__card` (51-63) | Remover `border-radius`; manter padding, `border-top`, shadow |
| CSS `.error-page__cta*` (100-136) | **Remover** base/primary/secondary/hovers |
| Delta | Card ganha borda lateral/base 1px a20; botões ganham active .97; secundário ganha fundo no hover. Gutter desktop 64. |

### 5.7 `Authority.svelte`

| Item | Mudança |
|------|---------|
| CSS `.authority` (47-52) | `padding: var(--section-padding) var(--content-gutter);` + media 768 desktop; manter `max-width`, `margin: auto`, `border-top` |
| CSS `.authority__card` (84-90) | Remover `border-radius` e `border` (glass base fornece) |
| CSS `.authority__title` (132-137) | Base mobile token + media 768 `headline-lg` |
| Markup stat (33-40) | `<div class="authority__stat">` → `<div class="authority__stat glass-panel">` |
| CSS `.authority__stat` (154-162) | Remover `background` e `backdrop-filter` (glass base); manter padding, `border-radius: var(--radius-md)`, `border-left: 3px solid var(--color-primary)` |
| Delta | Stat: sem delta (background/blur já eram idênticos ao glass base); card sem delta. Mobile seção 96→64; título 40→32; desktop gutter 64. |

### 5.8 `Differential.svelte`

| Item | Mudança |
|------|---------|
| Markup (6) | `class="differential__card glass-panel"` → `class="differential__card glass-panel glass-panel--elevated"` |
| CSS `.differential` (33-43) | Tokens de padding + media 768 |
| CSS `.differential__header` (45-51) | `margin-bottom: var(--section-header-gap);` + media 768 desktop |
| CSS `.differential__card` (68-82) | Remover `border-radius` e `border` (elevated fornece a20 + 24) |
| Delta | Card idêntico (a20 + radius-xl já eram os valores). Mobile seção 96→64; desktop header gap 48→64; gutter 64. |

### 5.9 `Testimonials.svelte` + `TestimonialCard.svelte`

| Item | Mudança |
|------|---------|
| CSS `.testimonials` (90-92) | Tokens de padding + media 768 |
| CSS `.testimonials__header` (99-105) | `margin-bottom: var(--section-header-gap);` + media 768 desktop |
| CSS `.testimonials__title` (107-111) | Base mobile token + media 768 `headline-lg` |
| `TestimonialCard` (56-79) | Remover `border-radius`, `border`, `background`; **manter** `backdrop-filter: none` + comentário de performance |
| Delta | Card: background white 3% → dark 70% (composição ~idêntica sobre o body); borda/raio idênticos; blur continua none. Mobile seção 96→64; header gap 64→48; título 40→32; desktop gutter 64. Carousel/geometria intocados (step 474 px nos testes). |

### 5.10 `FeatureCard.svelte` / `StackCard.svelte`

| Arquivo | Mudança | Delta |
|---------|---------|-------|
| `FeatureCard.svelte` (70-94) | Remover `border-radius` e `border` do `.feature-card` | Nenhum (base a10 + radius-lg iguais) |
| `StackCard.svelte` (13, 22-33) | `glass-panel-light` → `glass-panel`; remover `border` e `border-radius` locais | Background ~idêntico; borda a08→a10; blur 16→12 |

### 5.11 Rotas (`sistemas`, `agentes`, `fabrica-midia`)

| Arquivo | Mudança | Delta |
|---------|---------|-------|
| `sistemas/+page.svelte` (158-160, 176-182, 222-229) | `page-section` com tokens; remover `padding` desktop local; header `margin-bottom: var(--section-header-gap)` + media desktop | Vertical igual (64/96); gutter igual (16/64); header gap 56→48 mobile, 56→64 desktop |
| `agentes/+page.svelte` (118-120, 127-133, 158-161) | `page-section` com tokens + **adicionar** media 768 para padding; header gap token; `glass-panel-light` → `glass-panel` (68, 95) | Vertical 80→64 mobile / 80→96 desktop; gutter +48 desktop; header gap 48→64 desktop; cards ganham borda 1px a10 |
| `fabrica-midia/+page.svelte` (113-115, 122-128, 149-152, 164-171) | `page-section` com tokens + media desktop; header gap token; `.fusion-card` → `glass-panel glass-panel--elevated`; remover border/radius locais | Vertical 80→64 mobile / 80→96 desktop; gutter +48 desktop; header gap 48→64 desktop; fusion border cyan15→primary-a20 (delta sutil) |

### 5.12 `StatsStrip`, `Header`, `Footer`

Substituir `var(--spacing-margin-mobile)`/`var(--spacing-margin-desktop)` por `var(--content-gutter)`/`var(--content-gutter-desktop)` nos paddings. **Nenhum delta visual** (aliases apontam para os mesmos valores); é apenas consistência semântica.

### 5.13 Documentação

| Arquivo | Mudança |
|---------|---------|
| `.opencode/skills/css-conventions/SKILL.md` | Substituir o snippet de `.glass-panel` (linhas 114-121) pela definição real + `--elevated`; adicionar seção "Botões globais" com `.btn*` e a regra do verde; atualizar "o que vai no app.css". |
| `.opencode/skills/style-architecture/SKILL.md` | Substituir o snippet (61-66); adicionar padrão de botão; trocar `py-24` por `var(--section-padding)`; documentar `headline-lg-mobile` nos h2. |
| `.opencode/agents/planejador.md` | Tabela de classes globais (184-188): remover `.glass-panel-light`, `.electric-glow` e `.animate-pulse-glow` (inexistentes); adicionar `.glass-panel--elevated`, `.btn--primary`, `.btn--ghost`, `.btn--whatsapp`. |
| `.github/agents/planejador.agent.md` | Mesma sincronização (cópia legada). |
| `.opencode/skills/criar-pagina-institucional/SKILL.md` | Linha 45: "blur(24px), subtle border" → "blur(12px), border + radius". |
| `.opencode/skills/css-comparison-workflow/SKILL.md` | Linha 58: `blur(24px)` → `blur(12px)`. |
| `.opencode/skills/html-conventions/SKILL.md` | Linha 201: exemplo `cta__button glass-panel` → `btn btn--whatsapp` (ou `btn--primary`), removendo o glass do botão. |

---

## 6. Padrões a Seguir

- **CSS:** tokens de `app.css` para cores/fontes/espaçamento/raio; utilitários globais para padrões repetidos; BEM `componente__elemento--modificador`; sem `!important`; sem Tailwind; sem hex hardcoded (rgba permitido para alpha/glass); breakpoints 768/1024.
- **Svelte:** Runes (`$props`, `$state`, `$effect`) inalterados; nenhuma mudança de lógica; classes globais aplicadas no markup; CSS local apenas para layout/composição e modificadores.
- **HTML:** anchors continuam `<a href>`; nenhuma mudança de roles/ARIA; hierarquia de headings preservada; links WhatsApp mantêm `target="_blank"` + `rel="noopener noreferrer"`.
- **Design:** MD3 dark; primary cyan para marca; verde exclusivo de WhatsApp; glass em duas classes; ritmo 64/96 vertical e 16/64 gutter; títulos mobile 32 px; badges pill inalterados.

---

## 7. Ordem de Implementação

0. **Baseline visual (antes de editar):** rodar `npm run build`, subir `npm run preview -- --port 4173 --strictPort` e capturar screenshots 375/768/1024/1440 das 4 rotas em `/tmp/issue-50/before/` (ver seção 10).
1. **`app.css`:** adicionar tokens de ritmo/gutter, utilitários `.btn*`, atualizar `.glass-panel`, adicionar `.glass-panel--elevated`, remover `.glass-panel-light`.
2. **Utilitários sem delta:** Header, Footer, StatsStrip → `--content-gutter*`.
3. **Home — CTAs e cards:** Hero, Solutions, CTA, Differential.
4. **Home — glass/tipografia/ritmo:** Authority, Testimonials, TestimonialCard.
5. **Cards compartilhados:** FeatureCard, StackCard.
6. **Páginas internas:** PageHero, PageCTA, +error; depois `sistemas`, `agentes`, `fabrica-midia`.
7. **Auditoria de resíduos:** `grep` por `hero__cta`, `solutions__cta`, `cta__button`, `page-cta__button`, `page-hero__cta`, `error-page__cta`, `glass-panel-light`, `border-radius: var(--radius-sm)` em CTAs; remover classes/regras mortas.
8. **Documentação:** skills e tabela do planejador.
9. **Formatação e gates:** `npm run format`, depois `npm run format:check`, `npm run lint`, `npm run check`, `npm run check:icons`, `npm run build`, `npm run test:e2e`.
10. **Screenshots after + axe + interações:** comparar com baseline e registrar deltas aceitos.

---

## 8. Riscos Identificados

| Risco | Probabilidade | Impacto | Mitigação |
|-------|---------------|---------|-----------|
| Compressão de layout em 768 px com gutter de 64 px (hero/page hero com título 64 px em 640 px de conteúdo) | Média | Médio | Screenshots em 768 e 1024 antes/depois; se houver quebra feia, documentar como delta ou ajustar `max-width` do conteúdo, sem reintroduzir gutter de 16 px. |
| Perda de identidade do ghost pill de Solutions (radius-full → 8 px) | Alta | Médio | É o objetivo da consolidação; documentar no PR e validar visualmente com o revisor. |
| CTA card com raio 16→24 (elevated) | Alta | Médio | Delta intencional; comparar com PageCTA para garantir hierarquia coerente. |
| Bordas novas em cards que não tinham (agentes metric/conn; CTA/PageCTA/error laterais) | Média | Baixo | Bordas de 1 px alpha; validar contraste e peso visual nas 4 rotas. |
| Regressão de contraste (texto de botão/glass) | Baixa | Alto | Combos de cor existentes preservados (primary/on-primary 4.59:1; WhatsApp com texto `#062b16` sobre `#1eb856` = 5.89:1); rodar axe em todas as rotas. |
| Perda de performance do carrossel por herdar `backdrop-filter` do glass | Baixa | Alto | Manter `backdrop-filter: none` local no `TestimonialCard` e comentário de perf. |
| Testes e2e de geometria do carrossel (step 474 px) | Baixa | Alto | Não alterar largura do card (350/450) nem gap (24); só padding externo das seções. |
| Especificidade: CSS local antigo sobrescrevendo `.btn*` | Média | Médio | Remover todos os blocos locais; `grep` de resíduos no passo 7; validar computed styles. |
| Foco invisível no botão verde | Baixa | Médio | Manter o `:focus-visible` global com `outline-offset: 3px`; validar com Tab em todos os CTAs nas 4 rotas. |
| Uso indevido de `.btn--whatsapp` em link não-WhatsApp | Baixa | Médio | Auditar `href` de todos os `.btn--whatsapp`; regra documentada na skill. |
| Deltas de ritmo mobile (96→64) deixarem seções "apertadas" | Média | Baixo | Screenshots 375; o valor 64 é o mesmo já usado em sistemas, então há precedente visual. |
| Documentação continuar citando `.glass-panel-light` | Baixa | Baixo | Atualizar skills/agente no mesmo PR; `grep` final por `glass-panel-light`. |
| `npm run format:check` falhar por formatação | Média | Baixo | Rodar `npm run format` antes dos gates. |
| Redução de movimento não respeitada nos novos hovers | Baixa | Médio | Media query global de `prefers-reduced-motion` no `.btn`. |

---

## 9. Deltas Visuais Aceitos (para o revisor validar)

| # | Elemento | Antes | Depois | Motivo |
|---|----------|-------|--------|--------|
| 1 | Hero CTA | raio 12; padding-y 16; peso 700; ícone desliza; active .95 | raio 8; padding-y 18; peso 600; hover lift; active .97 | Raio/escala única do design system |
| 2 | Solutions CTA | pill; 16/32; gap 12 | raio 8; 14/28; gap 8 | Ghost único |
| 3 | CTA final (home) | botão 20/32, peso 400, hover scale 1.05 | 18/32, peso 600, hover lift | Escala única; legibilidade |
| 4 | PageCTA botão | hover scale 1.04 | hover lift; active .97 | Microinteração única |
| 5 | PageHero/error botões | primary sem borda; active ausente; secondary sem fundo no hover | +2 px de altura; active .97; secondary com fundo a08 | Normalização da borda e do estado ativo |
| 6 | Card CTA | raio 16; sem borda lateral | raio 24; borda 1 px a20 | `glass-panel--elevated` |
| 7 | Cards PageCTA/error | sem borda lateral | borda 1 px a20 | `glass-panel--elevated` |
| 8 | `glass-panel-light` (StackCard/agentes) | white 3%, blur 16, borda a08 | dark 70%, blur 12, borda a10 | Duas classes de glass |
| 9 | Fusion card | borda cyan 15% | borda primary-a20 | Elevated |
| 10 | Conteúdo desktop | gutter 16 | gutter 64 | Alinhamento com header/footer |
| 11 | Seções home mobile | vertical 96 | vertical 64 | Ritmo 64/96 |
| 12 | Seções agentes/fábrica/PageCTA | vertical 80 | 64 mobile / 96 desktop | Ritmo 64/96 |
| 13 | Header gap | 64 home; 56 sistemas; 48 páginas | 48 mobile / 64 desktop | Token único |
| 14 | h1/h2 mobile | 40 em Authority/Solutions/Testimonials/PageHero | 32 | `headline-lg-mobile` existente |
| 15 | Hero/PageHero conteúdo no desktop | largura útil +48 px em cada lado | −48 px em cada lado | Gutter consistente |

> Deltas **não** esperados: mudança de largura/altura do carrossel, número de cards, cores de texto, tamanho de ícones, estrutura de headings, comportamento de teclado ou navegação.

> Nota transversal: todos os botões sólidos (primary e WhatsApp) ganham **2 px de altura** pela borda transparente de normalização do `.btn`; os ghosts já tinham borda de 1 px e não mudam de altura por esse motivo.

---

## 10. Verificação

### 10.1 Gates obrigatórios (6)

```bash
npm run format:check
npm run lint
npm run check
npm run check:icons
npm run build
npm run test:e2e   # 20 testes: 8 smoke + 12 testimonials
```

Todos devem passar sem erros. `test:e2e` sobe `build` + `preview` na porta 4173; nenhum teste referencia classes de CTA, então a suíte deve permanecer verde. Os testes que dependem de geometria (`step 474` em 1280 px) não são afetados porque a largura do card (450) e o gap (24) não mudam.

### 10.2 Screenshots antes/depois

Capturar **antes de qualquer edição** (baseline) e depois, com o preview rodando:

```bash
mkdir -p /tmp/issue-50/before /tmp/issue-50/after
for route in home sistemas agentes fabrica-midia; do
  url="http://localhost:4173/"
  [ "$route" != "home" ] && url="http://localhost:4173/$route"
  for w in 375 768 1024 1440; do
    npx playwright screenshot --viewport-size "$w,900" --full-page "$url" "/tmp/issue-50/before/$route-$w.png"
  done
done
# repetir para /tmp/issue-50/after/ após as mudanças
```

Inspecionar, no mínimo: alinhamento do conteúdo com o logo do header em 1024/1440; títulos mobile em 375; cards de glass; CTAs em hover/focus.

### 10.3 Axe (sem novas violações)

- O teste existente cobre `/` (`tests/e2e/smoke.spec.ts:20-36`).
- Rodar uma auditoria única nas 4 rotas com o script temporário **na raiz do repo** (para resolver `node_modules`; remover depois; sem nova dependência):

```js
// ./axe-audit.tmp.mjs (temporário, não commitar)
import { chromium } from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';

const browser = await chromium.launch();
for (const route of ['/', '/sistemas', '/agentes', '/fabrica-midia']) {
	const page = await browser.newPage();
	await page.goto(`http://localhost:4173${route}`);
	const results = await new AxeBuilder({ page })
		.withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa'])
		.analyze();
	const serious = results.violations.filter(
		(v) => v.impact === 'serious' || v.impact === 'critical',
	);
	console.log(route, serious.map((v) => v.id));
}
await browser.close();
```

Executar com `node ./axe-audit.tmp.mjs` a partir da raiz do repo e apagar o arquivo em seguida. Resultado esperado: arrays vazios. Comparar também os contrastes dos botões (primary 4.59:1; WhatsApp 5.89:1, este já documentado em `app.css:189`).

### 10.4 Interações

- **Hover:** primary (glow + lift), ghost (fundo a08 + borda a40), WhatsApp (lift). Nenhum `scale` residual.
- **Focus:** Tab em todos os CTAs; outline global 2 px visível; no WhatsApp, outline `on-surface`.
- **Active:** clique/Enter → `scale(.97)`.
- **Teclado:** ordem de foco inalterada; menu mobile abre/fecha; FAB recebe foco quando visível.
- **Reduced motion:** emular `prefers-reduced-motion: reduce` e confirmar ausência de transição/transform nos botões e no carrossel.
- **Dark theme:** única tema do projeto; validar que nenhum texto herdou cor errada.
- **Links:** todos os `.btn--whatsapp` apontam para `wa.me`/WhatsApp; nenhum link interno usa verde.

### 10.5 Auditoria de resíduos

```bash
grep -RIn "glass-panel-light\|hero__cta\|solutions__cta\|cta__button\|page-cta__button\|page-hero__cta\|error-page__cta" src || true
grep -RIn "\.btn--" src/lib/app.css
```

Esperado: nenhuma referência às classes removidas; `.btn--*` somente no `app.css` e nos markups migrados.

---

## 11. Critérios de Aceitação

- [ ] **Um único CTA primário/ghost:** todos os CTAs de conteúdo usam `.btn` + um fill (`.btn--primary`, `.btn--ghost` ou `.btn--whatsapp`) e, quando maior, `.btn--lg`; nenhuma regra local de padding/raio/cor/fonte de CTA permanece.
- [ ] **Verde só para WhatsApp:** `.btn--whatsapp` usado exclusivamente em links de WhatsApp; nenhum outro elemento verde.
- [ ] **Duas classes de glass:** `.glass-panel` (base, borda + raio) e `.glass-panel--elevated` (borda a20 + raio xl); `.glass-panel-light` removida; nenhuma receita local de background/blur/borda/raio de glass.
- [ ] **Ritmo vertical consistente:** seções de conteúdo usam `--section-padding` (64) / `--section-padding-desktop` (96); headers usam `--section-header-gap` (48) / `-desktop` (64); exceções documentadas (PageHero/+error 120/80; StatsStrip 32/48).
- [ ] **Gutter consistente:** conteúdo, header e footer usam 16 px mobile e 64 px ≥ 768 px; alinhamento visual comprovado em 375/768/1024/1440.
- [ ] **Tipografia mobile consistente:** h1/h2 de Authority, Solutions, Testimonials e PageHero usam `--font-size-headline-lg-mobile` (32) no mobile e `headline-lg`/`display-lg` no desktop.
- [ ] **Sem regressão de acessibilidade:** axe sem serious/critical nas 4 rotas; foco visível; contraste preservado; `prefers-reduced-motion` respeitado.
- [ ] **Sem regressão funcional:** `npm run test:e2e` com 20 testes verdes.
- [ ] `npm run format:check`, `npm run lint`, `npm run check`, `npm run check:icons` passam.
- [ ] `npm run build` gera build limpo.
- [ ] Deltas visuais da seção 9 conferidos e registrados no PR.
- [ ] Documentação sincronizada (skills + tabela do planejador) e `grep` final sem `glass-panel-light`.

---

## 12. Referências

- Issue: [#50](https://github.com/zan-ia/landpage/issues/50)
- Template: [`.github/plans/_template.md`](./_template.md)
- Docs institucionais: [`docs/INSTITUCIONAL.md`](../../docs/INSTITUCIONAL.md)
- Skills: `css-conventions`, `style-architecture`, `html-conventions`, `svelte-conventions`
- Planos relacionados (contexto histórico): [`issue-51-mobile-nav-layout.md`](./issue-51-mobile-nav-layout.md), [`issue-54-refactor-deferred.md`](./issue-54-refactor-deferred.md), [`issue-56-polish-backlog.md`](./issue-56-polish-backlog.md)
- Arquivos-chave: `src/lib/app.css`, `src/lib/components/*.svelte`, `src/routes/**/+page.svelte`, `src/routes/+error.svelte`
