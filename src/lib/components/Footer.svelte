<script lang="ts">
	import site from '$lib/data/site.json';
	import { base } from '$app/paths';

	/** Prefix internal paths with SvelteKit base path. */
	const resolveHref = (href: string) => (href.startsWith('/') ? base + href : href);
</script>

<footer class="footer">
	<div class="footer__inner">
		<div class="footer__brand">
			<div class="footer__logo">
				<span class="material-symbols-outlined footer__icon">memory</span>
				<span class="footer__title">ZAN.IA</span>
			</div>
			<p class="footer__copyright">{site.footer.copyright}</p>
		</div>
		<nav class="footer__nav">
			{#each site.footer.navItems as item}
				<a class="footer__link" href={resolveHref(item.ref)}>{item.label}</a>
			{/each}
			<a class="footer__link" href={resolveHref('/#contato')}>CONTATO</a>
		</nav>
	</div>
	<p class="footer__version">
		versão {site.site.version}
	</p>
</footer>

<style>
	.footer {
		width: 100%;
		padding: 48px var(--spacing-margin-mobile);
		border-top: 1px solid var(--color-outline-variant-a10);
	}

	@media (min-width: 768px) {
		.footer {
			padding: 48px var(--spacing-margin-desktop);
		}
	}

	@media (max-width: 767px) {
		.footer {
			padding-bottom: calc(48px + var(--fab-clearance) + env(safe-area-inset-bottom, 0px));
		}
	}

	.footer__inner {
		max-width: var(--spacing-container-max);
		margin: 0 auto;
		display: flex;
		flex-direction: column;
		align-items: center;
		gap: var(--spacing-base);
	}

	@media (min-width: 768px) {
		.footer__inner {
			flex-direction: row;
			justify-content: space-between;
			align-items: center;
		}
	}

	.footer__brand {
		display: flex;
		flex-direction: column;
		align-items: center;
		gap: 16px;
	}

	@media (min-width: 768px) {
		.footer__brand {
			align-items: flex-start;
		}
	}

	.footer__logo {
		display: flex;
		align-items: center;
		gap: 8px;
	}

	.footer__icon {
		color: var(--color-primary);
		font-size: 20px;
	}

	.footer__title {
		font-family: var(--font-display);
		font-size: var(--font-size-headline-md);
		color: var(--color-on-surface);
		letter-spacing: var(--letter-spacing-tighter);
	}

	.footer__copyright {
		font-family: var(--font-code);
		font-size: var(--font-size-label-sm);
		color: var(--color-on-surface-variant);
	}

	.footer__version {
		color: var(--color-on-surface-variant);
		margin-top: 16px;
		text-align: center;
		font-family: var(--font-code);
		font-size: var(--font-size-label-sm);
	}

	.footer__nav {
		display: flex;
		gap: 32px;
	}

	.footer__link {
		font-family: var(--font-code);
		font-size: var(--font-size-label-sm);
		color: var(--color-on-surface-variant);
		text-decoration: none;
		transition: color 0.2s;
	}

	.footer__link:hover {
		color: var(--color-primary);
		text-decoration: underline;
		text-underline-offset: 4px;
	}
</style>
