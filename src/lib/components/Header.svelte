<script lang="ts">
	import site from '$lib/data/site.json';
	import { base } from '$app/paths';
	import { page } from '$app/state';
	import { afterNavigate } from '$app/navigation';
	import { createIntersectionObserver } from '$lib/utils/intersection-observer';
	import { getWhatsAppUrl } from '$lib/utils/whatsapp';

	let { menuOpen = $bindable(false) }: { menuOpen?: boolean } = $props();

	let scrolled = $state(false);
	let scrollSentinel = $state<HTMLElement>();
	let headerEl = $state<HTMLElement>();
	let navEl = $state<HTMLElement>();
	let toggleEl = $state<HTMLButtonElement>();

	const NAV_ID = 'primary-navigation';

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

	function closeMenu(restoreFocus = false) {
		if (!menuOpen) return;
		menuOpen = false;
		if (restoreFocus) toggleEl?.focus();
	}

	function getHeaderFocusables(): HTMLElement[] {
		if (!headerEl) return [];
		return Array.from(
			headerEl.querySelectorAll<HTMLElement>('a[href], button:not([disabled])')
		);
	}

	function onKeydown(e: KeyboardEvent) {
		if (!menuOpen) return;

		if (e.key === 'Escape') {
			e.preventDefault();
			closeMenu(true); // foco volta ao toggle
			return;
		}

		if (e.key !== 'Tab') return;

		const focusables = getHeaderFocusables();
		if (focusables.length === 0) return;

		const first = focusables[0];
		const last = focusables[focusables.length - 1];
		const active = document.activeElement as HTMLElement | null;

		// Se o foco escapou (ou está no body), devolve para o primeiro elemento.
		if (!active || !headerEl?.contains(active)) {
			e.preventDefault();
			first.focus();
			return;
		}

		if (e.shiftKey && active === first) {
			e.preventDefault();
			last.focus();
		} else if (!e.shiftKey && active === last) {
			e.preventDefault();
			first.focus();
		}
	}

	// Close menu when clicking outside
	function onClickOutside(e: MouseEvent) {
		const target = e.target as HTMLElement;
		if (!target.closest('.header')) closeMenu(false);
	}

	// Foco inicial: primeiro link do nav quando o drawer abre.
	$effect(() => {
		if (!menuOpen || !navEl) return;
		const firstLink = navEl.querySelector<HTMLElement>('a[href]');
		firstLink?.focus();
	});

	// Ao cruzar para desktop, fecha o drawer e restaura o scroll lock.
	$effect(() => {
		const mq = window.matchMedia('(max-width: 767px)');
		const onChange = () => {
			if (!mq.matches) closeMenu(false);
		};
		mq.addEventListener('change', onChange);
		return () => mq.removeEventListener('change', onChange);
	});

	// Fecha em qualquer navegação (inclusive links do header e back/forward).
	afterNavigate(() => closeMenu(false));

	// Close menu on scroll
	$effect(() => {
		if (menuOpen) {
			const onScroll = () => closeMenu(false);
			window.addEventListener('scroll', onScroll, { once: true });
			return () => window.removeEventListener('scroll', onScroll);
		}
	});

	// Close menu on click outside
	$effect(() => {
		if (menuOpen) {
			document.addEventListener('click', onClickOutside);
			return () => document.removeEventListener('click', onClickOutside);
		}
	});

	// Prevent body scroll when menu is open
	$effect(() => {
		if (!menuOpen) return;
		const previous = document.body.style.overflow;
		document.body.style.overflow = 'hidden';
		return () => {
			document.body.style.overflow = previous;
		};
	});

	// Header "scrolled" via IntersectionObserver sentinel (equivale a scrollY > 20)
	$effect(() => {
		if (!scrollSentinel) return;

		const observer = createIntersectionObserver(
			scrollSentinel,
			([entry]) => {
				scrolled = !entry.isIntersecting;
			},
			{ threshold: 0 }
		);

		// Fallback (#62): sem IO o header permanece no estado inicial
		// (scrolled = false); o header fixo continua legível e navegável.
		if (!observer) return;

		return () => observer.disconnect();
	});

	/** Prefix internal paths with SvelteKit base path. */
	const resolveHref = (href: string) => href.startsWith('/') ? base + href : href;
</script>

<svelte:window onkeydown={onKeydown} />

<div class="header__scroll-sentinel" bind:this={scrollSentinel} aria-hidden="true"></div>

<header class="header" class:header--scrolled={scrolled} bind:this={headerEl}>
	<div class="header__inner">
		<a href={resolveHref('/')} class="header__brand" onclick={() => closeMenu(false)}>
			<span class="material-symbols-outlined header__icon">memory</span>
			<span class="header__title">ZAN.IA</span>
		</a>
		<nav
			id={NAV_ID}
			bind:this={navEl}
			class="header__nav"
			class:header__nav--open={menuOpen}
			aria-label="Navegação principal"
		>
			{#each site.header.navItems as item}
				{@const href = item.label === 'CONTATO' ? contactHref() : resolveHref(item.ref)}
				{@const isExternal = href.startsWith('https://')}
				<a
					href={href}
					class="header__link"
					class:header__link--active={isActive(item.ref)}
					aria-current={isActive(item.ref) ? 'page' : undefined}
					onclick={() => closeMenu(false)}
					{...isExternal ? { target: '_blank', rel: 'noopener noreferrer' } : {}}
				>
					{item.label}
				</a>
			{/each}
		</nav>
		<button
			bind:this={toggleEl}
			class="header__menu-toggle"
			onclick={(e) => { e.stopPropagation(); menuOpen = !menuOpen; }}
			aria-label={menuOpen ? 'Fechar menu' : 'Abrir menu'}
			aria-expanded={menuOpen}
			aria-controls={NAV_ID}
		>
			<span class="material-symbols-outlined header__menu-icon">
				{menuOpen ? 'close' : 'menu'}
			</span>
		</button>
	</div>
</header>

{#if menuOpen}
	<!-- svelte-ignore a11y_click_events_have_key_events a11y_no_static_element_interactions -->
	<div
		class="header__overlay"
		aria-hidden="true"
		onclick={() => closeMenu(true)}
	></div>
{/if}

<style>
	.header {
		position: fixed;
		top: 0;
		left: 50%;
		transform: translateX(-50%);
		width: 100%;
		max-width: var(--spacing-container-max);
		z-index: 50;
		padding: 16px var(--spacing-margin-mobile);
		min-height: var(--header-height);
		display: flex;
		justify-content: space-between;
		align-items: center;
		background: rgba(12, 19, 36, 0.8);
		backdrop-filter: blur(24px);
		-webkit-backdrop-filter: blur(24px);
		border-bottom: 1px solid var(--color-outline-variant-a15);
		transition: background 0.3s, box-shadow 0.3s;
	}

	.header--scrolled {
		background: rgba(12, 19, 36, 0.95);
		box-shadow: 0 1px 10px rgba(0, 0, 0, 0.3);
	}

	.header__scroll-sentinel {
		position: absolute;
		top: 0;
		left: 0;
		width: 1px;
		height: 21px; /* sai da viewport em scrollY > 20px */
		pointer-events: none;
	}

	@media (min-width: 768px) {
		.header {
			padding: 16px var(--spacing-margin-desktop);
		}
	}

	.header__inner {
		display: flex;
		justify-content: space-between;
		align-items: center;
		width: 100%;
	}

	.header__brand {
		display: flex;
		align-items: center;
		gap: 8px;
		text-decoration: none;
		z-index: 52;
	}

	.header__brand:hover {
		opacity: 0.8;
	}

	.header__icon {
		color: var(--color-primary);
		font-size: 24px;
	}

	.header__title {
		font-family: var(--font-display);
		font-size: var(--font-size-headline-md);
		font-weight: 700;
		letter-spacing: var(--letter-spacing-tighter);
		color: var(--color-primary);
	}

	/* ── Hamburger Toggle ── */
	.header__menu-toggle {
		display: none;
		background: none;
		border: none;
		cursor: pointer;
		padding: 8px;
		border-radius: var(--radius-sm);
		color: var(--color-on-surface);
		z-index: 52;
		transition: background 0.2s;
	}

	.header__menu-toggle:hover {
		background: var(--color-primary-container-a08);
	}

	.header__menu-icon {
		font-size: 24px;
	}

	@media (max-width: 767px) {
		.header__menu-toggle {
			display: flex;
			align-items: center;
			justify-content: center;
		}
	}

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
		transition: opacity 0.2s, background 0.2s;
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

	/* ── Overlay ── */
	.header__overlay {
		display: none;
	}

	@media (max-width: 767px) {
		.header__overlay {
			display: block;
			position: fixed;
			inset: 0;
			background: rgba(0, 0, 0, 0.5);
			z-index: 49;
			cursor: default;
		}
	}
</style>
