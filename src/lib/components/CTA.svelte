<script lang="ts">
	import site from '$lib/data/site.json';
	import { getWhatsAppUrl } from '$lib/utils/whatsapp';

	const whatsappUrl = getWhatsAppUrl();
</script>

<section class="cta" id="contato">
	<div class="cta__card glass-panel glass-panel--elevated">
		<h2 class="cta__title">Pronto para liderar a revolução no seu setor?</h2>
		<p class="cta__text">
			Nossa equipe de especialistas está pronta para diagnosticar sua infraestrutura atual.
		</p>
		<a
			class="btn btn--whatsapp btn--lg"
			href={whatsappUrl}
			target="_blank"
			rel="noopener noreferrer"
		>
			<span class="material-symbols-outlined">chat</span>
			{site.whatsapp.label}
		</a>
	</div>
</section>

<style>
	.cta {
		padding: var(--section-padding) var(--content-gutter);
		text-align: center;
	}

	@media (min-width: 768px) {
		.cta {
			padding: var(--section-padding-desktop) var(--content-gutter-desktop);
		}
	}

	.cta__card {
		max-width: 42rem;
		margin: 0 auto;
		padding: 40px;
		border-top: 4px solid var(--color-primary);
		box-shadow: var(--shadow-glow-primary);
		display: flex;
		flex-direction: column;
		align-items: center;
		gap: 16px;
	}

	.cta__title {
		font-family: var(--font-display);
		font-size: var(--font-size-headline-md);
		color: var(--color-on-surface);
		margin-bottom: 8px;
	}

	.cta__text {
		font-family: var(--font-body);
		font-size: var(--font-size-body-md);
		color: var(--color-on-surface-variant);
		margin-bottom: 16px;
	}
</style>
