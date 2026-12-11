# Plano de Implementação — Issue #84: fix(carousel): resize durante salto de boundary ou drag em voo pode restaurar um alvo obsoleto

**Data:** 2026-12-10
**Tipo:** bug
**Complexidade:** Média
**Branch:** `fix/carousel-boundary-target`
**Base:** `main` @ `cc28ac3` (pós-PR #85)

---

## 1. Resumo da Abordagem

O `#updateMetrics` do `CarouselController` usa `#targetRealIndex` sempre que `#isJumping` é
verdadeiro. Isso é correto para saltos de navegação/snap (dot/teclado/autoplay/drag), mas os
saltos de boundary do loop infinito também setam `#isJumping` sem ter um destino próprio — e um
drag iniciado durante um smooth scroll mantém `#isJumping` verdadeiro enquanto `isDragging` também
é verdadeiro. A correção distingue a origem do salto com um flag privado (`#isBoundaryJump`) e
escolhe a fonte do índice no resize: destino para navegação/snap; geometria viva dos cards para
boundary e para drag ativo. Dois testes e2e determinísticos cobrem exatamente essas duas janelas,
sem sleeps e sem regredir #8/#9.

---

## 2. Causa Raiz

### 2.1 Estado atual (main @ `cc28ac3`)

`src/lib/utils/carousel.svelte.ts`:

- `#isJumping` (L107) é um único booleano para todos os tipos de salto.
- `#targetRealIndex` (L113–115) guarda o destino do último `goToReal` (L314) ou `#finishDrag`
  (L451).
- `#updateMetrics` (L235–270) decide a fonte apenas por `#isJumping` (L256–258):
  ```ts
  const savedIndex = this.#isJumping
      ? this.#targetRealIndex
      : this.#indexAtLeftEdge(carouselEl);
  ```
- `#processScroll` (L347–390) faz os saltos de boundary nos dois branches (L359–373 e
  L375–389): `#isJumping = true`, `noSnap = true`, `newScroll = currentScroll ± blockWidth`,
  `scrollLeft = newScroll`, release em 1 rAF ou 80 ms. **Nenhum dos branches toca
  `#targetRealIndex`.**
- `handlePointerDown` (L393–406) seta `isDragging = true`, mas **não** libera nem altera
  `#isJumping` de um smooth scroll em voo.

### 2.2 Gap 1 — resize dentro da janela do salto de boundary

| # | Evento | `#isJumping` | `#targetRealIndex` | Geometria visível |
|---|--------|--------------|--------------------|-------------------|
| 0 | último dot/teclado/autoplay: alvo 3 | false | 3 | 3 |
| 1 | `#processScroll`: `currentScroll < blockWidth` | **true** | **3 (obsoleto)** | mesmo card (o salto soma/subtrai `blockWidth`, múltiplo de `total`) |
| 2 | resize chega antes do release (1 rAF / 80 ms) | true | 3 | card ancorado (ex.: 1) |
| 3 | `#updateMetrics` salva | true | **3** | 1 |
| 4 | restore | — | 3 | volta ao card 3, não ao card visível |

O salto de boundary é **instantâneo** (`scrollLeft` é reatribuído no mesmo task que seta
`#isJumping`); não existe posição animada intermediária. O callback do `ResizeObserver` roda
depois do layout/anchoring, então `#indexAtLeftEdge` lê exatamente o card pós-salto e
pós-anchoring — a fonte correta. O alvo, nesse estado, é o destino de uma navegação anterior e
não tem relação com o card ancorado.

### 2.3 Gap 2 — drag iniciado durante smooth scroll em voo

`handlePointerDown` seta `isDragging = true` e mantém `#isJumping = true` do smooth scroll de
navegação. O `#processScroll` retorna cedo por `isDragging`, mas o resize em `#updateMetrics` vê
`#isJumping === true` e salva o destino da navegação, não o card sob o dedo/ponteiro. O correto é
a geometria enquanto `isDragging` for verdadeiro; o destino só volta a ser correto após
`#finishDrag`, que inicia o snap com um alvo próprio e coerente com o dot.

### 2.4 Timing do release — por que a geometria é segura no boundary

- O release do boundary é `requestAnimationFrame(releaseJump)` + fallback de 80 ms; ele só
  controla quando `#isJumping`/`noSnap` voltam a `false`, não a posição do scroll.
- Se o RO rodar **antes** do release: `#isJumping` e `#isBoundaryJump` verdadeiros → geometria.
- Se o RO rodar **depois** do release: `#isJumping` falso → geometria pela regra atual.
- Se o RO rodar **antes** do próprio salto de boundary (ex.: o scroll event que agenda
  `#processScroll` chega depois do callback), a geometria salva é o card pré-salto; como o salto
  soma/subtrai `blockWidth` (múltiplo de `total`), o índice real é o mesmo e o restore continua
  correto.
- Portanto a correção é invariante à ordem RO × release e à ordem RO × `#processScroll`. Já no
  smooth scroll de navegação há animação real; a geometria no meio dela é um card arbitrário (é
  exatamente por isso que o #85 usa o destino no teste #8). A distinção necessária é “salto com
  destino animado” versus “reposicionamento instantâneo / drag”.

---

## 3. Design da Correção

### 3.1 Opções avaliadas

| Opção | Avaliação | Veredito |
|-------|-----------|----------|
| **(a) Atualizar `#targetRealIndex` nos branches de boundary** | Corrige o gap 1, mas sobrecarrega o significado do alvo (“destino de navegação”) com um snapshot do card no instante do salto. Não lê a geometria pós-anchoring do RO e ainda exige o guard de `isDragging` para o gap 2. Total de mudanças similar. | ❌ Menos clara e não é a fonte “viva” no resize |
| **(b) Distinguir o tipo de salto com um flag** | Separa a semântica: navegação/snap têm destino; boundary não. O flag pode ser um booleano `#isBoundaryJump` (o caso `drag` já é representado por `isDragging`; o snap pós-drag é navegação-like e deve usar o alvo). `#updateMetrics` escolhe a fonte. Diff pequeno, sem tocar no caminho normal nem no #85. | ✅ **Escolhida** (booleano, não enum) |
| **(c) Usar geometria sempre que `isDragging` ou boundary** | É exatamente a regra de seleção desejada, mas para identificar boundary é necessário o flag de (b); sem ele, cairia em geometria também para navegação e regrediria o teste #8. | ✅ Incorporada à (b), como regra de seleção |

**Por que booleano e não `#jumpKind: 'nav' | 'boundary' | 'drag'`:**
- `drag` não é um salto: a fase de gesto é `isDragging` (fonte geometria); a fase pós-release é um
  snap com destino (fonte alvo), como navegação.
- O único caso que precisa de tratamento especial é o boundary. Um booleano evita um enum com
  ciclo de vida sobreposto a `isDragging`/`#isJumping`.
- O flag é resetado em `goToReal` e `#finishDrag` para que um novo salto com destino não herde a
  classificação de boundary de um salto anterior (janela de 1 rAF em que os releases podem se
  cruzar; ver riscos).

### 3.2 Invariante e regra de seleção

**Invariante:** o índice salvo no resize nunca vem de `scrollLeft ÷ step` no momento do resize.
A fonte é escolhida pelo estado do salto no callback do RO:

| Estado no RO | Fonte | Motivo |
|--------------|-------|--------|
| `#isJumping && !#isBoundaryJump && !isDragging` (navegação/snap) | `#targetRealIndex` | scroll animado; a geometria no meio é intermediária (preserva #8) |
| `#isJumping && #isBoundaryJump` (boundary) | `#indexAtLeftEdge` | reposicionamento instantâneo; o RO lê o card pós-layout/anchoring |
| `isDragging` (drag ativo, com ou sem `#isJumping`) | `#indexAtLeftEdge` | o card visível é o que o usuário arrasta, não o alvo da navegação em voo |
| nenhum salto | `#indexAtLeftEdge` | comportamento do #85 preservado |

Depois de `#finishDrag`, `isDragging` é `false` e `#isJumping` é `true` com alvo próprio; um
resize no snap de release usa o alvo, consistente com o dot e com o teste #8.

### 3.3 Mudanças exatas em `src/lib/utils/carousel.svelte.ts`

**(1) Campo novo — junto de `#isJumping` (L107):**

```ts
	#isJumping = false;
	// Salto de boundary do loop infinito: reposicionamento instantâneo, sem
	// destino próprio. No resize, o índice vem da geometria viva, não do alvo.
	#isBoundaryJump = false;
```

**(2) `#updateMetrics` — substituir apenas o `savedIndex` (L256–258):**

```ts
		if (newStep !== this.step || newCardsPerView !== this.cardsPerView) {
			// O índice é capturado antes de `step` mudar. Saltos de navegação/snap
			// têm destino conhecido e usam `#targetRealIndex`; saltos de boundary
			// do loop e um drag ativo não têm destino próprio — nesses casos a
			// geometria viva (pós-layout e pós-anchoring) é o card visível.
			const savedIndex =
				this.#isJumping && !this.#isBoundaryJump && !this.isDragging
					? this.#targetRealIndex
					: this.#indexAtLeftEdge(carouselEl);
			this.step = newStep;
			this.cardsPerView = newCardsPerView;
```

O restante do bloco (restore em `requestAnimationFrame`, L263–268) fica intocado.

**(3) `#processScroll` — nos dois branches de boundary (L359–373 e L375–389):**

```ts
		if (currentScroll < blockWidth) {
			this.#isJumping = true;
			this.#isBoundaryJump = true;
			this.noSnap = true;
			const newScroll = currentScroll + blockWidth;
			carouselEl.scrollLeft = newScroll;
			this.scrollLeft = newScroll;

			const releaseJump = () => {
				this.#isJumping = false;
				this.#isBoundaryJump = false;
				this.noSnap = false;
			};
			requestAnimationFrame(releaseJump);
			if (this.#jumpFallbackTimer) clearTimeout(this.#jumpFallbackTimer);
			this.#jumpFallbackTimer = setTimeout(releaseJump, BOUNDARY_RELEASE_MS);
		}
```

Aplicar o mesmo par `#isBoundaryJump = true` / `#isBoundaryJump = false` no branch
`currentScroll >= 2 * blockWidth`.

**(4) `goToReal` — antes de `this.#isJumping = true` (L316):**

```ts
		this.#targetRealIndex = index;
		const target = (this.blockLen + index) * this.step;
		this.#isBoundaryJump = false;
		this.#isJumping = true;
```

**(5) `#finishDrag` — antes de `this.#isJumping = true` (L455):**

```ts
		// Smooth scroll to target
		this.#isBoundaryJump = false;
		this.#isJumping = true;
		this.noSnap = true;
```

**(6) Comentário de cabeçalho do módulo (L19–21):**

```ts
 * - no resize, o índice restaurado vem do destino pendente (`#targetRealIndex`)
 *   em saltos de navegação/snap (dot/teclado/autoplay/snap pós-drag) ou da
 *   geometria viva dos cards (`#indexAtLeftEdge`) em saltos de boundary do loop
 *   e durante um drag — nunca de `scrollLeft ÷ step`, que fica inconsistente
 *   com o scroll anchoring.
```

Atualizar também o comentário de `#targetRealIndex` (L113–115) para deixar claro que ele é o
destino de navegação/snap, não de boundary.

**Não muda:** `realIndex` derivado, `#announceSlide`, handlers de drag, autoplay, template,
`Testimonials.svelte`, CSS, `#indexAtLeftEdge`. O caminho normal (sem resize) nunca entra no `if`
de `#updateMetrics`; saltos de boundary continuam com o mesmo movimento de scroll.

---

## 4. Design dos Testes E2E

### 4.1 Geometria base (viewport 1280×800)

| Medida | Valor |
|--------|-------|
| Card (`TestimonialCard.svelte` L93) | 450 px |
| Gap (`--spacing-gutter`) | 24 px |
| Step | **474 px** |
| Carousel `clientWidth` (1280 − 2×16) | 1248 px |
| `cardsPerView` | 2 |
| `blockLen` | 6 |
| `blockWidth` | **2844 px** |
| Init scroll (`blockLen × step`) | 2844 px |

### 4.2 Teste (i) — resize dentro da janela do boundary

**Arquivo:** `tests/e2e/testimonials.spec.ts`, logo após o teste #9 (“resize deferido após o
smooth scroll preserva o índice”), dentro do mesmo `describe`.

**Determinismo:** um único `page.evaluate` seta `scrollLeft = 100` (< `blockWidth`) e injeta um
`<style>` que reduz o carrossel para 1000 px e os cards para 400 px. O style já está aplicado
quando o próximo rendering update acontece. No Chromium a ordem do frame é:
`scroll steps` → `requestAnimationFrame` (`#processScroll`, que faz o salto) → layout →
`ResizeObserver` (`#updateMetrics`). O RO vê `#isJumping`/`#isBoundaryJump` verdadeiros e a nova
geometria. Não se usa `page.setViewportSize` aqui porque ele atravessa frames e a janela é de
~1 rAF; o resize sintético do elemento observado dispara o mesmo `ResizeObserver` e o mesmo
caminho de `#updateMetrics`.

```ts
	test('resize durante salto de boundary preserva o card visível', async ({ page }) => {
		await page.setViewportSize({ width: 1280, height: 800 });
		await page.getByRole('button', { name: 'Depoimento 4', exact: true }).click();
		await expect(page.locator('.testimonials__dot').nth(3)).toHaveClass(
			/testimonials__dot--active/,
		);
		await waitForScrollSettle(page);

		const stepBefore = await measureStep(page);
		expect(stepBefore).toBe(474); // geometria base do cenário (1280 px)

		await page.locator('#testimonials-carousel').evaluate((el) => {
			// O resize entra antes do próximo frame: #processScroll (rAF) roda o
			// salto de boundary e o ResizeObserver entrega depois do layout, com
			// o salto ainda vivo.
			el.scrollLeft = 100; // < blockWidth → branch 1 do boundary
			const style = document.createElement('style');
			style.textContent = `
				#testimonials-carousel { width: 1000px !important; }
				#testimonials-carousel .testimonial__card { width: 400px !important; }
			`;
			document.head.appendChild(style);
		});

		// Três desfechos distinguíveis pelo dot:
		// sem RO → dot 0; RO com alvo antigo (3) → dot 3; RO com geometria → dot 1.
		await expect.poll(() => measureStep(page)).toBe(424);
		await expect(page.locator('.testimonials__dot').nth(1)).toHaveClass(
			/testimonials__dot--active/,
		);

		const stepAfter = await measureStep(page);
		const scrollIndex = Math.round((await scrollLeft(page)) / stepAfter);
		expect(scrollIndex).toBe(TOTAL + 1); // bloco do meio, card 1
	});
```

**Números que fecham o teste:**

- Após o style: step = 400 + 24 = **424**; `clientWidth` = 1000; `cardsPerView` = 2.
- Salto de boundary: `100 + 2844 = 2944` (ou 2844 se o snap levar o 100 para 0 antes do rAF; os
  dois caem no card 7 com o novo step).
- Geometria no RO: card 7 (400 px) → `7 % 6 = 1`.
- Fonte antiga (alvo 3): restore `6 × 424 + 3 × 424 = 3816` → dot 3.
- Fonte nova: restore `6 × 424 + 1 × 424 = 2968` → dot 1.
- Sem RO: o estado `step` continua 474 e o dot fica 0 → o teste falha (não há falso positivo).

### 4.3 Teste (ii) — drag durante smooth scroll em voo + resize

**Determinismo do estado:** o drag é real (`page.mouse.down`), então `isDragging = true`. Um
`scrollend` em fase de captura no próprio carrossel é instalado **antes** dos listeners do app e
usa `stopImmediatePropagation()` para impedir que o smooth scroll libere `#isJumping`; o fallback
de 500 ms permanece e cobre a duração das ações seguintes. Dois `ArrowRight` com o carrossel
focado criam um salto de navegação com alvo 2. Um `mouse.move` de um step para a esquerda seta
`scrollLeft = 2370` (card 5) de forma determinística, independente do progresso do smooth scroll,
porque `#scrollLeftStart` foi capturado no `pointerdown` (2844). O resize sintético muda **só a
largura do container** (700 px): cards e step continuam 450/474, então a geometria é exatamente o
card 5, sem depender de anchoring/snap de cards.

```ts
	test('resize durante drag com smooth scroll em voo preserva o card visível', async ({ page }) => {
		await page.setViewportSize({ width: 1280, height: 800 });
		const carousel = page.locator('#testimonials-carousel');
		const stepBefore = await measureStep(page);
		expect(stepBefore).toBe(474);

		await carousel.focus(); // pausa o autoplay antes de medir
		expect(await scrollLeft(page)).toBe(TOTAL * stepBefore); // bloco do meio, card 0

		// Mantém #isJumping vivo: o scrollend do smooth scroll não pode liberar o
		// salto antes do resize. O fallback de 500 ms cobre as ações seguintes.
		await carousel.evaluate((el) => {
			el.addEventListener('scrollend', (event) => event.stopImmediatePropagation(), true);
		});

		const box = await carousel.boundingBox();
		expect(box).not.toBeNull();
		if (!box) return;
		const centerX = box.x + box.width / 2;
		const centerY = box.y + box.height / 2;

		await page.mouse.move(centerX, centerY);
		await page.mouse.down(); // isDragging = true; scrollLeftStart = 6 × step
		await page.keyboard.press('ArrowRight'); // goToReal(1)
		await page.keyboard.press('ArrowRight'); // goToReal(2): alvo = 2
		await expect(page.locator('.testimonials__dot').nth(2)).toHaveClass(
			/testimonials__dot--active/,
		);

		// Um step para a esquerda: scrollLeft = 2844 − 474 = 2370 (card 5).
		// Cancela o smooth scroll, mas o drag continua ativo e o alvo (2) fica
		// diferente do card visível (5).
		await page.mouse.move(centerX - stepBefore, centerY);

		// Resize só do container: cards/step não mudam; a geometria é o card 5.
		await carousel.evaluate((el) => {
			const style = document.createElement('style');
			style.textContent = '#testimonials-carousel { width: 700px !important; }';
			document.head.appendChild(style);
		});

		// RO com alvo antigo restauraria 8 × step (dot 2); com geometria,
		// restaura 11 × step (bloco do meio, card 5). Sem RO, o scroll fica em
		// 5 × step e o poll abaixo falha (guard explícito).
		await expect
			.poll(async () => Math.round((await scrollLeft(page)) / stepBefore))
			.toBe(TOTAL + 5);

		await expect(page.locator('.testimonials__dot').nth(5)).toHaveClass(
			/testimonials__dot--active/,
		);
		expect(await measureStep(page)).toBe(stepBefore);
		expect(await carousel.evaluate((el) => el.clientWidth)).toBe(700);

		await page.mouse.up();
	});
```

**Números que fecham o teste:**

- `#scrollLeftStart` no down = 2844; após `mouse.move` de −474 px de clientX:
  `nextScroll = 2844 − 474 = 2370` (card 5, snap exato).
- RO: `clientWidth` 700 → `cardsPerView` 1; `step` continua 474. Geometria:
  card 5 a +16 px da borda → `5 % 6 = 5`.
- Fonte antiga (alvo 2): restore `6 × 474 + 2 × 474 = 3792` → índice 8 → dot 2.
- Fonte nova: restore `6 × 474 + 5 × 474 = 5214` → índice 11 → dot 5.
- Sem RO: scroll 2370 → índice 5 → o poll por 11 falha, provando que o teste realmente passou
  pelo `#updateMetrics`.

### 4.4 Contingência de determinismo

Os dois testes não usam `waitForTimeout` nem repetição de ações para “acertar” a janela. A única
suposição de ordem é a do Chromium: `scroll steps` antes de rAF e `ResizeObserver` depois do
layout. A prova antes/depois (§8.3) valida a suposição:

- Se o teste de boundary **passar antes do fix** (dot 1 em vez de 3) ou falhar depois do fix com
  dot 0, a ordem assumida não foi exercitada; nesse caso não adicionar sleeps — investigar o
  gatilho (ex.: hook controlado de rAF) ou registrar a limitação no PR, mantendo o teste como
  guard do caminho de resize.
- Se o teste de drag **passar antes do fix**, o bloqueio de `scrollend` não manteve
  `#isJumping` vivo; verificar a ordem de registro do listener (o blocker é adicionado antes de
  `goToReal`) ou reduzir o intervalo até o resize (o fallback é de 500 ms).

Não prometer cobertura que a prova não demonstrar.

---

## 5. Ordem de Implementação

1. `src/lib/utils/carousel.svelte.ts`: adicionar `#isBoundaryJump` junto de `#isJumping` e
   atualizar o comentário de `#targetRealIndex`.
2. `src/lib/utils/carousel.svelte.ts`: trocar o `savedIndex` de `#updateMetrics` pela regra de
   três condições.
3. `src/lib/utils/carousel.svelte.ts`: setar/resetar `#isBoundaryJump` nos dois branches de
   boundary e nos respectivos `releaseJump`.
4. `src/lib/utils/carousel.svelte.ts`: resetar `#isBoundaryJump` em `goToReal` e `#finishDrag`.
5. `src/lib/utils/carousel.svelte.ts`: atualizar o comentário de cabeçalho do módulo.
6. `tests/e2e/testimonials.spec.ts`: adicionar os dois testes após o #9.
7. Rodar a prova antes/depois (§8.3) e corrigir o gatilho se necessário.
8. Gates completos (§8.1) e rodada focada com repetição (§8.2).
9. Commit `fix(carousel): use geometry for boundary/drag resize` + PR com `Closes #84`.

---

## 6. Arquivos a Modificar

| Arquivo | Ação | Justificativa |
|---------|------|---------------|
| `src/lib/utils/carousel.svelte.ts` | modificar | Flag `#isBoundaryJump`; seleção da fonte do índice no resize; resets em `goToReal`/`#finishDrag`; comentários |
| `tests/e2e/testimonials.spec.ts` | modificar | Dois testes e2e determinísticos (boundary e drag + resize) |
| `.github/plans/issue-84-carousel-boundary.md` | criar | Este plano |

Sem alterações em `Testimonials.svelte`, `TestimonialCard.svelte`, `TestimonialsControls.svelte`,
`app.css`, `package.json` ou workflows.

---

## 7. Padrões a Seguir

- **Svelte 5 Runes:** o controller é um módulo rune (`.svelte.ts`); o novo flag é privado
  (`#isBoundaryJump`) e **não** reativo — não é lido pelo template e não deve disparar
  reatividade. `$effect` com cleanup permanece intocado. SSR-safe: nenhum global novo.
- **TypeScript:** `strict`; retorno explícito nos helpers; sem `any`; sem `@ts-ignore`.
- **CSS:** nenhuma mudança de produção; os `<style>` injetados existem só nos testes e usam
  `!important` para vencer o CSS scoped do componente.
- **Playwright:** `expect.poll`/`toHaveClass` com retry automático; nenhum `waitForTimeout`;
  `beforeEach` anti-flake preservado; testes isolados por página/contexto.
- **Prettier:** tabs, single quotes, `printWidth: 100`, trailing comma `all`. `.github/plans/` é
  ignorado pelo Prettier, mas o código dos testes segue o formato.
- **ESLint:** sem novas dependências ou configurações.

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
| E2E | `npm run test:e2e` | **20/20** (8 smoke + 12 testimonials) |

### 8.2 Rodadas focadas

```bash
npx playwright test tests/e2e/testimonials.spec.ts          # 12 testes
npx playwright test tests/e2e/testimonials.spec.ts --grep "resize"   # #8, #9 e os 2 novos
npx playwright test tests/e2e/testimonials.spec.ts --grep "boundary|drag com smooth" \
  --retries=0 --repeat-each=5                                # checagem de flake
```

### 8.3 Prova “falha antes, passa depois”

```bash
# Antes: produção antiga, testes novos no working tree.
git stash push -- src/lib/utils/carousel.svelte.ts
CI=1 npx playwright test tests/e2e/testimonials.spec.ts \
  --grep "boundary|drag com smooth" --retries=0 --repeat-each=3
git stash pop

# Depois: com o fix.
CI=1 npx playwright test tests/e2e/testimonials.spec.ts \
  --grep "boundary|drag com smooth" --retries=0 --repeat-each=3
```

- `CI=1` é obrigatório para não reutilizar um preview antigo na porta 4173.
- `--retries=0` impede que o retry mascare instabilidade.
- **Antes esperado:** 6 falhas (2 testes × 3 repetições).
  - Boundary: dot ativo **3** em vez de 1 (alvo obsoleto).
  - Drag: índice de scroll **8**/dot **2** em vez de 11/5.
- **Depois esperado:** 6 passes (3/3 cada).
- Registrar o output das duas rodadas no corpo do PR, junto da versão do Chromium.
- Se o boundary não falhar antes (dot 1), a janela não foi exercitada: não aceitar o teste como
  prova; ajustar o gatilho conforme §4.4.

### 8.4 Matriz de regressão (não pode mudar)

| Cenário | Teste | Expectativa |
|---------|-------|-------------|
| Autoplay avança | #1 | inalterado |
| Hover pausa | #2 | inalterado |
| Foco/teclado + aria-live | #3 | inalterado |
| Dots + anúncio | #4 | inalterado |
| Loop 1→2 | #5 | inalterado (boundary sem resize) |
| Loop 3→2 | #6 | inalterado (boundary sem resize) |
| Drag + momentum + snap | #7 | inalterado |
| Resize imediato (smooth em voo) | #8 | inalterado (`#isJumping && !#isBoundaryJump && !isDragging` → alvo) |
| Resize deferido pós-smooth (#85) | #9 | inalterado (`#isJumping` falso → geometria) |
| **Resize no boundary** | **#10 (novo)** | **falha antes, passa depois** |
| **Resize no drag + smooth em voo** | **#11 (novo)** | **falha antes, passa depois** |
| Toque pausa | #12 | inalterado |

### 8.5 Sem mudança visual

- Nenhuma regra CSS, markup ou classe de produção alterada.
- Sem resize, o `if` de `#updateMetrics` não executa e os saltos de boundary mantêm o mesmo
  `scrollLeft` (apenas o flag é setado/limpo).
- Verificação manual: `npm run dev` → DevTools responsive 1280 → 480 durante autoplay/drag; dot e
  card alinhados, sem flicker.

---

## 9. Riscos Identificados

| Risco | Probabilidade | Impacto | Mitigação |
|-------|---------------|---------|-----------|
| Ordem scroll steps → rAF → layout → RO variar no Chromium pinado e o teste de boundary não exercitar a janela | baixa | médio | A prova antes/depois detecta (dot 0/1 antes do fix); nesse caso ajustar o gatilho, nunca adicionar sleeps |
| Blocker de `scrollend` não impedir o release (ordem de listeners) e o teste de drag passar antes do fix | baixa | médio | Listener em captura no próprio carrossel, registrado antes de `goToReal`; prova antes/depois com `--retries=0`; fallback de 500 ms como margem |
| Estilo injetado não disparar o RO | muito baixa | baixo | O RO observa o próprio carrossel; largura `!important` muda o content box; o teste falha no poll de `measureStep`/scroll se não disparar |
| Regressão do #85 (resize em navegação) | baixa | alto | A condição só usa alvo quando `!isBoundaryJump && !isDragging`; #8/#9 rodam na matriz e nos gates |
| Regressão do caminho normal | muito baixa | alto | O bloco do `if` só executa quando `step`/`cardsPerView` mudam; o flag não é lido no template |
| Release antigo de boundary limpar `#isJumping` de um novo salto (corrida pré-existente de 1 rAF) | baixa | baixo | Fora do escopo; o reset de `#isBoundaryJump` em `goToReal`/`#finishDrag` evita classificação errada; documentar no PR |
| Geometria no meio de um drag cair entre cards e restaurar o mais próximo | esperado | baixo | É o comportamento desejado (“card visível/ancorado”); o restore snapado usa o índice real mais próximo |
| Teste de drag depender de foco por `mouse.down` | baixa | baixo | `carousel.focus()` explícito antes do drag |
| Medidas fixas (474/424/700) quebrarem com mudança de CSS | baixa | baixo | Precondições `expect(stepBefore).toBe(474)` e `clientWidth === 700` falham de forma explícita |
| `scrollend`/fallback de 500 ms expirar antes do resize no teste de drag | muito baixa | baixo | As ações após o segundo `ArrowRight` são duas chamadas rápidas; repetir com `--repeat-each=5` |

---

## 10. Critérios de Aceitação (mapeados à #84)

- [ ] Um resize durante salto de boundary restaura o card visível/ancorado, não o último destino
      de navegação.
- [ ] Um resize durante drag iniciado em smooth scroll em voo restaura o card visível/ancorado,
      não o destino da navegação.
- [ ] E2E determinístico cobre os dois cenários (testes #10 e #11), com prova de falha antes do
      fix e passe depois, sem sleeps.
- [ ] Comportamento normal (sem resize) e o fix da #82/#85 (testes #8/#9) inalterados.
- [ ] `npm run test:e2e` verde: 20/20 (8 smoke + 12 testimonials).
- [ ] `npm run format:check`, `npm run lint`, `npm run check`, `npm run check:icons` e
      `npm run build` verdes.
- [ ] PR com `Closes #84` no corpo.

---

## 11. Referências

- Issue: [#84](https://github.com/zan-ia/landpage/issues/84)
- Fix anterior (preservar): PR #85 / `cc28ac3` — `.github/plans/issue-82-carousel-resize.md`
- Extração da state machine: PR #83 / `a2b5c81` — `.github/plans/issue-54-carousel-state-machine.md`
- Código: `src/lib/utils/carousel.svelte.ts` (L19–21, L107, L113–115, L235–270, L305–333,
  L347–390, L420–468)
- Testes: `tests/e2e/testimonials.spec.ts` (#8 L154–165, #9 L167–192; helpers L16–45)
- Estilo: `TestimonialCard.svelte` (L70, L72–74, L93), `Testimonials.svelte` (L146–159),
  `src/lib/app.css` (`--spacing-gutter` L250, reset `box-sizing` L278–284)
- Skills: `svelte-conventions`, `typescript-conventions`, `css-conventions`
- Docs: [`docs/INSTITUCIONAL.md`](../../docs/INSTITUCIONAL.md)
