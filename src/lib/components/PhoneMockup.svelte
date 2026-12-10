<script lang="ts">
	// Mockup decorativo (Google Maps + WhatsApp) — conteúdo estático, sem props.
</script>

<div class="phone-mockup" aria-hidden="true">
	<div class="phone-mockup__device">
		<div class="phone-mockup__notch"></div>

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

<style>
	.phone-mockup {
		/* ── Paleta local do mockup (NÃO são tokens do design system) ──
		   Cores de terceiros (Google Maps, WhatsApp) e do aparelho mantidas
		   literais para fidelidade visual; centralizadas aqui para eliminar
		   hex solto no restante do CSS (#54). */
		--mockup-device-bg: var(--color-surface); /* #0c1324 — igual ao token */
		--mockup-white: #fff;
		--mockup-black: #000;
		--mockup-text: #202124;
		--mockup-text-muted: #5f6368;
		--mockup-text-faint: #bdc1c6;
		--mockup-google-red: #ea4335;
		--mockup-google-yellow: #fbbc04;
		--mockup-google-surface-muted: #f1f3f4;
		--mockup-map-bg: linear-gradient(
			135deg,
			#e8f0fe 0%,
			#d2e3fc 30%,
			#c6dafc 50%,
			#e8eaed 70%,
			#f8f9fa 100%
		);
		--mockup-map-road: #fff;
		--mockup-map-park-1: #c8e6a0;
		--mockup-map-park-2: #b5d99c;
		--mockup-map-park-3: #d4ecc1;
		--mockup-wa-header-bg: #075e54;
		--mockup-wa-avatar-bg: #128c7e;
		--mockup-wa-chat-bg: #efeae2;
		--mockup-wa-bubble-in: #fff;
		--mockup-wa-bubble-out: #dcf8c6;
		--mockup-wa-input-bg: #f0f2f5;
		--mockup-wa-meta: #8696a0;

		position: relative;
		display: flex;
		justify-content: center;
		align-items: center;
		min-height: 480px;
	}

	.phone-mockup__device {
		width: 240px;
		height: 480px;
		background: var(--mockup-device-bg);
		border-radius: 36px;
		padding: 12px;
		border: 1px solid rgba(186, 242, 255, 0.2);
		box-shadow:
			0 20px 60px rgba(0, 0, 0, 0.4),
			0 0 0 1px rgba(186, 242, 255, 0.05) inset;
		position: relative;
		transform: rotate(-2deg);
		transition: transform 0.5s ease;
		overflow: hidden;
	}

	.phone-mockup__device:hover {
		transform: rotate(0deg) scale(1.02);
	}

	.phone-mockup__notch {
		position: absolute;
		top: 12px;
		left: 50%;
		transform: translateX(-50%);
		width: 80px;
		height: 20px;
		background: var(--mockup-black);
		border-radius: 12px;
		z-index: 20;
	}

	/* ═══════════════════════════════════════════ */
	/* RESULT SCREEN: Google Maps + WhatsApp      */
	/* ═══════════════════════════════════════════ */
	.result-screen {
		width: 100%;
		height: 100%;
		background: var(--mockup-white);
		border-radius: 24px;
		overflow: hidden;
		display: flex;
		flex-direction: column;
		font-family: var(--font-body);
		color: var(--mockup-text);
	}

	/* Status bar */
	.result-screen__status-bar {
		display: flex;
		justify-content: space-between;
		align-items: center;
		padding: 6px 16px 4px;
		font-size: 9px;
		font-weight: 600;
		background: var(--mockup-white);
	}

	.result-screen__status-icons {
		display: flex;
		align-items: center;
		gap: 4px;
	}

	.result-screen__signal {
		width: 12px;
		height: 8px;
		background: linear-gradient(
			to top,
			var(--mockup-text) 20%,
			var(--mockup-text) 40%,
			var(--mockup-text) 60%,
			var(--mockup-text) 80%,
			var(--mockup-text) 100%
		);
		border-radius: 1px;
	}
	.result-screen__wifi {
		width: 10px;
		height: 8px;
		border: 1.5px solid var(--mockup-text);
		border-top: none;
		border-radius: 0 0 50% 50%;
	}

	.result-screen__battery {
		width: 16px;
		height: 8px;
		border: 1.2px solid var(--mockup-text);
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
		background: var(--mockup-text);
		border-radius: 0 1px 1px 0;
	}
	.result-screen__battery::after {
		content: '';
		display: block;
		width: 100%;
		height: 100%;
		background: var(--mockup-text);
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
		background: var(--mockup-white);
		border-radius: 20px;
		box-shadow: 0 2px 6px rgba(0, 0, 0, 0.15);
		font-size: 10px;
		color: var(--mockup-text-muted);
		z-index: 2;
	}

	.result-screen__maps-searchbar .material-symbols-outlined {
		font-size: 14px;
		color: var(--mockup-text-muted);
	}

	.result-screen__map {
		flex: 1;
		background: var(--mockup-map-bg);
		position: relative;
	}

	.result-screen__map::before {
		content: '';
		position: absolute;
		inset: 0;
		background:
			/* Horizontal roads (light gray) */
			linear-gradient(var(--mockup-map-road) 0%, var(--mockup-map-road) 100%) 0 28px / 100% 4px
				no-repeat,
			linear-gradient(var(--mockup-map-road) 0%, var(--mockup-map-road) 100%) 0 56px / 100% 4px
				no-repeat,
			linear-gradient(var(--mockup-map-road) 0%, var(--mockup-map-road) 100%) 0 84px / 100% 3px
				no-repeat,
			/* Vertical roads */
			linear-gradient(to right, var(--mockup-map-road) 0%, var(--mockup-map-road) 100%) 32px 0 / 3px
				100% no-repeat,
			linear-gradient(to right, var(--mockup-map-road) 0%, var(--mockup-map-road) 100%) 96px 0 / 4px
				100% no-repeat,
			linear-gradient(to right, var(--mockup-map-road) 0%, var(--mockup-map-road) 100%) 160px 0 /
				3px 100% no-repeat,
			/* Parks / green areas */
			radial-gradient(ellipse at 15% 35%, var(--mockup-map-park-1) 0%, transparent 35%),
			radial-gradient(ellipse at 80% 70%, var(--mockup-map-park-2) 0%, transparent 30%),
			radial-gradient(ellipse at 70% 20%, var(--mockup-map-park-3) 0%, transparent 25%);
		opacity: 0.6;
	}

	.result-screen__map-marker {
		position: absolute;
		top: 60%;
		left: 55%;
		transform: translate(-50%, -100%);
		z-index: 3;
		animation: bounce 1s ease-in-out infinite;
	}

	.result-screen__map-marker .material-symbols-outlined {
		font-size: 32px;
		color: var(--mockup-google-red);
		font-variation-settings: 'FILL' 1;
		filter: drop-shadow(0 2px 4px rgba(0, 0, 0, 0.3));
	}

	@keyframes bounce {
		0%,
		100% {
			transform: translate(-50%, -100%);
		}
		50% {
			transform: translate(-50%, -106%);
		}
	}

	@media (prefers-reduced-motion: reduce) {
		.result-screen__map-marker {
			animation: none;
		}
	}

	.result-screen__map-card {
		background: var(--mockup-white);
		margin: 0 8px 8px;
		border-radius: 12px;
		padding: 8px 10px;
		box-shadow: 0 -1px 8px rgba(0, 0, 0, 0.1);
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
		color: var(--mockup-text);
		white-space: nowrap;
		overflow: hidden;
		text-overflow: ellipsis;
	}

	.result-screen__map-card-rating {
		display: flex;
		align-items: center;
		gap: 3px;
		font-size: 8px;
		color: var(--mockup-text-muted);
		flex-wrap: nowrap;
	}

	.result-screen__map-card-rating .material-symbols-outlined {
		font-size: 10px;
		color: var(--mockup-google-yellow);
		font-variation-settings: 'FILL' 1;
	}

	.result-screen__rating-num {
		font-weight: 600;
		color: var(--mockup-text);
	}

	.result-screen__rating-dot {
		color: var(--mockup-text-faint);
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
		background: var(--mockup-google-surface-muted);
		padding: 5px 6px;
		border-radius: 14px;
		font-size: 8px;
		font-weight: 600;
		color: var(--mockup-text);
		flex: 1;
		min-width: 0;
		white-space: nowrap;
	}

	.result-screen__map-action--chat {
		background: var(--mockup-wa-bubble-out);
		color: var(--mockup-wa-header-bg);
	}

	.result-screen__map-action .material-symbols-outlined {
		font-size: 12px;
		color: inherit;
	}

	/* WhatsApp section */
	.result-screen__whatsapp {
		flex: 1;
		display: flex;
		flex-direction: column;
		background: var(--mockup-wa-chat-bg);
		background-image:
			radial-gradient(circle at 10% 20%, rgba(0, 0, 0, 0.015) 1px, transparent 1px),
			radial-gradient(circle at 90% 80%, rgba(0, 0, 0, 0.015) 1px, transparent 1px);
		background-size: 30px 30px;
	}

	.result-screen__whatsapp-header {
		display: flex;
		align-items: center;
		gap: 6px;
		padding: 6px 8px;
		background: var(--mockup-wa-header-bg);
		color: var(--mockup-white);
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
		background: var(--mockup-wa-avatar-bg);
		display: flex;
		align-items: center;
		justify-content: center;
		font-size: 9px;
		font-weight: 700;
		color: var(--mockup-white);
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
		min-width: 55%;
		max-width: 88%;
		padding: 5px 8px 4px 8px;
		border-radius: 8px;
		position: relative;
		font-size: 9px;
		line-height: 1.35;
	}

	.result-screen__msg--received {
		align-self: flex-start;
		background: var(--mockup-wa-bubble-in);
		border-top-left-radius: 2px;
		border-bottom-left-radius: 8px;
		border-bottom-right-radius: 8px;
		box-shadow: 0 1px 1px rgba(0, 0, 0, 0.08);
	}

	.result-screen__msg--sent {
		align-self: flex-end;
		background: var(--mockup-wa-bubble-out);
		border-top-right-radius: 2px;
		border-bottom-left-radius: 8px;
		border-bottom-right-radius: 8px;
		box-shadow: 0 1px 1px rgba(0, 0, 0, 0.08);
	}

	.result-screen__msg-body {
		display: block;
	}

	.result-screen__msg p {
		margin: 0;
		color: var(--mockup-text);
	}

	.result-screen__msg-time {
		display: block;
		text-align: right;
		font-size: 7px;
		color: var(--mockup-wa-meta);
		margin-top: 2px;
		line-height: 1;
	}

	.result-screen__whatsapp-input {
		display: flex;
		align-items: center;
		gap: 8px;
		padding: 6px 10px;
		background: var(--mockup-wa-input-bg);
		flex-shrink: 0;
	}

	.result-screen__whatsapp-input .material-symbols-outlined {
		font-size: 18px;
		color: var(--mockup-wa-meta);
		flex-shrink: 0;
	}

	.result-screen__whatsapp-input-field {
		flex: 1;
		height: 24px;
		background: var(--mockup-white);
		border-radius: 12px;
		display: flex;
		align-items: center;
		padding: 0 10px;
		font-size: 9px;
		color: var(--mockup-wa-meta);
	}
</style>
