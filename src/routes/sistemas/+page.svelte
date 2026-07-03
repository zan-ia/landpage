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
					<div class="stitch-site">
						<!-- Header -->
						<header class="stitch-site__header">
							<div class="stitch-site__logo">
								<span class="material-symbols-outlined">travel_explore</span>
								<span class="stitch-site__logo-text">Cataratas Tour</span>
							</div>
							<a class="stitch-site__whatsapp-btn" href="#">WhatsApp</a>
						</header>

						<!-- Hero -->
						<section class="stitch-site__hero">
							<div class="stitch-site__hero-bg"></div>
							<div class="stitch-site__hero-content">
								<p class="stitch-site__hero-headline">
									Sua agência de turismo não aparece no Google? Você está <span class="stitch-site__hero-highlight">perdendo turistas</span> todos os dias para a concorrência.
								</p>
								<p class="stitch-site__hero-sub">
									Turistas buscam "passeio em Foz" antes mesmo de chegar na cidade. Se você não aparece, outro guia leva o cliente.
								</p>
								<div class="stitch-site__hero-btn">Quero Aparecer no Google</div>
							</div>
						</section>

						<!-- Urgency Dark Section -->
						<section class="stitch-site__urgency">
							<div class="stitch-site__urgency-title">Por que sua agência PRECISA de um site hoje?</div>
							<p class="stitch-site__urgency-sub">Enquanto você depende de placa na rua, seus concorrentes estão captando turistas online.</p>
							<div class="stitch-site__warning-card">
								<span class="material-symbols-outlined">cancel</span>
								<span>90% dos turistas pesquisam no Google antes de contratar</span>
							</div>
							<div class="stitch-site__warning-card">
								<span class="material-symbols-outlined">warning</span>
								<span>Sem site = sem credibilidade para turistas estrangeiros</span>
							</div>
							<div class="stitch-site__warning-card">
								<span class="material-symbols-outlined">dangerous</span>
								<span>Depender só de recomendação boca a boca limita seu crescimento</span>
							</div>
						</section>

						<!-- Bento Grid Solutions -->
						<section class="stitch-site__solutions">
							<h2 class="stitch-site__solutions-title">O Site Perfeito para sua Agência de Turismo</h2>
							<div class="stitch-site__bento">
								<div class="stitch-site__bento-card stitch-site__bento-card--wide">
									<div class="stitch-site__bento-icon stitch-site__bento-icon--mobile"></div>
									<div>
										<h4>100% Mobile — Onde o Turista Está</h4>
										<p>Turistas usam celular para tudo. Seu site carrega rápido e funciona perfeitamente em qualquer tela.</p>
									</div>
								</div>
								<div class="stitch-site__bento-card">
									<div class="stitch-site__bento-icon stitch-site__bento-icon--whatsapp"></div>
									<h4>Reserva via WhatsApp</h4>
									<p>Turista clica e fala com você na hora. Fecha o passeio sem sair do celular.</p>
								</div>
								<div class="stitch-site__bento-card">
									<div class="stitch-site__bento-icon stitch-site__bento-icon--seo"></div>
									<h4>SEO Local em Foz</h4>
									<p>Apareça no topo para "passeio Cataratas", "city tour Foz" e buscas da região.</p>
								</div>
								<div class="stitch-site__bento-card stitch-site__bento-card--wide stitch-site__bento-card--blue">
									<div class="stitch-site__bento-icon stitch-site__bento-icon--speed"></div>
									<div>
										<h4>Multilíngue — Inglês e Espanhol</h4>
										<p>Foz recebe turistas do mundo todo. Seu site em 3 idiomas para atender brasileiros, argentinos e americanos.</p>
									</div>
								</div>
							</div>
						</section>

						<!-- Process Simple -->
						<section class="stitch-site__process">
							<div class="stitch-site__process-badge">SEM COMPLICAÇÃO</div>
							<h3>Seu Site de Turismo no Ar em Dias.</h3>
							<p>Nós cuidamos de tudo: design, fotos das Cataratas e Itaipu, textos, hospedagem. Você só atende os clientes.</p>
							<div class="stitch-site__checkmarks">
								<div><span class="material-symbols-outlined">check_circle</span> Entrega em 7 dias</div>
								<div><span class="material-symbols-outlined">check_circle</span> Suporte via WhatsApp</div>
								<div><span class="material-symbols-outlined">check_circle</span> Parcelamento Facilitado</div>
							</div>
						</section>

						<!-- Blue CTA -->
						<section class="stitch-site__cta">
							<h2>Enquanto você lê isso, um turista está buscando "passeio em Foz" no Google.</h2>
							<p>Não deixe ele encontrar o concorrente. Sua agência merece estar no topo.</p>
							<div class="stitch-site__cta-btn">Solicitar Orçamento Grátis</div>
						</section>

						<!-- Footer -->
						<footer class="stitch-site__footer">
							<div class="stitch-site__footer-brand">Cataratas Tour</div>
							<p>© 2024 Cataratas Tour Foz do Iguaçu</p>
							<div class="stitch-site__footer-links">
								<span>Passeios</span>
								<span>Cataratas</span>
								<span>Itaipu</span>
								<span>Contato</span>
							</div>
						</footer>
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
	/* STITCH SITE (inside phone)                  */
	/* ═══════════════════════════════════════════ */
	.stitch-site {
		width: 100%;
		height: 100%;
		background: #f8f9ff;
		border-radius: 24px;
		overflow-y: auto;
		overflow-x: hidden;
		font-family: Inter, sans-serif;
		color: #0b1c30;
		scrollbar-width: none;
	}

	.stitch-site::-webkit-scrollbar { display: none; }

	/* Header */
	.stitch-site__header {
		display: flex;
		align-items: center;
		justify-content: space-between;
		padding: 8px 12px;
		background: rgba(248, 249, 255, 0.9);
		position: sticky;
		top: 0;
		z-index: 10;
		border-bottom: 1px solid #e2e8f0;
	}

	.stitch-site__logo {
		display: flex;
		align-items: center;
		gap: 4px;
		color: #0050cb;
	}

	.stitch-site__logo .material-symbols-outlined { font-size: 16px; }

	.stitch-site__logo-text {
		font-family: 'Hanken Grotesk', sans-serif;
		font-size: 14px;
		font-weight: 800;
	}

	.stitch-site__whatsapp-btn {
		background: #0050cb;
		color: #fff;
		padding: 4px 12px;
		border-radius: 16px;
		font-size: 10px;
		font-weight: 600;
		white-space: nowrap;
	}

	/* Hero */
	.stitch-site__hero {
		position: relative;
		min-height: 220px;
		display: flex;
		align-items: center;
		overflow: hidden;
	}

	.stitch-site__hero-bg {
		position: absolute;
		inset: 0;
		background: linear-gradient(135deg, #f8f9ff 0%, #dce9ff 50%, #cbdbf5 100%);
	}

	.stitch-site__hero-bg::after {
		content: '';
		position: absolute;
		inset: 0;
		background: radial-gradient(ellipse at 80% 30%, rgba(0, 102, 255, 0.15), transparent 60%);
	}

	.stitch-site__hero-content {
		position: relative;
		z-index: 2;
		padding: 24px 16px;
		display: flex;
		flex-direction: column;
		gap: 10px;
	}

	.stitch-site__hero-headline {
		font-family: 'Hanken Grotesk', sans-serif;
		font-size: 16px;
		font-weight: 700;
		line-height: 1.15;
		color: #0b1c30;
	}

	.stitch-site__hero-highlight {
		color: #0050cb;
	}

	.stitch-site__hero-sub {
		font-size: 10px;
		line-height: 1.4;
		color: #424656;
	}

	.stitch-site__hero-btn {
		align-self: flex-start;
		background: #F59E0B;
		color: #0b1c30;
		font-family: 'Hanken Grotesk', sans-serif;
		font-size: 11px;
		font-weight: 700;
		padding: 8px 16px;
		border-radius: 6px;
		margin-top: 4px;
	}

	/* Urgency Dark */
	.stitch-site__urgency {
		background: #213145;
		color: #eaf1ff;
		padding: 20px 16px;
		display: flex;
		flex-direction: column;
		gap: 8px;
	}

	.stitch-site__urgency-title {
		font-family: 'Hanken Grotesk', sans-serif;
		font-size: 13px;
		font-weight: 700;
		color: #dae1ff;
	}

	.stitch-site__urgency-sub {
		font-size: 9px;
		color: #c2c6d8;
	}

	.stitch-site__warning-card {
		display: flex;
		align-items: center;
		gap: 8px;
		padding: 10px;
		background: rgba(255, 255, 255, 0.06);
		border: 1px solid rgba(255, 255, 255, 0.1);
		border-radius: 8px;
		font-family: 'Hanken Grotesk', sans-serif;
		font-size: 11px;
		font-weight: 600;
	}

	.stitch-site__warning-card .material-symbols-outlined {
		font-size: 16px;
		color: #ba1a1a;
		flex-shrink: 0;
	}

	/* Solutions Bento */
	.stitch-site__solutions {
		padding: 20px 16px;
		background: #f8f9ff;
	}

	.stitch-site__solutions-title {
		font-family: 'Hanken Grotesk', sans-serif;
		font-size: 13px;
		font-weight: 700;
		text-align: center;
		margin-bottom: 12px;
		color: #0b1c30;
	}

	.stitch-site__bento {
		display: grid;
		grid-template-columns: 1fr 1fr;
		gap: 6px;
	}

	.stitch-site__bento-card {
		background: #fff;
		border: 1px solid #e2e8f0;
		border-radius: 8px;
		padding: 10px;
		display: flex;
		flex-direction: column;
		align-items: center;
		text-align: center;
		gap: 6px;
		transition: transform 0.2s;
	}

	.stitch-site__bento-card--wide {
		grid-column: 1 / -1;
		flex-direction: row;
		text-align: left;
		align-items: center;
	}

	.stitch-site__bento-card--blue {
		background: #0066ff;
		color: #fff;
		border-color: #0066ff;
	}

	.stitch-site__bento-card--blue p { color: rgba(255,255,255,0.85); }

	.stitch-site__bento-icon {
		width: 32px;
		height: 32px;
		border-radius: 6px;
		flex-shrink: 0;
	}

	.stitch-site__bento-icon--mobile   { background: #eff4ff url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 24 24' fill='%230066ff'%3E%3Cpath d='M17 1.01L7 1c-1.1 0-2 .9-2 2v18c0 1.1.9 2 2 2h10c1.1 0 2-.9 2-2V3c0-1.1-.9-1.99-2-1.99zM17 19H7V5h10v14z'/%3E%3C/svg%3E") center/18px no-repeat; }
	.stitch-site__bento-icon--whatsapp { background: #e1ffec url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 24 24' fill='%2325D366'%3E%3Cpath d='M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413z'/%3E%3C/svg%3E") center/16px no-repeat; }
	.stitch-site__bento-icon--seo      { background: #eff4ff url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 24 24' fill='%230066ff'%3E%3Cpath d='M15.5 14h-.79l-.28-.27A6.471 6.471 0 0016 9.5 6.5 6.5 0 109.5 16c1.61 0 3.09-.59 4.23-1.57l.27.28v.79l5 4.99L20.49 19l-4.99-5zm-6 0C7.01 14 5 11.99 5 9.5S7.01 5 9.5 5 14 7.01 14 9.5 11.99 14 9.5 14z'/%3E%3C/svg%3E") center/18px no-repeat; }
	.stitch-site__bento-icon--speed    { background: rgba(255,255,255,0.2) url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 24 24' fill='white'%3E%3Cpath d='M12.87 15.07l-2.54-2.51.03-.03A17.52 17.52 0 0014.07 6H17V4h-7V2H8v2H1v2h11.17C11.5 7.92 10.44 9.75 9 11.35 8.07 10.32 7.3 9.19 6.69 8h-2c.73 1.63 1.73 3.17 2.98 4.56l-5.09 5.02L4 19l5-5 3.11 3.11.76-2.04zM18.5 10h-2L12 22h2l1.12-3h4.75L21 22h2l-4.5-12zm-2.62 7l1.62-4.33L19.12 17h-3.24z'/%3E%3C/svg%3E") center/18px no-repeat; }

	.stitch-site__bento-card h4 {
		font-family: 'Hanken Grotesk', sans-serif;
		font-size: 11px;
		font-weight: 700;
		color: inherit;
	}

	.stitch-site__bento-card p {
		font-size: 8px;
		line-height: 1.35;
		color: #424656;
	}

	/* Process */
	.stitch-site__process {
		padding: 20px 16px;
		background: #eff4ff;
		text-align: center;
		display: flex;
		flex-direction: column;
		align-items: center;
		gap: 8px;
		border-top: 1px solid #e2e8f0;
		border-bottom: 1px solid #e2e8f0;
	}

	.stitch-site__process-badge {
		display: inline-block;
		padding: 2px 10px;
		border-radius: 10px;
		background: #008259;
		color: #e1ffec;
		font-size: 8px;
		font-weight: 700;
		letter-spacing: 0.05em;
	}

	.stitch-site__process h3 {
		font-family: 'Hanken Grotesk', sans-serif;
		font-size: 13px;
		font-weight: 700;
		color: #0b1c30;
	}

	.stitch-site__process > p {
		font-size: 9px;
		color: #424656;
		line-height: 1.35;
		max-width: 180px;
	}

	.stitch-site__checkmarks {
		display: flex;
		gap: 10px;
		flex-wrap: wrap;
		justify-content: center;
	}

	.stitch-site__checkmarks > div {
		display: flex;
		align-items: center;
		gap: 4px;
		font-size: 9px;
		font-weight: 500;
		color: #424656;
	}

	.stitch-site__checkmarks .material-symbols-outlined {
		font-size: 14px;
		color: #006645;
		font-variation-settings: 'FILL' 1;
	}

	/* Blue CTA */
	.stitch-site__cta {
		background: #0050cb;
		color: #fff;
		padding: 20px 16px;
		text-align: center;
		display: flex;
		flex-direction: column;
		align-items: center;
		gap: 8px;
	}

	.stitch-site__cta h2 {
		font-family: 'Hanken Grotesk', sans-serif;
		font-size: 13px;
		font-weight: 700;
		line-height: 1.2;
	}

	.stitch-site__cta p {
		font-size: 9px;
		opacity: 0.9;
		line-height: 1.3;
	}

	.stitch-site__cta-btn {
		background: #F59E0B;
		color: #0b1c30;
		font-family: 'Hanken Grotesk', sans-serif;
		font-size: 12px;
		font-weight: 700;
		padding: 8px 20px;
		border-radius: 6px;
		margin-top: 4px;
	}

	/* Footer */
	.stitch-site__footer {
		background: #213145;
		color: #d3e4fe;
		padding: 16px;
		text-align: center;
		display: flex;
		flex-direction: column;
		gap: 6px;
	}

	.stitch-site__footer-brand {
		font-family: 'Hanken Grotesk', sans-serif;
		font-size: 13px;
		font-weight: 700;
		color: #f8f9ff;
	}

	.stitch-site__footer p {
		font-size: 7px;
		color: #c2c6d8;
	}

	.stitch-site__footer-links {
		display: flex;
		gap: 10px;
		justify-content: center;
		font-size: 7px;
		color: #c2c6d8;
		margin-top: 4px;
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
