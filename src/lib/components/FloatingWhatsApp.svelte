<script lang="ts">
	import site from '$lib/data/site.json';
	import { createIntersectionObserver } from '$lib/utils/intersection-observer';

	let isVisible = $state(false);
	let prefersReducedMotion = $state(false);
	let visibilitySentinel = $state<HTMLElement>();
	let fabEl = $state<HTMLAnchorElement>();

	const whatsappUrl = `https://wa.me/${site.whatsapp.phone}?text=${encodeURIComponent(site.whatsapp.message)}`;

	$effect(() => {
		const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
		prefersReducedMotion = mq.matches;
		const handler = () => prefersReducedMotion = mq.matches;
		mq.addEventListener('change', handler);
		return () => mq.removeEventListener('change', handler);
	});

	// FAB visibility via sentinel (equivale a scrollY > 70% do viewport)
	$effect(() => {
		if (!visibilitySentinel) return;

		const observer = createIntersectionObserver(
			visibilitySentinel,
			([entry]) => {
				isVisible = !entry.isIntersecting;
			},
			{ threshold: 0 }
		);

		if (observer) return () => observer.disconnect();

		// Fallback (#62): mesma semântica do listener removido na #61.
		const updateVisibility = () => {
			isVisible = window.scrollY > window.innerHeight * 0.7;
		};

		updateVisibility(); // estado correto em reload com scroll restaurado
		window.addEventListener('scroll', updateVisibility, { passive: true });
		// IO reavalia quando a viewport muda de altura; resize mantém paridade no fallback.
		window.addEventListener('resize', updateVisibility, { passive: true });

		return () => {
			window.removeEventListener('scroll', updateVisibility);
			window.removeEventListener('resize', updateVisibility);
		};
	});

	// Se o FAB sumir enquanto está focado, devolve o foco ao fluxo normal
	$effect(() => {
		if (!isVisible && fabEl && document.activeElement === fabEl) {
			fabEl.blur();
		}
	});
</script>

<div class="floating-whatsapp__sentinel" bind:this={visibilitySentinel} aria-hidden="true"></div>

<a
	bind:this={fabEl}
	href={whatsappUrl}
	target="_blank"
	rel="noopener noreferrer"
	class="floating-whatsapp"
	class:floating-whatsapp--visible={isVisible}
	class:floating-whatsapp--reduced={prefersReducedMotion}
	aria-label="Falar com especialista no WhatsApp"
	aria-hidden={!isVisible}
	tabindex={isVisible ? 0 : -1}
>
	<span class="material-symbols-outlined">chat</span>
</a>

<style>
	.floating-whatsapp__sentinel {
		position: absolute;
		top: 70vh;
		top: 70dvh; /* acompanha a URL bar no mobile; 70vh é fallback */
		left: 0;
		width: 1px;
		height: 1px;
		pointer-events: none;
	}

	.floating-whatsapp {
		position: fixed;
		bottom: 24px; /* fallback */
		bottom: calc(24px + env(safe-area-inset-bottom, 0px));
		right: 24px;
		z-index: 50;
		width: 56px;
		height: 56px;
		border-radius: var(--radius-full);
		background: var(--color-whatsapp);
		color: var(--color-on-whatsapp);
		display: flex;
		align-items: center;
		justify-content: center;
		text-decoration: none;
		box-shadow: var(--shadow-whatsapp);
		opacity: 0;
		transform: scale(0.8);
		pointer-events: none;
		transition: opacity 0.3s ease, transform 0.3s ease, box-shadow 0.3s ease;
	}

	.floating-whatsapp--visible {
		opacity: 1;
		transform: scale(1);
		pointer-events: auto;
	}

	.floating-whatsapp:hover {
		transform: scale(1.1);
		box-shadow: 0 8px 24px rgba(30, 184, 86, 0.4);
	}

	.floating-whatsapp:active {
		transform: scale(0.95);
	}

	.floating-whatsapp--visible.floating-whatsapp--reduced {
		opacity: 1;
		transform: none;
		pointer-events: auto;
		transition: none;
	}

	.floating-whatsapp .material-symbols-outlined {
		font-size: 28px;
	}
</style>
