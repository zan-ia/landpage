<script lang="ts">
	import testimonials from '$lib/data/testimonials.json';
	import TestimonialCard from '$lib/components/TestimonialCard.svelte';
	import type { Testimonial } from '$lib/components/TestimonialCard.svelte';
	import TestimonialsControls from '$lib/components/TestimonialsControls.svelte';
	import { CarouselController } from '$lib/utils/carousel.svelte';

	const typed = testimonials as Testimonial[];
	const carousel = new CarouselController({ items: typed });
</script>

{#if !testimonials || testimonials.length === 0}
	<!-- Empty guard clause: renderiza fallback silencioso -->
{:else}
	<section
		class="testimonials"
		aria-label="Depoimentos de parceiros"
		aria-roledescription="carrossel"
		bind:this={carousel.sectionEl}
		onmouseenter={carousel.handleSectionEnter}
		onmouseleave={carousel.handleSectionLeave}
		onfocusin={carousel.handleSectionFocusIn}
		onfocusout={carousel.handleSectionFocusOut}
		ontouchstart={carousel.handleSectionTouchStart}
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
					class:testimonials__carousel--reduced={carousel.prefersReducedMotion}
					class:testimonials__carousel--no-snap={carousel.noSnap}
					id="testimonials-carousel"
					role="group"
					aria-label="Depoimentos"
					tabindex="0"
					bind:this={carousel.el}
					onpointerdown={carousel.handlePointerDown}
					onpointermove={carousel.handlePointerMove}
					onpointerup={carousel.handlePointerUp}
					onpointerleave={carousel.handlePointerLeave}
					onpointercancel={carousel.handlePointerCancel}
					onscroll={carousel.handleScroll}
					onkeydown={carousel.handleKeydown}
				>
					{#each carousel.tripleBlock as t, idx}
						{@const idxInBlock = idx % carousel.blockLen}
						{@const isClone = idx < carousel.blockLen || idx >= 2 * carousel.blockLen}
						<TestimonialCard
							testimonial={t}
							index={idxInBlock % carousel.total}
							total={carousel.total}
							{isClone}
							reduced={carousel.prefersReducedMotion}
						/>
					{/each}
				</div>

				<!-- Fade right gradient -->
				<div class="testimonials__fade testimonials__fade--right" aria-hidden="true"></div>
			</div>

			<!-- Região aria-live + controles (dots + pausar/retomar) -->
			<TestimonialsControls
				total={carousel.total}
				realIndex={carousel.realIndex}
				autoPlayActive={carousel.autoPlayActive}
				userPaused={carousel.userPaused}
				liveMessage={carousel.liveMessage}
				isMounted={carousel.isMounted}
				onSelect={(i) => carousel.goToReal(i, true, true)}
				onTogglePause={() => carousel.toggleUserPaused()}
			/>
		</div>
	</section>
{/if}

<style>
	.testimonials {
		padding: var(--section-padding) var(--content-gutter);
	}

	@media (min-width: 768px) {
		.testimonials {
			padding: var(--section-padding-desktop) var(--content-gutter-desktop);
		}
	}

	.testimonials__inner {
		max-width: var(--spacing-container-max);
		margin: 0 auto;
	}

	.testimonials__header {
		text-align: center;
		margin-bottom: var(--section-header-gap);
		display: flex;
		flex-direction: column;
		gap: 16px;
	}

	@media (min-width: 768px) {
		.testimonials__header {
			margin-bottom: var(--section-header-gap-desktop);
		}
	}

	.testimonials__title {
		font-family: var(--font-display);
		font-size: var(--font-size-headline-lg-mobile);
		color: var(--color-on-surface);
	}

	@media (min-width: 768px) {
		.testimonials__title {
			font-size: var(--font-size-headline-lg);
		}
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

	/* ── prefers-reduced-motion ── */
	@media (prefers-reduced-motion: reduce) {
		.testimonials__carousel {
			scroll-behavior: auto;
		}
	}
</style>
