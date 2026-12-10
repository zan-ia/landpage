<script module lang="ts">
	export interface Testimonial {
		stars: number;
		text: string;
		initials: string;
		name: string;
		role: string;
		company?: string;
	}
</script>

<script lang="ts">
	let {
		testimonial,
		index,
		total,
		isClone = false,
		reduced = false,
	}: {
		testimonial: Testimonial;
		index: number;
		total: number;
		isClone?: boolean;
		reduced?: boolean;
	} = $props();
</script>

<div
	class="testimonial__card glass-panel"
	class:testimonial__card--reduced={reduced}
	aria-hidden={isClone}
	role={isClone ? null : 'group'}
	aria-roledescription={isClone ? null : 'slide'}
	aria-label={isClone ? null : `Depoimento ${index + 1} de ${total}`}
>
	<div class="testimonial__stars">
		{#each Array(testimonial.stars) as _}
			<span class="material-symbols-outlined testimonial__star">star</span>
		{/each}
	</div>
	<p class="testimonial__text">{testimonial.text}</p>
	<div class="testimonial__author">
		<div class="testimonial__avatar">{testimonial.initials}</div>
		<div>
			<div class="testimonial__name">{testimonial.name}</div>
			<div class="testimonial__role">{testimonial.role}</div>
			{#if testimonial.company}
				<div class="testimonial__company">{testimonial.company}</div>
			{/if}
		</div>
	</div>
</div>

<style>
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

	/* ── Reduzido: sem snap, sem transição (estado vindo do pai por prop) ── */
	.testimonial__card--reduced {
		scroll-snap-align: none;
		transition: none;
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

	/* ── prefers-reduced-motion ── */
	@media (prefers-reduced-motion: reduce) {
		.testimonial__card {
			transition: none;
		}
	}
</style>
