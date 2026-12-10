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

		const step = await carousel.evaluate((el) => {
			const card = el.querySelector('.testimonial__card') as HTMLElement;
			const gap = parseFloat(getComputedStyle(el).columnGap) || 24;
			return card.offsetWidth + gap;
		});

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
