import { expect, test, type Page } from '@playwright/test';

const TOTAL = 6;

/** Índice do dot ativo (lido do DOM, sem estado compartilhado entre testes). */
const activeDot = (page: Page): Promise<number> =>
	page
		.locator('.testimonials__dot')
		.evaluateAll((dots) =>
			dots.findIndex((d) => d.classList.contains('testimonials__dot--active')),
		);

const scrollLeft = (page: Page): Promise<number> =>
	page.locator('#testimonials-carousel').evaluate((el) => el.scrollLeft);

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

test.describe('carrossel de depoimentos', () => {
	// Anti-flake: mouse fora da seção (o pointer over a seção pausa o autoplay).
	test.beforeEach(async ({ page }) => {
		await page.goto('/');
		await page.locator('#testimonials-carousel').scrollIntoViewIfNeeded();
		await page.mouse.move(1, 1);
	});

	test('autoplay avança um card após ~4 s', async ({ page }) => {
		const initial = await activeDot(page);
		expect(initial).toBeGreaterThanOrEqual(0);

		await expect
			.poll(() => activeDot(page), { timeout: 7000, intervals: [100] })
			.toBe((initial + 1) % TOTAL);
	});

	test('hover pausa o autoplay', async ({ page }) => {
		await page.locator('.testimonials').hover();
		const initial = await activeDot(page);

		// Asserção negativa: única espera fixa (nenhum evento para observar).
		await page.waitForTimeout(4500);

		expect(await activeDot(page)).toBe(initial);
	});

	test('foco pausa, teclado navega e aria-live anuncia', async ({ page }) => {
		const carousel = page.locator('#testimonials-carousel');
		await carousel.focus();

		await page.keyboard.press('ArrowRight');
		await expect(page.locator('.testimonials__dot').nth(1)).toHaveClass(
			/testimonials__dot--active/,
		);
		await expect(page.locator('.testimonials__sr-only')).toContainText('Depoimento 2 de 6');
		await expect(page.getByRole('button', { name: /Retomar reprodução automática/ })).toBeVisible();

		await page.keyboard.press('ArrowLeft');
		await expect(page.locator('.testimonials__dot').nth(0)).toHaveClass(
			/testimonials__dot--active/,
		);
	});

	test('dots navegam e o anúncio manual é emitido', async ({ page }) => {
		await page.getByRole('button', { name: 'Depoimento 4', exact: true }).click();

		await expect(page.locator('.testimonials__dot').nth(3)).toHaveClass(
			/testimonials__dot--active/,
		);
		await expect(page.locator('.testimonials__sr-only')).toContainText('Depoimento 4 de 6');
		expect(await scrollLeft(page)).toBeGreaterThan(0);
	});

	test('loop infinito: bloco 1 salta para o bloco 2', async ({ page }) => {
		await page.locator('#testimonials-carousel').evaluate((el) => {
			el.scrollLeft = 5;
		});

		await expect.poll(() => scrollLeft(page), { timeout: 3000 }).toBeGreaterThan(1000);
	});

	test('loop infinito: bloco 3 salta para o bloco 2', async ({ page }) => {
		const carousel = page.locator('#testimonials-carousel');
		await carousel.evaluate((el) => {
			el.scrollLeft = el.scrollWidth;
		});

		const overshoot = () =>
			carousel.evaluate((el) => el.scrollLeft - el.scrollWidth + el.clientWidth);

		await expect.poll(overshoot, { timeout: 3000 }).toBeLessThan(-1000);
	});

	test('drag gera momentum e termina alinhado ao snap', async ({ page }) => {
		const carousel = page.locator('#testimonials-carousel');
		const box = await carousel.boundingBox();
		expect(box).not.toBeNull();
		if (!box) return;

		const step = await measureStep(page);

		const before = await scrollLeft(page);
		const centerY = box.y + box.height / 2;

		await page.mouse.move(box.x + box.width * 0.8, centerY);
		await page.mouse.down();
		for (let i = 1; i <= 12; i += 1) {
			await page.mouse.move(box.x + box.width * (0.8 - 0.4 * (i / 12)), centerY);
		}
		await page.mouse.up();

		await expect.poll(() => scrollLeft(page), { timeout: 3000 }).not.toBe(before);

		// Snap: o repouso fica alinhado a um múltiplo do step (tolerância 2px).
		await expect
			.poll(
				async () => {
					const value = await scrollLeft(page);
					const rest = value % step;
					return Math.min(rest, step - rest);
				},
				{ timeout: 3000 },
			)
			.toBeLessThanOrEqual(2);
	});

	test('resize preserva o índice real', async ({ page }) => {
		await page.setViewportSize({ width: 1280, height: 800 });
		await page.getByRole('button', { name: 'Depoimento 4', exact: true }).click();
		await expect(page.locator('.testimonials__dot').nth(3)).toHaveClass(
			/testimonials__dot--active/,
		);

		await page.setViewportSize({ width: 480, height: 800 });
		await expect(page.locator('.testimonials__dot').nth(3)).toHaveClass(
			/testimonials__dot--active/,
		);
	});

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
		const indexAtLeftEdge = Math.round((await scrollLeft(page)) / stepAfter) % TOTAL;
		expect(indexAtLeftEdge).toBe(3);
	});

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
			// O resize entra no frame do salto: o style é aplicado no próprio
			// evento de scroll, antes do rAF de #processScroll montar o salto de
			// boundary. O layout e o ResizeObserver dessa mesma transição
			// entregam com o salto ainda vivo (#isJumping/#isBoundaryJump).
			el.addEventListener(
				'scroll',
				() => {
					const style = document.createElement('style');
					style.textContent = `
				#testimonials-carousel { width: 1000px !important; }
				#testimonials-carousel .testimonial__card { width: 400px !important; }
			`;
					document.head.appendChild(style);
				},
				{ once: true },
			);
			el.scrollLeft = 100; // < blockWidth → branch 1 do boundary
		});

		// Três desfechos distinguíveis pelo dot:
		// sem RO → dot 0; RO com alvo antigo (3) → dot 3; RO com geometria → dot 1.
		await expect.poll(() => measureStep(page)).toBe(424);
		// O restore roda num rAF deferido: aguarda o scrollLeft assentar no
		// card 1 antes de checar o dot (evita passar no frame pré-restore).
		await expect
			.poll(async () => Math.round((await scrollLeft(page)) / (await measureStep(page))))
			.toBe(TOTAL + 1);
		await expect(page.locator('.testimonials__dot').nth(1)).toHaveClass(
			/testimonials__dot--active/,
		);

		const stepAfter = await measureStep(page);
		const scrollIndex = Math.round((await scrollLeft(page)) / stepAfter);
		expect(scrollIndex).toBe(TOTAL + 1); // bloco do meio, card 1
	});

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
		await carousel.evaluate(() => {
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
});

test.describe('carrossel de depoimentos (toque)', () => {
	test.use({ hasTouch: true, viewport: { width: 390, height: 844 } });

	test('toque no carrossel pausa o autoplay', async ({ page }) => {
		await page.goto('/');
		const carousel = page.locator('#testimonials-carousel');
		await carousel.scrollIntoViewIfNeeded();
		await carousel.tap();

		await expect(page.getByRole('button', { name: /Retomar reprodução automática/ })).toBeVisible();
	});
});
