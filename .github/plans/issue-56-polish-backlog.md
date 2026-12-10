# Plano de Implementação — Issue #56: polish/backlog — tokens, CSS morto, i18n, 404, JSON-LD e docs

**Data:** 2026-12-09
**Tipo:** melhoria
**Complexidade:** Média
**Branch:** `improve/polish-backlog` (criada a partir de `main`, pós-#64/#66)
**PR:** usar `Refs #56` (ver §12 — decisão de fechamento)

---

## 1. Resumo da Abordagem

Executar o lote de polish em **4 batches independentes**, cada um com `npm run check` como checkpoint: (A) modernização Svelte 5 + i18n + a11y (Header, Footer, Authority, dados JSON, PageCTA, dots do carrossel); (B) remoção de CSS morto + `svelte-ignore` comprovadamente obsoletos, com limpeza de tokens opcional e conservadora; (C) `theme-color` + página 404/erro branded via `src/routes/+error.svelte` (apoiada no `fallback: '404.html'` já existente); (D) higiene de repositório (`@sveltejs/adapter-auto`, `engines`, versão, README real, log do `.playwright-mcp`). Nada de #41, #51, #54, #60 ou #65 é tocado; JSON-LD **não** é implementado aqui e deve ser movido para a #41. Como restam itens do backlog da #56 fora deste PR (breakpoints 1024, `role="list"`, `id="solucoes"`, letter-spacing 0.3em), o PR usa `Refs #56`, não `Closes #56`.

### 1.1 Estado atual verificado (2026-12-09)

| Verificação | Resultado |
|---|---|
| `Header.svelte:4` | `import { page } from '$app/stores';` — único uso de `$app/stores` no `src/` |
| `Header.svelte:13` | `$page.url.pathname` em `isActive()` |
| `Header.svelte:95` | `<svelte:window on:keydown={onKeydown} />` — única diretiva `on:` legada restante (demais handlers já usam `onclick`/`onkeydown`) |
| `Header.svelte:105` | `aria-label="Main navigation"` (inglês) |
| `Footer.svelte:25-27` | `version {site.site.version}` (inglês) |
| `Authority.svelte:13` | `alt` em inglês: "A sophisticated macro shot of high-tech integrated circuits…" |
| `src/lib/data/site.json:10` | `{ "label": "INICIO", "ref": "/" }` |
| `src/lib/data/agentes.json:4` | `"badgeText": "Next-Gen AI Workforce"` |
| `src/lib/data/fabrica-midia.json:4` | `"badgeText": "AI Media Engine"` |
| `src/lib/app.css:273-281` | `@keyframes pulse` e `@keyframes scan` — **sem uso** em `src/` |
| `src/lib/app.css:288-291` | `@keyframes pulse-glow` — só usado por `.animate-pulse-glow` (também morto) |
| `src/lib/app.css:318-328` | `.electric-glow`, `.electric-glow-hover`, `.animate-pulse-glow` — **sem uso** |
| `src/lib/app.css:330-338` | `.scrollbar-hide` — **sem uso** (Testimonials tem scrollbar hiding próprio) |
| `src/lib/app.css:341-345` | `.md\:block`, `.md\:hidden`, `.md\:flex` — **sem uso** |
| `src/lib/app.css` (em uso, NÃO remover) | `.hide-mobile` (Hero/PageHero), `.scanning-line` + `@keyframes scan-line` (Authority), `.glass-panel*`, `@keyframes fade-in-up` (ScrollAnimation/Differential) |
| `PageCTA.svelte:91-96` | `.page-cta__response-time` com `color: var(--color-on-surface); opacity: 0.4` → axe color-contrast |
| `Testimonials.svelte:813-823` | `.testimonials__dot` com `width: 8px; height: 8px` → axe target-size ×6 (6 depoimentos, 6 dots) |
| `src/app.html` | Sem `<meta name="theme-color">`; `html`/`body` usam `--color-surface-container-lowest` = `#070d1f` |
| `src/routes/+error.svelte` | **Não existe**. `build/404.html` existe como fallback SPA do `adapter-static` (`fallback: '404.html'`) |
| `svelte.config.js:9-11` | `fallback: '404.html'` + `strict: true`; no `adapter-static` v3, `strict` só é consultado quando `!options.fallback` (fonte: `node_modules/@sveltejs/adapter-static/index.js:10`) → `strict` é config morta aqui |
| `.playwright-mcp/console-2026-06-26T10-46-55-412Z.log` | **Rastreado pelo git**; `.gitignore` não tem `.playwright-mcp/` |
| `package.json` | `@sveltejs/adapter-auto@^7.0.1` sem uso; sem `engines`; `version: 0.0.1` vs `site.json version: 1.1.0` |
| `.github/workflows/deploy.yml:21-24` | CI usa `node-version: 22` + `npm ci` + `npm run build` |
| `README.md` | Boilerplate do `sv`/SvelteKit, sem relação com o projeto |
| `svelte-ignore` (7 no total) | `+layout.svelte:10`, `CTA.svelte:11`, `Solutions.svelte:63`, `FloatingWhatsApp.svelte:60` = **provavelmente obsoletos** (prova em §6.2); `Header.svelte:135` e `Testimonials.svelte:487-488` = manter |
| `package-lock.json` | `lockfileVersion: 3`, `version: 0.0.1`, contém `@sveltejs/adapter-auto` |
| Ambiente | Svelte `5.56.4`, SvelteKit `2.68.0` (tem `$app/state`), Node local `v25.2.1` |
| Baseline `npm run check` | **0 erros, 0 warnings** (antes de qualquer mudança) |

---

## 2. Arquivos a Modificar/Criar

| Arquivo | Ação | Justificativa |
|---------|------|---------------|
| `src/lib/components/Header.svelte` | MODIFICAR | `$app/state`, `onkeydown`, aria-label PT; tokens opcionais (borda/hover) |
| `src/lib/components/Footer.svelte` | MODIFICAR | "versão"; token opcional de borda; letter-spacing via token |
| `src/lib/components/Authority.svelte` | MODIFICAR | `alt` PT; tokens opcionais de borda/glow |
| `src/lib/components/PageCTA.svelte` | MODIFICAR | Contraste do `response-time` (remover `opacity: 0.4`) |
| `src/lib/components/Testimonials.svelte` | MODIFICAR | Dot hit-area 24×24 com dot visual 8×8 via `::before`; ajuste do reduced-motion |
| `src/lib/components/PageHero.svelte` | MODIFICAR (opcional) | Remover inline style do gradiente via `class:` |
| `src/lib/components/ProcessStep.svelte` | MODIFICAR (opcional) | Trocar rgba hardcoded por tokens de alpha |
| `src/lib/components/CTA.svelte` | MODIFICAR | Remover `svelte-ignore a11y_invalid_attribute` obsoleto |
| `src/lib/components/Solutions.svelte` | MODIFICAR | Remover `svelte-ignore` obsoleto; letter-spacing via token (opcional) |
| `src/lib/components/FloatingWhatsApp.svelte` | MODIFICAR | Remover `svelte-ignore` obsoleto |
| `src/lib/components/Hero.svelte` | MODIFICAR (opcional) | Letter-spacing via tokens existentes (0.1em/0.2em) |
| `src/lib/components/Differential.svelte` | **NÃO MODIFICAR** | 0.3em sem token equivalente; fica para follow-up |
| `src/routes/+layout.svelte` | MODIFICAR | Remover `svelte-ignore` obsoleto do skip-link |
| `src/routes/+error.svelte` | **CRIAR** | Página 404/erro branded |
| `src/lib/app.css` | MODIFICAR | Remover CSS morto; adicionar tokens de alpha (opcional) |
| `src/app.html` | MODIFICAR | `<meta name="theme-color">` |
| `src/lib/data/site.json` | MODIFICAR | `INICIO` → `INÍCIO` |
| `src/lib/data/agentes.json` | MODIFICAR | Badge em PT |
| `src/lib/data/fabrica-midia.json` | MODIFICAR | Badge em PT |
| `package.json` | MODIFICAR | Remover `adapter-auto`, adicionar `engines`, versão `1.1.0` |
| `package-lock.json` | MODIFICAR | Sincronizado via npm (não editar à mão) |
| `README.md` | SUBSTITUIR | README real (setup/build/deploy/harness) |
| `.gitignore` | MODIFICAR | Adicionar `.playwright-mcp/` |
| `.playwright-mcp/console-2026-06-26T10-46-55-412Z.log` | **DELETAR** (`git rm`) | Log de sessão versionado por engano |
| `svelte.config.js` | MODIFICAR (opcional justificado) | Remover `strict: true` (no-op com `fallback` definido) |
| `.github/plans/issue-56-polish-backlog.md` | CRIAR | Este plano |
| `build/**` | **NÃO MODIFICAR** | Saída gerada pelo `adapter-static` |

---

## 3. Padrões a Seguir

- **Svelte 5 Runes:** `$state`/`$derived`/`$effect`/`$props`; sem `onMount`/`onDestroy`/`$:`/`export let`. Eventos no formato novo (`onclick`, `onkeydown`), inclusive em `<svelte:window>`.
- **SvelteKit moderno:** `$app/state` (`import { page } from '$app/state'`) para leitura reativa da rota; `$app/paths` (`base`) para links/assets.
- **CSS:** componentes com `<style>` escopado; BEM `componente__elemento--modificador`; tokens `var(--color-*)`, `var(--font-*)`, `var(--spacing-*)`, `var(--letter-spacing-*)`; breakpoint único 768px; sem `!important`; animações só `transform`/`opacity`; respeitar `prefers-reduced-motion`.
- **HTML/a11y:** semântica (`section`, `nav`, `h1` único na página de erro), `aria-label` em PT-BR, alvos de toque ≥24×24 (WCAG 2.5.8), contraste ≥4.5:1 para texto pequeno, `aria-hidden` em ícones decorativos, `rel="noopener noreferrer"` em links externos.
- **Ícones:** Material Symbols via ligaduras; o subset self-hosted tem 53 ícones listados em `scripts/material-symbols-icons.txt`. **Usar apenas ícones já no subset** — para o 404, `search_off` já está na lista. Ícone novo exigiria atualizar o subset woff2 (fora de escopo).
- **Idioma:** todo texto visível/ARIA em PT-BR. Exceções aceitas: copyright sci-fi do footer ("ALL SYSTEMS OPERATIONAL"), termos técnicos consagrados (ETL, SOC2, NLP, Webhooks).
- **Commits:** Conventional Commits (`improve:`), PR com `Refs #56`.

---

## 4. Implementação Detalhada — Batch A (Svelte moderno + i18n + a11y)

### 4.1 `src/lib/components/Header.svelte`

Três mudanças pontuais (linhas de referência do baseline):

```diff
-	import { page } from '$app/stores';
+	import { page } from '$app/state';
```

```diff
     function isActive(itemRef: string): boolean {
-		const current = $page.url.pathname;
+		const current = page.url.pathname;
```

```diff
-<svelte:window on:keydown={onKeydown} />
+<svelte:window onkeydown={onKeydown} />
```

```diff
-		<nav class="header__nav" class:header__nav--open={menuOpen} aria-label="Main navigation">
+		<nav class="header__nav" class:header__nav--open={menuOpen} aria-label="Navegação principal">
```

Notas:

- `$app/state` é reativo em runes mode (requisito do projeto) e elimina o auto-subscribe `$page`. A leitura de `page.url.pathname` dentro de `isActive()`/`contactHref()` chamadas no template permanece reativa (o bloco `{#each}` é um efeito de render).
- Não alterar a lógica de `contactHref()`/`isActive()`/overlay; apenas a fonte da rota.
- O handler do overlay (`onclick`/`onkeydown`) já está no formato novo — não mexer.

### 4.2 `src/lib/components/Footer.svelte`

```diff
     <p class="footer__version">
-		version {site.site.version}
+		versão {site.site.version}
     </p>
```

Letter-spacing (opcional, §6.3): `.footer__title { letter-spacing: -0.05em; }` → `var(--letter-spacing-tighter)`.

### 4.3 `src/lib/components/Authority.svelte`

```diff
                 <img
                     class="authority__image"
-					alt="A sophisticated macro shot of high-tech integrated circuits and glowing blue neural pathways inside a glass chamber"
+					alt="Close-up macro de circuitos integrados de alta tecnologia com trilhas neurais azuis brilhantes dentro de uma câmara de vidro"
                     src="{base}/assets/images/authority-circuit.webp"
                     loading="lazy"
                 />
```

### 4.4 Dados i18n

`src/lib/data/site.json`:
```diff
-			{ "label": "INICIO", "ref": "/" },
+			{ "label": "INÍCIO", "ref": "/" },
```
> Não afeta a lógica do Header (`item.label === 'CONTATO'` continua igual).

`src/lib/data/agentes.json`:
```diff
-		"badgeText": "Next-Gen AI Workforce",
+		"badgeText": "Força de Trabalho IA de Nova Geração",
```
> Opcional no mesmo arquivo: `"Orchestration Engine"` → `"Orquestração de Fluxos"` (tag em inglês; mesmo arquivo, risco zero, mas sujeito a ajuste de copy).

`src/lib/data/fabrica-midia.json`:
```diff
-		"badgeText": "AI Media Engine",
+		"badgeText": "Motor de Mídia IA",
```

### 4.5 `src/lib/components/PageCTA.svelte` — contraste (axe)

```diff
     .page-cta__response-time {
         font-family: var(--font-code);
         font-size: var(--font-size-label-sm);
-		color: var(--color-on-surface);
-		opacity: 0.4;
+		color: var(--color-on-surface-variant);
     }
```

- `--color-on-surface-variant` (#b1b8d1) sobre o card glass (~#0d1427) fica ≈9:1 (AA/AAA para 12px). Remover a `opacity` elimina o efeito de "texto apagado"; o ajuste é intencional e visível (texto um pouco mais claro).
- Afeta `/agentes` e `/sistemas` (ambos passam `responseTime`). `/fabrica-midia` não passa — sem mudança.

### 4.6 `src/lib/components/Testimonials.svelte` — target-size dos dots

Substituir o bloco de estilos dos dots (baseline `813-857`) por:

```css
    .testimonials__dots {
        display: flex;
        justify-content: center;
        gap: 0; /* alvo 24×24 já fornece espaçamento; gap visual = 8px+8px internos */
        margin-top: 0;
    }

    .testimonials__dot {
        position: relative;
        display: inline-flex;
        align-items: center;
        justify-content: center;
        width: 24px;
        height: 24px;
        border: none;
        padding: 0;
        border-radius: var(--radius-full);
        background: transparent;
        cursor: pointer;
        flex-shrink: 0;
    }

    .testimonials__dot::before {
        content: '';
        width: 8px;
        height: 8px;
        border-radius: var(--radius-full);
        background: rgba(186, 242, 255, 0.2); /* opcional: var(--color-primary-a20) */
        transition: background 0.3s, box-shadow 0.3s;
    }

    .testimonials__dot--active::before {
        background: var(--color-primary);
        box-shadow: 0 0 6px var(--color-primary-container);
    }

    /* Auto-play pulse no dot ativo (composited: só opacity + transform) */
    .testimonials__dot--active.testimonials__dot--pulsing::before {
        animation: dot-pulse 2s ease-in-out infinite;
    }
```

E no bloco `@media (prefers-reduced-motion: reduce)` (baseline `869-871`):

```diff
-		.testimonials__dot--active.testimonials__dot--pulsing {
+		.testimonials__dot--active.testimonials__dot--pulsing::before {
             animation: none;
         }
```

Notas:

- Hit area = 24×24 CSS px → passa WCAG 2.5.8 / regra `target-size` do axe sem exceção de espaçamento (os 6 dots são alvos separados).
- O dot visual continua 8×8 (via `::before`), sem ícones novos; o `@keyframes dot-pulse` (local do componente) não muda.
- Espaçamento visual passa de 8px para 16px entre dots (8px de padding interno de cada lado). Se o revisor achar largo demais, a única alternativa sem sobrepor hit areas é aceitar 16px; **não** usar margem negativa.
- O botão mantém `aria-label`, foco visível global e estados ativo/pulsante.

---

## 5. Implementação Detalhada — Batch B (CSS morto + ignores)

### 5.1 Remover de `src/lib/app.css`

Blocos comprovadamente sem uso (grep em §8):

1. `@keyframes pulse` (baseline 273-276)
2. `@keyframes scan` (278-281)
3. `@keyframes pulse-glow` (288-291)
4. `.electric-glow` (318-320)
5. `.electric-glow-hover:hover` (322-324)
6. `.animate-pulse-glow` (326-328)
7. `.scrollbar-hide` + `.scrollbar-hide::-webkit-scrollbar` (330-338)
8. Bloco `@media (min-width: 768px)` com `.md\:block/.md\:hidden/.md\:flex` (341-345) — remover o bloco inteiro

**Manter** (em uso): `.glass-panel`, `.glass-panel-light`, `.scanning-line`, `@keyframes scan-line`, `@keyframes fade-in-up`, `.hide-mobile` (Hero + PageHero), `:focus-visible`, tokens/reset/font-face.

### 5.2 Remover `svelte-ignore` obsoletos (com prova)

Prova no compilador Svelte 5 (`node_modules/svelte/src/compiler/phases/2-analyze/visitors/shared/a11y/index.js`):

- `a11y_invalid_attribute` em `<a>` só dispara quando o `href` tem **valor estático** `''`, `'#'` ou `javascript:` (linhas 403-410). Os três links usam `href={whatsappUrl}` (dinâmico) → **nunca disparam** a warning.
- `a11y_no_noninteractive_tabindex` exige um atributo `tabindex` presente (linhas 314-321). O skip-link é `<a href="#main-content">` (interativo) e **não tem** `tabindex` → **nunca dispara**.

Remover:

| Arquivo | Linha baseline | Comentário a remover |
|---|---|---|
| `src/routes/+layout.svelte` | 10 | `<!-- svelte-ignore a11y_no_noninteractive_tabindex -->` |
| `src/lib/components/CTA.svelte` | 11 | `<!-- svelte-ignore a11y_invalid_attribute -->` |
| `src/lib/components/Solutions.svelte` | 63 | `<!-- svelte-ignore a11y_invalid_attribute -->` |
| `src/lib/components/FloatingWhatsApp.svelte` | 60 | `<!-- svelte-ignore a11y_invalid_attribute -->` |

**Manter** (carrossel/overlay específicos, warnings reais):

| Arquivo | Linha | Motivo |
|---|---|---|
| `Header.svelte` | 135 | div overlay com `onclick` sem role → `a11y_no_static_element_interactions` real |
| `Testimonials.svelte` | 487-488 | carrossel `role="group"` + `tabindex` + handlers → warnings reais (escopo explícito: manter carousel-specific) |

Regra de ouro: remover em bloco e rodar `npm run check`. Se qualquer warning reaparecer, restaurar **apenas** o ignore específico e registrar no PR. Baseline é 0/0 — o esperado é continuar 0/0.

### 5.3 Limpeza de tokens (opcional, só após A/B passarem)

> Só executar se `npm run check` e `npm run build` estiverem verdes. Se o revisor apontar sobreposição com #54, **descartar este passo inteiro** — não é funcional.

**Tokens novos em `app.css`** (após `--color-outline-variant`):

```css
    /* Alpha de apoio (subconjunto enxuto; refatoração ampla fica na #54) */
    --color-primary-a05: rgba(186, 242, 255, 0.05);
    --color-primary-a10: rgba(186, 242, 255, 0.1);
    --color-primary-a20: rgba(186, 242, 255, 0.2);
    --color-primary-container-a08: rgba(0, 224, 255, 0.08);
    --color-primary-container-a10: rgba(0, 224, 255, 0.1);
    --color-surface-a50: rgba(12, 19, 36, 0.5);
    --color-outline-variant-a10: rgba(59, 73, 76, 0.1);
    --color-outline-variant-a15: rgba(59, 73, 76, 0.15);
```

**Substituições de rgba** (somente os spots abaixo):

| Arquivo | Antes | Token |
|---|---|---|
| `Header.svelte` | `rgba(59, 73, 76, 0.15)` ×2 | `var(--color-outline-variant-a15)` |
| `Header.svelte` | `rgba(0, 224, 255, 0.08)` ×2 | `var(--color-primary-container-a08)` |
| `Header.svelte` | `rgba(0, 224, 255, 0.1)` (hover mobile) | `var(--color-primary-container-a10)` |
| `Footer.svelte` | `rgba(59, 73, 76, 0.1)` | `var(--color-outline-variant-a10)` |
| `Authority.svelte` | `rgba(59, 73, 76, 0.1)` | `var(--color-outline-variant-a10)` |
| `Authority.svelte` | `rgba(186, 242, 255, 0.05)` | `var(--color-primary-a05)` |
| `Authority.svelte` | `rgba(186, 242, 255, 0.1)` (hover + 2 bordas) | `var(--color-primary-a10)` |
| `PageHero.svelte` | `rgba(0, 224, 255, 0.1)` (badge bg) | `var(--color-primary-container-a10)` |
| `ProcessStep.svelte` | `rgba(0, 224, 255, 0.1)` (borda) | `var(--color-primary-container-a10)` |
| `ProcessStep.svelte` | `rgba(12, 19, 36, 0.5)` (bg) | `var(--color-surface-a50)` |
| `Testimonials.svelte` | `rgba(186, 242, 255, 0.1)` (borda do card) | `var(--color-primary-a10)` |
| `Testimonials.svelte` | `rgba(186, 242, 255, 0.2)` (avatar + dot `::before`) | `var(--color-primary-a20)` |

Não tocar em valores únicos (0.03/0.06/0.3, fundos `rgba(12,19,36,0.8/0.95/0.98)`, mockup de `/sistemas`, etc.) — refatoração ampla é #54.

**Letter-spacing** (somente onde já existe token equivalente):

| Arquivo | Antes | Depois |
|---|---|---|
| `Header.svelte` | `letter-spacing: -0.05em` | `var(--letter-spacing-tighter)` |
| `Footer.svelte` | `letter-spacing: -0.05em` | `var(--letter-spacing-tighter)` |
| `Hero.svelte` | `letter-spacing: 0.1em` | `var(--letter-spacing-widest)` |
| `Hero.svelte` | `letter-spacing: 0.2em` | `var(--letter-spacing-wide)` |
| `Solutions.svelte` | `letter-spacing: 0.1em` | `var(--letter-spacing-widest)` |
| `src/routes/sistemas/+page.svelte` | `letter-spacing: 0.1em` | `var(--letter-spacing-widest)` |

`0.3em` (Differential ×2, Authority ×1) **fica para follow-up** (não há token; criar `--letter-spacing-ultra-wide` mexe na semântica dos tokens existentes).

**PageHero inline style → classes** (remove `gradientMap` + style inline):

```diff
-	const gradientMap: Record<string, string> = {
-		center: 'radial-gradient(...)',
-		left: 'radial-gradient(...)',
-		right: 'radial-gradient(...)'
-	};
-
-	const bg = $derived(gradientMap[bgGradient] ?? gradientMap.center);
-
     /** Prefix internal paths (starting with '/') with SvelteKit base path. */
     const resolveHref = (href: string) => href.startsWith('/') ? base + href : href;
```

```diff
-	<div class="page-hero__bg" style="background: {bg}"></div>
+	<div
+		class="page-hero__bg"
+		class:page-hero__bg--center={bgGradient === 'center'}
+		class:page-hero__bg--left={bgGradient === 'left'}
+		class:page-hero__bg--right={bgGradient === 'right'}
+	></div>
```

```css
    .page-hero__bg--center {
        background: radial-gradient(ellipse at 50% 20%, rgba(0, 224, 255, 0.1) 0%, transparent 55%),
            radial-gradient(ellipse at 80% 80%, rgba(0, 224, 255, 0.04) 0%, transparent 45%);
    }

    .page-hero__bg--left {
        background: radial-gradient(ellipse at 30% 40%, rgba(0, 224, 255, 0.08) 0%, transparent 55%),
            radial-gradient(ellipse at 70% 70%, rgba(186, 242, 255, 0.04) 0%, transparent 50%);
    }

    .page-hero__bg--right {
        background: radial-gradient(ellipse at 20% 50%, rgba(0, 224, 255, 0.08) 0%, transparent 60%),
            radial-gradient(ellipse at 80% 30%, rgba(0, 224, 255, 0.04) 0%, transparent 50%);
    }
```

> Usar `class:` (e não interpolação `page-hero__bg--{bgGradient}`) para o compilador enxergar as classes estaticamente e não emitir `css_unused_selector`. Valores dos gradientes copiados **byte a byte** do baseline.

### 5.4 `svelte.config.js` (opcional justificado)

Com `fallback: '404.html'` definido, o check de rotas dinâmicas do `adapter-static` não roda (`index.js:10`), então `strict: true` é inerte. Remover a linha é seguro (sem mudança de comportamento) e elimina config enganosa:

```diff
             fallback: '404.html',
-			precompress: false,
-			strict: true
+			precompress: false
```

**Manter `fallback: '404.html'`** — é ele que gera o `build/404.html` usado pelo GitHub Pages e pela página 404 branded. Se o revisor preferir, este item vira follow-up documentado (sem impacto no PR).

---

## 6. Implementação Detalhada — Batch C (theme-color + 404)

### 6.1 `src/app.html`

Após o `<meta name="color-scheme" content="dark" />`:

```html
        <meta name="theme-color" content="#070d1f" />
```

> `#070d1f` = `--color-surface-container-lowest`, o background real de `html`/`body`. Evita "costura" entre a UI do navegador e o topo da página. Dark-only, sem variantes `media`.

### 6.2 `src/routes/+error.svelte` (CRIAR)

Página de erro/404 branded, renderizada dentro do layout (Header/Footer/FAB). No build estático, o GitHub Pages serve `build/404.html` (fallback) para rotas inexistentes; o router client-side do SvelteKit resolve para este componente com status 404.

```svelte
<script lang="ts">
    import { base } from '$app/paths';
    import { page } from '$app/state';
    import site from '$lib/data/site.json';

    const whatsappUrl = `https://wa.me/${site.whatsapp.phone}?text=${encodeURIComponent(site.whatsapp.message)}`;

    const isNotFound = $derived(page.status === 404);
</script>

<svelte:head>
    <title>{isNotFound ? 'Página não encontrada' : 'Erro'} | ZAN.IA</title>
    <meta name="robots" content="noindex" />
</svelte:head>

<section class="error-page" aria-labelledby="error-title">
    <div class="error-page__card glass-panel">
        <span class="material-symbols-outlined error-page__icon" aria-hidden="true">search_off</span>
        <p class="error-page__code">{page.status}</p>
        <h1 id="error-title" class="error-page__title">
            {isNotFound ? 'Página não encontrada' : 'Algo deu errado'}
        </h1>
        <p class="error-page__text">
            {isNotFound
                ? 'O endereço acessado não existe ou foi movido. Verifique o link ou volte ao início.'
                : 'Não foi possível carregar esta página. Tente novamente ou volte ao início.'}
        </p>
        <div class="error-page__actions">
            <a class="error-page__cta error-page__cta--primary" href="{base}/">Voltar ao início</a>
            <a
                class="error-page__cta error-page__cta--secondary"
                href={whatsappUrl}
                target="_blank"
                rel="noopener noreferrer"
            >
                Falar com especialista
            </a>
        </div>
    </div>
</section>

<style>
    .error-page {
        min-height: 60vh;
        display: flex;
        align-items: center;
        justify-content: center;
        padding: 120px var(--spacing-margin-mobile) 80px;
    }

    .error-page__card {
        max-width: 36rem;
        width: 100%;
        padding: 48px 32px;
        border-radius: var(--radius-xl);
        border-top: 4px solid var(--color-primary-container);
        box-shadow: var(--shadow-glow-primary);
        display: flex;
        flex-direction: column;
        align-items: center;
        text-align: center;
        gap: 16px;
    }

    .error-page__icon {
        font-size: 48px;
        color: var(--color-primary);
    }

    .error-page__code {
        font-family: var(--font-code);
        font-size: var(--font-size-label-sm);
        letter-spacing: var(--letter-spacing-label-sm);
        color: var(--color-on-surface-variant);
    }

    .error-page__title {
        font-family: var(--font-display);
        font-size: var(--font-size-headline-lg-mobile);
        font-weight: var(--font-weight-display-lg);
        color: var(--color-on-surface);
        line-height: var(--line-height-headline-lg);
    }

    .error-page__text {
        font-family: var(--font-body);
        font-size: var(--font-size-body-md);
        color: var(--color-on-surface-variant);
        line-height: var(--line-height-body-md);
    }

    .error-page__actions {
        display: flex;
        flex-wrap: wrap;
        justify-content: center;
        gap: 12px;
        margin-top: 8px;
    }

    .error-page__cta {
        display: inline-flex;
        align-items: center;
        gap: 8px;
        padding: 14px 28px;
        border-radius: var(--radius-sm);
        font-family: var(--font-display);
        font-size: var(--font-size-body-md);
        font-weight: var(--font-weight-semibold);
        text-decoration: none;
        transition: transform 0.2s, box-shadow 0.3s;
    }

    .error-page__cta:hover {
        transform: translateY(-2px);
    }

    .error-page__cta--primary {
        background: var(--color-primary-container);
        color: var(--color-on-primary-container);
        box-shadow: var(--shadow-glow-primary);
    }

    .error-page__cta--primary:hover {
        box-shadow: var(--shadow-glow-primary-hover);
    }

    .error-page__cta--secondary {
        border: 1px solid var(--color-outline-variant);
        color: var(--color-on-surface);
    }

    .error-page__cta--secondary:hover {
        border-color: var(--color-primary-container);
    }

    @media (min-width: 768px) {
        .error-page__title {
            font-size: var(--font-size-headline-lg);
        }
    }
</style>
```

Notas:

- `search_off` **já existe** no subset (`scripts/material-symbols-icons.txt`) → `npm run check:icons` passa sem regenerar woff2.
- `page` de `$app/state`: `page.status` é 404 em rota inexistente; o fallback para 500 usa texto genérico.
- `noindex` evita indexação de páginas de erro (não conflita com #41 — meta de páginas normais).
- Ícone com `aria-hidden`; `h1` único e nomeado por `aria-labelledby`; links externos com `rel`.
- Padding-top 120px espelha `PageHero` e evita colisão com o header fixo (o ajuste global de offset é #51 e não entra aqui).

---

## 7. Implementação Detalhada — Batch D (higiene de repo/package/docs)

### 7.1 `.playwright-mcp` (log versionado)

```bash
git rm .playwright-mcp/console-2026-06-26T10-46-55-412Z.log
```

Adicionar em `.gitignore` (nova seção ao final):

```gitignore
# Playwright MCP (logs de sessão)
.playwright-mcp/
```

> O diretório local some se o log era o único arquivo (verificado: sim). Novos logs deixam de ser rastreáveis.

### 7.2 `package.json` / `package-lock.json`

1. Remover o adapter sem uso (atualiza `package.json` + lock):
```bash
npm uninstall @sveltejs/adapter-auto
```
2. Editar `package.json`:
```diff
 {
     "name": "zania-website",
     "private": true,
-	"version": "0.0.1",
+	"version": "1.1.0",
     "type": "module",
+	"engines": {
+		"node": ">=22.0.0"
+	},
```
3. Sincronizar o lock (sem reinstalar tudo):
```bash
npm install --package-lock-only
```

Notas:

- `svelte.config.js` importa `@sveltejs/adapter-static` diretamente — nenhum import quebra.
- `engines` espelha o CI (`node-version: 22`); local Node 25 também satisfaz `>=22`.
- Versão `1.1.0` alinha com `site.json.site.version` (exibido no footer).
- Não editar `package-lock.json` à mão; sempre via npm.

### 7.3 `README.md` (SUBSTITUIR boilerplate)

Rascunho completo (ajustar apenas se o revisor pedir):

```markdown
# ZAN.IA — Landing Institucional

Landing page institucional da Zan.IA: websites e sistemas de IA, agentes/automação
e fábrica de mídia assistida por IA.

> Documento institucional completo: [`docs/INSTITUCIONAL.md`](docs/INSTITUCIONAL.md).

## Stack

| Camada | Tecnologia |
|--------|-----------|
| Framework | SvelteKit 5 (Runes) + Vite |
| Build | `@sveltejs/adapter-static` → `build/` |
| Estilos | CSS escopado por componente + tokens em `src/lib/app.css` (sem Tailwind) |
| Fontes/ícones | Self-hosted (woff2) em `static/assets/fonts` |
| Deploy | GitHub Pages via `.github/workflows/deploy.yml` |

## Requisitos

- Node.js >= 22 (mesma versão do CI)
- npm

## Setup e desenvolvimento

```bash
npm ci
npm run dev        # http://localhost:5173
```

## Scripts

| Script | Descrição |
|--------|-----------|
| `npm run dev` | Servidor de desenvolvimento (HMR) |
| `npm run build` | Build estático em `build/` |
| `npm run preview` | Preview local do build |
| `npm run check` | `svelte-kit sync` + `svelte-check` (TypeScript/Svelte) |
| `npm run check:icons` | Valida ligaduras usadas vs. subset em `scripts/material-symbols-icons.txt` |
| `npm run check:watch` | `svelte-check` em watch |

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
O domínio customizado (`static/CNAME` → `www.zan.ia.br`) é servido na raiz
(`BASE_PATH: ''`). Para project page sem domínio customizado, definir
`BASE_PATH` no workflow conforme o comentário existente.

## Ícones

Todo ícone Material Symbols usado no markup deve estar em
`scripts/material-symbols-icons.txt` (subset self-hosted). `npm run check:icons`
falha se faltar ícone.

## Harness de agentes

O projeto usa um pipeline Plan → Implement → Review com agentes em `.opencode/`
(orquestrador, planejador, implementador, revisor, especialistas). Regras,
comandos (`/iniciar-feature`, `/revisar`, …) e skills estão documentados em
[`AGENTS.md`](AGENTS.md).
```

---

## 8. Ordem de Implementação

1. **Checkpoint 0:** confirmar baseline `git status` limpo e `npm run check` 0/0 (já verificado neste plano).
2. **Batch A — Header:** `$app/state`, `onkeydown`, `aria-label` PT. Rodar `npm run check`.
3. **Batch A — i18n:** Footer "versão", `site.json` INÍCIO, badges `agentes.json`/`fabrica-midia.json`, `alt` da Authority. Rodar `npm run check`.
4. **Batch A — a11y:** `PageCTA` (remover opacity, usar `--color-on-surface-variant`) e dots 24×24 no `Testimonials`. Rodar `npm run check`.
5. **Batch B — ignores:** remover os 4 obsoletos (`+layout`, CTA, Solutions, FloatingWhatsApp). Rodar `npm run check` e confirmar 0 warnings; restaurar pontualmente se algo aparecer.
6. **Batch B — CSS morto:** remover os 8 blocos de `app.css`; rodar grep de prova (§9) e `npm run check`.
7. **Batch B (opcional) — tokens/letter-spacing/PageHero/ProcessStep:** aplicar somente se 2-6 estiverem verdes. `npm run check` + `npm run build` + inspeção visual (home, /sistemas, /agentes, /fabrica-midia).
8. **Batch C — theme-color + 404:** adicionar meta em `app.html`; criar `+error.svelte`. `npm run check` + `npm run dev` e acessar `/nao-existe`.
9. **Batch D — higiene:** `git rm` do log, `.gitignore`, `npm uninstall @sveltejs/adapter-auto`, editar versão/engines, `npm install --package-lock-only`, reescrever `README.md`.
10. **Verificação final:** `npm run check`, `npm run check:icons`, `npm run build`; validar `build/404.html` + `theme-color` no HTML gerado; teste estático com `npx serve build`; axe nas páginas-chave; revisão visual desktop/mobile.
11. **Commit + PR:** um commit (ou commits por batch) com `improve: polish de backlog (#56)` e corpo `Refs #56` + checklist do que ficou fora (ver §12).

---

## 9. Riscos Identificados

| Risco | Probabilidade | Impacto | Mitigação |
|---|---|---|---|
| `$app/state` não reagir ao trocar de rota no header | Baixa | Médio | `$app/state` é a API runes-native (Kit 2.68); testar `isActive`/`aria-current` navegando entre `/`, `/sistemas`, `/agentes`, `/fabrica-midia` e por âncora |
| `onkeydown` no `<svelte:window>` não fechar o menu com Esc | Muito baixa | Baixo | Sintaxe oficial Svelte 5; testar Esc no mobile e desktop |
| Dots 24×24 aumentam o espaçamento visual do controle | Média | Baixo | `gap: 0` mantém 16px entre dots; aceitar como trade-off de WCAG 2.5.8; comparar screenshot antes/depois |
| Remover `svelte-ignore` ressuscita warning | Baixa | Baixo | Prova no compilador (§5.2) + `npm run check` após remoção; restaurar apenas o ignore afetado |
| Remover `@sveltejs/adapter-auto` quebra `npm ci`/build | Muito baixa | Alto | Nenhum import usa o adapter; `npm run build` prova; `grep adapter-auto package-lock.json` deve ficar vazio |
| `+error.svelte` não aparecer no Pages por causa do fallback | Baixa | Alto | Manter `fallback: '404.html'`; validar `build/404.html` e servir `build/` com `npx serve` em rota inexistente |
| Remover `strict: true` do `svelte.config.js` alterar o build | Muito baixa | Baixo | Comprovado no fonte do adapter: `strict` só é lido se `fallback` for ausente; item é opcional e reversível |
| Token/letter-spacing opcional conflitar com #54 | Média | Baixo | Escopo mínimo (8 tokens, spots nomeados); descartar o passo inteiro em caso de dúvida do revisor |
| `theme-color` com cor errada criando faixa visual | Baixa | Baixo | Usar `#070d1f` (= background real de `html`/`body`) |
| README desatualizar/inventar comando | Baixa | Baixo | Só documentar scripts existentes no `package.json` e fluxo real do `deploy.yml` (build, não `check` no CI) |
| Contraste do `response-time` "clarear demais" | Baixa | Baixo | É intencional (mesmo token de `.page-cta__text`); aprovar visualmente |
| Perda de rastreabilidade do log removido | Muito baixa | Baixo | Log de sessão de ferramenta; sem valor de projeto; histórico permanece no git |
| Fechar #56 com itens pendentes | Média | Médio | PR usa `Refs #56`; só usar `Closes` após mover itens restantes (§12) |

---

## 10. Critérios de Aceitação

- [ ] `Header.svelte` sem `$app/stores` e sem `on:keydown`; aria-label "Navegação principal"; nav ativa continua funcionando em todas as rotas e âncoras.
- [ ] `INICIO` → `INÍCIO` em `site.json`; footer exibe "versão {version}"; badges de `/agentes` e `/fabrica-midia` em PT; `alt` da Authority em PT.
- [ ] CSS morto removido (`@keyframes pulse/scan/pulse-glow`, `.electric-glow*`, `.animate-pulse-glow`, `.scrollbar-hide`, `.md:*`) sem remover utilitários em uso (`hide-mobile`, `scanning-line`, `scan-line`, `fade-in-up`, `glass-panel*`).
- [ ] 4 `svelte-ignore` obsoletos removidos; `npm run check` permanece 0 erros/0 warnings; ignores do carrossel/overlay mantidos.
- [ ] `PageCTA` response-time sem `opacity` e com `--color-on-surface-variant`; axe não reporta mais color-contrast nesse elemento em `/sistemas` e `/agentes`.
- [ ] Dots do carrossel com hit area 24×24 (dot visual 8×8 via `::before`); axe `target-size` = 0 violações nos dots; reduced-motion continua desativando o pulso.
- [ ] `theme-color` presente em `src/app.html` e no `build/index.html` (`#070d1f`).
- [ ] `src/routes/+error.svelte` criado, branded, em PT, com `h1`, CTA para home e WhatsApp; rota inexistente em dev e no build estático renderiza a página com status 404; `build/404.html` continua gerado.
- [ ] `.playwright-mcp/console-*.log` removido do git e `.playwright-mcp/` ignorado.
- [ ] `@sveltejs/adapter-auto` removido de `package.json`/lock; `engines.node >= 22.0.0`; `package.json version` = `1.1.0` = `site.json`; `README.md` não é mais boilerplate e os comandos documentados existem.
- [ ] `npm run check` → 0 erros/0 warnings; `npm run check:icons` → OK; `npm run build` → limpo.
- [ ] Sem regressões visuais nas páginas `/`, `/sistemas`, `/agentes`, `/fabrica-midia` em 375px e 1440px.
- [ ] PR body usa `Refs #56` (não `Closes`) e lista os itens remanescentes/follow-ups (§12).

---

## 11. Verificação Pós-Implementação (comandos)

```bash
# 1. Tipos/Svelte
npm run check            # esperado: 0 errors, 0 warnings

# 2. Ícones (novo ícone? search_off já está no subset)
npm run check:icons

# 3. Build estático
npm run build
ls -l build/404.html     # fallback preservado
grep -o 'name="theme-color"[^>]*' build/index.html   # <meta name="theme-color" content="#070d1f">

# 4. Prova de CSS morto (deve retornar vazio)
grep -rn 'electric-glow\|scrollbar-hide\|animate-pulse-glow\|md\\:block\|md\\:hidden\|md\\:flex' src
grep -rn '@keyframes pulse\b\|@keyframes scan\b\|@keyframes pulse-glow' src

# 5. Prova de modernização/i18n (deve retornar vazio)
grep -rn '\$app/stores\|on:keydown\|Main navigation\|"INICIO"\|version {site' src

# 6. Prova de package hygiene (deve retornar vazio)
grep -n 'adapter-auto' package.json package-lock.json
node -p "require('./package.json').version"    # 1.1.0
node -p "require('./package.json').engines.node"  # >=22.0.0

# 7. 404 em dev (SSR de erro)
npm run dev &
curl -s http://localhost:5173/rota-inexistente | grep -c 'Página não encontrada'  # >= 1
curl -s -o /dev/null -w '%{http_code}\n' http://localhost:5173/rota-inexistente  # 404
kill %1

# 8. 404 no artefato estático (serve-handler entrega 404.html)
npx serve build -l 4173
# browser: http://localhost:4173/rota-inexistente → página branded, status 404
```

**Axe / Lighthouse (manual):**

- Auditar `/` em 375px: `target-size` sem violações nos dots; carrossel continua navegável (dots, setas, drag, pausar).
- Auditar `/sistemas` e `/agentes`: `color-contrast` **não** lista mais `.page-cta__response-time`.
- Violações restantes conhecidas e fora de escopo: mockup hardcoded de `/sistemas`, números decorativos do `ProcessStep` (axe já as reportava em #56; documentar no PR, não corrigir aqui).
- Lighthouse mobile (opcional): sem regressão de a11y/perf; conferir CLS/LCP inalterados.

**Checklist visual:** header (nav ativa, Esc, menu mobile), carrossel (dots, foco, reduced-motion), CTAs, footer (versão), 404 desktop/mobile, gradientes do PageHero nas 3 variantes.

---

## 12. Fora de Escopo / Follow-ups e Decisão de Fechamento

### 12.1 Itens da #56 que NÃO entram neste PR

| Item da #56 | Destino / recomendação |
|---|---|
| JSON-LD | **Comentar em #41** (SEO head); não implementar aqui |
| `+layout` `padding-top` e `scroll-margin-top` | **#51** (navegação/layout mobile) |
| `role="list"` redundante (`/sistemas:191`) | Follow-up (remover só após validar VoiceOver/Safari); manter #56 aberta ou criar issue de polish restante |
| Breakpoint 1024 (`Solutions:115`, `/sistemas:1052`) | Follow-up de consistência visual (não é #54, que trata de componentes/mockup); manter #56 aberta |
| `id="solucoes"` (Solutions:11) | Follow-up de âncoras (candidato a #51, confirmar com orquestrador) |
| Letter-spacing `0.3em` (Differential ×2, Authority ×1) | Follow-up de token (`--letter-spacing-ultra-wide` ou revisão da escala); não criar token sem decisão de design |
| Contraste do mockup hardcoded de `/sistemas` + números do `ProcessStep` | **#54** (paleta do mockup) + follow-up a11y para o `ProcessStep` |
| `svelte.config.js strict` | Executado (opcional §5.4) ou follow-up; `fallback` permanece |
| Cache headers (#60), prefetch upstream (#65) | Issues próprias (inalteradas) |

### 12.2 Decisão: `Refs #56` (não `Closes #56`)

**Usar `Refs #56` no corpo do PR.** Justificativa: a #56 é um backlog guarda-chuva e ainda restam itens nela que **não** foram concluídos nem explicitamente movidos para outras issues abertas no momento deste plano (`role="list"`, breakpoint 1024, `id="solucoes"`, letter-spacing 0.3em). Fechar agora violaria o critério do orquestrador.

Para permitir `Closes #56` no futuro (ou neste PR, se o orquestrador agir antes da abertura):

1. Comentar o item JSON-LD na **#41** (aberta) como escopo de SEO.
2. Comentar/realocar `padding-top`/`scroll-margin` na **#51** (aberta).
3. Criar uma issue de follow-up (ou absorver na #54) para: `role="list"`, breakpoint 1024, `id="solucoes"`, token letter-spacing 0.3em, contraste do `ProcessStep`.
4. Após 1–3, trocar o corpo do PR para `Closes #56` e validar com o usuário (HITL).

Sugestão de corpo do PR:

```markdown
## Resumo
Polish de backlog (#56): Svelte 5 ($app/state, onkeydown), i18n PT-BR, CSS morto,
svelte-ignore obsoletos, contraste do PageCTA, target-size dos dots, theme-color,
404 branded, higiene de package/README e remoção do log do Playwright MCP.

## Escopo explicitamente fora
JSON-LD (#41), header offset/scroll-margin (#51), mockup/ProcessStep contrast e
full color refactor (#54), cache (#60), prefetch docs (#65). Itens restantes da #56
listados em comentário.

Refs #56
```

---

## 13. Referências

- Issue: [#56](https://github.com/zan-ia/landpage/issues/56) — inclui comentário de achados axe (target-size ×6, color-contrast em `/sistemas` e `.page-cta__response-time`)
- Template: [`.github/plans/_template.md`](./_template.md)
- Instruções do projeto: [`AGENTS.md`](../../AGENTS.md), [`docs/INSTITUCIONAL.md`](../../docs/INSTITUCIONAL.md)
- Skills: `svelte-conventions`, `css-conventions`, `html-conventions`, `typescript-conventions`, `project-organization` (`.opencode/skills/`)
- Prova do compilador Svelte (ignores): `node_modules/svelte/src/compiler/phases/2-analyze/visitors/shared/a11y/index.js:314-321,403-410`
- Prova do adapter-static (`strict` inerte com `fallback`): `node_modules/@sveltejs/adapter-static/index.js:10,69-71`
- `$app/state`: `node_modules/@sveltejs/kit/src/runtime/app/state/index.js` (doc oficial com `import { page } from '$app/state'`)
- Workflow de deploy: [`.github/workflows/deploy.yml`](../workflows/deploy.yml) (Node 22, `npm ci`, `BASE_PATH`, Pages)
- Issues relacionadas (todas abertas): #41 (SEO/JSON-LD), #51 (navegação mobile), #54 (manutenibilidade/mockup), #60 (cache), #65 (prefetch docs)
