<script lang="ts">
	let {
		items,
	}: {
		items: { icon: string; title: string; description: string }[];
	} = $props();
</script>

<ul class="preview__features" role="list">
	{#each items as item}
		<li class="preview__feature">
			<span class="material-symbols-outlined preview__feature-icon">{item.icon}</span>
			<div class="preview__feature-body">
				<h3 class="preview__feature-title">{item.title}</h3>
				<p class="preview__feature-text">{item.description}</p>
			</div>
		</li>
	{/each}
</ul>

<style>
	.preview__features {
		list-style: none;
		padding: 0;
		margin: 0;
		display: grid;
		grid-template-columns: 1fr;
		gap: 16px;
	}

	.preview__feature {
		display: flex;
		gap: 16px;
		padding: 16px;
		background: rgba(186, 242, 255, 0.04);
		border: 1px solid var(--color-primary-a10);
		border-radius: var(--radius-md);
		transition:
			border-color 0.3s,
			background 0.3s;
	}

	.preview__feature:hover {
		border-color: var(--color-primary-a30);
		background: var(--color-primary-a08);
	}

	.preview__feature-icon {
		width: 40px;
		height: 40px;
		flex-shrink: 0;
		font-size: 32px;
		color: var(--color-primary-container);
		font-variation-settings: 'FILL' 1;
	}

	.preview__feature-body {
		display: flex;
		flex-direction: column;
		gap: 4px;
	}

	.preview__feature-title {
		font-family: var(--font-display);
		font-size: var(--font-size-body-lg);
		font-weight: var(--font-weight-semibold);
		color: var(--color-on-surface);
		line-height: 1.3;
	}

	.preview__feature-text {
		font-family: var(--font-body);
		font-size: var(--font-size-body-md);
		color: var(--color-on-surface-variant);
		line-height: var(--line-height-body-md);
	}

	@media (min-width: 768px) {
		.preview__features {
			grid-template-columns: repeat(2, 1fr);
		}
	}

	@media (min-width: 1024px) {
		.preview__features {
			grid-template-columns: 1fr 1fr;
		}
	}
</style>
