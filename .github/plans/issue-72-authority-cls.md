# Plano de Implementação — Issue #72: Authority image sem dimensões intrínsecas desloca o layout no cold load

**Data:** 2026-12-10
**Tipo:** bug
**Complexidade:** Baixa
**Branch:** `fix/authority-cls`

---

## 1. Resumo da Abordagem

Dois ajustes pequenos e independentes, ambos cirúrgicos:

1. **`Authority.svelte`:** adicionar `width="512" height="512"` e `decoding="async"` ao `<img>` (mantendo `loading="lazy"`, `alt` e `src` com `{base}`). O arquivo real é **512×512**; o CSS atual já reserva um box 1:1 via `aspect-ratio: 1`, então os atributos **não alteram o box renderizado em nenhum breakpoint** — eles cumprem a convenção obrigatória de imagens do projeto e garantem a razão intrínseca antes (ou independentemente) da folha de estilos.
2. **`ScrollAnimation.svelte`:** não armar a animação quando o wrapper contém o alvo do hash atual (`:target`). A investigação mostrou que o deslocamento de ~20 px da âncora `#solucoes` **não é causado pela imagem** (o box já é reservado), e sim pelo `translateY(20px)` do `fade-in-up` presente no rect no momento em que o SvelteKit calcula o `scrollIntoView()` do deep link. Depois do reveal, o alvo sobe ~20 px e a âncora assenta acima do `scroll-margin-top` de 88 px (medido: **~67,7 px**). Sem armar o wrapper que contém o alvo, o rect fica estável e a âncora pousa em **~88 px de forma determinística**.

> A issue assume que a imagem sem dimensões é a causa do CLS/deslocamento. A verificação runtime (abaixo) mostra que o box da imagem **já é estável** por causa do CSS; o ajuste da imagem é necessário pela convenção e pela AC #1, mas a AC #2 (âncora em ~88 px) só é atendida com a correção do `ScrollAnimation` para deep links.

### 1.1 Estado atual verificado (2026-12-10)

| Verificação | Resultado |
|---|---|
| `static/assets/images/authority-circuit.webp` | WebP **512×512**, 15.364 B (`magick identify`: `WEBP 512x512 512x512+0+0 8-bit sRGB`). O arquivo é 1:1. |
| `src/lib/components/Authority.svelte:11-16` | `<img class="authority__image" alt="Close-up macro…" src="{base}/assets/images/authority-circuit.webp" loading="lazy" />` — **sem `width`/`height`**, `decoding` no default (`auto`). |
| `src/lib/components/Authority.svelte:88-95` | `.authority__image { width: 100%; aspect-ratio: 1; object-fit: cover; … }` — o box é quadrado e reservado antes do carregamento. |
| `src/lib/app.css:269-273` | Reset global `img { max-width: 100%; height: auto; display: block; }`; `height: auto` + `aspect-ratio: 1` → altura calculada pela largura. |
| Live, viewport 375 (Chrome emulado) | `.authority__image` = **309×309** com `complete=false`/`naturalWidth=0` **e** depois de carregar (`naturalWidth=512`). Nenhuma entrada `layout-shift`. |
| Live, viewports 768 / 1440 | **294,5×294,5** / **630,5×630,5** (com scrollbar clássica); `aspect-ratio` computado `1 / 1` em todos. |
| `src/routes/+page.svelte:51-52` | `<Authority />` e `<Solutions />` dentro de `ScrollAnimation`; o alvo `#solucoes` fica **dentro** do wrapper animado. |
| `src/lib/components/Solutions.svelte:11` | `<section class="solutions" id="solucoes">`; `app.css:229-232` aplica `scroll-margin-top: calc(72px + 16px) = 88px` a todo `[id]`. |
| `src/lib/components/ScrollAnimation.svelte:17-90` / `app.css:296-299` | Quando armado, o wrapper recebe `animation: fade-in-up 0.6s ease-out both; animation-play-state: paused`; o keyframe `from` é `opacity: 0; transform: translateY(20px)`. |
| SvelteKit client (`node_modules/@sveltejs/kit/src/runtime/client/client.js:2006-2012`) | O deep link inicial é resolvido com `deep_linked.scrollIntoView()`, que usa o rect **transformado** + `scroll-margin`. |
| Live, `/#solucoes` (cold load) | Em um carregamento assentou em **87,7 px**; em outro (corrida de hidratação/scroll) assentou em **67,7 px**. Wrapper do `Solutions` com `--armed` e `transform: matrix(1,0,0,1,0,20)` durante o scroll; depois do reveal, `transform: none`. Um `scrollIntoView({behavior:'instant'})` manual pós-assentamento volta a **87,7 px**. |
| Live, `layout-shift` (PerformanceObserver buffered) | **0** entradas nos carregamentos medidos — a imagem não gera CLS. O `0,012` relatado na issue precisa ser reatribuído/medido no Lighthouse; o candidato remanescente é o swap de fonte, não a imagem. |
| `:target` no alvo | `document.querySelector('#solucoes').closest('.scroll-animation').querySelector(':target')` retorna a própria `<section id="solucoes">` em `/#solucoes` — pronto para a guarda do `ScrollAnimation`. |

### 1.2 Causa raiz medida (duas coisas independentes)

**A) Imagem — o box já é reservado.**
O CSS declara `width: 100%` e `aspect-ratio: 1`; com `height: auto` do reset, a altura é derivada da largura. O arquivo é 512×512 (1:1), então a razão intrínseca coincide com a razão CSS. Medições antes/depois do load mostram 309×309 → 309×309. **Não há shift de layout atribuível ao `<img>`.**

**B) Âncora — corrida entre a hidratação e o `scrollIntoView()` do deep link.**
Quando o `Solutions` está fora da viewport na hidratação, o `ScrollAnimation` arma o wrapper com `translateY(20px)` (opacity 0). O `scrollIntoView()` do SvelteKit usa o rect transformado e o `scroll-margin-top: 88px`; se o scroll for calculado nesse instante, o browser rola 20 px além do necessário. Ao terminar o reveal (`translateY(0)`), o alvo está 20 px mais alto que a posição de scroll → assenta em ~68 px. Se o scroll for calculado antes do armamento, assenta em ~88 px. A imagem carrega no mesmo intervalo, mas não altera o layout (box reservado) — o que explica a impressão de que "a imagem desloca" e a variabilidade entre carregamentos.

**Correção mínima e determinística:** não armar o wrapper que contém o alvo do hash atual. O wrapper fica visível de imediato (`isVisible = true`), sem transform, em qualquer ordem de hidratação/scroll. A animação de entrada continua normal em carregamentos sem hash e nas demais seções.

## 2. Arquivos a Modificar

| Arquivo | Ação | Justificativa |
|---------|------|---------------|
| `src/lib/components/Authority.svelte` | **MODIFICAR** | Adicionar `width="512" height="512"` e `decoding="async"` ao `<img>` (AC #1 + convenção de imagens) |
| `src/lib/components/ScrollAnimation.svelte` | **MODIFICAR** | Guarda `:target` antes de armar: elimina o deslocamento de 20 px do deep link `/#solucoes` (AC #2) |
| `src/lib/app.css` | **NÃO MODIFICAR** | `aspect-ratio: 1` já existe; tokens, `scroll-margin` e `fade-in-up` permanecem intactos |
| `src/routes/+page.svelte` | **NÃO MODIFICAR** | Wrappers e ordem atuais; `<Hero />` já está fora do `ScrollAnimation` |
| `src/lib/components/Solutions.svelte` | **NÃO MODIFICAR** | `id="solucoes"` já correto |
| `static/assets/images/authority-circuit.webp` | **NÃO MODIFICAR** | 512×512, 15 KB; não há ganho de recompressão |
| `build/**` | **NÃO MODIFICAR** | Saída gerada pelo `adapter-static` |

## 3. Padrões a Seguir

- **Svelte 5 Runes:** `$props()`/`$state()`/`$effect()` com cleanup; sem `onMount`/`onDestroy`, sem `export let`, sem `$:`.
- **HTML/imagens:** `width` + `height` sempre explícitos (convenção do projeto), `loading="lazy"` para abaixo da dobra, `decoding="async"`, `alt` descritivo já existente; `fetchpriority` só no hero.
- **CSS:** não tocar em `.authority__image`; manter `aspect-ratio: 1` (é o que garante o crop quadrado e o box reservado). Nenhum token novo, nenhum `!important`.
- **A11y:** `alt` preservado; a guarda `:target` não altera headings, foco ou semântica.
- **Reduced motion:** a guarda entra **depois** do gate de `prefers-reduced-motion`; o caminho `--reduced` continua idêntico.
- **No-JS/SSR:** o HTML pré-renderizado já contém os atributos da imagem; o `<noscript>` de `app.html` continua sendo a rede de segurança do `ScrollAnimation`.

## 4. Implementação Detalhada

### 4.1 `src/lib/components/Authority.svelte` — atributos intrínsecos

Alterar somente o `<img>` (linhas 11-16), preservando `class`, `alt`, `src` e `loading`:

```svelte
<img
  class="authority__image"
  alt="Close-up macro de circuitos integrados de alta tecnologia com trilhas neurais azuis brilhantes dentro de uma câmara de vidro"
  src="{base}/assets/images/authority-circuit.webp"
  width="512"
  height="512"
  loading="lazy"
  decoding="async"
/>
```

Por que **não** muda o layout:

- O CSS existente `.authority__image { width: 100%; aspect-ratio: 1; object-fit: cover; }` + reset `img { height: auto }` já produz um box quadrado. O atributo intrínseco é 1:1 (512×512), exatamente a mesma razão → o box usado (`width: 100%`, altura derivada) é idêntico em 375/768/1440.
- Os atributos passam a fornecer a razão antes da CSS/em cenários sem CSS, e alinham o markup à convenção (`AGENTS.md`, skill `otimizar-imagens`, checklist de `html-conventions`).
- `decoding="async"` só afeta o agendamento do decode; não altera layout. É o padrão usado no Hero (`Hero.svelte:22-30`).
- **Não** adicionar `fetchpriority` (a imagem está abaixo da dobra), **não** trocar para `loading="eager"` (mantém a lazy) e **não** adicionar `srcset` (arquivo de 15 KB; o upscale em 1440 é comportamento atual, fora do escopo).
- **Não** remover `aspect-ratio: 1` do CSS: ele define o crop quadrado caso o arquivo seja trocado por uma imagem não quadrada. Atributos + CSS são redundantes hoje, mas o CSS continua sendo a fonte de verdade do box.

### 4.2 `src/lib/components/ScrollAnimation.svelte` — guarda de deep link

Inserir a guarda no segundo `$effect`, **depois** do fallback de `IntersectionObserver` (linha 29 atual) e **antes** do cálculo de `rect`/armamento (linha 31):

```ts
// Deep link para um alvo dentro deste bloco (ex.: /#solucoes): não armar.
// O translateY(20px) do fade-in-up entra no rect usado pelo scrollIntoView()
// do SvelteKit; após o reveal o alvo sobe ~20px e a âncora pousa acima do
// scroll-margin de 88px. Sem armar, o rect fica estável e a âncora pousa em 88px.
if (el.querySelector(':target')) {
  isVisible = true;
  return;
}
```

Comportamento resultante:

- Em `/#solucoes`, o wrapper do `Solutions` nunca recebe `--armed`; `isVisible` vira `true` e o conteúdo aparece imediatamente, sem transform. Qualquer que seja a ordem entre a hidratação e o `scrollIntoView()`, o rect do alvo é o de layout → pouso em ~88 px.
- Em `/` (sem hash), a guarda não dispara; o wrapper continua armando quando está fora da viewport e animando ao entrar, exatamente como hoje.
- Em `prefers-reduced-motion: reduce`, a função já retorna antes; nada muda.
- Links de hash **após** o mount (ex.: clicar em `/#contato` a partir da home) não re-executam o `$effect`; não são cobertos por esta guarda. O cenário da issue é o cold load direto em `/#solucoes`; o `#contato` fica no fim da página e o scroll é limitado pelo fim do documento. Documentar como limitação conhecida, se necessário.
- `:target` é suportado nos browsers alvo; se um ambiente não suportar a pseudo-classe em `querySelector`, a exceção não é esperada (é um seletor válido desde os primeiros `querySelector`). O pior caso é a guarda não casar e o comportamento atual permanecer.

### 4.3 O que não muda

- `loading="lazy"`, `alt`, `src="{base}/…"` e `class="authority__image"`.
- O CSS de `.authority__image` (incluindo `aspect-ratio: 1`), o reset global de `img`, `scroll-margin-top` e `fade-in-up`.
- `src/routes/+page.svelte`, `Solutions.svelte`, `app.css`, `app.html`, assets e `build/`.
- Nenhuma dependência nova.

## 5. Verificação

### 5.1 Build e tipos

```bash
npm run check
npm run build
```

Esperado: `svelte-check` sem erros e build estático limpo em `build/`.

### 5.2 Atributos no HTML gerado e dimensões reais

```bash
magick identify static/assets/images/authority-circuit.webp   # 512x512
grep -o '<img[^>]*authority[^>]*>' build/index.html
# esperado: width="512" height="512" loading="lazy" decoding="async"
```

### 5.3 Playwright cold-load (375 e 1440)

Playwright não é dependência do projeto; usar `playwright-core` + Chrome do sistema em `/tmp/opencode` (mesmo padrão dos planos #43/#62) ou o `playwright-cli` do harness. Script de referência:

```js
// /tmp/opencode/verify-72.mjs
import { chromium } from 'playwright-core';

const BASE = process.env.BASE_URL ?? 'http://localhost:4173';
const browser = await chromium.launch({ args: ['--no-sandbox'] });

const read = (page) => page.evaluate(() => {
  const el = document.querySelector('#solucoes');
  const wrap = el.closest('.scroll-animation');
  const img = document.querySelector('.authority__image');
  const r = img.getBoundingClientRect();
  return {
    top: +el.getBoundingClientRect().top.toFixed(2),
    scrollMargin: getComputedStyle(el).scrollMarginTop,
    wrapperClass: wrap.className,
    wrapperTransform: getComputedStyle(wrap).transform,
    img: { w: +r.width.toFixed(2), h: +r.height.toFixed(2), complete: img.complete, naturalWidth: img.naturalWidth },
    cls: window.__cls ?? 0
  };
});

for (const viewport of [{ width: 375, height: 812 }, { width: 1440, height: 900 }]) {
  for (let run = 1; run <= 3; run++) {
    const context = await browser.newContext({ viewport, reducedMotion: 'no-preference' });
    const page = await context.newPage();

    await page.addInitScript(() => {
      window.__cls = 0;
      window.__solutionsArmed = false;
      new PerformanceObserver((list) => {
        for (const e of list.getEntries()) if (!e.hadRecentInput) window.__cls += e.value;
      }).observe({ type: 'layout-shift', buffered: true });
      const check = () => {
        const sol = document.getElementById('solucoes');
        const wrap = sol && sol.closest('.scroll-animation');
        if (wrap && wrap.classList.contains('scroll-animation--armed')) window.__solutionsArmed = true;
      };
      new MutationObserver(check).observe(document, { subtree: true, attributes: true, attributeFilter: ['class'] });
      setInterval(check, 50);
    });

    await page.goto(`${BASE}/#solucoes`, { waitUntil: 'load' });
    await page.waitForTimeout(2500);       // fim do smooth scroll + reveal
    const a = await read(page);
    const armed = await page.evaluate(() => window.__solutionsArmed);
    await page.waitForTimeout(1000);
    const b = await read(page);

    console.log(JSON.stringify({
      viewport: viewport.width, run, a, b,
      stable: Math.abs(a.top - b.top) < 0.5,
      solutionsArmedEver: armed
    }));
    await context.close();
  }
}
await browser.close();
```

Critérios de aprovação:

- `a.top` e `b.top` em **88 ±1 px** nas 3 execuções de 375 e de 1440; `stable === true` (delta < 0,5 px entre 2,5 s e 3,5 s).
- `solutionsArmedEver === false` em `/#solucoes` (prova de que o wrapper do alvo não foi armado).
- `img.w === img.h` e iguais ao baseline do `main` (375: 309; 1440: ~630,5 com scrollbar; medir antes/depois se o preview mostrar scrollbar diferente).
- `cls === 0` (ou ≤ 0,01).
- Controle: em `/` sem hash, a 375, o wrapper do `Solutions` **deve** armar (`solutionsArmedEver === true`), provando que a guarda é específica de deep link.

### 5.4 CLS (PerformanceObserver + Lighthouse mobile)

O `PerformanceObserver` do script acima cobre o CLS do carregamento direto. Complementar com Lighthouse mobile no preview local:

```bash
npm run build
npm run preview -- --port 4173   # manter rodando
npx lighthouse http://localhost:4173/ \
  --only-categories=performance \
  --chrome-flags="--headless=new --no-sandbox" \
  --output=json --output-path=/tmp/opencode/lh-72.json
node -e "const a=require('/tmp/opencode/lh-72.json').audits; console.log('CLS', a['cumulative-layout-shift'].numericValue, 'LCP', a['largest-contentful-paint'].numericValue)"
```

Executar 2× e usar o pior valor. Esperado: **CLS ≤ 0,01** (baseline medido via PerformanceObserver: 0). Se o Lighthouse ainda acusar >0,01 **sem** entradas `layout-shift` da imagem, atribuir as `sources`; o próximo suspeito é o swap das fontes self-hosted (`app.css:11-45`), que é um follow-up separado — não justifica reintroduzir `eager`/dimensões falsas na imagem.

### 5.5 Regressão visual (375 / 768 / 1440)

1. Antes da mudança (branch `main` ou stash), medir e capturar screenshot de `.authority` e `.authority__image` em 375/768/1440 com `reducedMotion: 'reduce'` (conteúdo estável, sem reveal): `getBoundingClientRect()` e `getComputedStyle` (`width`, `height`, `aspectRatio`, `objectFit`).
2. Depois da mudança, repetir nos mesmos viewports.
3. Esperado: **diferença 0 px** nos boxes (375: 309×309; 768: 294,5×294,5; 1440: ~630,5×630,5, dependendo da scrollbar) e screenshots idênticos. Qualquer diferença indica regressão de layout.

> O deep link `/#solucoes` passa a exibir o `Solutions` **sem** o fade de entrada (intencional). A comparação visual do `Authority` deve ser feita em `/` com reduced motion, não no deep link.

### 5.6 Âncoras, reduced motion e fallback

- `/`: Authority/ Solutions/ Differential/ Testimonials/ CTA continuam animando ao entrar na viewport (scroll normal).
- `/#solucoes`: sem `--armed` no wrapper do alvo; top ~88 px.
- `/#capacidades`, `/#contato`: sem regressão de layout/foco; o `#contato` pode não atingir 88 px por limite de fim de documento, o que já ocorre hoje.
- `prefers-reduced-motion: reduce`: deep link e scroll normal sem animação, conteúdo visível.
- `javaScriptEnabled: false`: HTML pré-renderizado com `width`/`height`; `<noscript>` mantém o conteúdo visível.

## 6. Riscos Identificados

| Risco | Probabilidade | Impacto | Mitigação |
|-------|---------------|---------|-----------|
| `width`/`height` com dimensões erradas (fora de 512×512) mudaria a razão antes da CSS | baixa | médio | `magick identify` confirma 512×512; o CSS `aspect-ratio: 1` continua sendo a fonte de verdade do box; comparar boxes em 375/768/1440 |
| Atributos alterarem o box em algum breakpoint | baixa | médio | Razão intrínseca 1:1 = `aspect-ratio: 1`; `width: 100%` + `height: auto`; comparar `getBoundingClientRect`/screenshots antes/depois |
| `loading="lazy"` + carregamento tardio gerar shift | baixa | baixo | Box já reservado (medido 309×309 antes/depois do load); manter lazy; validar com a imagem atrasada/abortada em 375 |
| Guarda `:target` desarmar seções indevidamente em carregamentos sem hash | baixa | baixo | `:target` só casa quando o hash aponta para um descendente do wrapper; teste de controle em `/` exige `--armed` no `Solutions` a 375 |
| Deep link deixar de animar o `Solutions` | baixa (esperado) | baixo | Comportamento intencional para o alvo do hash; conteúdo visível de imediato; demais seções e carregamentos normais inalterados |
| Corrida de ordem hidratação × `scrollIntoView` não reproduzir no CI/local | média | médio | A guarda elimina o transform em **qualquer** ordem; rodar 3 cold loads por viewport e verificar `solutionsArmedEver === false`; repetir com cache desabilitado/hard reload |
| CLS remanescente de fontes (>0,01 no Lighthouse) | baixa/média | médio | Medir `sources`; se for fonte, documentar follow-up com números (não mascarar com a imagem); o baseline atual via PerformanceObserver é 0 |
| `:target` não suportado em algum browser antigo | muito baixa | baixo | Seletor CSS padrão suportado pelos browsers alvo; sem suporte, a guarda não casa e o comportamento atual permanece (sem regressão) |
| Upscale da imagem em 1440 (630,5 px > 512) | baixa (pré-existente) | baixo | Fora do escopo; não alterar `srcset`/arquivo neste PR; registrar como possível follow-up visual |

## 7. Critérios de Aceitação

Mapeamento direto da issue #72:

- [ ] **AC #1 — dimensões reais:** `width="512" height="512"` no `<img>` de `Authority.svelte`, com `aspect-ratio: 1` do CSS preservado (§4.1; conferir `build/index.html`).
- [ ] **AC #2 — âncora em ~88 px:** `#solucoes` com `top = 88 ±1` após o reveal completo no cold load, em 375 e 1440, estável por 1 s; wrapper do alvo sem `--armed` (§4.2 + §5.3).
- [ ] **AC #3 — CLS ≤ 0,01:** PerformanceObserver = 0 no cold load; Lighthouse mobile ≤ 0,01 no preview (§5.4).
- [ ] **AC #4 — check/build:** `npm run check` e `npm run build` passam (§5.1).
- [ ] **Sem mudança visual:** boxes de `.authority__image` idênticos em 375/768/1440 e screenshots iguais (§5.5).
- [ ] **Preservações:** `loading="lazy"`, `alt` descritivo e `src` com `{base}` mantidos; nenhuma dependência nova; `build/` intocado.
- [ ] **PR:** corpo com `Closes #72`.

## 8. Referências

- Issue: [#72](https://github.com/zan-ia/landpage/issues/72) — bug report e critérios
- Issue de origem da descoberta: [#68](https://github.com/zan-ia/landpage/issues/68)
- Issue/plano do `ScrollAnimation`: [#43](https://github.com/zan-ia/landpage/issues/43) / [`issue-43-scroll-animation.md`](./issue-43-scroll-animation.md)
- SvelteKit client scroll: `node_modules/@sveltejs/kit/src/runtime/client/client.js:2006-2012`
- Arquivos: [`Authority.svelte`](../../src/lib/components/Authority.svelte), [`ScrollAnimation.svelte`](../../src/lib/components/ScrollAnimation.svelte), [`app.css`](../../src/lib/app.css), [`Solutions.svelte`](../../src/lib/components/Solutions.svelte)
- Assets: [`authority-circuit.webp`](../../static/assets/images/authority-circuit.webp) (512×512, 15.364 B)
- Skills: `otimizar-imagens`, `html-conventions`, `svelte-conventions`, `css-conventions`
- Docs: [`docs/INSTITUCIONAL.md`](../../docs/INSTITUCIONAL.md)
