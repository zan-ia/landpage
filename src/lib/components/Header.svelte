<script lang="ts">
	import { afterNavigate } from '$app/navigation';
	import { createIntersectionObserver } from '$lib/utils/intersection-observer';
	import { resolveHref } from '$lib/utils/paths';
	import HeaderNav from '$lib/components/HeaderNav.svelte';

	let { menuOpen = $bindable(false) }: { menuOpen?: boolean } = $props();

	let scrolled = $state(false);
	let scrollSentinel = $state<HTMLElement>();
	let headerEl = $state<HTMLElement>();
	let navEl = $state<HTMLElement>();
	let toggleEl = $state<HTMLButtonElement>();

	const NAV_ID = 'primary-navigation';

	function closeMenu(restoreFocus = false) {
		if (!menuOpen) return;
		menuOpen = false;
		if (restoreFocus) toggleEl?.focus();
	}

	function getHeaderFocusables(): HTMLElement[] {
		if (!headerEl) return [];
		return Array.from(headerEl.querySelectorAll<HTMLElement>('a[href], button:not([disabled])'));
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
			{ threshold: 0 },
		);

		// Fallback (#62): sem IO o header permanece no estado inicial
		// (scrolled = false); o header fixo continua legível e navegável.
		if (!observer) return;

		return () => observer.disconnect();
	});
</script>

<svelte:window onkeydown={onKeydown} />

<div class="header__scroll-sentinel" bind:this={scrollSentinel} aria-hidden="true"></div>

<header class="header" class:header--scrolled={scrolled} bind:this={headerEl}>
	<div class="header__inner">
		<a href={resolveHref('/')} class="header__brand" onclick={() => closeMenu(false)}>
			<span class="material-symbols-outlined header__icon">memory</span>
			<span class="header__title">ZAN.IA</span>
		</a>
		<HeaderNav navId={NAV_ID} open={menuOpen} bind:navEl onNavigate={() => closeMenu(false)} />
		<button
			bind:this={toggleEl}
			class="header__menu-toggle"
			onclick={(e) => {
				e.stopPropagation();
				menuOpen = !menuOpen;
			}}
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
	<div class="header__overlay" aria-hidden="true" onclick={() => closeMenu(true)}></div>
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
		transition:
			background 0.3s,
			box-shadow 0.3s;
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
