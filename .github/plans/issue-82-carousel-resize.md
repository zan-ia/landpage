# Plano de Implementação — Issue #82: fix(carousel): resize após smooth scroll do dot pode restaurar o índice errado

**Data:** 2026-12-10
**Tipo:** bug
**Complexidade:** Média
**Branch:** `fix/carousel-resize-index`
**Base:** `main` @ `a2b5c81` (pós-PR #83)

---

## 1. Resumo da Abordagem

O `#updateMetrics` do `CarouselController` salva o índice a ser restaurado lendo o derived
`realIndex`, que divide `scrollLeft` pelo `step` **antigo**. No resize, o browser reescreve
`scrollLeft` no espaço de coordenadas **novo** (scroll anchoring / re-snap) e o estado reativo é
poluído por `#processScroll` antes do callback do `ResizeObserver`, então a divisão mistura
grandezas incompatíveis e o restore mira o card errado. A correção captura o índice antes de
trocar o `step`: durante um salto programático (dot/teclado/autoplay/drag) usa o **destino
pendente**; fora dele, usa a **geometria viva dos cards** (mesmo snapshot de layout do RO),
que é imune ao anchoring. Nenhuma mudança de CSS, de componente ou do caminho normal (sem
resize).

---

## 2. Causa Raiz — Evidência e Timeline

### 2.1 Código exato (estado atual)

`src/lib/utils/carousel.svelte.ts`:

- `realIndex` derivado (L91–94):
  ```ts
  realIndex = $derived.by(() => {
      if (!this.blockLen || !this.step) return 0;
      return (Math.round(this.scrollLeft / this.step) % this.blockLen) % this.total;
  });
  ```
- `#updateMetrics` (L229–257) — trecho do defeito (L244–255):
  ```ts
  if (newStep !== this.step || newCardsPerView !== this.cardsPerView) {
      const savedIndex = this.realIndex;          // ← L245: lê scrollLeft ÷ step ANTIGO
      this.step = newStep;
      this.cardsPerView = newCardsPerView;

      requestAnimationFrame(() => {               // ← L250–255: restore
          if (!this.el) return;
          const target = this.blockLen * this.step + savedIndex * this.step;
          this.el.scrollTo({ left: target, behavior: 'instant' });
          this.scrollLeft = this.el.scrollLeft;
      });
  }
  ```
- `#processScroll` (L308–351) copia `carouselEl.scrollLeft` para o estado `this.scrollLeft`
  (L314) quando `!isDragging && !#isJumping`.
- `#isJumping` (L104) é liberado no `scrollend`/fallback de `goToReal` (L277, 284–293) e de
  `#finishDrag` (L415–427), e por 1 rAF/80 ms nos saltos de boundary (L321–349).

A fórmula é válida **somente** enquanto `this.scrollLeft` e `this.step` estão no mesmo espaço de
coordenadas. O resize quebra esse invariante.

### 2.2 Geometria real do projeto (números exatos)

| Fonte | Regra |
|-------|-------|
| `TestimonialCard.svelte` L70/L93 | `width: min(350px, 80vw)`; `450px` em `min-width: 768px` |
| `Testimonials.svelte` L151 | `gap: var(--spacing-gutter)` = 24px |
| `Testimonials.svelte` L152 | `padding: 0 16px 32px` |
| `TestimonialCard.svelte` L72/L74 | `scroll-snap-align: start`; `scroll-margin: 0 16px` |

O `scroll-margin: 16px` cancela o `padding-left: 16px`, então o snap de um card `i` cai
exatamente em `scrollLeft = i × step` (confirmado pelo init: `blockLen × step`).

| Viewport | Card | Step | Carousel width | cardsPerView | blockLen |
|----------|------|------|----------------|--------------|----------|
| 1280px | 450 | **474** | 1248 | 2 | 6 |
| 480px | 350 | **374** | 448 | 1 | 6 |

`displayBlock` = 6 e `tripleBlock` = 18 em ambos (o `blockLen` **não** muda neste resize — não
há re-render de cards, o que simplifica o diagnóstico).

### 2.3 Timeline do defeito (receita da issue: dot 4 → assentar → resize)

| # | Evento | DOM `scrollLeft` | `this.scrollLeft` (estado) | `this.step` | `realIndex` |
|---|--------|------------------|----------------------------|-------------|-------------|
| 0 | init (1280) | 6 × 474 = **2844** | 2844 | 474 | 0 |
| 1 | clique no dot 4 → `goToReal(3)` | animando | **4266** (eager, L282) | 474 | **3** |
| 2 | `scrollend` (assentou) | 4266 | 4266 | 474 | 3 |
| 3 | resize 480 → layout + anchoring | **3366** = 9 × 374 (card 9 continua na borda) | 4266 | 474 | 3 |
| 4 | scroll event do anchoring → rAF `#processScroll` | 3366 | **3366 (poluído)** | 474 | **1** |
| 5 | callback do RO → `#updateMetrics` | 3366 | 3366 | 474 → 374 | `savedIndex = 1` |
| 6 | rAF de restore | 6×374 + 1×374 = **2618** | 2618 | 374 | **1 (errado)** |

Observações que fecham o diagnóstico:

1. **Por que 3 → 1 exatamente?** `round(3366 / 474) = round(7.10) = 7`; `7 % 6 = 1`. Bate com o
   `pre=3 post=1` reportado 3/3 nos dois builds. A conta “certa” seria `9 % 6 = 3` (o card 9
   ancorado à esquerda).
2. **Por que o teste #8 (resize imediato) passa?** Porque o resize chega com `#isJumping = true`
   (smooth scroll em voo): `#processScroll` dá early-return (L311), o estado permanece no alvo
   eager `4266` e `round(4266/474) = 9 → 3`. O teste #8 passa **por supressão da poluição**, não
   porque o cálculo esteja correto. Basta o resize chegar depois do `scrollend` para o defeito
   aparecer — exatamente o timing “deferido” sem cobertura.
3. **A issue diz “RO antes do anchoring”.** O efeito observável é esse (o RO lê um índice
   inválido), mas a causa mecânica é a mistura `scrollLeft` novo ÷ `step` antigo: o par é
   inconsistente por construção no frame do resize, independentemente da ordem exata entre o
   scroll event e o callback do RO.
4. **Paridade pré-extração:** o `git show a2b5c81^:src/lib/components/Testimonials.svelte`
   contém o mesmo `savedIndex = realIndex` e o mesmo restore — o bug é anterior ao
   `CarouselController` (PR #83), como a issue registra.

---

## 3. Design da Correção

### 3.1 Opções avaliadas

| Opção | Avaliação | Veredito |
|-------|-----------|----------|
| **(a) Índice pela geometria atual dos cards** | Lê `getBoundingClientRect` dos cards no mesmo snapshot de layout do RO; o card mais próximo da borda esquerda é o que o usuário vê. Independe de `scrollLeft`/`step` e do anchoring. Custo: `querySelectorAll` + N rects (N=18) **somente quando as métricas mudam** (resize). | ✅ **Escolhida** (complementada pelo destino pendente) |
| **(b) Adiar o save e mapear `scrollLeft` com o step novo** | `round(DOM scrollLeft / newStep) % total` é equivalente a (a) no caso ancorado, mas usa a posição do scroll, não o índice intencional. Durante um scroll programático em voo (teste #8) o `scrollLeft` do DOM é intermediário → o resultado é um card arbitrário; o teste #8 quebraria. | ❌ Sozinha, regride o resize imediato |
| **(c) `overflow-anchor: none` no carrossel** | Evita o anchoring, mas aí o conteúdo salta visualmente ~900px no frame do resize (4266 → cards 21% menores) e a raiz (índice derivado de `step` defasado) permanece. `overflow-anchor` é ignorado em engines antigos e desliga a estabilização em **todos** os resizes, não só neste. CSS extra sem ganho real. | ❌ Efeito colateral visual; não corrige a causa |
| **(d) `scrollend`/rAF debounce antes de salvar** | Atrasa o restore, cria janela em que o scroll é interrompido pelo resize (o `scrollend` pode nunca vir e o restore esperar o fallback) e adiciona estado/timers. Mais superfícies de corrida, não menos. | ❌ Mais janelas de corrida |
| **(e) Índice lógico único atualizado em `#processScroll`** | Exigiria leitura de geometria no caminho quente de scroll e cria risco de drift em relação ao derived `realIndex` (duas fontes de verdade). | ❌ Complexidade desnecessária |

### 3.2 Desenho escolhido

**Invariante:** o índice salvo no resize **nunca** vem de `scrollLeft ÷ step` no momento em que
`step` está defasado. Duas fontes, escolhidas pelo estado do scroll:

- **Salto programático em voo (`#isJumping === true`)** → `#targetRealIndex`, o destino do
  último `goToReal`/`#finishDrag`. É o índice que o dot já exibe (o alvo eager) e cobre o resize
  imediato do teste #8 sem regressão.
- **Fora de salto (scroll assentado)** → `#indexAtLeftEdge` lê a geometria viva do DOM e devolve
  o card cuja borda esquerda está mais próxima da borda esquerda do carrossel. Como o RO entrega
  o estado pós-layout (incluindo o anchoring), o card medido é o que está visível; `% total`
  mapeia o índice do `tripleBlock` para o índice real.

A poluição de `this.scrollLeft` por `#processScroll` deixa de importar para o save. Depois da
atualização de `step`, o mesmo valor `3366` volta a ser consistente (`3366/374 = 9 → 9 % 6 = 3`),
então **não há flicker de dot** e o restore vira um `scrollTo` no-op no caso ancorado.

### 3.3 Mudanças exatas em `src/lib/utils/carousel.svelte.ts`

**(1) Novo campo** — após `#initDone = false;` (L109):

```ts
	#initDone = false;
	// Destino do último salto programático (dot/teclado/autoplay/drag). Fonte da
	// verdade do índice quando um resize chega no meio do scroll.
	#targetRealIndex = 0;
```

**(2) `goToReal`** — antes de `this.#isJumping = true;` (L277):

```ts
		if (manual) this.#announceSlide(index);

		this.#targetRealIndex = index;
		const target = (this.blockLen + index) * this.step;
		this.#isJumping = true;
```

**(3) `#finishDrag`** — após o cálculo de `targetReal` (L411), antes de `#announceSlide`:

```ts
		const targetReal = (((targetIdx % this.blockLen) + this.blockLen) % this.blockLen) % this.total;
		this.#targetRealIndex = targetReal;
		this.#announceSlide(targetReal);
```

**(4) Novo helper privado** — ao lado de `#updateMetrics`:

```ts
	/**
	 * Índice real do card cuja borda esquerda está mais próxima da borda esquerda
	 * visível do carrossel. Lê a geometria viva do DOM (mesmo snapshot de layout
	 * do ResizeObserver), sem depender de `scrollLeft`/`step` — imune ao scroll
	 * anchoring que acompanha o resize.
	 */
	#indexAtLeftEdge(carouselEl: HTMLElement): number {
		const cards = carouselEl.querySelectorAll<HTMLElement>(this.#cardSelector);
		if (!cards.length) return 0;

		const containerLeft = carouselEl.getBoundingClientRect().left;
		let nearest = 0;
		let nearestDistance = Number.POSITIVE_INFINITY;

		for (let i = 0; i < cards.length; i += 1) {
			const distance = Math.abs(cards[i].getBoundingClientRect().left - containerLeft);
			if (distance < nearestDistance) {
				nearestDistance = distance;
				nearest = i;
			}
		}

		return nearest % this.total;
	}
```

**(5) `#updateMetrics`** — substitui apenas o bloco do `if` (L244–256):

```ts
		if (newStep !== this.step || newCardsPerView !== this.cardsPerView) {
			// O índice é capturado antes de `step` mudar: durante um salto
			// programático o destino manda; fora dele vale o card ancorado à
			// esquerda na geometria atual. `realIndex` (scrollLeft ÷ step antigo)
			// fica inválido no resize — o scroll anchoring reescreve o scrollLeft
			// no espaço de coordenadas do step novo.
			const savedIndex = this.#isJumping
				? this.#targetRealIndex
				: this.#indexAtLeftEdge(carouselEl);
			this.step = newStep;
			this.cardsPerView = newCardsPerView;

			// Restore position after resize
			requestAnimationFrame(() => {
				if (!this.el) return;
				const target = this.blockLen * this.step + savedIndex * this.step;
				this.el.scrollTo({ left: target, behavior: 'instant' });
				this.scrollLeft = this.el.scrollLeft;
			});
		}
```

**Não muda:** `#processScroll`, os handledores de drag, o loop de boundary, o autoplay, o
`realIndex` derivado, as classes CSS e o template. O caminho normal (sem resize) nunca entra no
`if`, logo o comportamento é idêntico.

### 3.4 Justificativa das escolhas finas

- `getBoundingClientRect` em vez de `offsetLeft`: independe da cadeia de `offsetParent` (o
  wrapper tem `position: relative`) e da posição do carrossel na página; a referência é o
  próprio container.
- `nearest % this.total` em vez de `(nearest % blockLen) % total`: `blockLen` é sempre múltiplo
  de `total`, então o resultado é idêntico e imune a uma eventual mudança de `blockLen` entre o
  save e o restore.
- O helper só roda quando as métricas mudam (resize), nunca no caminho quente de scroll.
- `#targetRealIndex` é `number` privado (sem `$state`): não é lido pelo template, não deve
  disparar reatividade.

---

## 4. Design do Teste E2E

### 4.1 Onde

`tests/e2e/testimonials.spec.ts` — novo teste logo após o #8 (“resize preserva o índice real”,
L127–138), que permanece intocado. Passa a ser o 9º teste do describe; a suíte vai de 17 para
18 testes (8 `smoke` + 10 `testimonials`).

### 4.2 Helpers (no topo do arquivo, junto de `activeDot`/`scrollLeft`)

```ts
/** Aguarda o carrossel parar (4 frames com scrollLeft estável) — garante scrollend e rAFs drenados. */
const waitForScrollSettle = (page: Page): Promise<void> =>
	page.locator('#testimonials-carousel').evaluate(
		(el) =>
			new Promise<void>((resolve) => {
				let last = el.scrollLeft;
				let stable = 0;
				const tick = (): void => {
					if (el.scrollLeft === last) stable += 1;
					else {
						stable = 0;
						last = el.scrollLeft;
					}
					if (stable >= 4) {
						resolve();
						return;
					}
					requestAnimationFrame(tick);
				};
				requestAnimationFrame(tick);
			}),
	);

/** Step medido na geometria atual (card + gap), sem hardcode. */
const measureStep = (page: Page): Promise<number> =>
	page.locator('#testimonials-carousel').evaluate((el) => {
		const card = el.querySelector('.testimonial__card') as HTMLElement;
		const gap = parseFloat(getComputedStyle(el).columnGap) || 24;
		return card.offsetWidth + gap;
	});
```

O `measureStep` reaproveita a lógica já inline no teste de drag (L96–100) — extrair evita
duplicação e mantém a medição honesta se o CSS mudar.

### 4.3 Teste

```ts
	test('resize deferido após o smooth scroll preserva o índice', async ({ page }) => {
		await page.setViewportSize({ width: 1280, height: 800 });
		const stepBefore = await measureStep(page);

		await page.getByRole('button', { name: 'Depoimento 4', exact: true }).click();
		await expect(page.locator('.testimonials__dot').nth(3)).toHaveClass(
			/testimonials__dot--active/,
		);

		// Timing do bug: o resize chega DEPOIS que o smooth scroll assentou
		// (`#isJumping` já liberado), na janela em que o scroll anchoring move o
		// scrollLeft antes do callback do ResizeObserver.
		await waitForScrollSettle(page);

		await page.setViewportSize({ width: 480, height: 800 });
		const stepAfter = await measureStep(page);
		expect(stepAfter).not.toBe(stepBefore); // garante que o restore realmente rodou

		await expect(page.locator('.testimonials__dot').nth(3)).toHaveClass(
			/testimonials__dot--active/,
		);

		// O card 4 fica alinhado à esquerda: scrollLeft ≈ 9 × step novo.
		const indexAtLeftEdge = await page.locator('#testimonials-carousel').evaluate((el) => {
			const card = el.querySelector('.testimonial__card') as HTMLElement;
			const gap = parseFloat(getComputedStyle(el).columnGap) || 24;
			const step = card.offsetWidth + gap;
			return Math.round(el.scrollLeft / step) % 6;
		});
		expect(indexAtLeftEdge).toBe(3);
	});
```

### 4.4 Por que o timing é determinístico

- O clique no dot 4 foca o botão → `handleSectionFocusIn` seta `isFocusWithin` → autoplay pausa
  (sem interferência do timer de 4 s).
- `waitForScrollSettle` (4 frames estáveis ≈ 64 ms) garante `scrollend` e `#isJumping = false` —
  é exatamente a condição que suprime a poluição no teste #8 e libera o defeito aqui.
- O resize 1280 → 480 muda o step 474 → 374 (21%), então o anchoring **tem** que reescrever
  `scrollLeft` (4266 → 3366) para manter o card 9 na borda; não é um ajuste marginal. A
  pré-condição `stepAfter !== stepBefore` impede teste vazio se o CSS mudar.
- O `setViewportSize` do Playwright aplica o resize em um frame e aguarda o reconhecimento; o
  RO e o scroll event seguem a ordem interna do Chromium pinado pelo `@playwright/test ^1.65.2`.
  A issue registra 3/3 falhas com essa receita.

### 4.5 Prova “falha antes, passa depois”

```bash
# Antes (código atual) — esperado: 3 falhas (dot 1 em vez de 3, o `post=1` da issue)
git stash push -- src/lib/utils/carousel.svelte.ts
CI=1 npx playwright test tests/e2e/testimonials.spec.ts --grep "deferido" --retries=0 --repeat-each=3
git stash pop

# Depois (com o fix) — esperado: 3 passes
CI=1 npx playwright test tests/e2e/testimonials.spec.ts --grep "deferido" --retries=0 --repeat-each=3
```

- `CI=1` é obrigatório na prova: com `reuseExistingServer: true` local, um preview antigo na
  porta 4173 faria o teste rodar contra o build velho.
- `--retries=0` evita que o retry do CI mascare a falha/instabilidade.
- Registrar no corpo do PR o output das duas rodadas (antes/depois) e o número de repetições.

---

## 5. Ordem de Implementação

1. `src/lib/utils/carousel.svelte.ts`: adicionar `#targetRealIndex` (campo + atribuições em
   `goToReal` e `#finishDrag`).
2. `src/lib/utils/carousel.svelte.ts`: adicionar `#indexAtLeftEdge` e trocar o `savedIndex` em
   `#updateMetrics` (bloco do `if`, L244–256). Atualizar o comentário de cabeçalho do módulo
   (L1–19) com uma linha sobre a nova fonte do índice no resize.
3. `tests/e2e/testimonials.spec.ts`: extrair `measureStep`, adicionar `waitForScrollSettle` e o
   novo teste após o #8 (usar o helper `measureStep` também no teste de drag, sem mudar a
   asserção).
4. Prova antes/depois (§4.5) com `--repeat-each=3 --retries=0`; repetir 5× se houver qualquer
   sinal de instabilidade.
5. Gates na ordem: `npm run format:check` → `npm run lint` → `npm run check` →
   `npm run check:icons` → `npm run build` → `npm run test:e2e`.
6. Rodada focada: `npx playwright test tests/e2e/testimonials.spec.ts` (10 testes).
7. Commit `fix(carousel): save resize index from card geometry` + PR com `Closes #82` e a
   evidência antes/depois.

---

## 6. Arquivos a Modificar

| Arquivo | Ação | Justificativa |
|---------|------|---------------|
| `src/lib/utils/carousel.svelte.ts` | modificar | Fonte do índice no resize: destino pendente + geometria; helper `#indexAtLeftEdge` |
| `tests/e2e/testimonials.spec.ts` | modificar | Cobertura do resize deferido (novo teste) + helpers de settle/step |
| `.github/plans/issue-82-carousel-resize.md` | criar | Este plano |

Sem alterações em `Testimonials.svelte`, `TestimonialCard.svelte`, `TestimonialsControls.svelte`,
`app.css` ou workflows.

---

## 7. Padrões a Seguir

- **Svelte 5 Runes:** o controller é módulo rune (`.svelte.ts`); `$effect` com cleanup,
  `$derived` para `realIndex`. O novo campo é privado e **não** reativo (`#targetRealIndex`), pois
  não é lido pelo template. SSR-safe: o helper só é chamado de dentro do fluxo do RO (cliente).
- **TypeScript:** `strict`; retorno explícito (`: number`, `: void`); sem `any`; campo privado
  `#` tipado; `Number.POSITIVE_INFINITY` em vez de `Infinity` literal solto.
- **CSS:** nenhuma mudança. Tokens e BEM intocados.
- **Playwright:** asserções com `expect.poll`/`toHaveClass` (retry automático), sem
  `waitForTimeout` desnecessário; anti-flake do `beforeEach` (mouse em `(1,1)`) preservado.
- **Prettier:** tabs, single quotes, `printWidth: 100`, trailing comma `all`.
- **ESLint:** o sub-parser de TS para `.svelte.ts` já está habilitado no `eslint.config.js` (PR
  #83); não mexer.

---

## 8. Verificação

### 8.1 Gates (todos os 6 do CI)

| Gate | Comando | Esperado |
|------|---------|----------|
| Formatação | `npm run format:check` | limpo |
| Lint | `npm run lint` | sem erros |
| Tipos/Svelte | `npm run check` | 0 erros |
| Ícones | `npm run check:icons` | OK |
| Build | `npm run build` | build limpo |
| E2E | `npm run test:e2e` | 18/18 (8 smoke + 10 testimonials) |

### 8.2 Foco

```bash
npx playwright test tests/e2e/testimonials.spec.ts     # 10 testes
npx playwright test tests/e2e/testimonials.spec.ts --grep "resize"   # #8 imediato + #9 deferido
```

### 8.3 Matriz de comportamento (não pode mudar)

| Cenário | Teste | Expectativa |
|---------|-------|-------------|
| Autoplay avança | #1 | inalterado |
| Hover pausa | #2 | inalterado |
| Foco/teclado + aria-live | #3 | inalterado (usa `goToReal` → `#targetRealIndex`) |
| Dots + anúncio | #4 | inalterado |
| Loop blocks 1→2 e 3→2 | #5, #6 | inalterado (`#isJumping` de boundary não toca o destino) |
| Drag + momentum + snap | #7 | inalterado (`#finishDrag` seta o destino) |
| Resize imediato | #8 | inalterado (branch `#isJumping` → destino 3) |
| **Resize deferido** | **#9 (novo)** | **falha antes, passa depois** |
| Toque pausa | #10 | inalterado |
| Sem resize | todos | caminho normal nunca entra no `if` de `#updateMetrics` |

### 8.4 Sem mudança visual

- Nenhuma regra CSS, markup ou classe alterada.
- No caminho normal (sem resize) o bloco do `if` não executa.
- No resize ancorado, o restore vira no-op (`3366 → 3366`), sem salto visível.
- Verificação manual: `npm run dev` + DevTools responsive 1280 → 480 após dot 4; dot 4 ativo,
  card 4 alinhado à esquerda, sem flicker.

---

## 9. Riscos Identificados

| Risco | Probabilidade | Impacto | Mitigação |
|-------|---------------|---------|-----------|
| Anchor não aplicado (ex.: carrossel fora da viewport em produção) → a geometria preserva o card visível, não o selecionado | baixa | baixo | O destino pendente cobre saltos programáticos; o restore sempre cai em um card válido e snapado. Documentar a semântica no comentário do helper |
| `#isJumping` liberado pelo fallback de 500 ms com o smooth scroll ainda em voo (engines sem `scrollend`) | baixa | baixo | Chromium/Firefox/Safari atuais têm `scrollend`; se ocorrer, o índice salvo é um card válido e o dot reflete a posição final |
| `blockLen` mudar entre o save e o rAF do restore (só com `cardsPerView ≥ 5` e 6 itens) | muito baixa | baixo | `nearest % total` é invariante a `blockLen`; o restore lê `this.blockLen` já atualizado dentro do rAF |
| Ordem RO × scroll event variar entre versões do Chromium → o teste novo não falhar mais no código antigo | baixa | médio | O teste continua sendo asserção de comportamento correta (dot 3); validar com `--repeat-each=3` na prova antes/depois e registrar a versão do Chromium no PR |
| Flakiness do teste novo (settle/RO) | média | médio | 4 frames estáveis, asserções com retry, `--retries=0` na validação, rodar 5× antes de abrir o PR |
| Custo de `querySelectorAll` + N rects | muito baixa | baixo | Só roda quando as métricas mudam; N=18; leitura de layout já limpa no callback do RO |
| `getBoundingClientRect` forçar layout síncrono no RO | muito baixa | baixo | O RO entrega pós-layout (layout limpo); a leitura não invalida nada |
| `overflow-anchor`/snap de terceiros (extensões) alterarem `scrollLeft` fora do resize | muito baixa | baixo | Fora do escopo; o helper só é consultado quando `newStep`/`newCardsPerView` mudam |

---

## 10. Critérios de Aceitação (mapeados à #82)

- [ ] `#updateMetrics` **não** lê mais `this.realIndex`; o índice salvo vem do destino pendente
      (`#isJumping`) ou da geometria viva dos cards (`#indexAtLeftEdge`).
- [ ] E2E cobre resize **imediato** (#8, inalterado) **e deferido** (#9, novo); índice preservado
      nos dois.
- [ ] Comportamento normal (sem resize) inalterado; `test:e2e` verde (18/18).
- [ ] Prova antes/depois registrada: teste #9 falha no código atual e passa com o fix
      (`CI=1 … --retries=0 --repeat-each=3`).
- [ ] `npm run format:check`, `npm run lint`, `npm run check`, `npm run check:icons`,
      `npm run build` e `npm run test:e2e` verdes.
- [ ] PR com `Closes #82` no corpo.

---

## 11. Referências

- Issue: [#82](https://github.com/zan-ia/landpage/issues/82)
- Bug pré-existente (paridade): `802237d` e `a2b5c81^` (`Testimonials.svelte` monolítico)
- Extração da state machine: PR #83 / `.github/plans/issue-54-carousel-state-machine.md`
- Código: `src/lib/utils/carousel.svelte.ts` (L91–94, L104, L229–257, L267–294, L308–351,
  L381–428)
- Testes: `tests/e2e/testimonials.spec.ts` (#8 em L127–138; medição de step em L96–100)
- Estilo: `TestimonialCard.svelte` (L70, L72, L74, L93), `Testimonials.svelte` (L146–159)
- Instruções: `svelte-conventions`, `typescript-conventions`, `css-conventions`
- Docs: [`docs/INSTITUCIONAL.md`](../../docs/INSTITUCIONAL.md)
