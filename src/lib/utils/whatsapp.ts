import site from '$lib/data/site.json';

/**
 * URL do WhatsApp institucional (`wa.me`) a partir de `site.json`.
 *
 * Fonte única do telefone e da mensagem — antes reconstruída em 9 arquivos (#54).
 * O texto é codificado com `encodeURIComponent`, mantendo o comportamento anterior.
 */
export function getWhatsAppUrl(): string {
	return `https://wa.me/${site.whatsapp.phone}?text=${encodeURIComponent(site.whatsapp.message)}`;
}
