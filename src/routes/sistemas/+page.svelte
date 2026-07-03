<script lang="ts">
	import site from '$lib/data/site.json';
	import sistemas from '$lib/data/sistemas.json';
	import PageHero from '$lib/components/PageHero.svelte';
	import FeatureCard from '$lib/components/FeatureCard.svelte';
	import ProcessStep from '$lib/components/ProcessStep.svelte';
	import PageCTA from '$lib/components/PageCTA.svelte';

	const whatsappUrl = `https://wa.me/${site.whatsapp.phone}?text=${encodeURIComponent(site.whatsapp.message)}`;
</script>

<svelte:head>
	<title>Sites & Landing Pages | ZAN.IA</title>
	<meta name="description" content="Sites modernos e landing pages que colocam seu negócio no mapa. Presença digital para pequenos e médios negócios. Apareça no Google, Facebook e Instagram." />
</svelte:head>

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
			<div class="preview__mockup" aria-hidden="true">
				<div class="preview__phone">
					<div class="preview__notch"></div>
					<div class="preview__screen">
						<div class="preview__browser-bar">
							<span class="preview__dot preview__dot--red"></span>
							<span class="preview__dot preview__dot--yellow"></span>
							<span class="preview__dot preview__dot--green"></span>
							<div class="preview__url-bar"></div>
						</div>
						<div class="preview__hero">
							<div class="preview__hero-badge">
								<span class="preview__badge-dot"></span>
								Aberto
							</div>
							<div class="preview__hero-title">Seu Negócio</div>
							<div class="preview__hero-sub">Serviços premium para sua cidade</div>
							<div class="preview__hero-cta">Falar no WhatsApp</div>
						</div>
						<div class="preview__cards">
							<div class="preview__mini-card">
								<div class="preview__mini-img"></div>
								<div class="preview__mini-title">Serviço 1</div>
							</div>
							<div class="preview__mini-card">
								<div class="preview__mini-img"></div>
								<div class="preview__mini-title">Serviço 2</div>
							</div>
							<div class="preview__mini-card">
								<div class="preview__mini-img"></div>
								<div class="preview__mini-title">Serviço 3</div>
							</div>
						</div>
					</div>
					<div class="preview__floating-whatsapp">
						<span class="material-symbols-outlined">chat</span>
					</div>
				</div>
			</div>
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
		background: var(--color-surface-container-low);
		border-top: 1px solid rgba(186, 242, 255, 0.1);
		border-bottom: 1px solid rgba(186, 242, 255, 0.1);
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
		background: rgba(0, 224, 255, 0.1);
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

	/* ── Preview (phone mockup + features) ── */
	.preview {
		display: grid;
		grid-template-columns: 1fr;
		gap: var(--spacing-2xl);
		align-items: center;
	}

	.preview__mockup {
		position: relative;
		display: flex;
		justify-content: center;
		align-items: center;
		min-height: 480px;
	}

	.preview__phone {
		width: 240px;
		height: 480px;
		background: linear-gradient(135deg, #0c1324 0%, #191f31 100%);
		border-radius: 36px;
		padding: 12px;
		border: 1px solid rgba(186, 242, 255, 0.2);
		box-shadow: 0 20px 60px rgba(0, 0, 0, 0.4), 0 0 0 1px rgba(186, 242, 255, 0.05) inset;
		position: relative;
		transform: rotate(-2deg);
		transition: transform 0.5s ease;
	}

	.preview__phone:hover {
		transform: rotate(0deg) scale(1.02);
	}

	.preview__notch {
		position: absolute;
		top: 16px;
		left: 50%;
		transform: translateX(-50%);
		width: 80px;
		height: 20px;
		background: #000;
		border-radius: 12px;
		z-index: 5;
	}

	.preview__screen {
		width: 100%;
		height: 100%;
		background: #0c1324;
		border-radius: 24px;
		overflow: hidden;
		display: flex;
		flex-direction: column;
	}

	.preview__browser-bar {
		display: flex;
		align-items: center;
		gap: 6px;
		padding: 8px 12px;
		background: rgba(186, 242, 255, 0.04);
		border-bottom: 1px solid rgba(186, 242, 255, 0.05);
	}

	.preview__dot {
		width: 8px;
		height: 8px;
		border-radius: 50%;
		flex-shrink: 0;
	}

	.preview__dot--red { background: var(--color-terminal-red); }
	.preview__dot--yellow { background: var(--color-terminal-yellow); }
	.preview__dot--green { background: var(--color-terminal-green); }

	.preview__url-bar {
		flex: 1;
		height: 16px;
		background: rgba(186, 242, 255, 0.08);
		border-radius: 8px;
		margin-left: 4px;
		position: relative;
	}

	.preview__url-bar::after {
		content: 'seunegocio.com.br';
		position: absolute;
		left: 8px;
		top: 50%;
		transform: translateY(-50%);
		font-family: var(--font-code);
		font-size: 8px;
		color: var(--color-on-surface-variant);
		opacity: 0.7;
	}

	.preview__hero {
		padding: 20px 14px;
		display: flex;
		flex-direction: column;
		gap: 6px;
	}

	.preview__hero-badge {
		display: inline-flex;
		align-items: center;
		gap: 6px;
		font-family: var(--font-code);
		font-size: 8px;
		color: var(--color-primary-container);
		padding: 3px 10px;
		border: 1px solid rgba(0, 224, 255, 0.3);
		border-radius: 12px;
		align-self: flex-start;
		text-transform: uppercase;
		letter-spacing: 0.1em;
	}

	.preview__badge-dot {
		width: 6px;
		height: 6px;
		border-radius: 50%;
		background: var(--color-terminal-green);
		flex-shrink: 0;
		animation: pulse-glow 2s ease-in-out infinite;
	}

	.preview__hero-title {
		font-family: var(--font-display);
		font-size: 18px;
		font-weight: 700;
		color: var(--color-on-surface);
		line-height: 1.2;
	}

	.preview__hero-sub {
		font-size: 10px;
		color: var(--color-on-surface-variant);
		line-height: 1.4;
		opacity: 0.8;
	}

	.preview__hero-cta {
		font-family: var(--font-display);
		font-size: 10px;
		font-weight: 600;
		color: var(--color-on-primary-container);
		background: var(--color-primary-container);
		padding: 8px 12px;
		border-radius: 6px;
		text-align: center;
		margin-top: 6px;
	}

	.preview__cards {
		display: flex;
		gap: 6px;
		padding: 0 14px 14px;
		flex: 1;
	}

	.preview__mini-card {
		flex: 1;
		background: rgba(186, 242, 255, 0.04);
		border: 1px solid rgba(186, 242, 255, 0.08);
		border-radius: 6px;
		padding: 8px;
		display: flex;
		flex-direction: column;
		gap: 6px;
	}

	.preview__mini-img {
		width: 100%;
		aspect-ratio: 4/3;
		background: rgba(186, 242, 255, 0.06);
		border-radius: 4px;
	}

	.preview__mini-title {
		font-size: 7px;
		color: var(--color-on-surface-variant);
		opacity: 0.7;
		text-align: center;
	}

	.preview__floating-whatsapp {
		position: absolute;
		bottom: 28px;
		right: 12px;
		width: 44px;
		height: 44px;
		background: var(--color-whatsapp);
		border-radius: 50%;
		display: flex;
		align-items: center;
		justify-content: center;
		color: var(--color-on-whatsapp);
		box-shadow: 0 4px 12px rgba(30, 184, 86, 0.4);
		z-index: 10;
	}

	.preview__floating-whatsapp .material-symbols-outlined {
		font-size: 24px;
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
		border: 1px solid rgba(186, 242, 255, 0.1);
		border-radius: var(--radius-md);
		transition: border-color 0.3s, background 0.3s;
	}

	.preview__feature:hover {
		border-color: rgba(186, 242, 255, 0.3);
		background: rgba(186, 242, 255, 0.08);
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
		border: 1px solid rgba(186, 242, 255, 0.1);
		background: var(--color-surface-container-low);
		transition: border-color 0.3s, transform 0.3s;
	}

	.missing-card:hover {
		border-color: rgba(186, 242, 255, 0.3);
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
		letter-spacing: 0.1em;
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
