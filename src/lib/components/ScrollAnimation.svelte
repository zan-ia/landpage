<script lang="ts">
	let { children } = $props();

	let el = $state<HTMLElement>();
	let isVisible = $state(false);
	let prefersReducedMotion = $state(false);

	$effect(() => {
		const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
		prefersReducedMotion = mq.matches;
		const handler = () => prefersReducedMotion = mq.matches;
		mq.addEventListener('change', handler);
		return () => mq.removeEventListener('change', handler);
	});

	$effect(() => {
		if (!el || prefersReducedMotion) return;
		const observer = new IntersectionObserver(
			([entry]) => {
				if (entry.isIntersecting) {
					isVisible = true;
					observer.disconnect();
				}
			},
			{ threshold: 0.1 }
		);
		observer.observe(el);
		return () => observer.disconnect();
	});
</script>

<div
	bind:this={el}
	class="scroll-animation"
	class:scroll-animation--visible={isVisible}
	class:scroll-animation--reduced={prefersReducedMotion}
>
	{@render children()}
</div>

<style>
	.scroll-animation {
		animation: fade-in-up 0.6s ease-out both;
		animation-play-state: paused;
	}

	.scroll-animation--visible {
		animation-play-state: running;
	}

	.scroll-animation--reduced {
		animation: none;
	}
</style>
