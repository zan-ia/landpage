<script lang="ts">
	import site from '$lib/data/site.json';
	import sistemas from '$lib/data/sistemas.json';
	import PageHero from '$lib/components/PageHero.svelte';
	import FeatureCard from '$lib/components/FeatureCard.svelte';
	import ProcessStep from '$lib/components/ProcessStep.svelte';
	import PageCTA from '$lib/components/PageCTA.svelte';
	import Seo from '$lib/components/Seo.svelte';
	import PhoneMockup from '$lib/components/PhoneMockup.svelte';
	import StatsStrip from '$lib/components/StatsStrip.svelte';
	import MissingCard from '$lib/components/MissingCard.svelte';
	import StackCard from '$lib/components/StackCard.svelte';
	import PreviewFeatures from '$lib/components/PreviewFeatures.svelte';
	import { getWhatsAppUrl } from '$lib/utils/whatsapp';

	const whatsappUrl = getWhatsAppUrl();
</script>

<Seo
	title="Sites & Landing Pages | ZAN.IA"
	description="Sites modernos e landing pages que colocam seu negócio no mapa. Presença digital para pequenos e médios negócios. Apareça no Google, Facebook e Instagram."
	path="/sistemas"
/>

<!-- ═══════════════════════════════════════════ -->
<!-- HERO                                        -->
<!-- ═══════════════════════════════════════════ -->
<PageHero
	badgeIcon={sistemas.hero.badgeIcon}
	badgeText={sistemas.hero.badgeText}
	title={sistemas.hero.title}
	highlight={sistemas.hero.highlight}
	subtitle={sistemas.hero.subtitle}
	primaryCtaLabel={sistemas.hero.primaryCta.label}
	primaryCtaHref={whatsappUrl}
	primaryCtaIcon={sistemas.hero.primaryCta.icon}
	bgGradient={sistemas.hero.bgGradient as 'center' | 'left' | 'right'}
/>

<!-- ═══════════════════════════════════════════ -->
<!-- HERO STATS STRIP                            -->
<!-- ═══════════════════════════════════════════ -->
<StatsStrip items={sistemas.stats.items} />

<!-- ═══════════════════════════════════════════ -->
<!-- POR QUE ESTAR ONLINE É URGENTE              -->
<!-- ═══════════════════════════════════════════ -->
<section class="page-section">
	<div class="page-section__inner">
		<div class="page-section__header">
			<h2 class="page-section__title">{sistemas.urgency.sectionTitle}</h2>
			{#if sistemas.urgency.sectionSubtitle}
				<p class="page-section__subtitle">{sistemas.urgency.sectionSubtitle}</p>
			{/if}
		</div>
		<div class="page-section__grid page-section__grid--2col">
			{#each sistemas.urgency.cards as card}
				<FeatureCard
					icon={card.icon}
					title={card.title}
					description={card.description}
					tags={card.tags ?? []}
				/>
			{/each}
		</div>
	</div>
</section>

<!-- ═══════════════════════════════════════════ -->
<!-- O QUE VOCÊ VAI RECEBER                     -->
<!-- ═══════════════════════════════════════════ -->
<section class="page-section page-section--alt">
	<div class="page-section__inner">
		<div class="page-section__header">
			<h2 class="page-section__title">{sistemas.preview.sectionTitle}</h2>
			{#if sistemas.preview.sectionSubtitle}
				<p class="page-section__subtitle">{sistemas.preview.sectionSubtitle}</p>
			{/if}
		</div>
		<div class="preview">
			<PhoneMockup />
			<PreviewFeatures items={sistemas.preview.items} />
		</div>
	</div>
</section>

<!-- ═══════════════════════════════════════════ -->
<!-- O QUE ESTÁ FALTANDO NA SUA PRESENÇA DIGITAL -->
<!-- ═══════════════════════════════════════════ -->
<section class="page-section">
	<div class="page-section__inner">
		<div class="page-section__header">
			<h2 class="page-section__title">{sistemas.missing.sectionTitle}</h2>
			{#if sistemas.missing.sectionSubtitle}
				<p class="page-section__subtitle">{sistemas.missing.sectionSubtitle}</p>
			{/if}
		</div>
		<div class="missing-grid">
			{#each sistemas.missing.items as item}
				<MissingCard icon={item.icon} problem={item.problem} />
			{/each}
		</div>
	</div>
</section>

<!-- ═══════════════════════════════════════════ -->
<!-- SOLUÇÕES PARA SUA PRESENÇA DIGITAL          -->
<!-- ═══════════════════════════════════════════ -->
<section class="page-section page-section--alt">
	<div class="page-section__inner">
		<div class="page-section__header">
			<h2 class="page-section__title">{sistemas.solutions.sectionTitle}</h2>
			{#if sistemas.solutions.sectionSubtitle}
				<p class="page-section__subtitle">{sistemas.solutions.sectionSubtitle}</p>
			{/if}
		</div>
		<div class="page-section__grid page-section__grid--3col">
			{#each sistemas.solutions.cards as card}
				<StackCard icon={card.icon} title={card.title} description={card.description} />
			{/each}
		</div>
	</div>
</section>

<!-- ═══════════════════════════════════════════ -->
<!-- COMO FUNCIONA                               -->
<!-- ═══════════════════════════════════════════ -->
<section class="page-section">
	<div class="page-section__inner">
		<div class="page-section__header">
			<h2 class="page-section__title">{sistemas.process.sectionTitle}</h2>
			{#if sistemas.process.sectionSubtitle}
				<p class="page-section__subtitle">{sistemas.process.sectionSubtitle}</p>
			{/if}
		</div>
		<div class="page-section__grid page-section__grid--4col">
			{#each sistemas.process.steps as step}
				<ProcessStep number={step.number} title={step.title} description={step.description} />
			{/each}
		</div>
	</div>
</section>

<!-- ═══════════════════════════════════════════ -->
<!-- CTA FINAL                                   -->
<!-- ═══════════════════════════════════════════ -->
<PageCTA
	title={sistemas.cta.title}
	text={sistemas.cta.text}
	buttonLabel={site.whatsapp.label}
	{whatsappUrl}
	buttonIcon={sistemas.cta.buttonIcon}
	responseTime={sistemas.cta.responseTime}
/>

<style>
	/* ── Shared Section Layout ── */
	.page-section {
		padding: var(--section-padding) var(--content-gutter);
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
		margin-bottom: var(--section-header-gap);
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

	/* ── Preview (phone mockup + featues) ── */
	.preview {
		display: grid;
		grid-template-columns: 1fr;
		gap: var(--spacing-2xl);
		align-items: center;
	}

	/* ── Missing (problems + solutions) ── */
	.missing-grid {
		display: grid;
		grid-template-columns: 1fr;
		gap: 20px;
	}

	/* ── Responsive: tablet breakpoint (768px) ── */
	@media (min-width: 768px) {
		.page-section {
			padding: var(--section-padding-desktop) var(--content-gutter-desktop);
		}

		.page-section__header {
			margin-bottom: var(--section-header-gap-desktop);
		}

		.page-section__title {
			font-size: var(--font-size-headline-lg);
		}

		.page-section__grid--2col {
			grid-template-columns: repeat(2, 1fr);
		}

		.page-section__grid--3col {
			grid-template-columns: repeat(2, 1fr);
		}

		.page-section__grid--4col {
			grid-template-columns: repeat(2, 1fr);
		}

		.missing-grid {
			grid-template-columns: repeat(2, 1fr);
		}
	}

	/* ── Responsive: desktop breakpoint (1024px) ── */
	@media (min-width: 1024px) {
		.page-section__grid--3col {
			grid-template-columns: repeat(3, 1fr);
		}

		.page-section__grid--4col {
			grid-template-columns: repeat(4, 1fr);
		}

		.missing-grid {
			grid-template-columns: repeat(3, 1fr);
		}

		.preview {
			grid-template-columns: 5fr 6fr;
			gap: var(--spacing-2xl);
		}
	}
</style>
