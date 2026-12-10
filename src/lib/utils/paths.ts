import { base } from '$app/paths';

/** Prefixa caminhos internos (`/...`) com o base path configurado no SvelteKit. */
export function resolveHref(href: string): string {
	return href.startsWith('/') ? base + href : href;
}
