# Plano de Implementação — Issue #73: swap de fontes causa ~0,012 CLS na home mobile

**Data:** 2026-12-10
**Tipo:** melhoria (performance)
**Complexidade:** Média
**Branch:** `improve/font-cls`
**Issue:** [#73](https://github.com/zan-ia/landpage/issues/73) — `perf(fonts): swap causes ~0.012 CLS on mobile home`

---

## 1. Resumo da Abordagem

Criar famílias de fallback locais (`Space Grotesk Fallback`, `Geist Fallback`, `JetBrains Mono Fallback`) em `src/lib/app.css`, com `size-adjust`, `ascent-override`, `descent-override` e `line-gap-override` derivados das métricas reais das woff2 e dos textos acima da dobra. Cada fallback entra **depois** da fonte self-hosted nos tokens `--font-*` (nunca antes — colocá-lo primeiro impediria a woff2 de renderizar). Em paralelo, fixar `.material-symbols-outlined` em `width: 1em; overflow: hidden` para que o texto de ligadura da fallback (`menu`, `memory`, `chat`, `bolt`) não expanda botões e badges durante o swap do fonte de ícones.

Mantém-se `font-display: swap` e **não** se adiciona preload de fonte nem qualquer requisição nova: o AVIF do hero continua sendo o único recurso com `fetchpriority="high"` e o LCP não é afetado. O fallback passa a ter métricas verticais e largura média equivalentes às das fontes finais, de modo que a troca não mova header/hero.

## 2. Evidências e Análise de Métricas (2026-12-10)

### 2.1 Métricas das woff2 self-hosted

Extraídas com `fontTools` (hhea é o conjunto que o Chrome usa para line box e baseline em Linux/Android; OS/2 typo/win são diferentes e não foram usados):

| Fonte | UPM | hhea ascent | hhea descent | line-gap | xAvgCharWidth | Razões (ascent/descent/gap/xAvg) |
|---|---|---|---|---|---|---|
| Space Grotesk (`space-grotesk-latin-var.woff2`) | 1000 | 984 | −292 | 0 | 559 | 0,98400 / 0,29200 / 0 / 0,55900 |
| Geist (`geist-latin-var.woff2`) | 1000 | 1005 | −295 | 0 | 581 | 1,00500 / 0,29500 / 0 / 0,58100 |
| JetBrains Mono (`jetbrains-mono-latin-var.woff2`) | 1000 | 1020 | −300 | 0 | 600 | 1,02000 / 0,30000 / 0 / 0,60000 |
| Material Symbols (`material-symbols-outlined-subset.woff2`) | 960 | 1056 | −96 | 0 | 960 | 1,10000 / 0,10000 / 0 / 1,00000 |

Comandos de medição:

```bash
python3 -m venv /tmp/fontenv
/tmp/fontenv/bin/pip install --quiet fonttools brotli uharfbuzz

/tmp/fontenv/bin/python - <<'PY'
from fontTools.ttLib import TTFont
repo = '/home/zanbook/.local/share/opencode/worktree/d673c5/kind-meadow'
for name, path in {
  'Space Grotesk': f'{repo}/static/assets/fonts/space-grotesk-latin-var.woff2',
  'Geist':         f'{repo}/static/assets/fonts/geist-latin-var.woff2',
  'JetBrains Mono':f'{repo}/static/assets/fonts/jetbrains-mono-latin-var.woff2',
}.items():
    f = TTFont(path); upem = f['head'].unitsPerEm; h = f['hhea']; o = f['OS/2']
    print(name, 'upem', upem, 'hhea', h.ascent, h.descent, h.lineGap,
          'xAvg', o.xAvgCharWidth,
          'ratios', round(h.ascent/upem, 5), round(abs(h.descent)/upem, 5),
          round(h.lineGap/upem, 5), round(o.xAvgCharWidth/upem, 5))
PY
```

### 2.2 Métricas das fallbacks locais

| Fallback nominal | UPM | hhea ascent | hhea descent | line-gap | xAvgCharWidth | Razões |
|---|---|---|---|---|---|---|
| Arial / Liberation Sans | 2048 | 1854 | −434 | 67 | 1187 | 0,90527 / 0,21191 / 0,03271 / 0,57959 |
| Roboto (v51; ≈ Android) | 2048 | 1900 | −500 | 0 | 1073 | 0,92773 / 0,24414 / 0 / 0,52393 |
| Liberation Mono | 2048 | 1705 | −615 | 0 | 1229 | 0,83252 / 0,30029 / 0 / 0,60010 |
| Roboto Mono | 2048 | 2146 | −555 | 0 | 1229 | 1,04785 / 0,27099 / 0 / 0,60010 |

Comandos:

```bash
fc-match -f '%{family}|%{file}\n' Arial "Liberation Sans" Roboto "Liberation Mono" "Roboto Mono"
```

### 2.3 `size-adjust`: xAvgCharWidth não é suficiente

Fórmulas aplicadas (o `size-adjust` também escala os overrides — verificado em browser: uma face com ascent 98,4% + descent 29,2% e `size-adjust: 106%` gerou line box de 135 px a 100 px de fonte, contra 127 px a 100%):

```
size-adjust     = avgWidth(web) / avgWidth(fallback)
ascent-override = (hhea.ascent / upem) / (size-adjust / 100)
descent-override= (|hhea.descent| / upem) / (size-adjust / 100)
line-gap-override = hhea.lineGap / upem / (size-adjust / 100)
```

| Família | xAvg vs Arial/Liberation | xAvg vs Roboto | Texto real vs Arial | Texto real vs Roboto | **Adotado** |
|---|---|---|---|---|---|
| Space Grotesk | 96,4475% | 106,70% | 100,115% (hero título) | 106,32% (hero título) | **101%** |
| Geist | 100,2433% | 100,69% | 101,885% (hero descrição) | 102,06% (hero descrição) | **104%** |
| JetBrains Mono | 99,9837% (vs Liberation Mono) | 99,98% (vs Roboto Mono) | 99,986% (badge) | 99,986% | **100%** |

**Por que não usar o xAvgCharWidth cegamente:**

- Space Grotesk com 96,45% (valor do xAvg) deixa o fallback ~3,5% mais estreito que o texto real. Na simulação de quebra a 375 px, o `<h1>` do hero passa de 4 para 3 linhas — exatamente o deslocamento de 38,4 px que gera o CLS atual (~0,057 no cold load). O valor medido do texto real é ~100,1%; adota-se **101%** para dar margem à quebra de linha.
- Geist com 100,24% mantém a descrição em 4 linhas a 375 px, enquanto a Geist real ocupa 5 linhas. O corte de linha em "sistemas, automações e mídias integradas" fica no limite; com kerning, é preciso ~104% para a fallback reproduzir as 5 linhas e, ao mesmo tempo, manter 4 linhas a 390 px.
- JetBrains Mono é monoespaçada: xAvg e texto real coincidem (~100%), então a métrica padrão é suficiente.

### 2.4 Quebra de linha medida (Playwright, mesma largura/fonte/line-height dos componentes)

Viewport → largura útil do `.hero__content`: 320→288, 360→328, 375→343, 390→358, 412→380 px. `<h1>` = 32 px/1.2, weight 700; `.hero__description` = 18 px/1.6, weight 400.

| Largura | Hero carregado (SG) | Hero fallback Arial 101% | Hero fallback Roboto 106,7% | Descrição carregada (Geist) | Descrição fallback 104% |
|---|---|---|---|---|---|
| 288 | 4 linhas / 153,6 px | 4 / 153,6 | 4 / 153,6 | 5 / 144 | 5 / 144 |
| 328 | 4 / 153,6 | 4 / 153,6 | 3 / 115,2 (*) | 5 / 144 | 5 / 144 |
| 343 | 4 / 153,6 | 4 / 153,6 | 3 / 115,2 (*) | 5 / 144 | 5 / 144 |
| 358 | 3 / 115,2 | 3 / 115,2 | 3 / 115,2 | 4 / 115,2 | 4 / 115,2 |
| 380 | 3 / 115,2 | 3 / 115,2 | 3 / 115,2 | 4 / 115,2 | 4 / 115,2 |

(*) Roboto tem larguras diferentes de Arial para o título em bold; ver risco R1. A meta do Lighthouse (Linux/Chromium) usa Arial/Liberation e é atendida pela coluna de 101%. O fallback 104% da Geist cobre Arial e Roboto para a descrição.

No viewport 375 px medido no build atual: hero `<h1>` = 4 linhas/153,6 px e descrição = 5 linhas/144 px; o fallback genérico atual produz 3/115,2 e 4/115,2 — deslocamentos de 38,4 px e 28,8 px, coerentes com o CLS 0,0574 do cold load e com as fontes `span.header__title`, `div.hero__content`, `a.hero__cta`/`badge`.

### 2.5 Ícones: o swap da Material Symbols também desloca o header

Medições no build em 375 px:

| Elemento | Fonte carregada | Fonte bloqueada (ligadura) | Efeito |
|---|---|---|---|
| `.header__icon` (`memory`) | 24×24 px | ~56 px de largura | empurra `.header__title` de x=48 para x=104 |
| `.header__menu-icon` (`menu`) | 24×24 px | botão de 40 → 69,3 px | desloca `button.header__menu-toggle` de x=319 para x=289,7 |
| `.hero__badge-icon` (`bolt`) | 14×14 px | badge 203,8 → 215,4 px | badge centralizado cresce/desloca |
| `.hero__cta-icon` (`chat`) | 24×24 px | aumenta a largura do CTA | muda a quebra interna do CTA |

O glifo carregado ocupa exatamente `1em` em todos os tamanhos (24 px, 14 px etc.). Fixar `width: 1em; overflow: hidden` não altera o layout final (glifo já é 1em) e impede a expansão durante a fallback; o texto de ligadura é clipado no box de 1em enquanto a fonte não chega.

### 2.6 Caveat de medição — fontes locais instaladas na máquina

Esta máquina tem `Space Grotesk` (`~/.fonts/SpaceGrotesk.ttf`) e `JetBrains Mono` (`~/.fonts/JetBrainsMono.ttf`) instaladas. Com a requisição da woff2 bloqueada, o Chrome resolve a família pelo sistema e usa a fonte local — o fallback novo não é exercitado. Para validar, usar uma das opções:

- Lighthouse CI/container limpo (sem `~/.fonts`) — recomendado para o número oficial;
- No DevTools, forçar `--font-display: 'Space Grotesk Fallback', sans-serif` e `--font-body: 'Geist Fallback', sans-serif` e comparar as caixas;
- Renomear temporariamente a família local não é aceitável no fluxo; não fazer.

## 3. Decisão: fallback métrico (não preload, não `optional`)

| Opção | Prós | Contras | Decisão |
|---|---|---|---|
| **Fallback com overrides métricos (escolhida)** | Zero requisições novas; cobre as 3 famílias; não compete com o LCP; mantém `swap` e a primeira visita legível | Depende de uma fallback local existir; pequenas diferenças em Roboto/Android | **Adotada** |
| Preload da Space Grotesk | Garante a fonte antes do first paint do título | Competiria com o AVIF do hero (LCP 2,0–2,4 s); não resolve Geist/JBM nem os ícones | Rejeitada |
| `font-display: optional` | Elimina o swap após o período de bloqueio | Primeira visita pode ficar permanentemente na fallback; contraria “fontes legíveis/self-hosted na primeira visita” e a identidade visual | Rejeitada |
| `font-size-adjust`/line-height mínimos | Mudança pontual | Não corrige quebra de linha nem largura de ícones; `font-size-adjust` ajusta x-height, não avanços | Rejeitada como solução principal |

Direção correta da stack: `'Space Grotesk', 'Space Grotesk Fallback', sans-serif`. A fallback **nunca** vem primeiro: se viesse, a woff2 jamais renderizaria (a face local sempre venceria).

## 4. Arquivos a Modificar

| Arquivo | Ação | Justificativa |
|---|---|---|
| `src/lib/app.css` | **MODIFICAR** | 4 blocos `@font-face` de fallback + 3 tokens `--font-*` + `width/overflow` em `.material-symbols-outlined` |
| `.github/plans/issue-73-font-cls.md` | **CRIAR** | Este plano |

### Não modificar

| Arquivo | Justificativa |
|---|---|
| `src/app.html` | Nenhum preload novo; o preload do AVIF do hero (linhas 9–18) permanece intacto |
| `src/lib/components/*.svelte` | Todos usam `var(--font-*)`; não há stack hardcoded fora do `app.css` (verificado por grep) |
| `src/routes/**` | Idem; `+layout.svelte` usa `var(--font-body)` |
| `static/assets/fonts/**` | Arquivos woff2 já corretos; nenhuma recompressão necessária |
| `build/**` | Saída gerada — nunca editar |

## 5. Implementação Detalhada

### 5.1 `src/lib/app.css` — blocos de fallback (após os 4 `@font-face` atuais, antes de `.material-symbols-outlined`)

```css
/* ── Fallbacks métricos (issue #73) ──
   Faces locais com métricas ajustadas às woff2 self-hosted para o swap não deslocar
   header/hero. size-adjust = largura média real dos textos acima da dobra;
   ascent/descent = (hhea / upem) / (size-adjust / 100). Ver
   .github/plans/issue-73-font-cls.md para a medição. */
@font-face {
	font-family: 'Space Grotesk Fallback';
	font-style: normal;
	font-weight: 300 600;
	src:
		local('Arial'),
		local('Liberation Sans'),
		local('Roboto');
	ascent-override: 97.43%;
	descent-override: 28.91%;
	line-gap-override: 0%;
	size-adjust: 101%;
}

@font-face {
	font-family: 'Space Grotesk Fallback';
	font-style: normal;
	font-weight: 700;
	src:
		local('Arial Bold'),
		local('Liberation Sans Bold'),
		local('Roboto Bold'),
		local('Arial');
	ascent-override: 97.43%;
	descent-override: 28.91%;
	line-gap-override: 0%;
	size-adjust: 101%;
}

@font-face {
	font-family: 'Geist Fallback';
	font-style: normal;
	font-weight: 300 600;
	src:
		local('Arial'),
		local('Liberation Sans'),
		local('Roboto');
	ascent-override: 96.63%;
	descent-override: 28.37%;
	line-gap-override: 0%;
	size-adjust: 104%;
}

@font-face {
	font-family: 'JetBrains Mono Fallback';
	font-style: normal;
	font-weight: 400 500;
	src:
		local('Courier New'),
		local('Liberation Mono'),
		local('Roboto Mono'),
		local('Droid Sans Mono');
	ascent-override: 102%;
	descent-override: 30%;
	line-gap-override: 0%;
	size-adjust: 100%;
}
```

> Nota sobre o bold: `local('Arial')` dentro de uma face `font-weight: 700` resolve para o **regular** (avanços ~5% menores) e o Chrome sintetiza o bold. Por isso a face 700 usa nomes completos (`Arial Bold`, `Liberation Sans Bold`, `Roboto Bold`) e deixa `local('Arial')` apenas como último recurso. Verificado em browser: face com `local('Liberation Sans')` + weight 700 mede 327 px no título do hero; com `local('Liberation Sans Bold')`, 349 px — este é o valor que reproduz a quebra da woff2.

### 5.2 `src/lib/app.css` — tokens de tipografia

```css
	--font-display: 'Space Grotesk', 'Space Grotesk Fallback', sans-serif;
	--font-body: 'Geist', 'Geist Fallback', sans-serif;
	--font-code: 'JetBrains Mono', 'JetBrains Mono Fallback', monospace;
```

### 5.3 `src/lib/app.css` — largura fixa dos ícones

No bloco `.material-symbols-outlined` (linhas 55–74), adicionar `width: 1em` e `overflow: hidden` — sem remover `display: inline-block`, `line-height: 1` nem `font-variation-settings`:

```css
.material-symbols-outlined {
	font-family: 'Material Symbols Outlined';
	font-weight: normal;
	font-style: normal;
	font-size: 24px;
	line-height: 1;
	letter-spacing: normal;
	text-transform: none;
	display: inline-block;
	width: 1em;        /* glifo carregado já é 1em; impede a ligadura fallback de expandir */
	overflow: hidden;  /* clipa o texto da ligadura (menu/memory/chat/bolt) durante o swap */
	white-space: nowrap;
	word-wrap: normal;
	direction: ltr;
	-webkit-font-feature-settings: 'liga';
	-webkit-font-smoothing: antialiased;
	font-variation-settings:
		'FILL' 0,
		'wght' 400,
		'GRAD' 0,
		'opsz' 24;
}
```

Nenhum componente precisa ser alterado: a classe global já é usada em todos os ícones.

## 6. Ordem de Implementação

1. **`src/lib/app.css`:** adicionar os 4 `@font-face` de fallback após os blocos self-hosted e antes de `.material-symbols-outlined`.
2. **`src/lib/app.css`:** trocar os 3 tokens `--font-*` (linhas 145–147) pelas stacks com fallback.
3. **`src/lib/app.css`:** adicionar `width: 1em; overflow: hidden` em `.material-symbols-outlined`.
4. **Verificação estática:** `npm run check` e `npm run format:check`.
5. **Build:** `npm run build`.
6. **E2E:** `npm run test:e2e` (Playwright + axe; nenhum teste deve depender de família tipográfica).
7. **Medição:** `npm run preview -- --port 4173`, Lighthouse mobile 2× e PerformanceObserver a 375 px (cold load), comparando com o baseline 0,0124.
8. **Se o CLS ainda ficar > 0,01:** inspecionar as `sources` remanescentes e ajustar apenas o `size-adjust` da família responsável (ver seção 8); não adicionar preload.

## 7. Verificação

### 7.1 Comandos obrigatórios

```bash
npm run check
npm run build
npm run test:e2e
```

### 7.2 Lighthouse mobile `/` (2 execuções)

Servir o build local e rodar com perfil de Chrome limpo (para não herdar fontes locais):

```bash
npm run preview -- --port 4173

npx --yes lighthouse http://localhost:4173/ \
  --only-categories=performance \
  --output=json --output-path=/tmp/lh73-1.json \
  --chrome-flags="--headless --no-sandbox --user-data-dir=/tmp/lh73-profile"

npx --yes lighthouse http://localhost:4173/ \
  --only-categories=performance \
  --output=json --output-path=/tmp/lh73-2.json \
  --chrome-flags="--headless --no-sandbox --user-data-dir=/tmp/lh73-profile-2"

node -e "for (const f of ['/tmp/lh73-1.json','/tmp/lh73-2.json']) { const r=require(f); console.log(f, 'CLS', r.audits['cumulative-layout-shift'].numericValue.toFixed(5), 'LCP', (r.audits['largest-contentful-paint'].numericValue/1000).toFixed(2)+'s'); }"
```

Critérios: **CLS ≤ 0,01 nas 2 execuções**; LCP não pior que o baseline (~2,0–2,4 s live/local) e o elemento LCP continua o `<img class="hero__image">` (AVIF).

### 7.3 PerformanceObserver (cold load, 375 px)

DevTools → Network: **Disable cache**, 6× CPU, Slow 4G; Console:

```js
new PerformanceObserver((list) => {
  for (const e of list.getEntries()) {
    if (e.hadRecentInput) continue;
    console.log(e.value, e.sources?.map((s) => s.node?.className ?? s.node?.tagName));
  }
}).observe({ type: 'layout-shift', buffered: true });
```

Critério: nenhuma entrada com `sources` em `.header__*` (título/toggle/ícone), `.hero__content`, `.hero__title`, `.hero__description`, `.hero__cta` ou `.hero__badge`; total < 0,01. Comparar com o baseline 0,0574 medido na issue.

### 7.4 Comparação visual (fallback × fonte final)

- 375/768/1440 px: screenshots com as fontes carregadas e com o fallback forçado no DevTools (`--font-display: 'Space Grotesk Fallback', sans-serif`, `--font-body: 'Geist Fallback', sans-serif`, `--font-code: 'JetBrains Mono Fallback', monospace`).
- Confirmar que o hero mantém a mesma contagem de linhas nos dois estados (375: 4 linhas no título/5 na descrição; 390: 3/4; 360: 4/5; 320: 4/5).
- Confirmar que nenhum ícone fica clipado depois do carregamento (o glifo carregado tem exatamente `1em`).
- Primeira visita (cache desabilitado): o texto entra em Arial/Liberation com tamanho ~1–4% maior e troca para a woff2 **sem salto** de posição.

> **Caveat:** nesta máquina as fontes `Space Grotesk` e `JetBrains Mono` estão instaladas em `~/.fonts`; o Chrome usa a fonte local quando a woff2 falha, mascarando o fallback. Para medir o fallback real, usar container/Lighthouse CI limpo ou o override acima no DevTools.

## 8. Riscos Identificados

| Risco | Probabilidade | Impacto | Mitigação |
|---|---|---|---|
| R1 — Roboto (Android) tem larguras diferentes de Arial; 101% pode manter o título do hero em 3 linhas a 375 px em dispositivos Android | Média | Médio (CLS residual no campo; Lighthouse local usa Liberation) | Fallback inclui `local('Roboto')` para métricas verticais; medir em emulador Android e, se necessário, adicionar face `Roboto` com `size-adjust` próprio (~106,7%) como follow-up. Não usar 106,7% na face Arial: quebraria 390 px |
| R2 — Escolher `size-adjust` no “fio da navalha” do hero (343 px) e piorar em outro viewport | Média | Alto | Valores finais 101%/104% testados em 288/328/343/358/380 px; verificar 320/360/375/390/412 no browser |
| R3 — Face bold resolver o regular e sintetizar bold (avanços ~5% menores) | Alta se usar só `local('Arial')` | Alto | Face 700 com nomes completos (`Arial Bold`, `Liberation Sans Bold`, `Roboto Bold`) + `local('Arial')` como último recurso; validar via `CSS.getPlatformFontsForNode`/probe de largura |
| R4 — `width: 1em` clipa o texto de ligadura da fallback | Baixa | Baixo | Fonte de ícones é same-origin e pequena (65,5 KB); o texto aparece por poucos ms. Se o flash for inaceitável em 3G, avaliar `font-display: block` ou SVG inline em follow-up — não preload |
| R5 — Fontes locais instaladas na máquina de teste mascaram o fallback | Alta | Médio (falso negativo/positivo na verificação) | Rodar Lighthouse com perfil/container limpo; forçar as famílias de fallback no DevTools para a comparação visual |
| R6 — Overrides afetam todo texto que usa os tokens | Baixa | Baixo | O layout final (woff2 carregada) não muda; apenas a fallback transitória. Revisar screenshots nas 3 larguras |
| R7 — Safari < 17 ignora `size-adjust`/overrides | Baixa | Baixo | Degradação graciosa: comportamento atual (swap sem override); Lighthouse usa Chrome. Não é regressão |
| R8 — LCP competindo com fontes | Baixa | Alto | Nenhum preload/requisição nova; as fallbacks são `local()`. Conferir LCP nas 2 execuções |

## 9. Critérios de Aceitação (mapeados à #73)

- [ ] Lighthouse mobile `/`: **CLS ≤ 0,01** em 2 execuções consecutivas (baseline 0,012429230248018607).
- [ ] Sem regressão de LCP: o AVIF do hero continua sendo o elemento LCP e o valor não piora frente ao baseline (~2,0–2,4 s; < 2,5 s live).
- [ ] Fontes continuam self-hosted e legíveis na primeira visita; nenhum preload/requisição de fonte adicionado.
- [ ] PerformanceObserver a 375 px (cold load): entradas de `span.header__title`, `button.header__menu-toggle`, `div.hero__content`, `a.hero__cta`/`badge` ausentes ou total < 0,01.
- [ ] `npm run check` passa sem erros.
- [ ] `npm run build` gera build limpo.
- [ ] `npm run test:e2e` passa.
- [ ] PR com `Closes #73` no corpo.

## 10. Referências

- Issue: [#73](https://github.com/zan-ia/landpage/issues/73)
- Contexto de fontes self-hosted: [`.github/plans/issue-53-fonts-critical-path.md`](./issue-53-fonts-critical-path.md)
- Contexto de CLS/âncora: [`.github/plans/issue-72-authority-cls.md`](./issue-72-authority-cls.md)
- Código: [`src/lib/app.css`](../../src/lib/app.css) (`@font-face` linhas 11–53; `.material-symbols-outlined` linhas 55–74; tokens linhas 145–147)
- Convenções: `.opencode/skills/css-conventions/SKILL.md`, `.opencode/skills/html-conventions/SKILL.md`
- Especificação CSS Fonts 5 (`size-adjust`, `ascent-override`, `descent-override`, `line-gap-override`): <https://www.w3.org/TR/css-fonts-5/#font-metrics-override-desc>
