<section class="differential">
	<div class="differential__header">
		<div class="differential__header-line"></div>
		<span class="differential__header-label">Diferencial</span>
	</div>
	<div class="differential__card glass-panel">
		<div class="differential__icon-wrapper">
			<span class="material-symbols-outlined differential__icon">verified_user</span>
		</div>
		<h2 class="differential__title">Alta Tecnologia não precisa ser cara.</h2>
		<p class="differential__text">
			Quebramos a barreira do preço. Democratizamos o acesso à Deep Tech com soluções ultra avançadas por valores extremamente acessíveis.
		</p>
		<div class="differential__tags">
			<span class="differential__tag">
				<span class="material-symbols-outlined differential__tag-icon">check_circle</span>
				CUSTO-BENEFÍCIO
			</span>
			<span class="differential__tag">
				<span class="material-symbols-outlined differential__tag-icon">check_circle</span>
				ARQUITETURA ESCALÁVEL
			</span>
			<span class="differential__tag">
				<span class="material-symbols-outlined differential__tag-icon">check_circle</span>
				ABORDAGEM AI-FIRST
			</span>
		</div>
	</div>
</section>

<style>
	.differential {
		position: relative;
		padding: 96px var(--spacing-margin-mobile);
		overflow: hidden;
		background: linear-gradient(
			135deg,
			rgba(0, 224, 255, 0.08) 0%,
			rgba(186, 242, 255, 0.03) 50%,
			transparent 100%
		);
	}

	.differential__header {
		display: flex;
		align-items: center;
		justify-content: center;
		gap: 12px;
		margin-bottom: 48px;
	}

	.differential__header-line {
		height: 4px;
		width: 32px;
		background: var(--color-primary);
		border-radius: var(--radius-full);
	}

	.differential__header-label {
		font-family: var(--font-code);
		font-size: var(--font-size-label-sm);
		color: var(--color-primary);
		text-transform: uppercase;
		letter-spacing: 0.3em;
	}

	.differential__header {
		display: flex;
		align-items: center;
		justify-content: center;
		gap: 12px;
		margin-bottom: 48px;
	}

	.differential__header-line {
		height: 4px;
		width: 32px;
		background: var(--color-primary);
		border-radius: var(--radius-full);
	}

	.differential__header-label {
		font-family: var(--font-code);
		font-size: var(--font-size-label-sm);
		color: var(--color-primary);
		text-transform: uppercase;
		letter-spacing: 0.3em;
	}

	.differential__card {
		position: relative;
		z-index: 10;
		max-width: 64rem;
		margin: 0 auto;
		text-align: center;
		padding: 48px;
		border-radius: var(--radius-xl);
		border: 1px solid rgba(186, 242, 255, 0.2);
		display: flex;
		flex-direction: column;
		align-items: center;
		gap: 24px;
		animation: fade-in-up 0.8s ease-out both;
	}

	@media (prefers-reduced-motion: reduce) {
		.differential__card {
			animation: none;
		}
	}

	.differential__icon-wrapper {
		margin-bottom: 24px;
	}

	.differential__icon {
		color: var(--color-primary);
		font-size: 64px;
		font-variation-settings: 'FILL' 1;
		filter: drop-shadow(0 0 20px rgba(0, 224, 255, 0.5));
	}

	.differential__title {
		font-family: var(--font-display);
		font-size: var(--font-size-headline-lg-mobile);
		color: var(--color-on-surface);
		line-height: var(--line-height-headline-lg);
	}

	@media (min-width: 768px) {
		.differential__title {
			font-size: var(--font-size-headline-lg);
		}
	}

	.differential__text {
		font-family: var(--font-body);
		font-size: var(--font-size-body-lg);
		color: var(--color-on-surface-variant);
		max-width: 42rem;
		margin: 0 auto;
		line-height: var(--line-height-body-lg);
		margin-bottom: 16px;
	}

	.differential__tags {
		display: flex;
		flex-wrap: wrap;
		justify-content: center;
		gap: 24px;
	}

	.differential__tag {
		display: flex;
		align-items: center;
		gap: 8px;
		color: var(--color-primary);
		font-family: var(--font-code);
		font-size: var(--font-size-code-md);
	}

	.differential__tag-icon {
		font-size: 20px;
	}
</style>
