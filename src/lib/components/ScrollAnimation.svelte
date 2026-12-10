<script lang="ts">
	let { children } = $props();

	let el = $state<HTMLElement>();
	let isArmed = $state(false);
	let isVisible = $state(false);
	let prefersReducedMotion = $state(false);

	$effect(() => {
		const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
		prefersReducedMotion = mq.matches;
		const handler = () => (prefersReducedMotion = mq.matches);
		mq.addEventListener('change', handler);
		return () => mq.removeEventListener('change', handler);
	});

	$effect(() => {
		// Lê o matchMedia diretamente também: garante que nenhum bloco seja
		// armado antes do primeiro effect de reduced motion rodar.
		if (
			!el ||
			prefersReducedMotion ||
			window.matchMedia('(prefers-reduced-motion: reduce)').matches
		) {
			isArmed = false;
			return;
		}

		// Sem IntersectionObserver: o conteúdo continua visível e sem animação.
		if (typeof IntersectionObserver === 'undefined') {
			isVisible = true;
			return;
		}

		// Deep link para um alvo dentro deste bloco (ex.: /#solucoes): não armar.
		// O translateY(20px) do fade-in-up entra no rect usado pelo scrollIntoView()
		// do SvelteKit; após o reveal o alvo sobe ~20px e a âncora pousa acima do
		// scroll-margin de 88px. Sem armar, o rect fica estável e a âncora pousa em 88px.
		if (el.querySelector(':target')) {
			isVisible = true;
			return;
		}

		// Só arma o que está inteiramente fora da viewport. Armar um bloco
		// já visível faria o conteúdo piscar (visível -> opacity 0 -> fade).
		const rect = el.getBoundingClientRect();
		const intersectsViewport = rect.top < window.innerHeight && rect.bottom > 0;

		if (intersectsViewport) {
			isVisible = true;
			return;
		}

		isArmed = true;

		// threshold 0.1; para blocos mais altos que a viewport, usa metade da
		// fração máxima visível, garantindo um alvo alcançável com folga.
		const threshold = Math.min(0.1, (window.innerHeight / Math.max(rect.height, 1)) * 0.5);

		let observer: IntersectionObserver | undefined;
		let fallback: number | undefined;
		let receivedCallback = false;

		try {
			observer = new IntersectionObserver(
				(entries, obs) => {
					receivedCallback = true;

					if (fallback !== undefined) {
						window.clearTimeout(fallback);
						fallback = undefined;
					}

					if (entries.some((entry) => entry.isIntersecting)) {
						isVisible = true;
						obs.disconnect();
					}
				},
				{ threshold },
			);

			// Se o observer não entregar nem o callback inicial em 1 s,
			// revela o conteúdo sem animação em vez de deixá-lo escondido.
			fallback = window.setTimeout(() => {
				if (receivedCallback) return;
				isArmed = false;
				isVisible = true;
				observer?.disconnect();
			}, 1000);

			observer.observe(el);
		} catch {
			if (fallback !== undefined) window.clearTimeout(fallback);
			isArmed = false;
			isVisible = true;
			return;
		}

		return () => {
			if (fallback !== undefined) window.clearTimeout(fallback);
			observer?.disconnect();
		};
	});
</script>

<div
	bind:this={el}
	class="scroll-animation"
	class:scroll-animation--armed={isArmed && !prefersReducedMotion}
	class:scroll-animation--visible={isVisible}
	class:scroll-animation--reduced={prefersReducedMotion}
>
	{@render children()}
</div>

<style>
	/* Base: visível no SSR, sem JS e antes da hidratação. */
	.scroll-animation {
		opacity: 1;
	}

	/* Aplicada somente via JS, em blocos ainda fora da viewport. */
	.scroll-animation--armed {
		animation: fade-in-up 0.6s ease-out both;
		animation-play-state: paused;
	}

	.scroll-animation--visible {
		animation-play-state: running;
	}

	.scroll-animation--reduced {
		animation: none;
	}

	@media (prefers-reduced-motion: reduce) {
		.scroll-animation--armed {
			animation: none;
		}
	}

	/* Seções ainda não vistas não podem sair em branco no print. */
	@media print {
		.scroll-animation--armed {
			animation: none;
		}
	}
</style>
