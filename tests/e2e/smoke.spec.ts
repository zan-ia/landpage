import AxeBuilder from '@axe-core/playwright';
import { expect, test } from '@playwright/test';

test.describe('home', () => {
	test('carrega sem erros de console e exibe o hero', async ({ page }) => {
		const errors: string[] = [];
		page.on('console', (msg) => {
			if (msg.type() === 'error') errors.push(msg.text());
		});
		page.on('pageerror', (err) => errors.push(err.message));

		const response = await page.goto('/');
		expect(response?.ok()).toBe(true);
		await expect(page).toHaveTitle(/ZAN\.IA/);
		await expect(page.getByRole('heading', { level: 1 })).toBeVisible();
		await expect(page.getByRole('navigation', { name: 'Navegação principal' })).toBeVisible();
		expect(errors).toEqual([]);
	});

	test('não tem violações axe serious/critical', async ({ page }) => {
		await page.goto('/');
		const results = await new AxeBuilder({ page })
			.withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa'])
			.analyze();
		const serious = results.violations.filter(
			(v) => v.impact === 'serious' || v.impact === 'critical',
		);
		expect(
			serious,
			JSON.stringify(
				serious.map((v) => ({ id: v.id, nodes: v.nodes.length })),
				null,
				2,
			),
		).toEqual([]);
	});
});

test.describe('menu mobile', () => {
	test.use({ viewport: { width: 390, height: 844 } });

	test('abre, fecha com Escape e restaura aria-expanded', async ({ page }) => {
		await page.goto('/');
		const toggle = page.locator('button[aria-controls="primary-navigation"]');
		await expect(toggle).toHaveAttribute('aria-label', 'Abrir menu');
		await toggle.click();
		await expect(toggle).toHaveAttribute('aria-expanded', 'true');
		await expect(toggle).toHaveAttribute('aria-label', 'Fechar menu');
		await expect(page.getByRole('navigation', { name: 'Navegação principal' })).toBeVisible();
		await page.keyboard.press('Escape');
		await expect(toggle).toHaveAttribute('aria-expanded', 'false');
		await expect(toggle).toHaveAttribute('aria-label', 'Abrir menu');
	});

	test('prende o foco no header e devolve ao toggle no Escape', async ({ page }) => {
		await page.goto('/');
		const toggle = page.locator('button[aria-controls="primary-navigation"]');
		const brand = page.locator('.header__brand');
		const links = page.getByRole('navigation', { name: 'Navegação principal' }).getByRole('link');

		await toggle.click();

		// Foco inicial: primeiro link do nav.
		await expect(links.first()).toBeFocused();
		await expect(links.first()).toHaveText('INÍCIO');

		// Tab percorre os links do nav e chega ao toggle (último focusable do header).
		const linkCount = await links.count();
		for (let i = 0; i < linkCount; i += 1) await page.keyboard.press('Tab');
		await expect(toggle).toBeFocused();

		// Tab no último volta ao primeiro focusable (brand).
		await page.keyboard.press('Tab');
		await expect(brand).toBeFocused();

		// Shift+Tab no primeiro volta ao último (toggle).
		await page.keyboard.press('Shift+Tab');
		await expect(toggle).toBeFocused();

		// Escape fecha e devolve/restaura foco no toggle.
		await page.keyboard.press('Escape');
		await expect(toggle).toHaveAttribute('aria-expanded', 'false');
		await expect(toggle).toBeFocused();
	});
});

test('carrossel pode ser pausado', async ({ page }) => {
	await page.goto('/');
	const pause = page.getByRole('button', {
		name: /Pausar reprodução automática/,
	});
	await pause.scrollIntoViewIfNeeded();
	await pause.click();
	await expect(page.getByRole('button', { name: /Retomar reprodução automática/ })).toBeVisible();
});

test('carrossel mantém 18 cards: 6 slides reais + 12 clones ocultos', async ({ page }) => {
	await page.goto('/');
	const cards = page.locator('.testimonial__card');
	await expect(cards).toHaveCount(18);
	await expect(page.locator('.testimonial__card[aria-hidden="true"]')).toHaveCount(12);
	await expect(page.locator('.testimonial__card[role="group"]')).toHaveCount(6);
});

test.describe('reduced motion', () => {
	test.use({ reducedMotion: 'reduce' });

	test('desativa animação do carrossel e esconde o botão de pausa', async ({ page }) => {
		await page.goto('/');

		const carousel = page.locator('#testimonials-carousel');
		await expect(carousel).toHaveClass(/testimonials__carousel--reduced/);

		const card = page.locator('.testimonial__card').first();
		await expect(card).toHaveCSS('scroll-snap-align', 'none');
		await expect(card).toHaveCSS('transition-duration', '0s');

		await expect(page.getByRole('button', { name: /Pausar reprodução automática/ })).toBeHidden();
	});
});

test('404 renderiza a página de erro', async ({ page }) => {
	const response = await page.goto('/rota-que-nao-existe');
	expect(response?.status()).toBe(404);
	await expect(page.getByRole('heading', { name: 'Página não encontrada' })).toBeVisible();
});
