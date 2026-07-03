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

					<!-- RESULT SCREEN: Google Maps + WhatsApp -->
					<div class="result-screen">
						<!-- Status bar -->
						<div class="result-screen__status-bar">
							<span>9:41</span>
							<div class="result-screen__status-icons">
								<div class="result-screen__signal"></div>
								<div class="result-screen__wifi"></div>
								<div class="result-screen__battery"></div>
							</div>
						</div>

						<!-- Google Maps area -->
						<div class="result-screen__maps">
							<div class="result-screen__maps-searchbar">
								<span class="material-symbols-outlined">search</span>
								<span>Seu Negócio</span>
								<span class="material-symbols-outlined">mic</span>
							</div>
							<div class="result-screen__map">
								<div class="result-screen__map-marker">
									<span class="material-symbols-outlined">location_on</span>
								</div>
							</div>
							<div class="result-screen__map-card">
								<div class="result-screen__map-card-header">
									<div class="result-screen__map-card-name">
										<h3>Seu Negócio</h3>
									</div>
									<div class="result-screen__map-card-rating">
										<span class="material-symbols-outlined">star</span>
										<span class="result-screen__rating-num">4.9</span>
										<span class="result-screen__rating-count">(142)</span>
										<span class="result-screen__rating-dot">·</span>
										<span class="result-screen__rating-status">Aberto</span>
									</div>
								</div>
								<div class="result-screen__map-card-actions">
									<div class="result-screen__map-action">
										<span class="material-symbols-outlined">directions</span>
										<span>Rota</span>
									</div>
									<div class="result-screen__map-action result-screen__map-action--chat">
										<span class="material-symbols-outlined">chat</span>
										<span>WhatsApp</span>
									</div>
									<div class="result-screen__map-action">
										<span class="material-symbols-outlined">call</span>
										<span>Ligar</span>
									</div>
								</div>
							</div>
						</div>

						<!-- WhatsApp Chat -->
						<div class="result-screen__whatsapp">
							<div class="result-screen__whatsapp-header">
								<span class="material-symbols-outlined">arrow_back</span>
								<div class="result-screen__whatsapp-avatar">SN</div>
								<div class="result-screen__whatsapp-header-info">
									<div class="result-screen__whatsapp-name">Seu Negócio</div>
									<div class="result-screen__whatsapp-status">online</div>
								</div>
								<span class="material-symbols-outlined">more_vert</span>
							</div>
							<div class="result-screen__whatsapp-chat">
								<div class="result-screen__msg result-screen__msg--received">
									<div class="result-screen__msg-body">
										<p>Boa tarde! Gostaria de agendar para amanhã.</p>
										<span class="result-screen__msg-time">14:32</span>
									</div>
								</div>
								<div class="result-screen__msg result-screen__msg--sent">
									<div class="result-screen__msg-body">
										<p>Claro! Temos horário às 10h e 14h. Qual prefere?</p>
										<span class="result-screen__msg-time">14:33</span>
									</div>
								</div>
								<div class="result-screen__msg result-screen__msg--received">
									<div class="result-screen__msg-body">
										<p>10h! Pode confirmar?</p>
										<span class="result-screen__msg-time">14:33</span>
									</div>
								</div>
								<div class="result-screen__msg result-screen__msg--sent">
									<div class="result-screen__msg-body">
										<p>Confirmado! Te esperamos amanhã às 10h 😊</p>
										<span class="result-screen__msg-time">14:34 ✓✓</span>
									</div>
								</div>
							</div>
							<div class="result-screen__whatsapp-input">
								<span class="material-symbols-outlined">add_circle</span>
								<div class="result-screen__whatsapp-input-field">Mensagem</div>
								<span class="material-symbols-outlined">sentiment_satisfied</span>
							</div>
						</div>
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

	/* ── Preview (phone mockup + featues) ── */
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
		background: #0c1324;
		border-radius: 36px;
		padding: 12px;
		border: 1px solid rgba(186, 242, 255, 0.2);
		box-shadow: 0 20px 60px rgba(0, 0, 0, 0.4), 0 0 0 1px rgba(186, 242, 255, 0.05) inset;
		position: relative;
		transform: rotate(-2deg);
		transition: transform 0.5s ease;
		overflow: hidden;
	}

	.preview__phone:hover {
		transform: rotate(0deg) scale(1.02);
	}

	.preview__notch {
		position: absolute;
		top: 12px;
		left: 50%;
		transform: translateX(-50%);
		width: 80px;
		height: 20px;
		background: #000;
		border-radius: 12px;
		z-index: 20;
	}

	/* ═══════════════════════════════════════════ */
	/* RESULT SCREEN: Google Maps + WhatsApp      */
	/* ═══════════════════════════════════════════ */
	.result-screen {
		width: 100%;
		height: 100%;
		background: #fff;
		border-radius: 24px;
		overflow: hidden;
		display: flex;
		flex-direction: column;
		font-family: Inter, -apple-system, sans-serif;
		color: #202124;
	}

	/* Status bar */
	.result-screen__status-bar {
		display: flex;
		justify-content: space-between;
		align-items: center;
		padding: 6px 16px 4px;
		font-size: 9px;
		font-weight: 600;
		background: #fff;
	}

	.result-screen__status-icons {
		display: flex;
		align-items: center;
		gap: 4px;
	}

	.result-screen__signal {
		width: 12px;
		height: 8px;
		background: linear-gradient(to top, #202124 20%, #202124 40%, #202124 60%, #202124 80%, #202124 100%);
		border-radius: 1px;
	}

	.result-screen__wifi {
		width: 10px;
		height: 8px;
		border: 1.5px solid #202124;
		border-top: none;
		border-radius: 0 0 50% 50%;
	}

	.result-screen__battery {
		width: 16px;
		height: 8px;
		border: 1.2px solid #202124;
		border-radius: 2px;
		padding: 1.2px;
		position: relative;
	}
	.result-screen__battery::before {
		content: '';
		position: absolute;
		right: -3px;
		top: 50%;
		transform: translateY(-50%);
		width: 2px;
		height: 4px;
		background: #202124;
		border-radius: 0 1px 1px 0;
	}
	.result-screen__battery::after {
		content: '';
		display: block;
		width: 100%;
		height: 100%;
		background: #202124;
		border-radius: 1px;
	}

	/* Google Maps section */
	.result-screen__maps {
		flex: 0 0 48%;
		display: flex;
		flex-direction: column;
		position: relative;
		overflow: hidden;
	}

	.result-screen__maps-searchbar {
		display: flex;
		align-items: center;
		gap: 8px;
		margin: 8px 12px;
		padding: 8px 12px;
		background: #fff;
		border-radius: 20px;
		box-shadow: 0 2px 6px rgba(0,0,0,0.15);
		font-size: 10px;
		color: #5f6368;
		z-index: 2;
	}

	.result-screen__maps-searchbar .material-symbols-outlined {
		font-size: 14px;
		color: #5f6368;
	}

	.result-screen__map {
		flex: 1;
		background: linear-gradient(135deg, #e8f0fe 0%, #d2e3fc 30%, #c6dafc 50%, #e8eaed 70%, #f8f9fa 100%);
		position: relative;
	}

	.result-screen__map::before {
		content: '';
		position: absolute;
		inset: 0;
		background:
			/* Horizontal roads (light gray) */
			linear-gradient(#ffffff 0%, #ffffff 100%) 0 28px / 100% 4px no-repeat,
			linear-gradient(#ffffff 0%, #ffffff 100%) 0 56px / 100% 4px no-repeat,
			linear-gradient(#ffffff 0%, #ffffff 100%) 0 84px / 100% 3px no-repeat,
			/* Vertical roads */
			linear-gradient(to right, #ffffff 0%, #ffffff 100%) 32px 0 / 3px 100% no-repeat,
			linear-gradient(to right, #ffffff 0%, #ffffff 100%) 96px 0 / 4px 100% no-repeat,
			linear-gradient(to right, #ffffff 0%, #ffffff 100%) 160px 0 / 3px 100% no-repeat,
			/* Parks / green areas */
			radial-gradient(ellipse at 15% 35%, #c8e6a0 0%, transparent 35%),
			radial-gradient(ellipse at 80% 70%, #b5d99c 0%, transparent 30%),
			radial-gradient(ellipse at 70% 20%, #d4ecc1 0%, transparent 25%);
		opacity: 0.6;
	}

	.result-screen__map-marker {
		position: absolute;
		top: 50%;
		left: 50%;
		transform: translate(-50%, -100%);
		z-index: 3;
		animation: bounce 1s ease-in-out infinite;
	}

	.result-screen__map-marker .material-symbols-outlined {
		font-size: 32px;
		color: #ea4335;
		font-variation-settings: 'FILL' 1;
		filter: drop-shadow(0 2px 4px rgba(0,0,0,0.3));
	}

	@keyframes bounce {
		0%, 100% { transform: translate(-50%, -100%); }
		50%      { transform: translate(-50%, -106%); }
	}

	.result-screen__map-card {
		background: #fff;
		margin: 0 8px 8px;
		border-radius: 12px;
		padding: 8px 10px;
		box-shadow: 0 -1px 8px rgba(0,0,0,0.1);
		z-index: 2;
	}

	.result-screen__map-card-header {
		display: flex;
		flex-direction: column;
		gap: 3px;
		margin-bottom: 6px;
	}

	.result-screen__map-card-name h3 {
		font-size: 11px;
		font-weight: 700;
		color: #202124;
		white-space: nowrap;
		overflow: hidden;
		text-overflow: ellipsis;
	}

	.result-screen__map-card-rating {
		display: flex;
		align-items: center;
		gap: 3px;
		font-size: 8px;
		color: #5f6368;
		flex-wrap: nowrap;
	}

	.result-screen__map-card-rating .material-symbols-outlined {
		font-size: 10px;
		color: #fbbc04;
		font-variation-settings: 'FILL' 1;
	}

	.result-screen__rating-num {
		font-weight: 600;
		color: #202124;
	}

	.result-screen__rating-dot {
		color: #bdc1c6;
		font-weight: 700;
	}

	.result-screen__map-card-actions {
		display: flex;
		gap: 4px;
		margin-top: 6px;
	}

	.result-screen__map-action {
		display: flex;
		align-items: center;
		justify-content: center;
		gap: 3px;
		background: #f1f3f4;
		padding: 5px 6px;
		border-radius: 14px;
		font-size: 8px;
		font-weight: 600;
		color: #202124;
		flex: 1;
		min-width: 0;
		white-space: nowrap;
	}

	.result-screen__map-action--chat {
		background: #dcf8c6;
		color: #075e54;
	}

	.result-screen__map-action .material-symbols-outlined {
		font-size: 12px !important;
		color: inherit !important;
	}

	/* WhatsApp section */
	.result-screen__whatsapp {
		flex: 1;
		display: flex;
		flex-direction: column;
		background: #efeae2;
		background-image:
			radial-gradient(circle at 10% 20%, rgba(0,0,0,0.015) 1px, transparent 1px),
			radial-gradient(circle at 90% 80%, rgba(0,0,0,0.015) 1px, transparent 1px);
		background-size: 30px 30px;
	}

	.result-screen__whatsapp-header {
		display: flex;
		align-items: center;
		gap: 6px;
		padding: 6px 8px;
		background: #075e54;
		color: #fff;
		flex-shrink: 0;
	}

	.result-screen__whatsapp-header .material-symbols-outlined {
		font-size: 14px;
		flex-shrink: 0;
	}

	.result-screen__whatsapp-avatar {
		width: 24px;
		height: 24px;
		border-radius: 50%;
		background: #128c7e;
		display: flex;
		align-items: center;
		justify-content: center;
		font-size: 9px;
		font-weight: 700;
		color: #fff;
		flex-shrink: 0;
	}

	.result-screen__whatsapp-header-info {
		flex: 1;
		min-width: 0;
	}

	.result-screen__whatsapp-name {
		font-size: 10px;
		font-weight: 600;
		white-space: nowrap;
		overflow: hidden;
		text-overflow: ellipsis;
	}

	.result-screen__whatsapp-status {
		font-size: 7px;
		opacity: 0.8;
	}

	.result-screen__whatsapp-chat {
		flex: 1;
		overflow: hidden;
		padding: 8px 10px;
		display: flex;
		flex-direction: column;
		gap: 8px;
	}

	.result-screen__msg {
		max-width: 88%;
		padding: 5px 7px 4px 7px;
		border-radius: 8px;
		position: relative;
		font-size: 9px;
		line-height: 1.35;
	}

	.result-screen__msg--received {
		align-self: flex-start;
		background: #fff;
		border-top-left-radius: 2px;
		border-bottom-left-radius: 8px;
		border-bottom-right-radius: 8px;
		box-shadow: 0 1px 1px rgba(0,0,0,0.08);
	}

	.result-screen__msg--sent {
		align-self: flex-end;
		background: #dcf8c6;
		border-top-right-radius: 2px;
		border-bottom-left-radius: 8px;
		border-bottom-right-radius: 8px;
		box-shadow: 0 1px 1px rgba(0,0,0,0.08);
	}

	.result-screen__msg-body {
		display: flex;
		align-items: flex-end;
		gap: 5px;
	}

	.result-screen__msg p {
		margin: 0;
		color: #202124;
		flex: 1;
	}

	.result-screen__msg-time {
		flex-shrink: 0;
		font-size: 7px;
		color: #8696a0;
		white-space: nowrap;
		padding-bottom: 1px;
		line-height: 1;
	}

	.result-screen__whatsapp-input {
		display: flex;
		align-items: center;
		gap: 8px;
		padding: 6px 10px;
		background: #f0f2f5;
		flex-shrink: 0;
	}

	.result-screen__whatsapp-input .material-symbols-outlined {
		font-size: 18px;
		color: #8696a0;
		flex-shrink: 0;
	}

	.result-screen__whatsapp-input-field {
		flex: 1;
		height: 24px;
		background: #fff;
		border-radius: 12px;
		display: flex;
		align-items: center;
		padding: 0 10px;
		font-size: 9px;
		color: #8696a0;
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
