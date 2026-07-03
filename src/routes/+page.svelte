<script lang="ts">
	import Hero from '$lib/components/Hero.svelte';
	import Authority from '$lib/components/Authority.svelte';
	import Solutions from '$lib/components/Solutions.svelte';
	import Differential from '$lib/components/Differential.svelte';
	import Testimonials from '$lib/components/Testimonials.svelte';
	import CTA from '$lib/components/CTA.svelte';
	import ScrollAnimation from '$lib/components/ScrollAnimation.svelte';
</script>

<ScrollAnimation><Hero /></ScrollAnimation>
<ScrollAnimation>
	<section class="pillars" aria-label="Nossos pilares">
		<div class="pillars__inner">
			<div class="pillars__item">
				<div class="pillars__icon-wrapper">
					<span class="material-symbols-outlined pillars__icon" aria-hidden="true">memory</span>
				</div>
				<h3 class="pillars__title">Tecnologia</h3>
				<p class="pillars__text">Sistemas de IA que automatizam processos e escalam resultados com precisão.</p>
			</div>
			<div class="pillars__item">
				<div class="pillars__icon-wrapper">
					<span class="material-symbols-outlined pillars__icon" aria-hidden="true">auto_stories</span>
				</div>
				<h3 class="pillars__title">Conteúdo</h3>
				<p class="pillars__text">E-books, podcasts e vídeos que constroem autoridade e engajam seu público.</p>
			</div>
			<div class="pillars__item">
				<div class="pillars__icon-wrapper">
					<span class="material-symbols-outlined pillars__icon" aria-hidden="true">group</span>
				</div>
				<h3 class="pillars__title">Pessoas</h3>
				<p class="pillars__text">Veteranos da indústria unindo décadas de experiência à agilidade da IA.</p>
			</div>
		</div>
	</section>
</ScrollAnimation>
<ScrollAnimation><Authority /></ScrollAnimation>
<ScrollAnimation><Solutions /></ScrollAnimation>
<ScrollAnimation><Testimonials /></ScrollAnimation>
<ScrollAnimation><Differential /></ScrollAnimation>
<ScrollAnimation><CTA /></ScrollAnimation>

<style>
	/* ── Pillars Section ── */
	.pillars {
		padding: 64px var(--spacing-margin-mobile);
		background: linear-gradient(
			135deg,
			rgba(0, 224, 255, 0.06) 0%,
			transparent 50%,
			rgba(186, 242, 255, 0.03) 100%
		);
	}

	.pillars__inner {
		max-width: var(--spacing-container-max);
		margin: 0 auto;
		display: grid;
		grid-template-columns: 1fr;
		gap: 32px;
		text-align: center;
	}

	.pillars__item {
		display: flex;
		flex-direction: column;
		align-items: center;
		gap: 16px;
		padding: 32px 24px;
		border-radius: var(--radius-lg);
		border: 1px solid rgba(186, 242, 255, 0.08);
		background: rgba(12, 19, 36, 0.5);
		transition: border-color 0.3s, transform 0.3s;
	}

	.pillars__item:hover {
		border-color: rgba(186, 242, 255, 0.25);
		transform: translateY(-4px);
	}

	.pillars__icon-wrapper {
		width: 72px;
		height: 72px;
		border-radius: var(--radius-md);
		background: rgba(0, 224, 255, 0.1);
		display: flex;
		align-items: center;
		justify-content: center;
	}

	.pillars__icon {
		font-size: 40px;
		color: var(--color-primary-container);
		font-variation-settings: 'FILL' 1;
	}

	.pillars__title {
		font-family: var(--font-display);
		font-size: var(--font-size-headline-md);
		font-weight: var(--font-weight-headline-md);
		color: var(--color-on-surface);
	}

	.pillars__text {
		font-family: var(--font-body);
		font-size: var(--font-size-body-md);
		color: var(--color-on-surface-variant);
		line-height: var(--line-height-body-md);
		max-width: 20rem;
	}

	@media (min-width: 768px) {
		.pillars {
			padding: 96px var(--spacing-margin-desktop);
		}

		.pillars__inner {
			grid-template-columns: repeat(3, 1fr);
		}
	}
</style>
