<script lang="ts">
	import { base } from '$app/paths';
	import { getWhatsAppUrl } from '$lib/utils/whatsapp';

	const whatsappUrl = getWhatsAppUrl();
</script>

<section class="hero">
	<div class="hero__bg">
		<div class="hero__overlay"></div>
		<picture class="hero__picture">
			<source
				type="image/avif"
				srcset="{base}/assets/images/cover-480.avif 480w, {base}/assets/images/cover-768.avif 768w, {base}/assets/images/cover-1152.avif 1152w, {base}/assets/images/cover-1536.avif 1536w"
				sizes="100vw"
			/>
			<source
				type="image/webp"
				srcset="{base}/assets/images/cover-480.webp 480w, {base}/assets/images/cover-768.webp 768w, {base}/assets/images/cover-1152.webp 1152w, {base}/assets/images/cover-1536.webp 1536w"
				sizes="100vw"
			/>
			<img
				src="{base}/assets/images/cover-1536.webp"
				alt=""
				class="hero__image"
				width="1536"
				height="1024"
				loading="eager"
				fetchpriority="high"
				decoding="async"
			/>
		</picture>
	</div>
	<div class="hero__content">
		<div class="hero__badge">
			<span class="material-symbols-outlined hero__badge-icon">bolt</span>
			<span class="hero__badge-text">Revolução Deep Tech</span>
		</div>
		<h1 class="hero__title">
			Tecnologia de Ponta e Conteúdo de Elite. <br class="hide-mobile" />
			<span class="hero__highlight">Agora ao Seu Alcance.</span>
		</h1>
		<p class="hero__description">
			Unimos a experiência de veteranos da indústria à inovação da IA para criar sistemas,
			automações e mídias integradas com custo-benefício imbatível.
		</p>
		<div class="hero__cta-wrapper">
			<a class="hero__cta" href={whatsappUrl} target="_blank" rel="noopener noreferrer">
				Falar com Especialista
				<span class="material-symbols-outlined hero__cta-icon">chat</span>
			</a>
		</div>
	</div>
	<div class="hero__discovery" aria-hidden="true">
		<span class="hero__discovery-label">Descubra</span>
		<div class="hero__discovery-line"></div>
	</div>
</section>

<style>
	.hero {
		position: relative;
		min-height: 90vh;
		display: flex;
		flex-direction: column;
		align-items: center;
		justify-content: center;
		text-align: center;
		padding-left: var(--spacing-margin-mobile);
		padding-right: var(--spacing-margin-mobile);
		overflow: hidden;
	}

	.hero__bg {
		position: absolute;
		inset: 0;
		z-index: 0;
		opacity: 0.4;
	}

	.hero__overlay {
		position: absolute;
		inset: 0;
		background: linear-gradient(to bottom, var(--color-surface), transparent, var(--color-surface));
		z-index: 10;
	}

	.hero__picture {
		display: block;
		width: 100%;
		height: 100%;
	}

	.hero__image {
		display: block;
		width: 100%;
		height: 100%;
		object-fit: cover;
	}

	.hero__content {
		position: relative;
		z-index: 20;
		max-width: 56rem;
		margin: 0 auto;
		display: flex;
		flex-direction: column;
		gap: 24px;
	}

	.hero__badge {
		display: inline-flex;
		align-items: center;
		gap: 8px;
		padding: 4px 12px;
		border-radius: var(--radius-full);
		border: 1px solid var(--color-primary-a30);
		background: var(--color-primary-a10);
		color: var(--color-primary-fixed-dim);
		margin: 0 auto;
	}

	.hero__badge-icon {
		font-size: 14px;
		font-variation-settings: 'FILL' 1;
	}

	.hero__badge-text {
		font-family: var(--font-code);
		font-size: var(--font-size-label-sm);
		text-transform: uppercase;
		letter-spacing: var(--letter-spacing-wide);
	}

	.hero__title {
		font-family: var(--font-display);
		font-size: var(--font-size-headline-lg-mobile);
		font-weight: var(--font-weight-display-lg);
		color: var(--color-on-surface);
		line-height: var(--line-height-headline-lg);
	}

	@media (min-width: 768px) {
		.hero__title {
			font-size: var(--font-size-display-lg);
		}
	}

	.hero__highlight {
		color: var(--color-primary-container);
	}

	.hero__description {
		font-family: var(--font-body);
		font-size: var(--font-size-body-lg);
		color: var(--color-on-surface);
		opacity: 0.8;
		max-width: 42rem;
		margin: 0 auto;
		line-height: var(--line-height-body-lg);
	}

	.hero__cta-wrapper {
		padding-top: 32px;
	}

	.hero__cta {
		display: inline-flex;
		align-items: center;
		gap: 12px;
		background: var(--color-primary-container);
		color: var(--color-on-primary-container);
		font-family: var(--font-display);
		font-size: var(--font-size-headline-md);
		font-weight: 700;
		padding: 16px 32px;
		border-radius: var(--radius-md);
		box-shadow: var(--shadow-glow-primary);
		transition:
			box-shadow 0.3s,
			transform 0.15s;
	}

	.hero__cta:hover {
		box-shadow: var(--shadow-glow-primary-hover);
	}

	.hero__cta:active {
		transform: scale(0.95);
	}

	.hero__cta-icon {
		transition: transform 0.3s;
	}

	.hero__cta:hover .hero__cta-icon {
		transform: translateX(4px);
	}

	.hero__discovery {
		position: absolute;
		bottom: 32px;
		left: 50%;
		transform: translateX(-50%);
		display: flex;
		flex-direction: column;
		align-items: center;
		gap: 8px;
		opacity: 0.6;
		animation: discovery-bounce 2s ease-in-out infinite;
	}

	@media (max-width: 767px) {
		.hero__discovery {
			display: none;
		}
	}

	@keyframes discovery-bounce {
		0%,
		100% {
			transform: translateX(-50%) translateY(0);
		}
		50% {
			transform: translateX(-50%) translateY(4px);
		}
	}

	@media (prefers-reduced-motion: reduce) {
		.hero__discovery {
			animation: none;
		}
	}

	.hero__discovery-label {
		font-family: var(--font-code);
		font-size: var(--font-size-label-sm);
		text-transform: uppercase;
		letter-spacing: var(--letter-spacing-wider);
	}

	.hero__discovery-line {
		width: 1px;
		height: 48px;
		background: linear-gradient(to bottom, var(--color-primary), transparent);
	}
</style>
