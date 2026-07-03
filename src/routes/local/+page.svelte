<script lang="ts">
	import site from '$lib/data/site.json';

	const whatsappUrl = `https://wa.me/${site.whatsapp.phone}?text=${encodeURIComponent('Olá! Gostaria de solicitar um orçamento gratuito para meu site.')}`;
</script>

<svelte:head>
	<title>Zan.IA Web Design — Sites Profissionais para Negócios Locais</title>
	<meta name="description" content="Site profissional para seu negócio local. Apareça no Google, conquiste credibilidade e pare de perder clientes. Design moderno, SEO e WhatsApp integrado." />
	<meta name="color-scheme" content="light" />
</svelte:head>

<div class="lp">
	<!-- ═══════════ NAV ═══════════ -->
	<header class="lp__nav">
		<div class="lp__nav-inner">
			<a href="/local" class="lp__logo">
				<span class="lp__logo-icon">Z</span>
				<span class="lp__logo-text">Zan.IA</span>
				<span class="lp__logo-tag">Web Design</span>
			</a>
			<!-- svelte-ignore a11y_invalid_attribute -->
			<a href={whatsappUrl} target="_blank" rel="noopener noreferrer" class="lp__btn lp__btn--sm">Solicitar Orçamento</a>
		</div>
	</header>

	<!-- ═══════════ HERO ═══════════ -->
	<section class="lp__section lp__hero">
		<div class="lp__hero-grid">
			<div class="lp__hero-content">
				<div class="lp__badge">
					<span class="lp__badge-dot"></span>
					Atenção
				</div>
				<h1 class="lp__hero-title">
					Seu negócio não aparece
					<span class="lp__hero-title--hl">no Google?</span>
				</h1>
				<p class="lp__hero-sub">
					Tenha um site profissional, rápido e otimizado para aparecer no topo das buscas. Por um valor que cabe no seu bolso.
				</p>
				<div class="lp__hero-actions">
					<!-- svelte-ignore a11y_invalid_attribute -->
					<a href={whatsappUrl} target="_blank" rel="noopener noreferrer" class="lp__btn lp__btn--primary">
						Quero um Site Profissional
						<span class="material-symbols-outlined">arrow_forward</span>
					</a>
					<a href="#solucao" class="lp__btn lp__btn--outline">Ver Soluções</a>
				</div>
			</div>
			<div class="lp__hero-mockup" aria-hidden="true">
				<div class="lp__phone">
					<div class="lp__phone-notch"></div>
					<div class="lp__phone-screen">
						<div class="lp__phone-browser">
							<span class="lp__phone-dot lp__phone-dot--r"></span>
							<span class="lp__phone-dot lp__phone-dot--y"></span>
							<span class="lp__phone-dot lp__phone-dot--g"></span>
							<span class="lp__phone-url">seunegocio.com.br</span>
						</div>
						<div class="lp__phone-body">
							<div class="lp__phone-menu">☰</div>
							<div class="lp__phone-brand">Seu Negócio</div>
							<div class="lp__phone-heading">Serviços Premium</div>
							<div class="lp__phone-text">Qualidade e confiança para você e sua família desde 2010.</div>
							<div class="lp__phone-cta">Falar no WhatsApp</div>
							<div class="lp__phone-svc">
								<div class="lp__phone-svc-img"></div>
								<div class="lp__phone-svc-name">Serviço Principal</div>
							</div>
							<div class="lp__phone-svc">
								<div class="lp__phone-svc-img"></div>
								<div class="lp__phone-svc-name">Atendimento VIP</div>
							</div>
						</div>
					</div>
				</div>
			</div>
		</div>
	</section>

	<!-- ═══════════ URGENCY ═══════════ -->
	<section class="lp__section">
		<div class="lp__container">
			<div class="lp__section-header">
				<h2 class="lp__section-title">Por que sua empresa <span class="lp__text-hl">PRECISA</span> de um site hoje?</h2>
				<p class="lp__section-sub">Estar fora da internet é entregar seus clientes de bandeja para quem já tem um site.</p>
			</div>
			<div class="lp__grid-3">
				<article class="lp__urgency-card">
					<div class="lp__urgency-icon lp__urgency-icon--red">
						<span class="material-symbols-outlined">cancel</span>
					</div>
					<h3 class="lp__card-title">Sem site = Invisível no Google</h3>
					<p class="lp__card-text">Sua empresa não existe para quem pesquisa. Cada busca é um cliente indo para o concorrente.</p>
				</article>
				<article class="lp__urgency-card lp__urgency-card--featured">
					<div class="lp__urgency-icon lp__urgency-icon--orange">
						<span class="material-symbols-outlined">warning</span>
					</div>
					<h3 class="lp__card-title">Perda de credibilidade profissional</h3>
					<p class="lp__card-text">Clientes desconfiam de negócios sem site. Um site constrói confiança instantânea.</p>
				</article>
				<article class="lp__urgency-card">
					<div class="lp__urgency-icon lp__urgency-icon--amber">
						<span class="material-symbols-outlined">dangerous</span>
					</div>
					<h3 class="lp__card-title">Depender só do Instagram é um risco</h3>
					<p class="lp__card-text">O algoritmo muda, o alcance cai. Um site é 100% seu, sem algoritmos.</p>
				</article>
			</div>
		</div>
	</section>

	<!-- ═══════════ SOLUTION ═══════════ -->
	<section class="lp__section lp__section--alt" id="solucao">
		<div class="lp__container">
			<div class="lp__section-header">
				<h2 class="lp__section-title">A Solução Completa para o seu Negócio</h2>
				<p class="lp__section-sub">Tudo que você precisa em um só lugar: design, tecnologia e suporte.</p>
			</div>
			<div class="lp__grid-4">
				<article class="lp__solution-card">
					<div class="lp__solution-icon">
						<span class="material-symbols-outlined" aria-hidden="true">phone_iphone</span>
					</div>
					<h3 class="lp__card-title">Design Moderno & 100% Mobile</h3>
					<p class="lp__card-text">Site que reflete sua marca e carrega perfeitamente em qualquer celular — onde 90% dos seus clientes estão.</p>
				</article>
				<article class="lp__solution-card">
					<div class="lp__solution-icon">
						<span class="material-symbols-outlined" aria-hidden="true">chat</span>
					</div>
					<h3 class="lp__card-title">Botão WhatsApp Integrado</h3>
					<p class="lp__card-text">Facilite o contato direto e feche vendas na hora. Seu cliente fala com você com um toque.</p>
				</article>
				<article class="lp__solution-card">
					<div class="lp__solution-icon">
						<span class="material-symbols-outlined" aria-hidden="true">search</span>
					</div>
					<h3 class="lp__card-title">SEO Local Otimizado</h3>
					<p class="lp__card-text">Apareça no topo para quem busca seu serviço na sua região. Google Meu Negócio configurado.</p>
				</article>
				<article class="lp__solution-card">
					<div class="lp__solution-icon">
						<span class="material-symbols-outlined" aria-hidden="true">bolt</span>
					</div>
					<h3 class="lp__card-title">Velocidade Ultrarrápida</h3>
					<p class="lp__card-text">Seu site carrega em menos de 3 segundos. Performance nota máxima no Google.</p>
				</article>
			</div>
		</div>
	</section>

	<!-- ═══════════ PROCESS ═══════════ -->
	<section class="lp__section">
		<div class="lp__container">
			<div class="lp__section-header">
				<h2 class="lp__section-title">Processo Simples, Rápido e Econômico</h2>
				<p class="lp__section-sub">Nós cuidamos de toda a parte técnica, hospedagem e design. Você foca em atender os novos clientes.</p>
			</div>
			<div class="lp__process">
				<div class="lp__process-item">
					<span class="material-symbols-outlined lp__process-check" aria-hidden="true">check_circle</span>
					<span class="lp__process-text">Entrega em 7 dias</span>
				</div>
				<div class="lp__process-item">
					<span class="material-symbols-outlined lp__process-check" aria-hidden="true">check_circle</span>
					<span class="lp__process-text">Suporte via WhatsApp</span>
				</div>
				<div class="lp__process-item">
					<span class="material-symbols-outlined lp__process-check" aria-hidden="true">check_circle</span>
					<span class="lp__process-text">Parcelamento Facilitado</span>
				</div>
			</div>
		</div>
	</section>

	<!-- ═══════════ CTA ═══════════ -->
	<section class="lp__section">
		<div class="lp__container">
			<div class="lp__cta-card">
				<h2 class="lp__cta-title">Não deixe sua concorrência dominar o Google</h2>
				<p class="lp__cta-text">Sua presença digital começa agora. Solicite seu orçamento gratuito.</p>
				<!-- svelte-ignore a11y_invalid_attribute -->
				<a href={whatsappUrl} target="_blank" rel="noopener noreferrer" class="lp__btn lp__btn--primary lp__btn--lg">
					<span class="material-symbols-outlined">chat</span>
					Solicitar Orçamento Grátis
				</a>
				<p class="lp__cta-note">Resposta em até 10 minutos • Sem compromisso</p>
			</div>
		</div>
	</section>

	<!-- ═══════════ FOOTER ═══════════ -->
	<footer class="lp__footer">
		<div class="lp__footer-inner">
			<div class="lp__footer-brand">
				<span class="lp__logo-text">Zan.IA</span>
				<span class="lp__footer-tag">Web Design</span>
			</div>
			<div class="lp__footer-links">
				<a href="/sistemas">Serviços</a>
				<a href="/#solucoes">Portfólio</a>
				<a href="/local#solucao">Soluções</a>
				<a href="/#contato">Contato</a>
			</div>
			<p class="lp__footer-copy">© 2026 Zan.IA Web Design. Todos os direitos reservados.</p>
		</div>
	</footer>
</div>

<style>
	/* ═══════════════════════════════════════════════════════ */
	/* ZAN.IA WEB DESIGN — Light Theme Landing Page           */
	/* Design System: Stitch AI — Professional Agency & SaaS  */
	/* ═══════════════════════════════════════════════════════ */

	.lp {
		/* Tokens */
		--lp-bg: #f7f9fb;
		--lp-surface: #ffffff;
		--lp-surface-alt: #f1f5f9;
		--lp-primary: #2563eb;
		--lp-primary-hover: #1d4ed8;
		--lp-primary-light: #eff6ff;
		--lp-text: #0f172a;
		--lp-text-secondary: #475569;
		--lp-text-muted: #94a3b8;
		--lp-border: #e2e8f0;
		--lp-border-light: #f1f5f9;
		--lp-red: #dc2626;
		--lp-red-light: #fef2f2;
		--lp-orange: #ea580c;
		--lp-orange-light: #fff7ed;
		--lp-amber: #d97706;
		--lp-amber-light: #fffbeb;
		--lp-green: #16a34a;
		--lp-shadow-sm: 0 1px 3px rgba(0,0,0,0.08);
		--lp-shadow-md: 0 4px 12px rgba(0,0,0,0.1);
		--lp-shadow-lg: 0 10px 15px -3px rgba(0,0,0,0.1), 0 4px 6px -4px rgba(0,0,0,0.05);
		--lp-radius-sm: 6px;
		--lp-radius: 8px;
		--lp-radius-lg: 12px;
		--lp-radius-xl: 16px;
		--lp-radius-full: 9999px;
		--lp-font-heading: 'Space Grotesk', 'Inter', sans-serif;
		--lp-font-body: 'Geist', 'Inter', sans-serif;
		--lp-max: 1160px;
		--lp-pad: 20px;

		background: var(--lp-bg);
		color: var(--lp-text);
		font-family: var(--lp-font-body);
		font-size: 16px;
		line-height: 1.5;
		-webkit-font-smoothing: antialiased;
		min-height: 100vh;
	}

	.lp *, .lp *::before, .lp *::after { box-sizing: border-box; margin: 0; padding: 0; }

	/* ── Nav ── */
	.lp__nav {
		position: sticky; top: 0; z-index: 100;
		background: rgba(255,255,255,0.92);
		backdrop-filter: blur(12px); -webkit-backdrop-filter: blur(12px);
		border-bottom: 1px solid var(--lp-border-light);
	}
	.lp__nav-inner {
		max-width: var(--lp-max); margin: 0 auto;
		padding: 14px var(--lp-pad);
		display: flex; align-items: center; justify-content: space-between;
	}
	.lp__logo { display: flex; align-items: center; gap: 10px; text-decoration: none; }
	.lp__logo-icon {
		width: 36px; height: 36px;
		background: var(--lp-primary); color: #fff;
		font-family: var(--lp-font-heading); font-weight: 800; font-size: 18px;
		border-radius: var(--lp-radius-sm);
		display: flex; align-items: center; justify-content: center;
	}
	.lp__logo-text { font-family: var(--lp-font-heading); font-weight: 700; font-size: 20px; color: var(--lp-text); }
	.lp__logo-tag { font-size: 12px; color: var(--lp-text-muted); font-weight: 400; margin-left: 4px; }

	/* ── Buttons ── */
	.lp__btn {
		display: inline-flex; align-items: center; gap: 8px;
		font-family: var(--lp-font-heading); font-weight: 600; font-size: 15px;
		padding: 12px 24px; border-radius: var(--lp-radius);
		text-decoration: none; cursor: pointer; transition: all 0.2s;
		border: 2px solid transparent; white-space: nowrap;
	}
	.lp__btn--sm { padding: 8px 18px; font-size: 14px; }
	.lp__btn--lg { padding: 16px 32px; font-size: 17px; }
	.lp__btn--primary { background: var(--lp-primary); color: #fff; border-color: var(--lp-primary); }
	.lp__btn--primary:hover { background: var(--lp-primary-hover); border-color: var(--lp-primary-hover); transform: translateY(-1px); box-shadow: var(--lp-shadow-md); }
	.lp__btn--outline { background: #fff; color: var(--lp-primary); border-color: var(--lp-border); }
	.lp__btn--outline:hover { border-color: var(--lp-primary); background: var(--lp-primary-light); }

	/* ── Section ── */
	.lp__section { padding: 80px var(--lp-pad); }
	.lp__section--alt { background: var(--lp-surface-alt); }
	.lp__container { max-width: var(--lp-max); margin: 0 auto; }
	.lp__section-header { text-align: center; margin-bottom: 56px; }
	.lp__section-title {
		font-family: var(--lp-font-heading); font-size: 32px; font-weight: 700;
		color: var(--lp-text); line-height: 1.2; letter-spacing: -0.02em;
	}
	.lp__text-hl { color: var(--lp-red); }
	.lp__section-sub { font-size: 18px; color: var(--lp-text-secondary); max-width: 36rem; margin: 16px auto 0; line-height: 1.6; }
	.lp__card-title { font-family: var(--lp-font-heading); font-weight: 600; font-size: 18px; color: var(--lp-text); margin-bottom: 6px; }
	.lp__card-text { font-size: 15px; color: var(--lp-text-secondary); line-height: 1.5; }

	/* ── Hero ── */
	.lp__hero { padding-top: 40px; padding-bottom: 80px; }
	.lp__hero-grid { max-width: var(--lp-max); margin: 0 auto; display: grid; grid-template-columns: 1fr; gap: 48px; align-items: center; }
	.lp__hero-content { display: flex; flex-direction: column; gap: 24px; }
	.lp__badge {
		display: inline-flex; align-items: center; gap: 8px; align-self: flex-start;
		padding: 6px 16px; border-radius: var(--lp-radius-full);
		background: var(--lp-red-light); color: var(--lp-red);
		font-size: 14px; font-weight: 600; font-family: var(--lp-font-heading);
		border: 1px solid rgba(220,38,38,0.2);
	}
	.lp__badge-dot { width: 8px; height: 8px; border-radius: 50%; background: var(--lp-red); animation: lp-pulse 2s ease-in-out infinite; }
	@keyframes lp-pulse { 0%,100%{opacity:1}50%{opacity:.4} }

	.lp__hero-title {
		font-family: var(--lp-font-heading); font-weight: 800;
		font-size: 36px; line-height: 1.15; letter-spacing: -0.03em; color: var(--lp-text);
	}
	.lp__hero-title--hl { color: var(--lp-primary); }
	.lp__hero-sub { font-size: 17px; color: var(--lp-text-secondary); line-height: 1.6; max-width: 30rem; }
	.lp__hero-actions { display: flex; flex-wrap: wrap; gap: 12px; margin-top: 8px; }

	/* ── Phone Mockup ── */
	.lp__hero-mockup { display: flex; justify-content: center; }
	.lp__phone {
		width: 280px; height: 560px;
		background: #0f172a; border-radius: 32px; padding: 14px;
		box-shadow: 0 20px 50px rgba(0,0,0,0.15), 0 0 0 2px #1e293b;
		position: relative;
	}
	.lp__phone-notch {
		position: absolute; top: 18px; left: 50%; transform: translateX(-50%);
		width: 100px; height: 20px; background: #0f172a; border-radius: 0 0 14px 14px; z-index: 5;
	}
	.lp__phone-screen { width: 100%; height: 100%; background: #ffffff; border-radius: 20px; overflow: hidden; display: flex; flex-direction: column; }
	.lp__phone-browser { display: flex; align-items: center; gap: 5px; padding: 10px 12px; background: #f8fafc; border-bottom: 1px solid #e2e8f0; }
	.lp__phone-dot { width: 7px; height: 7px; border-radius: 50%; flex-shrink: 0; }
	.lp__phone-dot--r { background: #ef4444; } .lp__phone-dot--y { background: #f59e0b; } .lp__phone-dot--g { background: #22c55e; }
	.lp__phone-url { flex: 1; height: 16px; margin-left: 8px; background: #f1f5f9; border-radius: 6px; font-size: 8px; color: #94a3b8; padding-left: 8px; display: flex; align-items: center; }
	.lp__phone-body { padding: 16px 14px; display: flex; flex-direction: column; gap: 10px; }
	.lp__phone-menu { font-size: 18px; color: #475569; align-self: flex-end; }
	.lp__phone-brand { font-size: 11px; font-weight: 700; color: var(--lp-primary); text-transform: uppercase; letter-spacing: 0.05em; }
	.lp__phone-heading { font-family: var(--lp-font-heading); font-weight: 700; font-size: 20px; color: #0f172a; line-height: 1.3; }
	.lp__phone-text { font-size: 10px; color: #64748b; line-height: 1.5; }
	.lp__phone-cta { background: var(--lp-primary); color: #fff; font-size: 11px; font-weight: 600; text-align: center; padding: 10px; border-radius: 8px; margin-top: 4px; }
	.lp__phone-svc { display: flex; align-items: center; gap: 10px; padding: 10px 12px; background: #f8fafc; border: 1px solid #e2e8f0; border-radius: 8px; }
	.lp__phone-svc-img { width: 32px; height: 32px; background: #e2e8f0; border-radius: 6px; flex-shrink: 0; }
	.lp__phone-svc-name { font-size: 11px; font-weight: 500; color: #334155; }

	/* ── Urgency Cards ── */
	.lp__grid-3 { display: grid; grid-template-columns: 1fr; gap: 20px; }
	.lp__urgency-card {
		background: var(--lp-surface); border: 1px solid var(--lp-border);
		border-radius: var(--lp-radius-lg); padding: 28px 24px;
		box-shadow: var(--lp-shadow-sm); transition: box-shadow 0.3s, transform 0.3s;
		position: relative; overflow: hidden;
	}
	.lp__urgency-card::before { content: ''; position: absolute; left: 0; top: 0; bottom: 0; width: 4px; background: var(--lp-border); }
	.lp__urgency-card--featured { box-shadow: var(--lp-shadow-md); border-color: #bfdbfe; }
	.lp__urgency-card--featured::before { background: var(--lp-primary); }
	.lp__urgency-card:hover { transform: translateY(-4px); box-shadow: var(--lp-shadow-lg); }
	.lp__urgency-icon { width: 48px; height: 48px; border-radius: var(--lp-radius); margin-bottom: 16px; display: flex; align-items: center; justify-content: center; }
	.lp__urgency-icon .material-symbols-outlined { font-size: 28px; }
	.lp__urgency-icon--red { background: var(--lp-red-light); color: var(--lp-red); }
	.lp__urgency-icon--orange { background: var(--lp-orange-light); color: var(--lp-orange); }
	.lp__urgency-icon--amber { background: var(--lp-amber-light); color: var(--lp-amber); }

	/* ── Solution Cards ── */
	.lp__grid-4 { display: grid; grid-template-columns: 1fr; gap: 20px; }
	.lp__solution-card {
		background: var(--lp-surface); border: 1px solid var(--lp-border);
		border-radius: var(--lp-radius-lg); padding: 32px 24px;
		text-align: center; box-shadow: var(--lp-shadow-sm);
		transition: box-shadow 0.3s, transform 0.3s;
	}
	.lp__solution-card:hover { transform: translateY(-4px); box-shadow: var(--lp-shadow-md); }
	.lp__solution-icon {
		width: 64px; height: 64px; border-radius: var(--lp-radius);
		background: var(--lp-primary-light); color: var(--lp-primary);
		display: flex; align-items: center; justify-content: center;
		margin: 0 auto 16px;
	}
	.lp__solution-icon .material-symbols-outlined { font-size: 36px; }

	/* ── Process ── */
	.lp__process { display: flex; flex-wrap: wrap; justify-content: center; gap: 16px; max-width: 42rem; margin: 0 auto; }
	.lp__process-item {
		display: flex; align-items: center; gap: 12px;
		padding: 16px 24px; background: var(--lp-surface);
		border: 1px solid var(--lp-border); border-radius: var(--lp-radius-lg);
		box-shadow: var(--lp-shadow-sm);
	}
	.lp__process-check { font-size: 24px; color: var(--lp-green); flex-shrink: 0; font-variation-settings: 'FILL' 1; }
	.lp__process-text { font-family: var(--lp-font-heading); font-weight: 600; font-size: 16px; color: var(--lp-text); }

	/* ── CTA Card ── */
	.lp__cta-card {
		background: linear-gradient(135deg, var(--lp-primary-light), #dbeafe);
		border: 1px solid #bfdbfe;
		border-radius: var(--lp-radius-xl); padding: 56px 32px;
		text-align: center; display: flex; flex-direction: column; align-items: center; gap: 20px;
	}
	.lp__cta-title { font-family: var(--lp-font-heading); font-weight: 700; font-size: 28px; color: var(--lp-text); line-height: 1.2; }
	.lp__cta-text { font-size: 17px; color: var(--lp-text-secondary); max-width: 28rem; line-height: 1.6; }
	.lp__cta-note { font-size: 14px; color: var(--lp-text-muted); }

	/* ── Footer ── */
	.lp__footer { background: var(--lp-surface); border-top: 1px solid var(--lp-border); padding: 40px var(--lp-pad); }
	.lp__footer-inner { max-width: var(--lp-max); margin: 0 auto; text-align: center; }
	.lp__footer-brand { display: flex; align-items: center; justify-content: center; gap: 8px; margin-bottom: 16px; }
	.lp__footer-tag { font-size: 14px; color: var(--lp-text-muted); }
	.lp__footer-links { display: flex; justify-content: center; gap: 24px; margin-bottom: 16px; flex-wrap: wrap; }
	.lp__footer-links a { font-size: 14px; color: var(--lp-text-secondary); text-decoration: none; }
	.lp__footer-links a:hover { color: var(--lp-primary); }
	.lp__footer-copy { font-size: 13px; color: var(--lp-text-muted); }

	/* ── Responsive ── */
	@media (min-width: 768px) {
		.lp__section { padding: 100px 40px; }
		.lp__hero { padding-top: 60px; padding-bottom: 100px; }
		.lp__hero-grid { grid-template-columns: 1.1fr 1fr; }
		.lp__hero-title { font-size: 48px; }
		.lp__section-title { font-size: 38px; }
		.lp__cta-title { font-size: 32px; }
		.lp__grid-3, .lp__grid-4 { grid-template-columns: repeat(2, 1fr); }
	}
	@media (min-width: 1024px) {
		.lp__hero-title { font-size: 56px; }
		.lp__section-title { font-size: 42px; }
		.lp__cta-title { font-size: 36px; }
		.lp__grid-3 { grid-template-columns: repeat(3, 1fr); }
		.lp__grid-4 { grid-template-columns: repeat(4, 1fr); }
	}
</style>
