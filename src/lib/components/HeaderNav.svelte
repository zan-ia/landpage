<script lang="ts">
	import site from '$lib/data/site.json';
	import { base } from '$app/paths';
	import { page } from '$app/state';
	import { getWhatsAppUrl } from '$lib/utils/whatsapp';
	import { resolveHref } from '$lib/utils/paths';

	let {
		navEl = $bindable(),
		open = false,
		navId = 'primary-navigation',
		onNavigate,
	}: {
		navEl?: HTMLElement;
		open?: boolean;
		navId?: string;
		onNavigate?: () => void;
	} = $props();

	/** Check if a nav item matches the current route */
	function isActive(itemRef: string): boolean {
		const current = page.url.pathname;
		// Home page: matches '/' or '/index.html'
		if (itemRef === '/') return current === base + '/' || current === base || current === '/';
		// Anchor links (/#contato) nunca são "page"
		if (itemRef.startsWith('/#')) return false;
		// Internal routes (/sistemas, /agentes, etc.)
		return current.startsWith(base + itemRef) || current === base + itemRef;
	}

	/** CONTATO link behavior: WhatsApp on internal pages, anchor on home */
	function contactHref(): string {
		const whatsapp = getWhatsAppUrl();
		return isActive('/') ? resolveHref('/#contato') : whatsapp;
	}

	function handleNavigate() {
		onNavigate?.();
	}
</script>

<nav
	id={navId}
	bind:this={navEl}
	class="header__nav"
	class:header__nav--open={open}
	aria-label="Navegação principal"
>
	{#each site.header.navItems as item}
		{@const href = item.label === 'CONTATO' ? contactHref() : resolveHref(item.ref)}
		{@const isExternal = href.startsWith('https://')}
		<a
			{href}
			class="header__link"
			class:header__link--active={isActive(item.ref)}
			aria-current={isActive(item.ref) ? 'page' : undefined}
			onclick={handleNavigate}
			{...isExternal ? { target: '_blank', rel: 'noopener noreferrer' } : {}}
		>
			{item.label}
		</a>
	{/each}
</nav>

<style>
	/* ── Navigation ── */
	.header__nav {
		display: flex;
		align-items: center;
		gap: 8px;
	}

	.header__link {
		font-family: var(--font-code);
		font-size: var(--font-size-label-sm);
		font-weight: 500;
		letter-spacing: var(--letter-spacing-label-sm);
		color: var(--color-on-surface);
		opacity: 0.6;
		padding: 8px 12px;
		border-radius: var(--radius-full);
		text-decoration: none;
		transition:
			opacity 0.2s,
			background 0.2s;
	}

	.header__link:hover {
		opacity: 1;
		background: var(--color-primary-container-a08);
	}

	.header__link--active {
		opacity: 1;
		color: var(--color-primary);
	}

	/* ── Mobile ── */
	@media (max-width: 767px) {
		.header__nav {
			position: fixed;
			top: 0;
			right: 0;
			max-width: 100%;
			min-width: fit-content;
			height: 100dvh;
			flex-direction: column;
			align-items: stretch;
			justify-content: flex-start;
			gap: 4px;
			padding: 96px 24px 32px;
			background: rgba(12, 19, 36, 0.98);
			backdrop-filter: blur(24px);
			-webkit-backdrop-filter: blur(24px);
			border-left: 1px solid var(--color-outline-variant-a15);
			transform: translateX(100%);
			visibility: hidden;
			transition:
				transform 0.3s cubic-bezier(0.4, 0, 0.2, 1),
				visibility 0s linear 0.3s;
			z-index: 51;
			overflow-y: auto;
		}

		.header__nav--open {
			visibility: visible;
			transform: translateX(0);
			transition:
				transform 0.3s cubic-bezier(0.4, 0, 0.2, 1),
				visibility 0s;
		}

		.header__link {
			font-size: var(--font-size-body-md);
			padding: 14px 16px;
			border-radius: var(--radius-md);
			width: 100%;
			white-space: nowrap;
		}

		.header__link:hover {
			background: var(--color-primary-container-a10);
		}
	}
</style>
