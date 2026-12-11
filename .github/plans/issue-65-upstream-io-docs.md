# Plano de Implementação — Issue #65: documentar limitação upstream do prefetch do SvelteKit sem IntersectionObserver

**Data:** 2026-12-10
**Tipo:** documentação
**Complexidade:** Baixa
**Branch:** `docs/upstream-io-limitation`
**Fecha:** `Closes #65`

---

## 1. Resumo da Abordagem

Criar uma nota técnica única em `docs/UPSTREAM-LIMITATIONS.md` com sintoma, causa upstream, impacto, baseline de navegadores, decisão (sem stub/polyfill local) e monitoramento do SvelteKit. Resumir a limitação em uma seção curta no `README.md` e adicionar um único bullet de ponteiro no `AGENTS.md` (sob `Architecture`). Nenhum código muda: os fallbacks da #62 (PR #66) permanecem intocados, e a nota registra explicitamente que um stub global os mascararia.

### 1.1 Contexto verificado (2026-12-10)

| Verificação | Resultado |
| --- | --- |
| `node_modules/@sveltejs/kit/package.json` | **2.68.0** instalado (`package.json`: `^2.63.0`) |
| `node_modules/svelte/package.json` | **5.56.4** instalado (`package.json`: `^5.56.1`) |
| `node_modules/@sveltejs/kit/src/runtime/client/client.js` | `setup_preload()` (linha 2102) cria `new IntersectionObserver(...)` **sem guarda** (linha 2126); a única condição é `navigator.connection?.saveData` (linha 2699), que chama `setup_preload()` na linha 2700. O handler global de clique dos links é registrado **depois** (linha 2702+), então a exceção em `setup_preload()` aborta o registro → links internos viram full reload. |
| Issue upstream | [sveltejs/kit#8266](https://github.com/sveltejs/kit/issues/8266) — "ReferenceError - Can't find variable: IntersectionObserver", **fechada em 2026-07-01 sem correção de código** (mantenedor considerou o cenário raro). Nenhuma issue upstream aberta encontrada em 2026-12-10 (`gh search issues --repo sveltejs/kit`). |
| Fallbacks do app (#62 / PR #66) | Helper `src/lib/utils/intersection-observer.ts` (`typeof` + `try/catch`, retorno `IntersectionObserver \| null`); Header mantém `scrolled=false`; FAB usa listeners passivos de `scroll`/`resize` com `scrollY > 70%`; `CarouselController` assume `isInViewport=true`; `ScrollAnimation` revela o conteúdo sem animação (com timeout de 1 s de segurança). `ResizeObserver` do carrossel também tem guarda própria. |
| `docs/` atual | `INSTITUCIONAL.md`, `INSTITUCIONAL-TEMPLATE.md`, `harness-validation-report.md` — já há precedente de nota técnica em `docs/`; **não existe** nota de suporte de browser/limitações. |
| Prettier | `.prettierignore` cobre `docs/`, `AGENTS.md` e `.github/plans/`; **`README.md` é verificado** por `npm run format:check`. |
| Git | Árvore limpa na branch `docs/upstream-io-limitation` (criada de `main`). |
| Busca por menções | Nenhum arquivo de código/doc menciona esta limitação além dos planos antigos (#43/#62) — sem duplicação a consolidar. |

## 2. Arquivos a Modificar/Criar

| Arquivo | Ação | Justificativa |
| --- | --- | --- |
| `docs/UPSTREAM-LIMITATIONS.md` | **CRIAR** | Fonte única da nota técnica: sintoma, causa, impacto, baseline, decisão e monitoramento. |
| `README.md` | **MODIFICAR** | Seção curta "Suporte de navegadores e limitações conhecidas" com link para a nota (descoberta para humanos). |
| `AGENTS.md` | **MODIFICAR** | Um bullet em `## Architecture` apontando para a nota (descoberta para agentes; arquivo em inglês). |
| `docs/INSTITUCIONAL.md`, `docs/INSTITUCIONAL-TEMPLATE.md` | **NÃO MODIFICAR** | Conteúdo institucional; a limitação é técnica. |
| `src/**`, `static/**`, `svelte.config.js`, `vite.config.ts` | **NÃO MODIFICAR** | Issue docs-only; nenhum workaround deve ser adicionado (AC #4). |
| `.github/workflows/**`, `package.json`, `package-lock.json` | **NÃO MODIFICAR** | Sem mudança de CI, dependências ou build. |
| `build/**` | **NÃO MODIFICAR** | Saída gerada. |

## 3. Padrões a Seguir

- **Idioma:** nota e README em **português**; `AGENTS.md` em **inglês** (idioma atual do arquivo).
- **Uma fonte de verdade:** a nota é o documento completo; README resume em 1 parágrafo + link; `AGENTS.md` tem 1 bullet + link. Não duplicar tabela de impacto nos três lugares.
- **Status datado:** seguir o padrão de `docs/harness-validation-report.md` — linha de status logo abaixo do título, com data e versões verificadas, para facilitar detectar documento obsoleto.
- **Sem URLs inventadas:** apenas links canônicos e reais — SvelteKit releases, issue upstream #8266, MDN e repositório do polyfill. Se um link upstream novo não existir, escrever "monitorar releases" em vez de fabricar issue.
- **Markdown GitHub-flavored:** headings ATX, tabelas, links relativos. `docs/` e `AGENTS.md` são ignorados pelo Prettier; `README.md` é verificado (manter linhas ~80–100 colunas, sem trailing spaces).
- **Escopo estrito:** `git diff` final deve conter apenas `README.md`, `AGENTS.md` e `docs/UPSTREAM-LIMITATIONS.md` (além deste plano).
- **Sem convenções de código:** a issue não toca `.svelte`, CSS ou TypeScript; não é necessário carregar `svelte-conventions`/`css-conventions` para implementar.

## 4. Conteúdo Exato

### 4.1 `docs/UPSTREAM-LIMITATIONS.md` (criar)

````markdown
# Limitações upstream — SvelteKit

Notas técnicas sobre limitações de dependências upstream que afetam esta landing
page. Cada limitação registra sintoma, causa, impacto, decisão e monitoramento.

> **Status (2026-12-10):** limitação conhecida, **sem workaround local por
> decisão**. Stack verificada: `@sveltejs/kit` 2.68.0 + `svelte` 5.56.4.

## Prefetch do SvelteKit sem `IntersectionObserver`

### Sintoma

Em ambientes onde `IntersectionObserver` não existe — por exemplo, WebViews
embarcadas que removem a API, navegadores antigos ou um contexto de teste que
injeta `delete window.IntersectionObserver` antes do boot — acontece o seguinte:

- **1 `pageerror` de framework por carregamento completo** do documento
  (`ReferenceError: IntersectionObserver is not defined` ou
  `Can't find variable: IntersectionObserver`);
- o app **hidrata normalmente** e os fallbacks dos componentes funcionam;
- a **navegação SPA degrada para full reload**: links internos passam a
  recarregar o documento em vez de navegar pelo router.

### Causa (upstream)

O runtime do cliente do SvelteKit chama `new IntersectionObserver(...)` sem
guarda dentro de `setup_preload()`
(`packages/kit/src/runtime/client/client.js`). A função roda no boot do app,
antes da hidratação, e só é pulada quando `navigator.connection?.saveData` é
verdadeiro — não há checagem de `typeof IntersectionObserver`.

A exceção interrompe `setup_preload()` antes de ele registrar o callback de
pós-navegação e antes de o runtime registrar o handler global de clique dos
links. Sem esse handler, os links internos voltam ao comportamento nativo do
navegador (full reload). `data-sveltekit-preload-data="hover"` (ou qualquer
opção de preload) **não** evita o problema: o setup é incondicional.

Versões: reproduzido com a versão instalada neste repositório (`2.68.0`); a
issue #65 registra reprodução também em 2.70.4 e 3.5.2.

Issue upstream conhecida: [sveltejs/kit#8266](https://github.com/sveltejs/kit/issues/8266)
— aberta em 2022, **fechada em 2026-07-01 sem correção de código** (o mantenedor
considerou o cenário raro). Não há issue upstream aberta vinculada a esta nota
até 2026-12-10.

### Impacto no app

| Área | Comportamento sem `IntersectionObserver` |
| --- | --- |
| Página | Hidrata e permanece funcional; 1 erro de página por carregamento completo |
| Navegação | Links internos viram full reload em vez de navegação SPA |
| Header | `scrolled` permanece `false`; header fixo segue legível e navegável |
| FAB do WhatsApp | Fallback com listeners passivos de `scroll`/`resize`: `scrollY > 70%` da viewport |
| Carrossel de depoimentos | `isInViewport = true`; autoplay continua limitado por hover, foco, aba visível, `prefers-reduced-motion` e pausa do usuário |
| ScrollAnimation | Conteúdo visível e sem animação (inclusive timeout de 1 s se o observer não chamar) |

Os fallbacks foram implementados na #62 (PR #66) e centralizados no helper
[`src/lib/utils/intersection-observer.ts`](../src/lib/utils/intersection-observer.ts).
O `ResizeObserver` do carrossel também tem guarda própria (mesma #62).

### Baseline de navegadores

`IntersectionObserver` está disponível em todos os navegadores modernos
(evergreen) e é pressuposto pelo prefetch do SvelteKit. O cenário desta nota é
exótico: WebViews embarcadas, navegadores antigos ou ambientes que removem a API
de propósito. Não há meta de suporte a esses ambientes; a nota existe para que o
sintoma não seja confundido com bug do app e para registrar a decisão.

### Decisão: sem stub/polyfill local

- **Não** instalar stub global nem polyfill agora. Um stub vazio faria
  `createIntersectionObserver()` retornar um observer "válido" que nunca chama o
  callback e **desativaria** os fallbacks da #62 (Header, FAB, carrossel,
  ScrollAnimation), mascarando regressões.
- Manter os fallbacks do app como estão; eles são o comportamento correto no
  cenário degradado.
- Se suporte a ambientes sem `IntersectionObserver` virar requisito de produto,
  a opção segura é um **polyfill real** de `IntersectionObserver` (por exemplo,
  [GoogleChromeLabs/intersection-observer](https://github.com/GoogleChromeLabs/intersection-observer)),
  carregado antes do runtime do Kit, com teste e2e que remova o IO nativo e
  valide navegação SPA + fallbacks. O custo de bundle e a decisão devem ser
  registrados aqui antes da mudança.

### Como reproduzir

É preciso remover `IntersectionObserver` **antes do boot** — apagar no console
depois do carregamento não reproduz, porque o observer do Kit já foi criado e o
reload recria o realm.

Opção recomendada (Playwright, já disponível como `@playwright/test`):

```js
// contexto descartável; addInitScript roda antes de cada documento
await page.addInitScript(() => {
  delete window.IntersectionObserver;
});
page.on('pageerror', (err) => console.log('pageerror:', err.message));
await page.goto('http://localhost:5173');
```

Esperado após o `goto`:

1. 1 `pageerror` de framework citando `IntersectionObserver`;
2. app hidratado e conteúdo visível;
3. clique em um link interno (ex.: `/sistemas`) recarrega o documento em vez de
   navegar via SPA;
4. fallbacks ativos: header sem estado `scrolled`, FAB visível após ~70% de
   scroll, carrossel com autoplay e blocos de `ScrollAnimation` visíveis.

Também é possível usar CDP (`Page.addScriptToEvaluateOnNewDocument`) ou uma
WebView que remova a API. Em todos os casos, a remoção vale por documento: o
`addInitScript` reaplica a cada full reload.

### Monitoramento upstream

- [Releases do SvelteKit](https://github.com/sveltejs/kit/releases) — reexecutar
  a reprodução a cada atualização de `@sveltejs/kit`. O Dependabot abre PRs
  semanais; majors de `@sveltejs/kit` são ignorados e exigem migração manual.
- [sveltejs/kit#8266](https://github.com/sveltejs/kit/issues/8266) — issue
  histórica (fechada sem correção). Se ela for reaberta ou uma nova issue for
  criada, adicionar o link aqui.
- Quando o upstream corrigir (ou quando um polyfill for adotado), atualizar o
  status no topo desta nota e encerrar o acompanhamento na #65.

### Histórico

- #62 — guardas de `IntersectionObserver` nos componentes do app.
- #66 — PR com os fallbacks de Header, FAB e carrossel.
- #65 — esta nota e o registro da decisão.
````

### 4.2 `README.md` — inserir seção entre "Qualidade e CI" e "Estrutura"

Inserir **antes** de `## Estrutura` (após o parágrafo de branch protection):

```markdown
## Suporte de navegadores e limitações conhecidas

O site funciona em navegadores modernos (evergreen), com `IntersectionObserver`
nativo. Em ambientes que removem essa API (WebViews embarcadas, navegadores
antigos ou um contexto que apague `window.IntersectionObserver` antes do boot),
o app hidrata e os fallbacks dos componentes funcionam, mas o prefetch do
SvelteKit emite **1 erro de página por carregamento** e a navegação SPA degrada
para full reload. É uma limitação upstream, sem workaround local por decisão —
um stub mascararia os fallbacks dos componentes.

Detalhes, reprodução e monitoramento:
[`docs/UPSTREAM-LIMITATIONS.md`](docs/UPSTREAM-LIMITATIONS.md).
```

Edição exata (old → new):

```diff
 O merge em `main` exige os checks `check` e `smoke` verdes — a regra de branch
 protection (ruleset) é aplicada pelo owner do repositório após o primeiro run verde.
 
+## Suporte de navegadores e limitações conhecidas
+
+O site funciona em navegadores modernos (evergreen), com `IntersectionObserver`
+nativo. Em ambientes que removem essa API (WebViews embarcadas, navegadores
+antigos ou um contexto que apague `window.IntersectionObserver` antes do boot),
+o app hidrata e os fallbacks dos componentes funcionam, mas o prefetch do
+SvelteKit emite **1 erro de página por carregamento** e a navegação SPA degrada
+para full reload. É uma limitação upstream, sem workaround local por decisão —
+um stub mascararia os fallbacks dos componentes.
+
+Detalhes, reprodução e monitoramento:
+[`docs/UPSTREAM-LIMITATIONS.md`](docs/UPSTREAM-LIMITATIONS.md).
+
 ## Estrutura
```

> Não alterar a lista de `## Estrutura` — o link na seção nova já garante a descoberta e mantém o diff mínimo.

### 4.3 `AGENTS.md` — um bullet em `## Architecture`

Adicionar após o bullet "No Tailwind CSS" e antes de `## Build & Deploy`:

```markdown
- **Known upstream limitation:** without `IntersectionObserver`, SvelteKit's preload
  setup throws one pageerror per load and SPA navigation degrades to full reloads;
  the app's #62 fallbacks keep the page functional — see
  [`docs/UPSTREAM-LIMITATIONS.md`](docs/UPSTREAM-LIMITATIONS.md).
```

Edição exata (old → new):

```diff
 - **No Tailwind CSS:** utilities replaced by scoped CSS classes + design token variables
+- **Known upstream limitation:** without `IntersectionObserver`, SvelteKit's preload
+  setup throws one pageerror per load and SPA navigation degrades to full reloads;
+  the app's #62 fallbacks keep the page functional — see
+  [`docs/UPSTREAM-LIMITATIONS.md`](docs/UPSTREAM-LIMITATIONS.md).
 
 ## Build & Deploy
```

## 5. Links

### Internos

| Origem | Destino |
| --- | --- |
| `README.md` → seção nova | [`docs/UPSTREAM-LIMITATIONS.md`](docs/UPSTREAM-LIMITATIONS.md) |
| `docs/UPSTREAM-LIMITATIONS.md` → helper | [`../src/lib/utils/intersection-observer.ts`](../src/lib/utils/intersection-observer.ts) |
| `AGENTS.md` → nota | [`docs/UPSTREAM-LIMITATIONS.md`](docs/UPSTREAM-LIMITATIONS.md) |
| Nota → issues/PR | #62 (issue), #66 (PR), #65 (issue) — texto simples; GitHub resolve no repositório quando aplicável |

### Externos (somente URLs reais; nenhum link inventado)

| Link | Uso |
| --- | --- |
| `https://github.com/sveltejs/kit/issues/8266` | Issue upstream histórica (fechada sem correção) |
| `https://github.com/sveltejs/kit/releases` | Monitoramento de releases (substitui uma issue de acompanhamento inexistente) |
| `https://developer.mozilla.org/en-US/docs/Web/API/IntersectionObserver` | Referência da API (opcional; já usada no plano #43) |
| `https://github.com/GoogleChromeLabs/intersection-observer` | Polyfill real, citado apenas como opção futura |

> Não há issue upstream **aberta** para esta limitação em 2026-12-10. A nota deve dizer isso e apontar releases + #8266; não criar link para issue fictícia.

## 6. Ordem de Implementação

1. **Criar** `docs/UPSTREAM-LIMITATIONS.md` com o conteúdo da seção 4.1.
2. **Editar** `README.md` — inserir a seção da 4.2 entre "Qualidade e CI" e "Estrutura".
3. **Editar** `AGENTS.md` — inserir o bullet da 4.3 em `## Architecture`.
4. **Formatar/validar README:** `npx prettier --write README.md` (só o README é verificado; `docs/` e `AGENTS.md` são ignorados) e depois `npm run format:check`.
5. **Conferir links relativos** manualmente (README → docs; docs → `../src/lib/utils/...`; AGENTS → docs) e renderização no preview do GitHub.
6. **Verificação final:** `npm run check` e `npm run build` (esperado: inalterados, pois é docs-only).
7. **Revisar diff:** `git diff --stat` deve mostrar apenas `README.md`, `AGENTS.md`, `docs/UPSTREAM-LIMITATIONS.md` e este plano; nenhum arquivo em `src/`.

## 7. Riscos Identificados

| Risco | Probabilidade | Mitigação |
| --- | --- | --- |
| Documento ficar obsoleto quando o upstream corrigir | média | Status datado no topo + seção "Monitoramento upstream" com instrução de reexecutar a reprodução a cada upgrade; Dependabot semanal lembra o upgrade. |
| Leitor interpretar a issue #8266 (fechada) como "corrigida" | média | Texto explícito: "fechada sem correção de código"; status "limitação conhecida" e reprodução na versão instalada. |
| Ambiguidade das versões `2.70.4/3.5.2` citadas na issue | baixa | Atribuir a reprodução dessas versões à #65 e declarar separadamente a versão instalada verificada (2.68.0). |
| Excesso de documentação/duplicação em README + AGENTS + nota | baixa | Nota é a fonte única; README tem 1 parágrafo + link; AGENTS tem 1 bullet + link. Nada de tabela de impacto duplicada. |
| `README.md` falhar no `format:check` (não está no `.prettierignore`) | baixa | Rodar `npx prettier --write README.md` após a edição e validar com `npm run format:check`. |
| Link externo mudar/quebrar | baixa | Usar apenas páginas canônicas (releases, repositório, MDN); revisar links junto com a reprodução no upgrade. |
| Escopo vazar para código (workaround/stub) | baixa | AC #4 explícito na nota; diff restrito a docs; nenhum arquivo em `src/` — conferir no `git diff`. |
| Nome/local do doc divergir do esperado por agentes futuros | baixa | README + AGENTS apontam para o mesmo caminho; a nota se declara fonte única. |

## 8. Critérios de Aceitação (mapeados à #65)

- [ ] **Limitação documentada (suporte de browser/nota técnica)** — `docs/UPSTREAM-LIMITATIONS.md` criado + seção "Suporte de navegadores e limitações conhecidas" no `README.md`.
- [ ] **Upstream do SvelteKit monitorado (issue/release)** — seção "Monitoramento upstream" com releases do Kit, issue #8266 (fechada sem correção) e instrução de reexecutar a reprodução a cada upgrade.
- [ ] **Decisão sobre polyfill/workaround registrada** — seção "Decisão: sem stub/polyfill local", com justificativa (stub mascararia os fallbacks) e critério para adotar um polyfill real no futuro.
- [ ] **Nenhum workaround que impeça os fallbacks de app da #62** — nenhuma mudança em `src/`; a nota lista os fallbacks (Header, FAB, carrossel, ScrollAnimation) e rejeita stub global.
- [ ] `npm run format:check` passa sem erros (README verificado; `docs/` e `AGENTS.md` ignorados).
- [ ] `npm run check` passa sem erros (docs-only; sem impacto esperado).
- [ ] `npm run build` gera build limpo (docs-only; sem impacto esperado).
- [ ] PR com `Closes #65` no corpo.

## 9. Verificação Pós-Implementação

- [ ] `git diff --stat` contém apenas `README.md`, `AGENTS.md`, `docs/UPSTREAM-LIMITATIONS.md` (e `.github/plans/issue-65-upstream-io-docs.md`).
- [ ] Nenhum arquivo em `src/`, `static/`, `package.json` ou workflows alterado.
- [ ] Links relativos conferidos: `README.md` → `docs/UPSTREAM-LIMITATIONS.md`; nota → `../src/lib/utils/intersection-observer.ts`; `AGENTS.md` → `docs/UPSTREAM-LIMITATIONS.md`.
- [ ] Links externos abrem: issue #8266, releases do SvelteKit, MDN e polyfill.
- [ ] `npm run format:check` → OK.
- [ ] `npm run check` → OK.
- [ ] `npm run build` → OK.
- [ ] (Opcional) Reprodução com Playwright/`addInitScript` confirma: 1 pageerror, app hidratado, fallbacks ativos e navegação em full reload.

## 10. Referências

- Issue: [#65](https://github.com/zan-ia/landpage/issues/65) — docs: document SvelteKit prefetch IntersectionObserver limitation (upstream)
- Issue relacionada: [#62](https://github.com/zan-ia/landpage/issues/62) — guard IntersectionObserver usage in Header/FAB/Testimonials
- PR dos fallbacks: [#66](https://github.com/zan-ia/landpage/pull/66) — fix(observers): guard IntersectionObserver in Header, FAB and carousel
- Upstream: [sveltejs/kit#8266](https://github.com/sveltejs/kit/issues/8266) — ReferenceError: Can't find variable: IntersectionObserver (fechada sem correção)
- Releases: [sveltejs/kit releases](https://github.com/sveltejs/kit/releases)
- MDN: [IntersectionObserver](https://developer.mozilla.org/en-US/docs/Web/API/IntersectionObserver)
- Polyfill (opção futura): [GoogleChromeLabs/intersection-observer](https://github.com/GoogleChromeLabs/intersection-observer)
- Precedente de nota técnica em `docs/`: [`docs/harness-validation-report.md`](../../docs/harness-validation-report.md)
- Helper dos fallbacks: [`src/lib/utils/intersection-observer.ts`](../../src/lib/utils/intersection-observer.ts)
- Template de planos: [`_template.md`](_template.md)
