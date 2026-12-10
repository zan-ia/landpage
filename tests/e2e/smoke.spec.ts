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

test('404 renderiza a página de erro', async ({ page }) => {
	const response = await page.goto('/rota-que-nao-existe');
	expect(response?.status()).toBe(404);
	await expect(page.getByRole('heading', { name: 'Página não encontrada' })).toBeVisible();
});
