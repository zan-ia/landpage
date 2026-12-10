<script lang="ts">
	let {
		icon,
		title,
		description,
	}: {
		icon: string;
		title: string;
		description: string;
	} = $props();
</script>

<div class="stack-card glass-panel-light">
	<div class="stack-card__icon-wrapper">
		<span class="material-symbols-outlined stack-card__icon">{icon}</span>
	</div>
	<h3 class="stack-card__title">{title}</h3>
	<p class="stack-card__text">{description}</p>
</div>

<style>
	.stack-card {
		padding: 32px;
		border-radius: var(--radius-lg);
		display: flex;
		flex-direction: column;
		gap: 16px;
		text-align: center;
		transition:
			transform 0.3s,
			border-color 0.3s;
		border: 1px solid var(--color-primary-a08);
	}

	.stack-card:hover {
		transform: translateY(-4px);
		border-color: var(--color-primary-a30);
	}

	.stack-card__icon-wrapper {
		width: 64px;
		height: 64px;
		border-radius: var(--radius-md);
		background: var(--color-primary-container-a10);
		display: flex;
		align-items: center;
		justify-content: center;
		margin: 0 auto;
		color: var(--color-primary-container);
	}

	.stack-card__icon {
		font-size: 36px;
	}

	.stack-card__title {
		font-family: var(--font-display);
		font-size: var(--font-size-headline-md);
		font-weight: var(--font-weight-headline-md);
		color: var(--color-on-surface);
	}

	.stack-card__text {
		font-family: var(--font-body);
		font-size: var(--font-size-body-md);
		color: var(--color-on-surface-variant);
		line-height: var(--line-height-body-md);
	}
</style>
