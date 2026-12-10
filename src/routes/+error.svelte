<script lang="ts">
	import { base } from '$app/paths';
	import { page } from '$app/state';
	import site from '$lib/data/site.json';

	const whatsappUrl = `https://wa.me/${site.whatsapp.phone}?text=${encodeURIComponent(site.whatsapp.message)}`;

	const isNotFound = $derived(page.status === 404);
</script>

<svelte:head>
	<title>{isNotFound ? 'Página não encontrada' : 'Erro'} | ZAN.IA</title>
	<meta name="robots" content="noindex" />
</svelte:head>

<section class="error-page" aria-labelledby="error-title">
	<div class="error-page__card glass-panel">
		<span class="material-symbols-outlined error-page__icon" aria-hidden="true">search_off</span>
		<p class="error-page__code">{page.status}</p>
		<h1 id="error-title" class="error-page__title">
			{isNotFound ? 'Página não encontrada' : 'Algo deu errado'}
		</h1>
		<p class="error-page__text">
			{isNotFound
				? 'O endereço acessado não existe ou foi movido. Verifique o link ou volte ao início.'
				: 'Não foi possível carregar esta página. Tente novamente ou volte ao início.'}
		</p>
		<div class="error-page__actions">
			<a class="error-page__cta error-page__cta--primary" href="{base}/">Voltar ao início</a>
			<a
				class="error-page__cta error-page__cta--secondary"
				href={whatsappUrl}
				target="_blank"
				rel="noopener noreferrer"
			>
				Falar com especialista
			</a>
		</div>
	</div>
</section>

<style>
	.error-page {
		min-height: 60vh;
		display: flex;
		align-items: center;
		justify-content: center;
		padding: 120px var(--spacing-margin-mobile) 80px;
	}

	.error-page__card {
		max-width: 36rem;
		width: 100%;
		padding: 48px 32px;
		border-radius: var(--radius-xl);
		border-top: 4px solid var(--color-primary-container);
		box-shadow: var(--shadow-glow-primary);
		display: flex;
		flex-direction: column;
		align-items: center;
		text-align: center;
		gap: 16px;
	}

	.error-page__icon {
		font-size: 48px;
		color: var(--color-primary);
	}

	.error-page__code {
		font-family: var(--font-code);
		font-size: var(--font-size-label-sm);
		letter-spacing: var(--letter-spacing-label-sm);
		color: var(--color-on-surface-variant);
	}

	.error-page__title {
		font-family: var(--font-display);
		font-size: var(--font-size-headline-lg-mobile);
		font-weight: var(--font-weight-display-lg);
		color: var(--color-on-surface);
		line-height: var(--line-height-headline-lg);
	}

	.error-page__text {
		font-family: var(--font-body);
		font-size: var(--font-size-body-md);
		color: var(--color-on-surface-variant);
		line-height: var(--line-height-body-md);
	}

	.error-page__actions {
		display: flex;
		flex-wrap: wrap;
		justify-content: center;
		gap: 12px;
		margin-top: 8px;
	}

	.error-page__cta {
		display: inline-flex;
		align-items: center;
		gap: 8px;
		padding: 14px 28px;
		border-radius: var(--radius-sm);
		font-family: var(--font-display);
		font-size: var(--font-size-body-md);
		font-weight: var(--font-weight-semibold);
		text-decoration: none;
		transition: transform 0.2s, box-shadow 0.3s;
	}

	.error-page__cta:hover {
		transform: translateY(-2px);
	}

	.error-page__cta--primary {
		background: var(--color-primary-container);
		color: var(--color-on-primary-container);
		box-shadow: var(--shadow-glow-primary);
	}

	.error-page__cta--primary:hover {
		box-shadow: var(--shadow-glow-primary-hover);
	}

	.error-page__cta--secondary {
		border: 1px solid var(--color-outline-variant);
		color: var(--color-on-surface);
	}

	.error-page__cta--secondary:hover {
		border-color: var(--color-primary-container);
	}

	@media (min-width: 768px) {
		.error-page__title {
			font-size: var(--font-size-headline-lg);
		}
	}
</style>
