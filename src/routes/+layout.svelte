<script lang="ts">
	import '$lib/app.css';
	import Header from '$lib/components/Header.svelte';
	import Footer from '$lib/components/Footer.svelte';
	import FloatingWhatsApp from '$lib/components/FloatingWhatsApp.svelte';

	let { children } = $props();
	let menuOpen = $state(false);
</script>

<a href="#main-content" class="skip-link">Pular para conteúdo</a>
<Header bind:menuOpen />
<div
	class="layout__content"
	class:layout__content--menu-open={menuOpen}
	inert={menuOpen || undefined}
>
	<main id="main-content" class="layout__main">
		{@render children()}
	</main>
	<Footer />
	<FloatingWhatsApp />
</div>

<style>
	/* ── Skip Link ── */
	.skip-link {
		position: absolute;
		top: -100%;
		left: 16px;
		z-index: 100;
		padding: 12px 20px;
		background: var(--color-primary-container);
		color: var(--color-on-primary-container);
		font-family: var(--font-body);
		font-size: var(--font-size-body-md);
		font-weight: var(--font-weight-medium);
		border-radius: var(--radius-sm);
		text-decoration: none;
		transition: top 0.2s;
	}

	.skip-link:focus {
		top: 8px;
	}

	/* ── Layout ── */
	.layout__main {
		padding-top: var(--header-height);
	}

	/* Enquanto o drawer está aberto, o FAB não deve pintar sobre o overlay. */
	.layout__content--menu-open :global(.floating-whatsapp) {
		opacity: 0;
		pointer-events: none;
	}
</style>
