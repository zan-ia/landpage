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

Os fallbacks foram implementados na #62 (PR #66). Header, FAB, carrossel e o guard do
`ResizeObserver` usam o helper
[`src/lib/utils/intersection-observer.ts`](../src/lib/utils/intersection-observer.ts);
o `ScrollAnimation` mantém a guarda inline da #43 (com timeout de segurança próprio).

### Baseline de navegadores

`IntersectionObserver` está disponível em todos os navegadores modernos
(evergreen) e é pressuposto pelo prefetch do SvelteKit. O cenário desta nota é
exótico: WebViews embarcadas, navegadores antigos ou ambientes que removem a API
de propósito. Não há meta de suporte a esses ambientes; a nota existe para que o
sintoma não seja confundido com bug do app e para registrar a decisão.

### Decisão: sem stub/polyfill local

- **Não** instalar stub global nem polyfill agora. Um stub vazio faria
  `createIntersectionObserver()` retornar um observer "válido" que nunca chama o
  callback, **desativando** os fallbacks da #62 em Header, FAB e carrossel (o
  `ScrollAnimation` tem guarda inline própria, mas também seria afetado por um
  observer que nunca dispara), mascarando regressões.
- Manter os fallbacks do app como estão; eles são o comportamento correto no
  cenário degradado.
- Se suporte a ambientes sem `IntersectionObserver` virar requisito de produto,
  a opção segura é um **polyfill real** de `IntersectionObserver` (por exemplo,
  [GoogleChromeLabs/intersection-observer](https://github.com/GoogleChromeLabs/intersection-observer),
  hoje arquivado — avaliar o polyfill do `@ungap` ou um fork mantido),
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
