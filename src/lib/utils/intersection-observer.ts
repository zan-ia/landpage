/**
 * Cria e conecta um IntersectionObserver com guarda para ambientes restritos.
 *
 * Mesma estratégia do ScrollAnimation (#43): sem `IntersectionObserver`
 * (`typeof` indefinido) ou com construtor que lança, retorna `null` e o
 * componente aplica o fallback local definido na #62.
 *
 * SSR-safe: só referencia o global dentro da função. Chamar apenas em
 * `$effect` (client-side), nunca no escopo do módulo.
 */
export function createIntersectionObserver(
	element: Element,
	callback: IntersectionObserverCallback,
	options?: IntersectionObserverInit,
): IntersectionObserver | null {
	if (typeof IntersectionObserver === 'undefined') return null;

	let observer: IntersectionObserver | undefined;

	try {
		observer = new IntersectionObserver(callback, options);
		observer.observe(element);
		return observer;
	} catch {
		observer?.disconnect();
		return null;
	}
}
