<script lang="ts">
	let {
		items,
	}: {
		items: { icon: string; value: string; label: string }[];
	} = $props();
</script>

<section class="stats-strip" aria-label="Estatísticas-chave">
	<div class="stats-strip__inner">
		{#each items as stat}
			<div class="stats-strip__item">
				<div class="stats-strip__icon-wrapper">
					<span class="material-symbols-outlined stats-strip__icon">{stat.icon}</span>
				</div>
				<div class="stats-strip__content">
					<div class="stats-strip__value">{stat.value}</div>
					<div class="stats-strip__label">{stat.label}</div>
				</div>
			</div>
		{/each}
	</div>
</section>

<style>
	.stats-strip {
		background: var(--color-surface-container);
		border-top: 1px solid var(--color-primary-a10);
		border-bottom: 1px solid var(--color-primary-a10);
		padding: 32px var(--spacing-margin-mobile);
	}

	.stats-strip__inner {
		max-width: var(--spacing-container-max);
		margin: 0 auto;
		display: grid;
		grid-template-columns: 1fr;
		gap: 24px;
		text-align: center;
	}

	.stats-strip__item {
		display: flex;
		flex-direction: column;
		align-items: center;
		gap: 12px;
	}

	.stats-strip__icon-wrapper {
		width: 48px;
		height: 48px;
		border-radius: var(--radius-md);
		background: var(--color-primary-container-a10);
		display: flex;
		align-items: center;
		justify-content: center;
	}

	.stats-strip__icon {
		font-size: 28px;
		color: var(--color-primary-container);
		font-variation-settings: 'FILL' 1;
	}

	.stats-strip__content {
		display: flex;
		flex-direction: column;
		gap: 4px;
	}

	.stats-strip__value {
		font-family: var(--font-display);
		font-size: var(--font-size-headline-md);
		font-weight: var(--font-weight-display-lg);
		color: var(--color-primary-container);
		line-height: 1;
	}

	.stats-strip__label {
		font-family: var(--font-body);
		font-size: var(--font-size-body-md);
		color: var(--color-on-surface-variant);
		line-height: var(--line-height-body-md);
	}

	@media (min-width: 768px) {
		.stats-strip {
			padding: 48px var(--spacing-margin-desktop);
		}

		.stats-strip__inner {
			grid-template-columns: repeat(3, 1fr);
			text-align: left;
		}

		.stats-strip__item {
			flex-direction: row;
			align-items: center;
			gap: 16px;
		}
	}
</style>
