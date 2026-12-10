<script lang="ts">
	import Hero from '$lib/components/Hero.svelte';
	import Authority from '$lib/components/Authority.svelte';
	import Solutions from '$lib/components/Solutions.svelte';
	import Differential from '$lib/components/Differential.svelte';
	import Testimonials from '$lib/components/Testimonials.svelte';
	import CTA from '$lib/components/CTA.svelte';
	import ScrollAnimation from '$lib/components/ScrollAnimation.svelte';
	import Seo from '$lib/components/Seo.svelte';
	import site from '$lib/data/site.json';

	const jsonLd = {
		'@context': 'https://schema.org',
		'@graph': [
			{
				'@type': 'Organization',
				'@id': `${site.site.url}/#organization`,
				name: site.site.name,
				url: `${site.site.url}/`,
				logo: `${site.site.url}/assets/images/zania.logo.ico`,
				description:
					'Empresa de tecnologia e inteligência artificial: websites, sistemas de IA, automação e produção de mídia assistida por IA.',
				contactPoint: {
					'@type': 'ContactPoint',
					contactType: 'sales',
					telephone: `+${site.whatsapp.phone}`,
					availableLanguage: ['pt-BR'],
					url: `https://wa.me/${site.whatsapp.phone}`
				}
			},
			{
				'@type': 'WebSite',
				'@id': `${site.site.url}/#website`,
				url: `${site.site.url}/`,
				name: site.site.name,
				inLanguage: 'pt-BR',
				publisher: { '@id': `${site.site.url}/#organization` }
			}
		]
	};
</script>

<Seo
	title="ZAN.IA | Sites, Agentes de IA e Fábrica de Mídia"
	description="Sites, agentes de IA, automação e fábrica de mídia. Tecnologia de ponta e conteúdo de elite com preço acessível. Fale com um especialista."
	path="/"
	jsonLd={jsonLd}
/>

<Hero />
<ScrollAnimation><Authority /></ScrollAnimation>
<ScrollAnimation><Solutions /></ScrollAnimation>
<ScrollAnimation><Differential /></ScrollAnimation>
<ScrollAnimation><Testimonials /></ScrollAnimation>
<ScrollAnimation><CTA /></ScrollAnimation>
