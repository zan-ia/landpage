<script lang="ts">
	let {
		total,
		realIndex,
		autoPlayActive,
		userPaused,
		liveMessage,
		isMounted,
		onSelect,
		onTogglePause,
	}: {
		total: number;
		realIndex: number;
		autoPlayActive: boolean;
		userPaused: boolean;
		liveMessage: string;
		isMounted: boolean;
		onSelect: (index: number) => void;
		onTogglePause: () => void;
	} = $props();
</script>

<!-- Região aria-live para screen readers -->
<div class="testimonials__sr-only" aria-live="polite" aria-atomic="true">{liveMessage}</div>

<!-- Controles: dots + pausar/retomar -->
<div class="testimonials__controls">
	<div class="testimonials__dots">
		{#each Array(total) as _, i}
			<button
				class="testimonials__dot"
				class:testimonials__dot--active={i === realIndex}
				class:testimonials__dot--pulsing={i === realIndex && autoPlayActive}
				onclick={() => onSelect(i)}
				aria-label={`Depoimento ${i + 1}`}
			></button>
		{/each}
	</div>

	<button
		type="button"
		class="testimonials__autoplay"
		class:testimonials__autoplay--ready={isMounted}
		onclick={onTogglePause}
		aria-controls="testimonials-carousel"
		aria-label={userPaused
			? 'Retomar reprodução automática dos depoimentos'
			: 'Pausar reprodução automática dos depoimentos'}
	>
		{userPaused ? 'Retomar' : 'Pausar'}
	</button>
</div>

<style>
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
		.testimonials__dot--active.testimonials__dot--pulsing::before {
			animation: none;
		}

		.testimonials__autoplay--ready {
			display: none;
		}
	}
</style>
