<script lang="ts">
	import site from '$lib/data/site.json';

	type JsonLd = Record<string, unknown>;

	let {
		title,
		description,
		path,
		image = `${site.site.url}/assets/images/cover-1536.webp`,
		imageWidth = 1536,
		imageHeight = 1024,
		type = 'website',
		noindex = false,
		jsonLd,
	}: {
		title: string;
		description: string;
		/** Caminho absoluto da rota, sem barra final (home: "/"). */
		path: string;
		image?: string;
		imageWidth?: number;
		imageHeight?: number;
		type?: 'website' | 'article';
		noindex?: boolean;
		jsonLd?: JsonLd;
	} = $props();

	const canonicalUrl = $derived(new URL(path, site.site.url).href);
	const imageUrl = $derived(new URL(image, site.site.url).href);
	const jsonLdText = $derived(jsonLd ? JSON.stringify(jsonLd).replace(/</g, '\\u003c') : '');
</script>

<svelte:head>
	<title>{title}</title>
	<meta name="description" content={description} />

	{#if noindex}
		<meta name="robots" content="noindex" />
	{:else}
		<link rel="canonical" href={canonicalUrl} />

		<meta property="og:type" content={type} />
		<meta property="og:site_name" content={site.site.name} />
		<meta property="og:locale" content="pt_BR" />
		<meta property="og:title" content={title} />
		<meta property="og:description" content={description} />
		<meta property="og:url" content={canonicalUrl} />
		<meta property="og:image" content={imageUrl} />
		<meta property="og:image:width" content={String(imageWidth)} />
		<meta property="og:image:height" content={String(imageHeight)} />

		<meta name="twitter:card" content="summary_large_image" />
		<meta name="twitter:title" content={title} />
		<meta name="twitter:description" content={description} />
		<meta name="twitter:image" content={imageUrl} />
	{/if}

	{#if jsonLdText && !noindex}
		<!-- Svelte 5 trata filhos de <script> como texto cru; injetar a tag inteira é a única forma de o JSON-LD ser emitido. -->
		<!-- eslint-disable-next-line svelte/no-at-html-tags -- JSON-LD serializado de dados controlados; sem entrada de usuário. -->
		{@html `<script type="application/ld+json">${jsonLdText}</script>`}
	{/if}
</svelte:head>
