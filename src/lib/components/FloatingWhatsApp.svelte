<script lang="ts">
	import site from '$lib/data/site.json';

	let isVisible = $state(false);
	let prefersReducedMotion = $state(false);

	const whatsappUrl = `https://wa.me/${site.whatsapp.phone}?text=${encodeURIComponent(site.whatsapp.message)}`;

	$effect(() => {
		const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
		prefersReducedMotion = mq.matches;
		const handler = () => prefersReducedMotion = mq.matches;
		mq.addEventListener('change', handler);
		return () => mq.removeEventListener('change', handler);
	});

	$effect(() => {
		const handleScroll = () => {
			isVisible = window.scrollY > window.innerHeight * 0.7;
		};
		handleScroll();
		window.addEventListener('scroll', handleScroll, { passive: true });
		return () => window.removeEventListener('scroll', handleScroll);
	});
</script>

<!-- svelte-ignore a11y_invalid_attribute -->
<a
	href={whatsappUrl}
	target="_blank"
	rel="noopener noreferrer"
	class="floating-whatsapp"
	class:floating-whatsapp--visible={isVisible}
	class:floating-whatsapp--reduced={prefersReducedMotion}
	aria-label="Falar com especialista no WhatsApp"
>
	<span class="material-symbols-outlined">chat</span>
</a>

<style>
	.floating-whatsapp {
		position: fixed;
		bottom: 24px;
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
