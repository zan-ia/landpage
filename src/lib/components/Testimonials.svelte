<script lang="ts">
	import { tick } from 'svelte';
	import testimonials from '$lib/data/testimonials.json';
	import { createIntersectionObserver } from '$lib/utils/intersection-observer';

	// ── Types ──
	interface Testimonial {
		stars: number;
		text: string;
		initials: string;
		name: string;
		role: string;
		company?: string;
	}

	const typed = testimonials as Testimonial[];
	const total = typed.length;

	// ── Reactive State ──
	let carouselEl = $state<HTMLElement>();
	let sectionEl = $state<HTMLElement>();
	let scrollLeft = $state(0);
	let cardsPerView = $state<number>(1);
	let step = $state<number>(0);
	let isHovering = $state(false);
	let prefersReducedMotion = $state(false);
	let isInViewport = $state(false);
	let isFocusWithin = $state(false);
	let isDocumentVisible = $state(true);
	let userPaused = $state(false);
	let liveMessage = $state('');
	// eslint-disable-next-line svelte/prefer-writable-derived -- flag de montagem para habilitar o controle visual; derivar não expressa o ciclo de vida.
	let isMounted = $state(false);
	let isDragging = $state(false);
	let noSnap = $state(false);

	// ── Derived: autoplay ativo ──
	// Centraliza todas as condições que mantêm o autoplay ligado.
	let autoPlayActive = $derived(
		isInViewport &&
			!isHovering &&
			!isFocusWithin &&
			isDocumentVisible &&
			!prefersReducedMotion &&
			!userPaused &&
			!isDragging,
	);

	// ── Non-reactive state ──
	let startX = 0;
	let scrollLeftStart = 0;
	let lastMoveX = 0;
	let lastMoveTime = 0;
	let isJumping = false;
	let autoPlayTimer: ReturnType<typeof setTimeout> | undefined;
	let scrollFrameId: number | undefined;
	let scrollLeftMax = 0;
	let jumpFallbackTimer: ReturnType<typeof setTimeout> | undefined;

	// ── Derived: displayBlock ──
	// Repete itens até largura ≥ (cardsPerView + 2) × cardWidth
	// Cap: displayBlock.length ≤ testimonials.length × 2
	let displayBlock = $derived.by(() => {
		if (!typed.length) return [];
		const needed = Math.max(1, Math.ceil((cardsPerView + 2) / total));
		const copies = Math.min(needed, 2);
		return Array.from({ length: copies }, () => typed).flat();
	});

	let blockLen = $derived(displayBlock.length);

	// ── Derived: tripleBlock ──
	let tripleBlock = $derived([...displayBlock, ...displayBlock, ...displayBlock]);

	// ── Derived: realIndex ──
	let realIndex = $derived.by(() => {
		if (!blockLen || !step) return 0;
		return (Math.round(scrollLeft / step) % blockLen) % total;
	});

	// ── prefers-reduced-motion ──
	function checkReducedMotion() {
		prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
	}

	$effect(() => {
		checkReducedMotion();
		const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
		const handler = () => checkReducedMotion();
		mq.addEventListener('change', handler);
		return () => mq.removeEventListener('change', handler);
	});

	// ── IntersectionObserver ──
	$effect(() => {
		if (!sectionEl) return;

		const observer = createIntersectionObserver(
			sectionEl,
			([entry]) => {
				isInViewport = entry.isIntersecting;
			},
			{ threshold: 0.2 },
		);

		// Fallback (#62): sem IO, assume visível. O autoplay continua sujeito a
		// hover/foco/aba visível/reduced motion/userPaused, então não vira loop solto.
		if (!observer) {
			isInViewport = true;
			return;
		}

		return () => observer.disconnect();
	});

	// ── Visibilidade da aba ──
	$effect(() => {
		const updateVisibility = () => {
			isDocumentVisible = document.visibilityState === 'visible';
		};
		updateVisibility();
		document.addEventListener('visibilitychange', updateVisibility);
		return () => document.removeEventListener('visibilitychange', updateVisibility);
	});

	// ── Single ResizeObserver no container do carrossel ──
	$effect(() => {
		if (!carouselEl) return;

		function updateMetrics() {
			if (!carouselEl) return;
			const containerWidth = carouselEl.clientWidth;
			const firstCard = carouselEl.querySelector('.testimonial__card') as HTMLElement | null;
			if (!firstCard) return;

			const cardWidth = firstCard.offsetWidth;
			// Fonte da verdade: `.testimonials__carousel { gap: var(--spacing-gutter) }`.
			// Fallback 24 = --spacing-gutter para navegadores que retornam "normal".
			const gap = parseFloat(getComputedStyle(carouselEl).columnGap) || 24;
			const newStep = cardWidth + gap;
			const availableWidth = containerWidth - 32; // padding: 16px each side
			const newCardsPerView = Math.max(1, Math.floor(availableWidth / newStep));

			if (newStep !== step || newCardsPerView !== cardsPerView) {
				const savedIndex = realIndex;
				step = newStep;
				cardsPerView = newCardsPerView;

				// Restore position after resize
				requestAnimationFrame(() => {
					if (!carouselEl) return;
					const target = blockLen * step + savedIndex * step;
					carouselEl.scrollTo({ left: target, behavior: 'instant' });
					scrollLeft = carouselEl.scrollLeft;
				});
			}
		}

		// Fallback (#62): RO ausente ou construtor que lança não pode derrubar o
		// effect. Mede uma vez e segue sem reavaliação em resize.
		if (typeof ResizeObserver === 'undefined') {
			updateMetrics();
			return;
		}

		let observer: ResizeObserver | undefined;

		try {
			observer = new ResizeObserver(updateMetrics);
			observer.observe(carouselEl);
		} catch {
			observer = undefined;
		}

		if (!observer) {
			updateMetrics();
			return;
		}

		// Initial measurement
		updateMetrics();
		return () => observer.disconnect();
	});

	// ── Initial scroll position (middle block start) ──
	let initDone = false;

	$effect(() => {
		if (!carouselEl || !step || !blockLen || initDone) return;

		tick().then(() => {
			if (!carouselEl) return;
			const target = blockLen * step;
			carouselEl.scrollTo({ left: target, behavior: 'instant' });
			scrollLeft = carouselEl.scrollLeft;
			initDone = true;
		});
	});

	// ── Anúncio apenas manual (aria-live) ──
	function announceSlide(index: number) {
		const t = typed[index];
		if (!t) return;
		liveMessage = `Depoimento ${index + 1} de ${total}: ${t.name}, ${t.role}`;
	}

	// ── Navegação ──
	function goToReal(index: number, smooth = true, manual = false) {
		if (!carouselEl || !blockLen) return;
		// Não rouba foco de elementos interativos
		const activeTag = document.activeElement?.tagName;
		if (activeTag === 'INPUT' || activeTag === 'TEXTAREA' || activeTag === 'SELECT') return;

		if (manual) announceSlide(index);

		const target = (blockLen + index) * step;
		isJumping = true;
		carouselEl.scrollTo({
			left: target,
			behavior: smooth && !prefersReducedMotion ? 'smooth' : 'instant',
		});
		scrollLeft = target;

		const releaseJump = () => {
			isJumping = false;
		};
		carouselEl.addEventListener('scrollend', releaseJump, { once: true });
		// Fallback timeout for browsers without scrollend support
		if (jumpFallbackTimer) clearTimeout(jumpFallbackTimer);
		jumpFallbackTimer = setTimeout(releaseJump, smooth ? 500 : 80);
	}

	/** Avança para o próximo depoimento real */
	function goNext() {
		const next = (realIndex + 1) % total;
		goToReal(next, true);
	}

	// ── Scroll handler com Boundary Detection (rAF throttle) ──
	function onCarouselScroll() {
		if (scrollFrameId !== undefined) return;
		scrollFrameId = requestAnimationFrame(processScroll);
	}

	function processScroll() {
		scrollFrameId = undefined;
		if (!carouselEl || isDragging || isJumping) return;

		const currentScroll = carouselEl.scrollLeft; // única leitura do frame
		scrollLeft = currentScroll;

		const blockWidth = blockLen * step;
		if (!blockWidth) return;

		// Block 1 → jump to block 2
		if (currentScroll < blockWidth) {
			isJumping = true;
			noSnap = true;
			const newScroll = currentScroll + blockWidth;
			carouselEl.scrollLeft = newScroll;
			scrollLeft = newScroll;

			const releaseJump = () => {
				isJumping = false;
				noSnap = false;
			};
			requestAnimationFrame(releaseJump);
			if (jumpFallbackTimer) clearTimeout(jumpFallbackTimer);
			jumpFallbackTimer = setTimeout(releaseJump, 80);
		}
		// Block 3 → jump to block 2
		else if (currentScroll >= 2 * blockWidth) {
			isJumping = true;
			noSnap = true;
			const newScroll = currentScroll - blockWidth;
			carouselEl.scrollLeft = newScroll;
			scrollLeft = newScroll;

			const releaseJump = () => {
				isJumping = false;
				noSnap = false;
			};
			requestAnimationFrame(releaseJump);
			if (jumpFallbackTimer) clearTimeout(jumpFallbackTimer);
			jumpFallbackTimer = setTimeout(releaseJump, 80);
		}
	}

	// ── Drag via Pointer Events ──
	function onPointerDown(e: PointerEvent) {
		if (!carouselEl || e.button !== 0) return;
		isDragging = true;
		startX = e.clientX;
		scrollLeftStart = carouselEl.scrollLeft;
		scrollLeftMax = carouselEl.scrollWidth - carouselEl.clientWidth;
		lastMoveX = e.clientX;
		lastMoveTime = performance.now();
		carouselEl.setPointerCapture(e.pointerId);
		carouselEl.style.cursor = 'grabbing';
		carouselEl.style.userSelect = 'none';
		stopAutoPlay();
	}

	function onPointerMove(e: PointerEvent) {
		if (!isDragging || !carouselEl) return;
		e.preventDefault();
		const dx = startX - e.clientX;
		const nextScroll = Math.min(Math.max(0, scrollLeftStart - dx), scrollLeftMax);
		carouselEl.scrollLeft = nextScroll;
		scrollLeft = nextScroll;
		lastMoveX = e.clientX;
		lastMoveTime = performance.now();
	}

	function finishDrag() {
		if (!isDragging || !carouselEl) return;
		isDragging = false;
		carouselEl.style.cursor = '';
		carouselEl.style.userSelect = '';

		// Calculate swipe velocity
		const dt = performance.now() - lastMoveTime;
		const velocity = dt > 0 && dt < 300 ? (lastMoveX - startX) / dt : 0;
		const absVelocity = Math.abs(velocity);

		const currentScroll = carouselEl.scrollLeft;
		let targetIdx = Math.round(currentScroll / step);

		// Momentum: skip extra cards on fast swipe
		if (absVelocity > 0.3) {
			const extraCards = Math.min(Math.floor(absVelocity * 8), total - 1);
			const direction = velocity > 0 ? 1 : -1;
			targetIdx += direction * extraCards;
		}

		// Normalize to middle block
		if (targetIdx < blockLen) {
			targetIdx += blockLen;
		} else if (targetIdx >= 2 * blockLen) {
			targetIdx -= blockLen;
		}

		// Anuncia o slide de destino (o texto é o destino, não o frame intermediário)
		const targetReal = (((targetIdx % blockLen) + blockLen) % blockLen) % total;
		announceSlide(targetReal);

		// Smooth scroll to target
		isJumping = true;
		noSnap = true;
		carouselEl.scrollTo({ left: targetIdx * step, behavior: 'smooth' });
		scrollLeft = targetIdx * step;

		const releaseJump = () => {
			isJumping = false;
			noSnap = false;
			carouselEl?.removeEventListener('scrollend', releaseJump);
		};
		carouselEl.addEventListener('scrollend', releaseJump, { once: true });
		if (jumpFallbackTimer) clearTimeout(jumpFallbackTimer);
		jumpFallbackTimer = setTimeout(releaseJump, 500);
	}

	function onPointerUp(_e: PointerEvent) {
		finishDrag();
	}

	function onPointerLeave(_e: PointerEvent) {
		if (isDragging) finishDrag();
	}

	function onPointerCancel(_e: PointerEvent) {
		if (isDragging) finishDrag();
	}

	// ── Keyboard Navigation ──
	function onKeyDown(e: KeyboardEvent) {
		if (!carouselEl) return;
		if (e.key !== 'ArrowLeft' && e.key !== 'ArrowRight') return;
		e.preventDefault();
		userPaused = true;
		stopAutoPlay();
		const delta = e.key === 'ArrowLeft' ? -1 : 1;
		goToReal((realIndex + delta + total) % total, true, true);
	}

	// ── Auto-play (setTimeout recursivo) ──
	const AUTOPLAY_INTERVAL = 4000;

	function startAutoPlay() {
		if (!autoPlayActive || prefersReducedMotion) return;
		stopAutoPlay();
		scheduleNext();
	}

	function scheduleNext() {
		autoPlayTimer = setTimeout(() => {
			autoPlayTimer = undefined;
			if (!autoPlayActive || prefersReducedMotion) return;
			goNext();
			scheduleNext();
		}, AUTOPLAY_INTERVAL);
	}

	function stopAutoPlay() {
		if (autoPlayTimer) {
			clearTimeout(autoPlayTimer);
			autoPlayTimer = undefined;
		}
	}

	function onSectionEnter() {
		isHovering = true;
		stopAutoPlay();
	}

	function onSectionLeave() {
		isHovering = false;
	}

	// ── Pausa por foco e toque ──
	function onSectionFocusIn(e: FocusEvent) {
		const target = e.target as Element | null;
		if (!target) return;
		isFocusWithin = !target.closest('.testimonials__autoplay');
	}

	function onSectionFocusOut(e: FocusEvent) {
		const next = e.relatedTarget as Node | null;
		if (!next || !sectionEl?.contains(next)) {
			isFocusWithin = false;
		}
	}

	function onSectionTouchStart(e: TouchEvent) {
		const target = e.target as Element | null;
		if (target?.closest('.testimonials__autoplay')) return;
		userPaused = true;
		stopAutoPlay();
	}

	// ── Botão Pausar/Retomar ──
	function toggleUserPaused() {
		userPaused = !userPaused;
		if (userPaused) stopAutoPlay();
	}

	// ── Lifecycle do autoplay ──
	$effect(() => {
		if (autoPlayActive) startAutoPlay();
		else stopAutoPlay();
	});

	// ── Marca montagem (habilita o botão Pausar/Retomar) ──
	$effect(() => {
		isMounted = true;
	});

	// ── Cleanup ──
	$effect(() => {
		return () => {
			stopAutoPlay();
			if (scrollFrameId !== undefined) cancelAnimationFrame(scrollFrameId);
			if (jumpFallbackTimer) clearTimeout(jumpFallbackTimer);
		};
	});
</script>

{#if !testimonials || testimonials.length === 0}
	<!-- Empty guard clause: renderiza fallback silencioso -->
{:else}
	<section
		class="testimonials"
		aria-label="Depoimentos de parceiros"
		aria-roledescription="carrossel"
		bind:this={sectionEl}
		onmouseenter={onSectionEnter}
		onmouseleave={onSectionLeave}
		onfocusin={onSectionFocusIn}
		onfocusout={onSectionFocusOut}
		ontouchstart={onSectionTouchStart}
	>
		<div class="testimonials__inner">
			<div class="testimonials__header">
				<h2 class="testimonials__title">O que nossos parceiros dizem</h2>
				<p class="testimonials__subtitle">
					Histórias de transformação digital impulsionadas por IA.
				</p>
			</div>

			<div class="testimonials__carousel-wrapper">
				<!-- Fade left gradient -->
				<div class="testimonials__fade testimonials__fade--left" aria-hidden="true"></div>

				<!-- svelte-ignore a11y_no_noninteractive_tabindex -->
				<!-- svelte-ignore a11y_no_noninteractive_element_interactions -->
				<div
					class="testimonials__carousel"
					class:testimonials__carousel--reduced={prefersReducedMotion}
					class:testimonials__carousel--no-snap={noSnap}
					id="testimonials-carousel"
					role="group"
					aria-label="Depoimentos"
					tabindex="0"
					bind:this={carouselEl}
					onpointerdown={onPointerDown}
					onpointermove={onPointerMove}
					onpointerup={onPointerUp}
					onpointerleave={onPointerLeave}
					onpointercancel={onPointerCancel}
					onscroll={onCarouselScroll}
					onkeydown={onKeyDown}
				>
					{#each tripleBlock as t, idx}
						{@const idxInBlock = idx % blockLen}
						{@const isBlock1 = idx < blockLen}
						{@const isBlock3 = idx >= 2 * blockLen}
						{@const isMiddle = !isBlock1 && !isBlock3}
						<div
							class="testimonial__card glass-panel"
							aria-hidden={isBlock1 || isBlock3}
							role={isMiddle ? 'group' : null}
							aria-roledescription={isMiddle ? 'slide' : null}
							aria-label={isMiddle ? `Depoimento ${(idxInBlock % total) + 1} de ${total}` : null}
						>
							<div class="testimonial__stars">
								{#each Array(t.stars) as _}
									<span class="material-symbols-outlined testimonial__star">star</span>
								{/each}
							</div>
							<p class="testimonial__text">{t.text}</p>
							<div class="testimonial__author">
								<div class="testimonial__avatar">{t.initials}</div>
								<div>
									<div class="testimonial__name">{t.name}</div>
									<div class="testimonial__role">{t.role}</div>
									{#if t.company}
										<div class="testimonial__company">{t.company}</div>
									{/if}
								</div>
							</div>
						</div>
					{/each}
				</div>

				<!-- Fade right gradient -->
				<div class="testimonials__fade testimonials__fade--right" aria-hidden="true"></div>
			</div>

			<!-- Região aria-live para screen readers -->
			<div class="testimonials__sr-only" aria-live="polite" aria-atomic="true">{liveMessage}</div>

			<!-- Controles: dots + pausar/retomar -->
			<div class="testimonials__controls">
				<div class="testimonials__dots">
					{#each typed as _, i}
						<button
							class="testimonials__dot"
							class:testimonials__dot--active={i === realIndex}
							class:testimonials__dot--pulsing={i === realIndex && autoPlayActive}
							onclick={() => goToReal(i, true, true)}
							aria-label={`Depoimento ${i + 1}`}
						></button>
					{/each}
				</div>

				<button
					type="button"
					class="testimonials__autoplay"
					class:testimonials__autoplay--ready={isMounted}
					onclick={toggleUserPaused}
					aria-controls="testimonials-carousel"
					aria-label={userPaused
						? 'Retomar reprodução automática dos depoimentos'
						: 'Pausar reprodução automática dos depoimentos'}
				>
					{userPaused ? 'Retomar' : 'Pausar'}
				</button>
			</div>
		</div>
	</section>
{/if}

<style>
	.testimonials {
		padding: 96px var(--spacing-margin-mobile);
	}

	.testimonials__inner {
		max-width: var(--spacing-container-max);
		margin: 0 auto;
	}

	.testimonials__header {
		text-align: center;
		margin-bottom: 64px;
		display: flex;
		flex-direction: column;
		gap: 16px;
	}

	.testimonials__title {
		font-family: var(--font-display);
		font-size: var(--font-size-headline-lg);
		color: var(--color-on-surface);
	}

	.testimonials__subtitle {
		font-family: var(--font-body);
		font-size: var(--font-size-body-md);
		color: var(--color-on-surface-variant);
	}

	/* ── Carousel Wrapper (para posicionar fade overlays) ── */
	.testimonials__carousel-wrapper {
		position: relative;
	}

	/* ── Fade gradients nas bordas (indicam scroll horizontal) ── */
	.testimonials__fade {
		position: absolute;
		top: 0;
		bottom: 32px; /* acompanha o padding-bottom do carousel */
		width: 48px;
		z-index: 2;
		pointer-events: none;
		transition: opacity 0.3s ease;
	}

	.testimonials__fade--left {
		left: 0;
		background: linear-gradient(to right, var(--color-background) 0%, transparent 100%);
	}

	.testimonials__fade--right {
		right: 0;
		background: linear-gradient(to left, var(--color-background) 0%, transparent 100%);
	}

	/* ── Carousel Container ── */
	.testimonials__carousel {
		display: flex;
		overflow-x: auto;
		scroll-behavior: auto; /* JS controla o smooth/instant, evita conflito */
		scroll-snap-type: x mandatory;
		gap: var(--spacing-gutter);
		padding: 0 var(--spacing-margin-mobile) 32px;
		-ms-overflow-style: none;
		scrollbar-width: none;
		cursor: grab;
		touch-action: pan-x; /* permite scroll horizontal, previne vertical */
		-webkit-overflow-scrolling: touch;
		contain: layout style paint; /* isola layout recalculations */
	}

	.testimonials__carousel:active {
		cursor: grabbing;
	}

	.testimonials__carousel::-webkit-scrollbar {
		display: none;
	}

	/* ── No snap (during boundary jumps) ── */
	.testimonials__carousel--no-snap {
		scroll-snap-type: none;
	}

	/* ── Reduzido: sem scroll-snap, sem animação ── */
	.testimonials__carousel--reduced {
		scroll-snap-type: none;
		scroll-behavior: auto;
	}

	.testimonials__carousel--reduced .testimonial__card {
		scroll-snap-align: none;
		transition: none;
	}

	/* ── Card ── */
	.testimonial__card {
		display: flex;
		flex-direction: column;
		gap: 24px;
		padding: 32px;
		border-radius: var(--radius-lg);
		border: 1px solid var(--color-primary-a10);
		background: rgba(255, 255, 255, 0.03);
		/* 18 cards no carrossel: cada backdrop-filter cria uma camada de composição
		   durante o scroll. O fundo atrás do carrossel é uniforme (dark surface),
		   então o blur não agrega — o vidro é definido por borda + transparência. */
		backdrop-filter: none;
		-webkit-backdrop-filter: none;
		flex-shrink: 0;
		width: min(350px, 80vw);
		user-select: none;
		scroll-snap-align: start;
		scroll-snap-stop: always; /* evita pular múltiplos cards em scroll rápido */
		scroll-margin: 0 var(--spacing-margin-mobile); /* garante snap visível dentro do padding */
		transition:
			box-shadow 0.5s ease,
			transform 0.5s ease;
		contain: layout style paint; /* isola repaint do card */
	}

	.testimonial__card:hover {
		box-shadow: var(--shadow-glow-primary);
	}

	@media (min-width: 768px) {
		.testimonial__card {
			width: 450px;
		}
	}

	/* ── Stars ── */
	.testimonial__stars {
		display: flex;
		gap: 4px;
		color: var(--color-primary);
	}

	.testimonial__star {
		font-size: 20px;
		font-variation-settings: 'FILL' 1;
	}

	/* ── Text ── */
	.testimonial__text {
		font-family: var(--font-body);
		font-size: var(--font-size-body-md);
		color: var(--color-on-surface);
		opacity: 0.8;
		font-style: italic;
		line-height: var(--line-height-body-lg);
		white-space: normal;
	}

	/* ── Author ── */
	.testimonial__author {
		margin-top: auto;
		display: flex;
		align-items: center;
		gap: 16px;
	}

	.testimonial__avatar {
		width: 48px;
		height: 48px;
		border-radius: var(--radius-full);
		background: var(--color-primary-a20);
		display: flex;
		align-items: center;
		justify-content: center;
		color: var(--color-primary);
		font-weight: 700;
	}

	.testimonial__name {
		font-family: var(--font-display);
		font-size: var(--font-size-body-md);
		color: var(--color-on-surface);
	}

	.testimonial__role {
		font-family: var(--font-code);
		font-size: var(--font-size-label-sm);
		opacity: 0.6;
	}

	.testimonial__company {
		font-family: var(--font-body);
		font-size: var(--font-size-label-sm);
		color: var(--color-primary);
		opacity: 0.8;
		margin-top: 2px;
	}

	/* ── Controles (dots + pausar/retomar) ── */
	.testimonials__controls {
		display: flex;
		flex-wrap: wrap;
		align-items: center;
		justify-content: center;
		gap: var(--spacing-sm) var(--spacing-md);
		margin-top: var(--spacing-md);
	}

	.testimonials__dots {
		display: flex;
		justify-content: center;
		gap: 0; /* alvo 24×24 já fornece espaçamento; gap visual = 8px+8px internos */
		margin-top: 0;
	}

	.testimonials__autoplay {
		display: none;
		align-items: center;
		justify-content: center;
		min-height: 32px;
		padding: 6px 14px;
		border: 1px solid var(--color-outline-variant);
		border-radius: var(--radius-full);
		background: transparent;
		color: var(--color-on-surface-variant);
		font-family: var(--font-code);
		font-size: var(--font-size-label-sm);
		letter-spacing: var(--letter-spacing-label-sm);
		text-transform: uppercase;
		transition:
			border-color 0.2s,
			color 0.2s,
			background 0.2s;
	}

	.testimonials__autoplay--ready {
		display: inline-flex;
	}

	.testimonials__autoplay:hover {
		border-color: var(--color-primary);
		color: var(--color-primary);
		background: var(--color-primary-a06);
	}

	.testimonials__dot {
		position: relative;
		display: inline-flex;
		align-items: center;
		justify-content: center;
		width: 24px;
		height: 24px;
		border: none;
		padding: 0;
		border-radius: var(--radius-full);
		background: transparent;
		cursor: pointer;
		flex-shrink: 0;
	}

	.testimonials__dot::before {
		content: '';
		width: 8px;
		height: 8px;
		border-radius: var(--radius-full);
		background: var(--color-primary-a20);
		transition:
			background 0.3s,
			box-shadow 0.3s;
	}

	.testimonials__dot--active::before {
		background: var(--color-primary);
		box-shadow: 0 0 6px var(--color-primary-container);
	}

	/* ── Screen-reader only (aria-live region) ── */
	.testimonials__sr-only {
		position: absolute;
		width: 1px;
		height: 1px;
		padding: 0;
		margin: -1px;
		overflow: hidden;
		clip: rect(0, 0, 0, 0);
		white-space: nowrap;
		border: 0;
	}

	/* ── Auto-play pulse on active dot (composited: só opacity + transform) ── */
	.testimonials__dot--active.testimonials__dot--pulsing::before {
		animation: dot-pulse 2s ease-in-out infinite;
	}

	@keyframes dot-pulse {
		0%,
		100% {
			opacity: 0.6;
			transform: scale(1);
		}
		50% {
			opacity: 1;
			transform: scale(1.3);
		}
	}

	/* ── prefers-reduced-motion ── */
	@media (prefers-reduced-motion: reduce) {
		.testimonials__carousel {
			scroll-behavior: auto;
		}

		.testimonial__card {
			transition: none;
		}

		.testimonials__dot--active.testimonials__dot--pulsing::before {
			animation: none;
		}

		.testimonials__autoplay--ready {
			display: none;
		}
	}
</style>
