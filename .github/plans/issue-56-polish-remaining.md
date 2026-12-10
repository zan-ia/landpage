# Plano de Implementação — Issue #56: polish/backlog — itens remanescentes

**Data:** 2026-12-10
**Tipo:** melhoria
**Complexidade:** Média
**Branch:** `improve/polish-remaining`
**Base:** `main` @ `c081b65` (inclui #67, #68, #69 e #70)
**Issue:** [#56](https://github.com/zan-ia/landpage/issues/56)

---

## 1. Resumo da Abordagem

Fechar somente o que restou do backlog da #56 depois dos lotes A–D do #67 e das extrações do #70. O trabalho se divide em cinco frentes pequenas e independentes: (A) contraste de `.metric-card__label` e `.process-step__number`; (B) tokens de alpha + escala de `letter-spacing` + remoção do `style` inline do `PageHero`; (C) remoção do `strict` inerte do `svelte.config.js`; (D) tradução de "Orchestration Engine"; (E) correção de referências quebradas em docs/skills.

Três itens da lista **já estão resolvidos no código atual** e não serão alterados: `role="list"` (manter por causa do Safari/VoiceOver + `list-style: none`), breakpoint 1024 (já presente em `Solutions.svelte` e `sistemas/+page.svelte` desde #36/#37) e `id="solucoes"` (presente em `Solutions.svelte:11` desde #9). Esses itens serão fechados com prova de grep e documentação, sem mudança de código.

Nenhuma mudança de layout, copy visual ou dependência. As substituições de rgba/letter-spacing são byte-equivalentes em valor computado; a única mudança visual intencional é o contraste (acessibilidade).

---

## 2. Estado Atual Verificado (pós #67/#68/#69/#70)

Todos os números de linha abaixo são do commit `c081b65` (pré-edição).

### 2.1 Matriz dos 10 itens remanescentes

| # | Item da #56 | Evidência no código atual | Decisão neste PR |
|---|---|---|---|
| 1 | `role="list"` redundante | Única ocorrência: `src/routes/sistemas/+page.svelte:92`; o `<ul>` tem `list-style: none` em `:316`. | **Manter** (não remover). Prova: Safari/VoiceOver descarta a semântica de lista quando `list-style: none` é aplicado; `role="list"` é o workaround canônico. A condição do item ("remover só onde a semântica implícita já se aplica, sem mexer em `list-style`") não é satisfeita. Sem mudança de código. |
| 2 | Breakpoint 1024 | `Solutions.svelte:108-118` já tem 768 (2 col) + 1024 (3 col); `sistemas/+page.svelte:486-553` já tem 768 (2 col) + 1024 (3/4 col, preview 5fr/6fr). `640` não existe em `src/` (grep). | **Sem mudança de código.** Já atende à convenção 768/1024. Atualizar a documentação da convenção (§9). |
| 3 | `id="solucoes"` | `Solutions.svelte:11`: `<section class="solutions" id="solucoes">`. Nenhum outro `id="solucoes"`; `[id]` global aplica `scroll-margin-top` de 88px (`app.css:216-218`). | **Sem mudança de código.** Já entregue no #9. Validar deep-link `/#solucoes` e offset (§13.6). |
| 4 | `letter-spacing: 0.3em` hardcoded | `Differential.svelte:64` (×1) e `Authority.svelte:125` (×1). Não há 2 ocorrências no Differential no código atual (a segunda saiu no #54). | **Tokenizar** com escala coerente (§6.3). |
| 5 | Tokens de alpha / `PageHero` inline / `ProcessStep` rgba | `app.css` não tem tokens de alpha; `PageHero.svelte:34-40,47` usa `gradientMap` + `style` inline; `ProcessStep.svelte:30-31` usa rgba. | **Subconjunto seguro** de 10 tokens + 45 substituições + classes no `PageHero` (§6). |
| 6 | `strict: true` em `svelte.config.js` | `svelte.config.js:11`. Com `fallback: '404.html'`, o bloco de checagem do adapter-static nem executa (`node_modules/@sveltejs/adapter-static/index.js:10`); sem `strict`, o default continua `true` (`:12`, `options?.strict !== false`). | **Remover** após experimento de build (§7). Comportamento neutro. |
| 7 | `.metric-card__label` 4.35:1 | `agentes/+page.svelte:203-209`: `color: var(--color-on-surface)` + `opacity: 0.5`. | **Corrigir** para `--color-on-surface-variant` sem opacity → 9.27:1 (§5.1). |
| 8 | `ProcessStep` números decorativos | `ProcessStep.svelte:46-53`: `#00e0ff` com `opacity: 0.15` → 1.35:1. | **Ajustar** para `opacity: 0.45` → 3.21:1 (texto grande, limiar 3:1) (§5.2). |
| 9 | "Orchestration Engine" | `agentes.json:38`, em `capabilities.cards[3].features` (card "Gestão Operacional"). | **Traduzir** para "Motor de Orquestração" (§8). |
| 10 | Docs obsoletos | Árvore do `AGENTS.md` só lista 8 componentes, mas todos os caminhos citados existem; README e skills-usage sem referências quebradas. **Quebrado:** tabela de Section IDs do skill `project-organization` (`#solutions`, `#contact`, etc.) e a afirmação de breakpoint único 768 nos skills. | **Corrigir** apenas referências quebradas + convenção 768/1024 (§9). |

### 2.2 Já entregue — fora do diff

JSON-LD, títulos/meta/canonical (#69/#41); mobile nav, header offset, scroll-margin, FAB (#68/#51); `PhoneMockup` + helper de WhatsApp (#70); fontes (#59); cache (#60); prefetch (#65); CSS morto, `svelte-ignore`, i18n inicial, 404, `theme-color`, package hygiene (#67). Nada disso será tocado.

---

## 3. Arquivos a Modificar

| Arquivo | Ação | Justificativa |
|---|---|---|
| `src/lib/app.css` | modificar | 10 tokens de alpha + escala `letter-spacing` coerente (wide/wider/widest). |
| `src/routes/agentes/+page.svelte` | modificar | Contraste de `.metric-card__label` (item 7). |
| `src/lib/components/ProcessStep.svelte` | modificar | Contraste do número (item 8) + token na borda; glass do fundo documentado (item 5). |
| `src/lib/components/PageHero.svelte` | modificar | Remover `style` inline e `gradientMap`; 3 classes de gradiente + token do badge (item 5). |
| `src/lib/components/Differential.svelte` | modificar | `letter-spacing: 0.3em` → token; rgba 0.2 → token. |
| `src/lib/components/Authority.svelte` | modificar | `letter-spacing: 0.3em` → token; rgba repetidos → tokens. |
| `src/lib/components/Hero.svelte` | modificar | `letter-spacing` 0.1/0.2 → tokens; rgba 0.1/0.3 → tokens. |
| `src/lib/components/Solutions.svelte` | modificar | `letter-spacing` 0.1 → token; rgba repetidos → tokens. |
| `src/routes/sistemas/+page.svelte` | modificar | `letter-spacing` 0.1 → token; rgba repetidos → tokens (sem tocar no mockup). |
| `src/lib/components/Header.svelte` | modificar | `-0.05em` → token; rgba de borda/hover → tokens. |
| `src/lib/components/Footer.svelte` | modificar | `-0.05em` → token; borda → token. |
| `src/lib/components/FeatureCard.svelte` | modificar | rgba repetidos → tokens (sem mudança de estrutura). |
| `src/lib/components/Testimonials.svelte` | modificar | rgba repetidos → tokens (avatar/dot/borda). |
| `src/routes/fabrica-midia/+page.svelte` | modificar | 1 rgba `container 0.08` → token (consistência do token). |
| `svelte.config.js` | modificar | Remover `strict: true` (inerte) após experimento (§7). |
| `src/lib/data/agentes.json` | modificar | "Orchestration Engine" → "Motor de Orquestração". |
| `AGENTS.md` | modificar | Linha 135: documentar 768 + 1024 (sem mudar a árvore). |
| `.opencode/skills/project-organization/SKILL.md` | modificar | Corrigir tabela de Section IDs e afirmações de breakpoint único. |
| `.opencode/skills/css-conventions/SKILL.md` | modificar | §5: 768/1024 + exemplo de grid real. |
| `.opencode/skills/style-architecture/SKILL.md` | modificar | §4: exemplo e tabela de grids fiéis ao código (o exemplo atual ensina 3 colunas em 768, exatamente a regressão que o item 2 evita). |
| `.github/plans/issue-56-polish-remaining.md` | criar | Este plano. |

> `PhoneMockup.svelte` **não** entra: a paleta `--mockup-*` é local e documentada no #70. Nenhum arquivo em `build/`.

---

## 4. Padrões a Seguir

- **CSS:** tokens `var(--color-*)`, `var(--letter-spacing-*)`; BEM `component__element--modifier`; nenhum `!important`; sem Tailwind.
- **Svelte:** Runes (`$props`, `$derived`, `class:`); TS obrigatório; sem `style` inline (após remover o do `PageHero`).
- **HTML:** `<ul role="list">` é intencional quando há `list-style: none`; não remover sem validar Safari/VoiceOver.
- **Acessibilidade:** texto normal ≥ 4.5:1; texto grande (≥ 24px, ou ≥ 18.66px bold) ≥ 3:1; axe `color-contrast` deve zerar nos seletores corrigidos.
- **Docs:** `.opencode/` é a fonte canônica; `.github/skills/` é cópia legada e não contém os skills alterados.
- **Escopo:** nada de redesign, novas dependências, mudanças em `build/` ou reabertura dos itens de #67–#70.

---

## 5. Lote A — Contraste (a11y)

### 5.1 `.metric-card__label` — `/agentes` (item 7)

**Estado atual** (`src/routes/agentes/+page.svelte:203-209`):

```css
.metric-card__label {
	font-family: var(--font-code);
	font-size: var(--font-size-label-sm);
	color: var(--color-on-surface);
	opacity: 0.5;
	letter-spacing: var(--letter-spacing-label-sm);
}
```

**Composição de fundo:** `glass-panel-light` = `rgba(255,255,255,0.03)` sobre o body `#070d1f` → `#0e1426` (14, 20, 38). A seção de performance não usa `--alt`.

**Matemática (WCAG 2.x / relative luminance):**

| Cenário | Cor efetiva (blend) | Razão | Limiar | Resultado |
|---|---|---|---|---|
| Atual: `#dce1fb` @ 0.5 | `#757b90` (117, 123, 144) | **4.33:1** (axe reportou 4.35) | 4.5 (texto normal 12px/400) | ❌ |
| Proposto: `#b1b8d1` sólido (`--color-on-surface-variant`) | `#b1b8d1` (177, 184, 209) | **9.27:1** | 4.5 | ✅ |
| Alternativa visual mínima: `--color-on-surface` @ 0.6 | `#8a8fa6` (138, 143, 166) | **5.71:1** | 4.5 | ✅ |

**Decisão:** usar o token semântico já existente e sem opacity (mesmo padrão do `.page-cta__response-time` corrigido no #67):

```diff
 .metric-card__label {
 	font-family: var(--font-code);
 	font-size: var(--font-size-label-sm);
-	color: var(--color-on-surface);
-	opacity: 0.5;
+	color: var(--color-on-surface-variant);
 	letter-spacing: var(--letter-spacing-label-sm);
 }
```

Se o revisor preferir mínimo delta visual, a alternativa `opacity: 0.6` com `--color-on-surface` passa (5.71:1) e pode ser usada; a decisão primária é o token variant por consistência (19 usos no projeto) e por não depender de composição de fundo.

### 5.2 `.process-step__number` — `/sistemas` (item 8)

**Estado atual** (`src/lib/components/ProcessStep.svelte:46-53`):

```css
.process-step__number {
	font-family: var(--font-display);
	font-size: var(--font-size-display-lg); /* 64px */
	font-weight: var(--font-weight-bold);  /* 700 */
	color: var(--color-primary-container); /* #00e0ff */
	opacity: 0.15;
	line-height: 1;
}
```

**Composição de fundo:** `.process-step` = `rgba(12,19,36,0.5)` sobre `#070d1f` → `#0a1022` (10, 16, 34). A seção "Como funciona" é `.page-section` (sem `--alt`).

**Matemática:**

| Cenário | Cor efetiva (blend) | Razão | Limiar | Resultado |
|---|---|---|---|---|
| Atual: `#00e0ff` @ 0.15 | `#082f43` (8, 47, 67) | **1.35:1** | 3.0 (texto grande 64px/700) | ❌ |
| Proposto: `#00e0ff` @ 0.45 | `#056e85` (5, 110, 133) | **3.21:1** | 3.0 | ✅ |
| Fallback: `#00e0ff` @ 0.50 | `#057890` (5, 120, 144) | **3.69:1** | 3.0 | ✅ |

**Decisão:** `opacity: 0.45` (mínimo com margem; preserva o número como watermark, agora legível). Se o axe ainda acusar por arredondamento/sobreposição, subir para `0.5` (3.69:1). O número continua decorativo, mas visível — não usar `aria-hidden` como muleta: axe mede contraste visual de texto, não semântica.

```diff
 .process-step__number {
 	font-family: var(--font-display);
 	font-size: var(--font-size-display-lg);
 	font-weight: var(--font-weight-bold);
 	color: var(--color-primary-container);
-	opacity: 0.15;
+	/* 64px/700 = texto grande (WCAG 1.4.3): 0.45 → 3.21:1 sobre o card. */
+	opacity: 0.45;
 	line-height: 1;
 }
```

> Axe reportou 3 nós de `color-contrast` no `ProcessStep`; o 4º passo provavelmente estava fora do viewport no scan. A correção é no componente e cobre os 4.

---

## 6. Lote B — Tokens, `letter-spacing` e `PageHero` (item 5)

### 6.1 Novos tokens em `src/lib/app.css`

Inserir depois de `--color-outline-variant: #3b494c;` (linha 106), antes de "Cores Funcionais":

```css
	/* Alpha de apoio — valores repetidos convertidos em tokens (#56) */
	--color-primary-a05: rgba(186, 242, 255, 0.05);
	--color-primary-a06: rgba(186, 242, 255, 0.06);
	--color-primary-a08: rgba(186, 242, 255, 0.08);
	--color-primary-a10: rgba(186, 242, 255, 0.1);
	--color-primary-a20: rgba(186, 242, 255, 0.2);
	--color-primary-a30: rgba(186, 242, 255, 0.3);
	--color-primary-container-a08: rgba(0, 224, 255, 0.08);
	--color-primary-container-a10: rgba(0, 224, 255, 0.1);
	--color-outline-variant-a10: rgba(59, 73, 76, 0.1);
	--color-outline-variant-a15: rgba(59, 73, 76, 0.15);
```

**Por que 10 e não todos os alphas:** são os valores com ≥ 2 usos. Valores únicos, gradientes, o fundo glass do `ProcessStep` e a paleta local do mockup ficam fora (§6.6). Nomes seguem `--color-{base}-a{alpha*100}`, consistente com `--color-primary`/`--color-primary-container`; não há `color-mix` para não elevar o custo de leitura nem depender de suporte de runtime.

### 6.2 Quadro de substituição de rgba (valor computado idêntico)

Substituir **somente a string exata**; nenhuma mudança de propriedade ou estrutura. A tabela mostra os valores sem espaço após a vírgula por brevidade; no código eles estão no formato `rgba(186, 242, 255, 0.1)` (com espaços).

| Token | Valor | Ocorrências (arquivo:linha) |
|---|---|---|
| `--color-primary-a05` | `rgba(186,242,255,0.05)` | `Authority:70`, `Solutions:142` |
| `--color-primary-a06` | `rgba(186,242,255,0.06)` | `FeatureCard:104`, `Testimonials:812` |
| `--color-primary-a08` | `rgba(186,242,255,0.08)` | `Solutions:224`, `sistemas:336`, `sistemas:447` |
| `--color-primary-a10` | `rgba(186,242,255,0.1)` | `Authority:77,84,156`; `Solutions:126,151`; `FeatureCard:81,114`; `Testimonials:681`; `Hero:117`; `sistemas:249,250,329,381` |
| `--color-primary-a20` | `rgba(186,242,255,0.2)` | `Solutions:218`; `FeatureCard:95,155`; `Testimonials:743,835`; `Differential:75` |
| `--color-primary-a30` | `rgba(186,242,255,0.3)` | `Hero:116`; `sistemas:335,387,452` |
| `--color-primary-container-a08` | `rgba(0,224,255,0.08)` | `Header:302,339`; `FeatureCard:167`; `fabrica-midia:199` |
| `--color-primary-container-a10` | `rgba(0,224,255,0.1)` | `Header:391`; `PageHero:122`; `FeatureCard:191`; `ProcessStep:30`; `sistemas:274,459` |
| `--color-outline-variant-a10` | `rgba(59,73,76,0.1)` | `Solutions:191`; `Authority:47`; `Footer:34` |
| `--color-outline-variant-a15` | `rgba(59,73,76,0.15)` | `Header:232,364` |

Total: **45 substituições** em 12 arquivos. Exemplo:

```diff
-	border: 1px solid rgba(186, 242, 255, 0.1);
+	border: 1px solid var(--color-primary-a10);
```

Em `Testimonials.svelte:835` remover também o comentário `/* opcional: var(--color-primary-a20) */` (o token agora é real).

### 6.3 Escala de `letter-spacing` (item 4)

**Estado atual** (`app.css:145-151`): `--letter-spacing-wide: 0.2em` e `--letter-spacing-widest: 0.1em` estão invertidos e **não são usados em nenhum componente** (grep). `0.3em` não tem token. Proposta: corrigir a escala e usar os três degraus, mantendo os valores computados idênticos:

```diff
 	/* Letter Spacing */
 	--letter-spacing-display-lg: -0.02em;
 	--letter-spacing-label-sm: 0.05em;
-	--letter-spacing-wide: 0.2em;
-	--letter-spacing-widest: 0.1em;
+	--letter-spacing-wide: 0.1em;
+	--letter-spacing-wider: 0.2em;
+	--letter-spacing-widest: 0.3em;
 	--letter-spacing-tight: -0.02em;
 	--letter-spacing-tighter: -0.05em;
```

Substituições (todas visualmente idênticas):

| Arquivo:linha | Antes | Depois |
|---|---|---|
| `Differential.svelte:64` | `letter-spacing: 0.3em` | `var(--letter-spacing-widest)` |
| `Authority.svelte:125` | `letter-spacing: 0.3em` | `var(--letter-spacing-widest)` |
| `Hero.svelte:131` | `letter-spacing: 0.1em` | `var(--letter-spacing-wide)` |
| `Hero.svelte:231` | `letter-spacing: 0.2em` | `var(--letter-spacing-wider)` |
| `Solutions.svelte:199` | `letter-spacing: 0.1em` | `var(--letter-spacing-wide)` |
| `sistemas/+page.svelte:420` | `letter-spacing: 0.1em` | `var(--letter-spacing-wide)` |
| `Header.svelte:284` | `letter-spacing: -0.05em` | `var(--letter-spacing-tighter)` |
| `Footer.svelte:94` | `letter-spacing: -0.05em` | `var(--letter-spacing-tighter)` |

Resultado: zero `letter-spacing` numérico em `src/` (exceto `letter-spacing: normal` do Material Symbols em `app.css:55`). A auditoria original citava 0.3em ×2 no Differential; o código atual tem ×1 (a duplicata saiu no #54). O token cobre as duas ocorrências reais (Differential + Authority).

### 6.4 `PageHero` — remover `style` inline

**Estado atual:** `gradientMap` + `$derived` nas linhas 34-40 e `style="background: {bg}"` na linha 47. é o único `style="..."` de `src/` (grep).

**Script:**

```diff
-	const gradientMap: Record<string, string> = {
-		center: '...',
-		left: '...',
-		right: '...'
-	};
-
-	const bg = $derived(gradientMap[bgGradient] ?? gradientMap.center);
-
```

**Markup:**

```diff
-	<div class="page-hero__bg" style="background: {bg}"></div>
+	<div
+		class="page-hero__bg"
+		class:page-hero__bg--center={bgGradient !== 'left' && bgGradient !== 'right'}
+		class:page-hero__bg--left={bgGradient === 'left'}
+		class:page-hero__bg--right={bgGradient === 'right'}
+	></div>
```

> A condição do `center` preserva o fallback do `?? gradientMap.center` para qualquer valor inesperado vindo do JSON (os valores são cast `as 'center' | 'left' | 'right'` em `sistemas`/`fabrica-midia`).

**CSS (valores copiados byte a byte do `gradientMap`):**

```css
.page-hero__bg--center {
	background:
		radial-gradient(ellipse at 50% 20%, rgba(0, 224, 255, 0.1) 0%, transparent 55%),
		radial-gradient(ellipse at 80% 80%, rgba(0, 224, 255, 0.04) 0%, transparent 45%);
}

.page-hero__bg--left {
	background:
		radial-gradient(ellipse at 30% 40%, rgba(0, 224, 255, 0.08) 0%, transparent 55%),
		radial-gradient(ellipse at 70% 70%, rgba(186, 242, 255, 0.04) 0%, transparent 50%);
}

.page-hero__bg--right {
	background:
		radial-gradient(ellipse at 20% 50%, rgba(0, 224, 255, 0.08) 0%, transparent 60%),
		radial-gradient(ellipse at 80% 30%, rgba(0, 224, 255, 0.04) 0%, transparent 50%);
}
```

Usar `class:` (não interpolação) para o compilador enxergar as classes e não emitir `css_unused_selector`. Os gradientes permanecem literais (valores compostos copiados do baseline) para não misturar token e literal no mesmo `background`; os stops 0.04 não têm token e o ganho seria nulo (§6.6).

### 6.5 `ProcessStep` — rgba → token (borda) e glass documentado (fundo)

```diff
 .process-step {
 	...
-	border: 1px solid rgba(0, 224, 255, 0.1);
+	border: 1px solid var(--color-primary-container-a10);
+	/* fundo glass específico do card; valor único, mantido literal (§6.6) */
 	background: rgba(12, 19, 36, 0.5);
 	...
 }
```

> O fundo `rgba(12,19,36,0.5)` é um glass específico do componente (1 uso) e fica literal por decisão consciente — tokenizar um valor único criaria ruído sem reuso. A borda usa o token `container-a10`, repetido em 6 lugares.

### 6.6 Exclusões documentadas (não são esquecimento)

| Local | Valor | Motivo |
|---|---|---|
| `PhoneMockup.svelte:151-152` | primary 0.2 / 0.05 | Paleta `--mockup-*` local e autocontida (#70); converter criaria acoplamento global→mockup. |
| `Differential.svelte:38-39`, `sistemas:205-206` | gradientes 0.08/0.03/0.05/0.02 | Stops de gradiente compostos; valores únicos do componente. |
| `PageHero.svelte` (classes) | 0.1/0.08/0.04 | Idem; copiados do baseline para manter o visual. |
| `ProcessStep.svelte:31` | surface 0.5 | Glass específico do card (1 uso); documentado acima. |
| `Solutions.svelte:133` | primary 0.5 | Único (hover de borda do CTA). |
| `sistemas:328` | primary 0.04 | Único (fundo do preview). |
| `PageHero:121` | container 0.3 | Único (borda do badge). |
| `fabrica-midia:171` | container 0.15 | Único (borda do card). |
| `Differential.svelte:97` | container 0.5 | `drop-shadow` decorativo, não cor de superfície. |
| `sistemas:395,427` | terminal-yellow 0.12/0.15 | Cor funcional amarela, fora da família primary. |
| `Header.svelte:229,237,361` | surface 0.8/0.95/0.98 | Overlays de header/drawer com transparência específica e blur; converter exigiria tokens a80/a95/a98 sem reuso. |

---

## 7. Lote C — `svelte.config.js` `strict` (item 6)

**Prova de inércia:** `node_modules/@sveltejs/adapter-static/index.js:10` só valida rotas dinâmicas se `!options?.fallback`. Como `fallback: '404.html'` está definido, o bloco inteiro é pulado. Além disso, sem a opção, `options?.strict !== false` continua verdadeiro (default strict). Portanto remover é neutro; manter uma opção que não tem efeito é config enganosa.

```diff
 		adapter: adapter({
 			pages: 'build',
 			assets: 'build',
 			fallback: '404.html',
-			precompress: false,
-			strict: true
+			precompress: false
 		}),
```

**Experimento obrigatório (antes de considerar concluído):**

```bash
# 1. Baseline (antes da edição)
npm run check
npm run build
find build -type f -printf '%P\n' | sort > /tmp/build-before.txt
test -f build/404.html && echo "404 baseline OK"

# 2. Remover strict (edição acima)
npm run check
npm run build
find build -type f -printf '%P\n' | sort > /tmp/build-after.txt

# 3. Comparações
diff /tmp/build-before.txt /tmp/build-after.txt && echo "mesmo conjunto de arquivos"
test -f build/404.html && echo "404 após remoção OK"

# 4. Smoke de dev (uma rota + home)
npm run dev -- --port 5173   # background
curl -s -o /dev/null -w '%{http_code}\n' http://localhost:5173/sistemas   # 200
curl -s -o /dev/null -w '%{http_code}\n' http://localhost:5173/           # 200

# 5. Fallback: se qualquer passo falhar, restaurar a linha e documentar
git checkout -- svelte.config.js
```

**Resultado esperado:** nenhum erro, mesmo conjunto de arquivos e `404.html` presente. Se o `npm run build` falhar (não esperado), restaurar `strict: true` e registrar no PR que a remoção não é segura neste momento.

---

## 8. Lote D — i18n (item 9)

`src/lib/data/agentes.json:38` (card "Gestão Operacional"):

```diff
-				"features": ["ETL Automático", "Orchestration Engine"]
+				"features": ["ETL Automático", "Motor de Orquestração"]
```

**Justificativa:** todas as strings visíveis do card estão em PT-BR ("Gestão Operacional", "Automação de fluxos...", "ETL Automático"). "Orchestration Engine" não é nome de produto proprietário (não há marca ou referência externa); é descrição de capacidade. "Motor de Orquestração" mantém o jargão técnico e a consistência de idioma. "ETL", "NLP" e "SOC2" permanecem como acrônimos consagrados. Verificar quebra de linha do chip em 375px e 768px (texto 4 caracteres mais longo).

---

## 9. Lote E — Docs (item 10)

### 9.1 Verificação (antes de editar)

| Checagem | Resultado |
|---|---|
| Caminhos citados na árvore do `AGENTS.md` | Todos existem (`src/lib/components/PhoneMockup.svelte`, `PageHero.svelte`, `PageCTA.svelte`, `FeatureCard.svelte`, `ProcessStep.svelte`, `Seo.svelte`, `+error.svelte`, `src/lib/utils/whatsapp.ts` etc.). Nenhum arquivo removido é citado. |
| `README.md` | `docs/INSTITUCIONAL.md`, `scripts/material-symbols-icons.txt`, `src/lib/data`, `src/lib/utils/intersection-observer.ts` existem. |
| `skills-usage.md` | Todos os IDs de skill existem em `.opencode/skills/*/SKILL.md`. |
| `.opencode/README.md` | "9 agentes" e "14 skills" conferem com o disco. |
| `project-organization/SKILL.md` §5 | **Quebrado:** `#solutions`, `#authority`, `#differential`, `#testimonials`, `#contact` não existem; o real é `#solucoes`, `#contato`, `#capacidades`, `#servicos`, `#main-content`, `#testimonials-carousel`. |
| Skills citando breakpoint único 768 | `project-organization:110,164`, `css-conventions:133`, `style-architecture:119-134` estão desatualizados frente ao código (3 páginas usam 1024). |
| `.opencode/plugins/` | Citado como local de primitive (não como arquivo); não existe hoje, mas é um diretório opcional — não é referência quebrada. Sem mudança. |

### 9.2 Edições

**`AGENTS.md:135`:**

```diff
-- **Responsiveness:** Mobile breakpoint at 768px via media queries in components
+- **Responsiveness:** Mobile-first; breakpoints em 768px (tablet) e 1024px (grades densas 3–4 colunas)
```

**`.opencode/skills/project-organization/SKILL.md`:**

```diff
-- Single breakpoint: 768px (`@media (min-width: 768px)`)
+- Breakpoints: 768px (tablet) e 1024px (grades densas); mobile-first
```

```diff
 | ID | Component |
 |----|-----------|
-| `#hero` | `Hero.svelte` |
-| `#solutions` | `Solutions.svelte` |
-| `#authority` | `Authority.svelte` |
-| `#differential` | `Differential.svelte` |
-| `#testimonials` | `Testimonials.svelte` |
-| `#contact` | `CTA.svelte` |
+| `#main-content` | `src/routes/+layout.svelte` (main) |
+| `#solucoes` | `src/lib/components/Solutions.svelte` |
+| `#capacidades` | `src/routes/agentes/+page.svelte` |
+| `#servicos` | `src/routes/fabrica-midia/+page.svelte` |
+| `#contato` | `src/lib/components/CTA.svelte` / `PageCTA.svelte` |
+| `#testimonials-carousel` | `src/lib/components/Testimonials.svelte` (carrossel) |
```

```diff
-| Breakpoints | 1 (768px) | Simplicity |
+| Breakpoints | 2 (768px, 1024px) | Grades legíveis sem apertar cards |
```

**`.opencode/skills/css-conventions/SKILL.md:131-149`:** substituir o parágrafo e o exemplo por:

```css
/* Mobile (default) */
.solutions__grid {
  display: grid;
  grid-template-columns: 1fr;
  gap: var(--spacing-gutter);
}

/* Tablet */
@media (min-width: 768px) {
  .solutions__grid {
    grid-template-columns: repeat(2, 1fr);
  }
}

/* Desktop denso */
@media (min-width: 1024px) {
  .solutions__grid {
    grid-template-columns: repeat(3, 1fr);
  }
}
```

> Texto: "Mobile-first: 768px para tablet e 1024px para grades densas (3–4 colunas). Não force 3 colunas em 768px — os cards ficam apertados."

**`.opencode/skills/style-architecture/SKILL.md:109-134`:** atualizar o exemplo para 1 → 2 (768) → 3 (1024) e a tabela de grids para os valores reais:

| Component | Mobile | 768px | 1024px |
|---|---|---|---|
| Solutions | 1 col | 2 cols | 3 cols |
| Authority | 1 col | 2 cols | 2 cols |
| Differential | 1 card | 1 card | 1 card |
| Testimonials | carrossel | carrossel | carrossel |

> Justificativa: o exemplo atual ensina `repeat(3, 1fr)` em 768px para `.solutions__grid`, exatamente o comportamento que o item 2 quer evitar.

---

## 10. Breakpoint 1024 — Decisão (item 2)

**Consultas atuais (nenhuma mudança necessária):**

```css
/* Solutions.svelte:108-118 */
@media (min-width: 768px) { .solutions__grid { grid-template-columns: repeat(2, 1fr); } }
@media (min-width: 1024px) { .solutions__grid { grid-template-columns: repeat(3, 1fr); } }

/* sistemas/+page.svelte:486-529 */
@media (min-width: 768px) {
  .page-section__grid--2col { repeat(2, 1fr) }
  .page-section__grid--3col { repeat(2, 1fr) }
  .page-section__grid--4col { repeat(2, 1fr) }
  .stats-strip__inner { repeat(3, 1fr) }
  .missing-grid { repeat(2, 1fr) }
  .preview__features { repeat(2, 1fr) }
}

/* sistemas/+page.svelte:532-553 */
@media (min-width: 1024px) {
  .page-section__grid--3col { repeat(3, 1fr) }
  .page-section__grid--4col { repeat(4, 1fr) }
  .missing-grid { repeat(3, 1fr) }
  .preview { grid-template-columns: 5fr 6fr }
  .preview__features { repeat(2, 1fr) }
}
```

**Decisão:** "atender o breakpoint 1024" significa: **768px = tablet (2 colunas); 1024px = desktop denso (3–4 colunas)**. Ambas as páginas já cumprem isso desde #36/#37. Não há `640px` em `src/` (grep). Não mover o breakpoint de 768 para 1024 (regrediria 768–1023 para 1 coluna) nem criar consultas novas. O que faltava era **documentar** a convenção — feito no §9. Comportamento 768–1023 permanece idêntico por construção (nenhum CSS muda).

---

## 11. Itens sem Mudança de Código

### 11.1 `role="list"` (item 1) — manter

- `<ul class="preview__features" role="list">` em `sistemas:92`; `list-style: none` em `:316`.
- Safari/VoiceOver remove a semântica de lista quando `list-style: none` é aplicado; `role="list"` restaura o anúncio ("lista, N itens"). O custo é uma ARIA redundante em outros browsers; o benefício é semântica correta no Safari.
- A condição do item ("remover só onde a semântica implícita já se aplica, sem mexer em `list-style`") **não** é atendida: há dependência explícita de `list-style`.
- Axe não reporta `role="list"` redundante como violação; não há linter de HTML no repo.
- As outras duas `<ul>` com `list-style: none` (`FeatureCard.svelte:50/162`, `fabrica-midia:69/194`) não têm `role` — inconsistência pré-existente. **Não adicionar** `role` nem remover `list-style` neste PR (seria mudança de a11y/visual fora do item). Registrar como observação no PR.

### 11.2 `id="solucoes"` (item 3) — já presente

- `Solutions.svelte:11` já tem o id; não há duplicata (grep em `src/`).
- `app.css:216-218` aplica `scroll-margin-top: calc(var(--header-height) + var(--spacing-md))` = 88px a todo `[id]`.
- Validar `http://localhost:5173/#solucoes`: após o scroll, `getComputedStyle(document.querySelector('#solucoes')).scrollMarginTop === '88px'` e `getBoundingClientRect().top ≈ 88` (ver §13.6).

---

## 12. Ordem de Implementação e Checkpoints

Cada lote termina com `npm run check` verde antes do próximo. `npm run build` nos lotes que mudam config/estrutura e no final.

| Ordem | Lote | Arquivos | Checkpoint |
|---|---|---|---|
| 1 | A — contraste | `agentes/+page.svelte`, `ProcessStep.svelte` | `npm run check` |
| 2 | B1 — tokens `app.css` | `app.css` (10 tokens + escala letter-spacing) | `npm run check` |
| 3 | B2 — substituições rgba | 12 arquivos (45 ocorrências) | `npm run check` |
| 4 | B3 — letter-spacing | 8 arquivos (8 ocorrências) | `npm run check` |
| 5 | B4 — `PageHero` | `PageHero.svelte` | `npm run check` |
| 6 | C — `strict` | `svelte.config.js` | experimento §7 + `npm run check && npm run build` |
| 7 | D — i18n | `agentes.json` | `npm run check` |
| 8 | E — docs | `AGENTS.md`, 3 skills | greps §13.4 |
| 9 | Final | — | `npm run check && npm run check:icons && npm run build` + axe + screenshots |

> Se o revisor apontar que o Lote B é amplo demais, a ordem permite cortar B3 (letter-spacing de 0.1/0.2/-0.05) e manter apenas 0.3em + tokens rgba; porém o resultado deixa `letter-spacing` numérico no código e a escala `wide/widest` invertida. A recomendação é executar B3 completo (8 linhas).

---

## 13. Verificação Pós-Implementação

### 13.1 Build e tipos

```bash
npm run check        # 0 erros e 0 warnings
npm run check:icons  # OK (nenhum ícone alterado)
npm run build        # build limpo; build/404.html presente
```

### 13.2 Prova de ausência (deve retornar vazio)

```bash
grep -rn 'letter-spacing: 0\.3em\|letter-spacing: 0\.2em\|letter-spacing: 0\.1em\|letter-spacing: -0\.05em' src
grep -rn 'style="' src --include=*.svelte
grep -n 'strict' svelte.config.js
grep -rn 'Orchestration Engine' src
grep -rn 'rgba(186, 242, 255, 0\.1)' src --include=*.svelte
grep -rn 'rgba(0, 224, 255, 0\.1)' src --include=*.svelte
```

Saída esperada: nenhuma linha, exceto os resíduos documentados em §6.6 (ex.: `Hero` 0.3 é token; `PageHero` 0.3 borda permanece literal). Conferir a lista de resíduos com `grep -rn 'rgba(' src --include=*.svelte` e comparar com a tabela.

### 13.3 Prova de presença

```bash
grep -n 'id="solucoes"' src/lib/components/Solutions.svelte          # 1
grep -rn 'role="list"' src                                          # 1 (sistemas:92)
grep -n '@media (min-width: 1024px)' \
  src/lib/components/Solutions.svelte src/routes/sistemas/+page.svelte
grep -n 'var(--color-primary-a10)' src/lib/app.css src/lib/components/*.svelte | wc -l
grep -n 'Motor de Orquestração' src/lib/data/agentes.json
grep -n '1024' AGENTS.md .opencode/skills/project-organization/SKILL.md .opencode/skills/css-conventions/SKILL.md
```

### 13.4 Docs

```bash
grep -n '#solucoes\|#contato\|#capacidades\|#servicos\|#main-content\|#testimonials-carousel' \
  .opencode/skills/project-organization/SKILL.md
grep -rn '#solutions\|#contact' .opencode/skills/project-organization/SKILL.md  # vazio
```

### 13.5 axe (`/agentes` e `/sistemas`)

Com `npm run dev` em background:

1. `agent_browser_a11y` em `http://localhost:5173/agentes` → **0** violações `color-contrast`; nenhuma nova violação.
2. `agent_browser_a11y` em `http://localhost:5173/sistemas` → **0** `color-contrast` em `.process-step__number`; nós remanescentes do `PhoneMockup` (se houver) são dívida pré-existente documentada no #54 (link no PR). Comparar a contagem antes/depois para provar que não há regressão.
3. Opcional: `http://localhost:5173/` para garantir que a troca de tokens não introduziu contraste.

> Baseline conhecido do comentário da #56: `target-size` ×6 (corrigido no #67) e `color-contrast` ×10 (mockup + ProcessStep + response-time). Após #67/#70, esperado **antes deste PR**: mockup + ProcessStep (3 nós). **Depois deste PR**: apenas o mockup, se ele ainda acusar (dívida da #54).

### 13.6 Âncora `#solucoes` (offset 88px)

```
navegar para http://localhost:5173/#solucoes
aguardar o fim do smooth scroll (ou usar scrollIntoView({ behavior: 'instant' }))
avaliar:
  document.querySelector('#solucoes').getBoundingClientRect().top  // ≈ 88
  getComputedStyle(document.querySelector('#solucoes')).scrollMarginTop // "88px"
```

### 13.7 `letter-spacing` computado

| Seletor | Esperado |
|---|---|
| `.differential__header-label` | `3.6px` (12px × 0.3) |
| `.authority__label` | `3.6px` |
| `.hero__badge-text` | `1.2px` |
| `.hero__discovery-label` | `2.4px` |
| `.solutions__card-footer` | `1.4px` (14px × 0.1) |
| `.missing-card__label` | `1.2px` |
| `.header__title` | `-1.2px` (24px × -0.05) |
| `.footer__title` | `-1.2px` |

### 13.8 Screenshots

Capturar full-page em **375 / 768 / 1024 / 1440** para `/`, `/sistemas`, `/agentes`, `/fabrica-midia` (as 4 páginas usam `PageHero` ou os componentes alterados). Comparar antes/depois; as substituições de token/letter-spacing devem ser visualmente idênticas; as diferenças esperadas são apenas:

- `.metric-card__label` mais legível em `/agentes`;
- números do `ProcessStep` mais visíveis em `/sistemas`.

### 13.9 Docs e harness

`npm run check` não valida markdown; fazer uma leitura final dos diffs das skills e confirmar que não há links relativos quebrados.

---

## 14. Riscos Identificados

| Risco | Probabilidade | Impacto | Mitigação |
|---|---|---|---|
| Substituição de rgba errada (alpha/token trocado) altera o visual | média | médio | Substituição por string exata; tabela §6.2; screenshots 4 larguras; conferir resíduos com grep. |
| Redefinir `--letter-spacing-wide/widest` afeta uso oculto | baixa | baixo | Grep prova que os tokens não são usados hoje; valores computados idênticos. |
| `PageHero` sem gradiente para valor inválido de `bgGradient` | baixa | médio | `class:center` cobre tudo que não é `left`/`right`; screenshots das 3 páginas com `PageHero`. |
| `opacity: 0.45` ainda falha no axe (arredondamento/sobreposição) | baixa | médio | 3.21:1 medido; fallback 0.5 (3.69:1); validar axe antes de fechar. |
| Troca do label para `--color-on-surface-variant` clareia demais | baixa | baixo | 9.27:1 é o token secundário padrão; alternativa 0.6 (5.71:1) documentada; screenshot. |
| Remover `strict` quebra build em outra configuração | muito baixa | baixo | Experimento §7; default continua strict; `fallback` preservado. |
| Texto "Motor de Orquestração" quebra o chip em mobile | baixa | baixo | Screenshot `/agentes` 375/768; `flex-wrap` do `FeatureCard` já existe. |
| Docs/skills divergirem do harness canônico | baixa | baixo | Só `.opencode/` (canônico) e `AGENTS.md`; sem tocar nas cópias legadas. |
| Fechar #56 com item pendente | média | alto | Checklist §15 item a item; se qualquer item falhar, usar `Refs #56` + issue de follow-up. |

---

## 15. Critérios de Aceitação e Decisão de Fechamento

### 15.1 Critérios por item

- [ ] **1. `role="list"`**: mantido em `sistemas:92` com justificativa Safari/VoiceOver + `list-style: none`; nenhum outro `role="list"` no src.
- [ ] **2. Breakpoint 1024**: consultas 768/1024 verificadas em `Solutions.svelte:108-118` e `sistemas:486-553`; nenhum `640` em `src/`; convenção documentada em `AGENTS.md`/skills; 768–1023 sem regressão (nenhum CSS alterado).
- [ ] **3. `id="solucoes"`**: presente e único; deep-link `/#solucoes` com `scroll-margin-top: 88px` verificado.
- [ ] **4. Letter-spacing**: zero `0.3em`/`0.1em`/`0.2em`/`-0.05em` numéricos; tokens `wide` (0.1), `wider` (0.2), `widest` (0.3) usados; `getComputedStyle` confere os px da tabela §13.7.
- [ ] **5. Tokens**: 10 tokens em `app.css`; 45 substituições; `style=""` zero em `src/`; `PageHero` com classes; `ProcessStep` com token na borda e glass do fundo documentado; exclusões §6.6 documentadas.
- [ ] **6. `strict`**: removido do `svelte.config.js`; `npm run check`/`build` verdes; `build/404.html` presente; mesmo conjunto de arquivos no build; smoke 200 em `/` e `/sistemas`; fallback aplicado se necessário.
- [ ] **7. `.metric-card__label`**: `--color-on-surface-variant` sem opacity; 9.27:1; axe 0 `color-contrast` no seletor.
- [ ] **8. `ProcessStep`**: `opacity: 0.45` (3.21:1, texto grande); axe 0 `color-contrast` em `.process-step__number`.
- [ ] **9. i18n**: "Motor de Orquestração" em `agentes.json`; nenhum "Orchestration Engine" em `src/`; chip ok em 375/768.
- [ ] **10. Docs**: tabela de Section IDs corrigida; convenção 768/1024 em `AGENTS.md` + `project-organization` + `css-conventions` + `style-architecture`; nenhuma referência quebrada restante; árvore do `AGENTS.md` verificada (sem arquivos removidos citados).

### 15.2 Verificação global

- [ ] `npm run check` → 0 erros / 0 warnings.
- [ ] `npm run check:icons` → OK (nenhum ícone novo).
- [ ] `npm run build` → limpo; `build/404.html` presente.
- [ ] axe `/agentes` e `/sistemas` → sem violações novas; `color-contrast` zero nos seletores corrigidos; mockup (se ainda acusar) documentado como pré-existente e linkado ao #54.
- [ ] Screenshots 375/768/1024/1440 das 4 páginas; sem regressão visual além dos 2 ajustes de contraste intencionais.

### 15.3 Decisão de fechamento

**`Closes #56`** — os 10 itens remanescentes foram resolvidos (3 deles por verificação/documentação, sem mudança de código) e o único resíduo de axe (mockup do `/sistemas`, se ainda existir) é dívida pré-existente explicitamente rastreada na **#54** (aberta). O corpo do PR deve linkar a #54 e listar os 10 itens com a evidência.

**Fallback:** se qualquer critério de §15.1 falhar ou se o orquestrador preferir não fechar o guarda-chuva, usar **`Refs #56`** e abrir/atualizar uma issue de follow-up com o item pendente (link no corpo do PR). Não usar `Closes` com item aberto.

---

## 16. Referências

- Issue: [#56](https://github.com/zan-ia/landpage/issues/56) — inclui o comentário de axe (target-size ×6, color-contrast ×10).
- Plano anterior: [`.github/plans/issue-56-polish-backlog.md`](./issue-56-polish-backlog.md) — batches A–D e §5.3/§5.4 (itens opcionais que este PR conclui).
- Template: [`.github/plans/_template.md`](./_template.md).
- `AGENTS.md`, [`docs/INSTITUCIONAL.md`](../../docs/INSTITUCIONAL.md).
- Skills: `svelte-conventions`, `css-conventions`, `html-conventions`, `style-architecture`, `project-organization` (`.opencode/skills/`).
- Prova do adapter-static: `node_modules/@sveltejs/adapter-static/index.js:10-12` (`fallback` pula o bloco; `strict` default true).
- Safari/VoiceOver + `list-style: none`: comportamento documentado em MDN/WebKit e amplamente adotado (`role="list"` como workaround).
- Tokens e Section IDs atuais: `src/lib/app.css:67-198`, `src/lib/components/Solutions.svelte:11`, `src/routes/+layout.svelte:18`, `src/routes/agentes/+page.svelte:39`, `src/routes/fabrica-midia/+page.svelte:42`, `src/lib/components/CTA.svelte:8`, `src/lib/components/PageCTA.svelte:19`.
- Issue #54 (aberta): dívida de contraste do `PhoneMockup` e paleta local.
