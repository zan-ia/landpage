<script lang="ts">
	import site from '$lib/data/site.json';
	import sistemas from '$lib/data/sistemas.json';
	import PageHero from '$lib/components/PageHero.svelte';
	import FeatureCard from '$lib/components/FeatureCard.svelte';
	import ProcessStep from '$lib/components/ProcessStep.svelte';
	import PageCTA from '$lib/components/PageCTA.svelte';
	import Seo from '$lib/components/Seo.svelte';
	import PhoneMockup from '$lib/components/PhoneMockup.svelte';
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
<section class="stats-strip" aria-label="Estatísticas-chave">
	<div class="stats-strip__inner">
		{#each sistemas.stats.items as stat}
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
			<ul class="preview__features" role="list">
				{#each sistemas.preview.items as item}
					<li class="preview__feature">
						<span class="material-symbols-outlined preview__feature-icon">{item.icon}</span>
						<div class="preview__feature-body">
							<h3 class="preview__feature-title">{item.title}</h3>
							<p class="preview__feature-text">{item.description}</p>
						</div>
					</li>
				{/each}
			</ul>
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
				<article class="missing-card">
					<div class="missing-card__icon-wrapper">
						<span class="material-symbols-outlined missing-card__icon">{item.icon}</span>
					</div>
					<div class="missing-card__body">
						<div class="missing-card__problem">
							<span class="missing-card__label missing-card__label--problem">Sinal de Alerta</span>
							<p>{item.problem}</p>
						</div>
					</div>
				</article>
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
				<div class="stack-card glass-panel-light">
					<div class="stack-card__icon-wrapper">
						<span class="material-symbols-outlined stack-card__icon">{card.icon}</span>
					</div>
					<h3 class="stack-card__title">{card.title}</h3>
					<p class="stack-card__text">{card.description}</p>
				</div>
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
				<ProcessStep
					number={step.number}
					title={step.title}
					description={step.description}
				/>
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
	whatsappUrl={whatsappUrl}
	buttonIcon={sistemas.cta.buttonIcon}
	responseTime={sistemas.cta.responseTime}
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

	/* ── Hero Stats Strip ── */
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

	/* ── Preview (phone mockup + featues) ── */
	.preview {
		display: grid;
		grid-template-columns: 1fr;
		gap: var(--spacing-2xl);
		align-items: center;
	}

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
		transition: border-color 0.3s, background 0.3s;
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

	/* ── Missing (problems + solutions) ── */
	.missing-grid {
		display: grid;
		grid-template-columns: 1fr;
		gap: 20px;
	}

	.missing-card {
		display: flex;
		gap: 20px;
		padding: 24px;
		border-radius: var(--radius-lg);
		border: 1px solid var(--color-primary-a10);
		background: var(--color-surface-container);
		transition: border-color 0.3s, transform 0.3s;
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

	/* ── Stack Card ── */
	.stack-card {
		padding: 32px;
		border-radius: var(--radius-lg);
		display: flex;
		flex-direction: column;
		gap: 16px;
		text-align: center;
		transition: transform 0.3s, border-color 0.3s;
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

	/* ── Responsive: tablet breakpoint (768px) ── */
	@media (min-width: 768px) {
		.page-section {
			padding: 96px var(--spacing-margin-desktop);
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

		.missing-grid {
			grid-template-columns: repeat(2, 1fr);
		}

		.preview__features {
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

		.preview__features {
			grid-template-columns: 1fr 1fr;
		}
	}
</style>
