<script lang="ts">
	import site from '$lib/data/site.json';
	import local from '$lib/data/local.json';
	import PageHero from '$lib/components/PageHero.svelte';
	import FeatureCard from '$lib/components/FeatureCard.svelte';
	import PageCTA from '$lib/components/PageCTA.svelte';

	const whatsappUrl = `https://wa.me/${site.whatsapp.phone}?text=${encodeURIComponent(site.whatsapp.message)}`;
</script>

<svelte:head>
	<title>Landing Page para Negócios Locais | ZAN.IA</title>
	<meta name="description" content="Site profissional para pequenos e médios negócios. Apareça no Google, conquiste credibilidade e pare de perder clientes. Design moderno, SEO local e WhatsApp integrado." />
</svelte:head>

<!-- ═══════════════════════════════════════════ -->
<!-- HERO                                        -->
<!-- ═══════════════════════════════════════════ -->
<PageHero
	badgeIcon={local.hero.badgeIcon}
	badgeText={local.hero.badgeText}
	title={local.hero.title}
	highlight={local.hero.highlight}
	subtitle={local.hero.subtitle}
	primaryCtaLabel={local.hero.primaryCta.label}
	primaryCtaHref={whatsappUrl}
	primaryCtaIcon={local.hero.primaryCta.icon}
	bgGradient="center"
/>

<!-- ═══════════════════════════════════════════ -->
<!-- POR QUE PRECISA DE UM SITE?                 -->
<!-- ═══════════════════════════════════════════ -->
<section class="page-section">
	<div class="page-section__inner">
		<div class="page-section__header">
			<h2 class="page-section__title">{local.urgency.sectionTitle}</h2>
			{#if local.urgency.sectionSubtitle}
				<p class="page-section__subtitle">{local.urgency.sectionSubtitle}</p>
			{/if}
		</div>
		<div class="page-section__grid page-section__grid--3col">
			{#each local.urgency.cards as card}
				<FeatureCard
					icon={card.icon}
					title={card.title}
					description={card.description}
					featured={card.featured ?? false}
				/>
			{/each}
		</div>
	</div>
</section>

<!-- ═══════════════════════════════════════════ -->
<!-- A SOLUÇÃO COMPLETA                          -->
<!-- ═══════════════════════════════════════════ -->
<section class="page-section page-section--alt">
	<div class="page-section__inner">
		<div class="page-section__header">
			<h2 class="page-section__title">{local.solution.sectionTitle}</h2>
			{#if local.solution.sectionSubtitle}
				<p class="page-section__subtitle">{local.solution.sectionSubtitle}</p>
			{/if}
		</div>
		<div class="page-section__grid page-section__grid--4col">
			{#each local.solution.cards as card}
				<div class="stack-card glass-panel-light">
					<div class="stack-card__icon-wrapper">
						<span class="material-symbols-outlined stack-card__icon" aria-hidden="true">{card.icon}</span>
					</div>
					<h3 class="stack-card__title">{card.title}</h3>
					<p class="stack-card__text">{card.description}</p>
				</div>
			{/each}
		</div>
	</div>
</section>

<!-- ═══════════════════════════════════════════ -->
<!-- PROCESSO SIMPLES                            -->
<!-- ═══════════════════════════════════════════ -->
<section class="page-section">
	<div class="page-section__inner">
		<div class="page-section__header">
			<h2 class="page-section__title">{local.process.sectionTitle}</h2>
			{#if local.process.sectionSubtitle}
				<p class="page-section__subtitle">{local.process.sectionSubtitle}</p>
			{/if}
		</div>
		<div class="process-highlights">
			{#each local.process.highlights as hl}
				<div class="process-highlights__item">
					<span class="material-symbols-outlined process-highlights__icon" aria-hidden="true">{hl.icon}</span>
					<span class="process-highlights__text">{hl.text}</span>
				</div>
			{/each}
		</div>
	</div>
</section>

<!-- ═══════════════════════════════════════════ -->
<!-- CTA FINAL                                   -->
<!-- ═══════════════════════════════════════════ -->
<PageCTA
	title={local.cta.title}
	text={local.cta.text}
	buttonLabel={local.cta.buttonLabel}
	whatsappUrl={whatsappUrl}
	buttonIcon={local.cta.buttonIcon}
	responseTime={local.cta.responseTime}
/>

<style>
	/* ── Shared Section Layout ── */
	.page-section {
		padding: 64px var(--spacing-margin-mobile);
	}

	.page-section--alt {
		background: linear-gradient(
			135deg,
			rgba(0, 224, 255, 0.05) 0%,
			rgba(186, 242, 255, 0.02) 50%,
			transparent 100%
		);
	}

	.page-section__inner {
		max-width: var(--spacing-container-max);
		margin: 0 auto;
	}

	.page-section__header {
		text-align: center;
		margin-bottom: 56px;
		display: flex;
		flex-direction: column;
		gap: 16px;
	}

	.page-section__title {
		font-family: var(--font-display);
		font-size: var(--font-size-headline-lg-mobile);
		font-weight: var(--font-weight-headline-lg);
		color: var(--color-on-surface);
		line-height: var(--line-height-headline-lg);
	}

	.page-section__subtitle {
		font-family: var(--font-body);
		font-size: var(--font-size-body-lg);
		color: var(--color-on-surface-variant);
		max-width: 40rem;
		margin: 0 auto;
		line-height: var(--line-height-body-lg);
	}

	.page-section__grid {
		display: grid;
		gap: 24px;
	}

	/* ── Stack Cards ── */
	.stack-card {
		padding: 32px;
		border-radius: var(--radius-lg);
		display: flex;
		flex-direction: column;
		gap: 16px;
		text-align: center;
		transition: transform 0.3s, border-color 0.3s;
		border: 1px solid rgba(186, 242, 255, 0.08);
	}

	.stack-card:hover {
		transform: translateY(-4px);
		border-color: rgba(186, 242, 255, 0.3);
	}

	.stack-card__icon-wrapper {
		width: 64px;
		height: 64px;
		border-radius: var(--radius-md);
		background: rgba(0, 224, 255, 0.1);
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

	/* ── Process Highlights ── */
	.process-highlights {
		display: flex;
		flex-wrap: wrap;
		justify-content: center;
		gap: 16px;
		max-width: 56rem;
		margin: 0 auto;
	}

	.process-highlights__item {
		display: flex;
		align-items: center;
		gap: 12px;
		padding: 16px 24px;
		background: rgba(0, 224, 255, 0.06);
		border: 1px solid rgba(186, 242, 255, 0.15);
		border-radius: var(--radius-md);
		transition: border-color 0.3s, background 0.3s;
	}

	.process-highlights__item:hover {
		background: rgba(0, 224, 255, 0.1);
		border-color: rgba(186, 242, 255, 0.3);
	}

	.process-highlights__icon {
		font-size: 28px;
		color: var(--color-terminal-green);
		font-variation-settings: 'FILL' 1;
		flex-shrink: 0;
	}

	.process-highlights__text {
		font-family: var(--font-body);
		font-size: var(--font-size-body-md);
		color: var(--color-on-surface);
		font-weight: var(--font-weight-medium);
		line-height: var(--line-height-body-md);
	}

	/* ── Responsive ── */
	@media (min-width: 768px) {
		.page-section {
			padding: 96px var(--spacing-margin-desktop);
		}

		.page-section__title {
			font-size: var(--font-size-headline-lg);
		}

		.page-section__grid--3col {
			grid-template-columns: repeat(3, 1fr);
		}

		.page-section__grid--4col {
			grid-template-columns: repeat(2, 1fr);
		}
	}

	@media (min-width: 1024px) {
		.page-section__grid--4col {
			grid-template-columns: repeat(4, 1fr);
		}
	}
</style>
