<script lang="ts">
	let { icon, problem }: { icon: string; problem: string } = $props();
</script>

<article class="missing-card">
	<div class="missing-card__icon-wrapper">
		<span class="material-symbols-outlined missing-card__icon">{icon}</span>
	</div>
	<div class="missing-card__body">
		<div class="missing-card__problem">
			<span class="missing-card__label missing-card__label--problem">Sinal de Alerta</span>
			<p>{problem}</p>
		</div>
	</div>
</article>

<style>
	.missing-card {
		display: flex;
		gap: 20px;
		padding: 24px;
		border-radius: var(--radius-lg);
		border: 1px solid var(--color-primary-a10);
		background: var(--color-surface-container);
		transition:
			border-color 0.3s,
			transform 0.3s;
	}

	.missing-card:hover {
		border-color: var(--color-primary-a30);
		transform: translateY(-2px);
	}

	.missing-card__icon-wrapper {
		width: 56px;
		height: 56px;
		border-radius: var(--radius-md);
		background: rgba(255, 189, 46, 0.12);
		display: flex;
		align-items: center;
		justify-content: center;
		flex-shrink: 0;
	}

	.missing-card__icon {
		font-size: 28px;
		color: var(--color-terminal-yellow);
		font-variation-settings: 'FILL' 1;
	}

	.missing-card__body {
		display: flex;
		flex-direction: column;
		gap: 12px;
		flex: 1;
	}

	.missing-card__label {
		display: inline-block;
		font-family: var(--font-code);
		font-size: var(--font-size-label-sm);
		text-transform: uppercase;
		letter-spacing: var(--letter-spacing-wide);
		padding: 2px 8px;
		border-radius: var(--radius-sm);
		margin-bottom: 4px;
	}

	.missing-card__label--problem {
		background: rgba(255, 189, 46, 0.15);
		color: var(--color-terminal-yellow);
	}

	.missing-card__problem p {
		font-family: var(--font-body);
		font-size: var(--font-size-body-md);
		color: var(--color-on-surface);
		line-height: var(--line-height-body-md);
	}
</style>
