<script lang="ts">
	import Hero from '$lib/components/Hero.svelte';
	import Authority from '$lib/components/Authority.svelte';
	import Solutions from '$lib/components/Solutions.svelte';
	import Differential from '$lib/components/Differential.svelte';
	import Testimonials from '$lib/components/Testimonials.svelte';
	import CTA from '$lib/components/CTA.svelte';
	import ScrollAnimation from '$lib/components/ScrollAnimation.svelte';
</script>

<ScrollAnimation><Hero /></ScrollAnimation>
<ScrollAnimation><Authority /></ScrollAnimation>
<ScrollAnimation><Solutions /></ScrollAnimation>
<ScrollAnimation><Differential /></ScrollAnimation>
<ScrollAnimation><Testimonials /></ScrollAnimation>
<ScrollAnimation><CTA /></ScrollAnimation>
