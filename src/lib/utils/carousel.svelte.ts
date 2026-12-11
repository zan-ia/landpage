/**
 * State machine do carrossel de depoimentos.
 *
 * Módulo rune (`.svelte.ts`): exporta `CarouselController`, instanciado uma
 * única vez no `<script>` de `Testimonials.svelte`.
 *
 * Restrições de uso:
 * - instanciar **somente durante a inicialização do componente** (topo do
 *   `<script>`): `$effect` só é válido nessa fase (`effect_orphan` fora dela).
 *   Os efeitos criados no construtor pertencem à árvore do componente e são
 *   limpos no unmount.
 * - SSR-safe: nenhum `window`/`document`/`matchMedia`/`ResizeObserver` no
 *   escopo do módulo — os globais só aparecem dentro de `$effect` (no-op no
 *   servidor) ou de métodos chamados no cliente.
 * - instância única por componente; sem `destroy()` manual — cada efeito
 *   devolve o próprio cleanup (timers, listeners, observers, rAF).
 * - não é um componente: a regra de < 300 linhas do AGENTS vale para
 *   componentes Svelte, não para este módulo.
 * - no resize, o índice restaurado vem do destino pendente (`#targetRealIndex`)
 *   em saltos de navegação/snap (dot/teclado/autoplay/snap pós-drag) ou da
 *   geometria viva dos cards (`#indexAtLeftEdge`) em saltos de boundary do loop
 *   e durante um drag — nunca de `scrollLeft ÷ step`, que fica inconsistente
 *   com o scroll anchoring.
 */
import { tick } from 'svelte';
import { createIntersectionObserver } from '$lib/utils/intersection-observer';
import type { Testimonial } from '$lib/components/TestimonialCard.svelte';

const AUTOPLAY_INTERVAL = 4000;
const GAP_FALLBACK = 24; // --spacing-gutter, para navegadores que retornam "normal"
const SWIPE_VELOCITY_THRESHOLD = 0.3;
const BOUNDARY_RELEASE_MS = 80;
const SMOOTH_RELEASE_MS = 500;
const CAROUSEL_PADDING = 32; // padding lateral total (16px × 2)
const DEFAULT_CARD_SELECTOR = '.testimonial__card';

export interface CarouselOptions {
	items: readonly Testimonial[];
	/** Default: 4000 ms — injetável para testes futuros. */
	autoplayInterval?: number;
	/** Default: '.testimonial__card' — usado para medir o step. */
	cardSelector?: string;
}

export class CarouselController {
	// ── Elementos (bind:this) ──
	el = $state<HTMLElement>();
	sectionEl = $state<HTMLElement>();

	// ── Estado reativo (contrato público lido pelo template) ──
	scrollLeft = $state(0);
	cardsPerView = $state<number>(1);
	step = $state<number>(0);
	isHovering = $state(false);
	prefersReducedMotion = $state(false);
	isInViewport = $state(false);
	isFocusWithin = $state(false);
	isDocumentVisible = $state(true);
	userPaused = $state(false);
	liveMessage = $state('');
	// Flag de montagem para habilitar o controle visual; derivar não expressa o ciclo de vida.
	isMounted = $state(false);
	isDragging = $state(false);
	noSnap = $state(false);

	readonly total: number;

	// ── Derived: autoplay ativo ──
	// Centraliza todas as condições que mantêm o autoplay ligado.
	autoPlayActive = $derived(
		this.isInViewport &&
			!this.isHovering &&
			!this.isFocusWithin &&
			this.isDocumentVisible &&
			!this.prefersReducedMotion &&
			!this.userPaused &&
			!this.isDragging,
	);

	// ── Derived: displayBlock ──
	// Repete itens até largura ≥ (cardsPerView + 2) × cardWidth
	// Cap: displayBlock.length ≤ testimonials.length × 2
	displayBlock = $derived.by<Testimonial[]>(() => {
		if (!this.#items.length) return [];
		const needed = Math.max(1, Math.ceil((this.cardsPerView + 2) / this.total));
		const copies = Math.min(needed, 2);
		return Array.from({ length: copies }, () => this.#items).flat();
	});

	blockLen = $derived(this.displayBlock.length);

	// ── Derived: tripleBlock ──
	tripleBlock = $derived([...this.displayBlock, ...this.displayBlock, ...this.displayBlock]);

	// ── Derived: realIndex ──
	realIndex = $derived.by(() => {
		if (!this.blockLen || !this.step) return 0;
		return (Math.round(this.scrollLeft / this.step) % this.blockLen) % this.total;
	});

	// ── Internos não reativos ──
	#items: readonly Testimonial[];
	#autoplayInterval: number;
	#cardSelector: string;
	#startX = 0;
	#scrollLeftStart = 0;
	#lastMoveX = 0;
	#lastMoveTime = 0;
	#isJumping = false;
	// Salto de boundary do loop infinito: reposicionamento instantâneo, sem
	// destino próprio. No resize, o índice vem da geometria viva, não do alvo.
	#isBoundaryJump = false;
	#autoPlayTimer: ReturnType<typeof setTimeout> | undefined;
	#scrollFrameId: number | undefined;
	#scrollLeftMax = 0;
	#jumpFallbackTimer: ReturnType<typeof setTimeout> | undefined;
	#initDone = false;
	// Destino do último salto de navegação/snap (dot/teclado/autoplay/drag).
	// É o destino do movimento animado — nunca o alvo de um salto de boundary
	// do loop, que não tem destino próprio. Fonte da verdade do índice quando um
	// resize chega no meio de um scroll animado.
	#targetRealIndex = 0;

	constructor(options: CarouselOptions) {
		this.#items = options.items;
		this.#autoplayInterval = options.autoplayInterval ?? AUTOPLAY_INTERVAL;
		this.#cardSelector = options.cardSelector ?? DEFAULT_CARD_SELECTOR;
		this.total = options.items.length;

		// ── Efeitos (ordem preservada de Testimonials.svelte) ──

		// 1. prefers-reduced-motion
		$effect(() => {
			this.#checkReducedMotion();
			const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
			const handler = () => this.#checkReducedMotion();
			mq.addEventListener('change', handler);
			return () => mq.removeEventListener('change', handler);
		});

		// 2. IntersectionObserver
		$effect(() => {
			if (!this.sectionEl) return;

			const observer = createIntersectionObserver(
				this.sectionEl,
				([entry]) => {
					this.isInViewport = entry.isIntersecting;
				},
				{ threshold: 0.2 },
			);

			// Fallback (#62): sem IO, assume visível. O autoplay continua sujeito a
			// hover/foco/aba visível/reduced motion/userPaused, então não vira loop solto.
			if (!observer) {
				this.isInViewport = true;
				return;
			}

			return () => observer.disconnect();
		});

		// 3. Visibilidade da aba
		$effect(() => {
			const updateVisibility = () => {
				this.isDocumentVisible = document.visibilityState === 'visible';
			};
			updateVisibility();
			document.addEventListener('visibilitychange', updateVisibility);
			return () => document.removeEventListener('visibilitychange', updateVisibility);
		});

		// 4. Single ResizeObserver no container do carrossel
		$effect(() => {
			if (!this.el) return;

			// Fallback (#62): RO ausente ou construtor que lança não pode derrubar o
			// effect. Mede uma vez e segue sem reavaliação em resize.
			if (typeof ResizeObserver === 'undefined') {
				this.#updateMetrics();
				return;
			}

			let observer: ResizeObserver | undefined;

			try {
				observer = new ResizeObserver(() => this.#updateMetrics());
				observer.observe(this.el);
			} catch {
				observer = undefined;
			}

			if (!observer) {
				this.#updateMetrics();
				return;
			}

			// Initial measurement
			this.#updateMetrics();
			return () => observer.disconnect();
		});

		// 5. Initial scroll position (middle block start)
		$effect(() => {
			if (!this.el || !this.step || !this.blockLen || this.#initDone) return;

			tick().then(() => {
				if (!this.el) return;
				const target = this.blockLen * this.step;
				this.el.scrollTo({ left: target, behavior: 'instant' });
				this.scrollLeft = this.el.scrollLeft;
				this.#initDone = true;
			});
		});

		// 6. Lifecycle do autoplay
		$effect(() => {
			if (this.autoPlayActive) this.#startAutoPlay();
			else this.#stopAutoPlay();
		});

		// 7. Marca montagem (habilita o botão Pausar/Retomar)
		$effect(() => {
			this.isMounted = true;
		});

		// 8. Cleanup
		$effect(() => {
			return () => {
				this.#stopAutoPlay();
				if (this.#scrollFrameId !== undefined) cancelAnimationFrame(this.#scrollFrameId);
				if (this.#jumpFallbackTimer) clearTimeout(this.#jumpFallbackTimer);
			};
		});
	}

	// ── prefers-reduced-motion ──
	#checkReducedMotion(): void {
		this.prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
	}

	#updateMetrics(): void {
		const carouselEl = this.el;
		if (!carouselEl) return;
		const containerWidth = carouselEl.clientWidth;
		const firstCard = carouselEl.querySelector(this.#cardSelector) as HTMLElement | null;
		if (!firstCard) return;

		const cardWidth = firstCard.offsetWidth;
		// Fonte da verdade: `.testimonials__carousel { gap: var(--spacing-gutter) }`.
		// Fallback 24 = --spacing-gutter para navegadores que retornam "normal".
		const gap = parseFloat(getComputedStyle(carouselEl).columnGap) || GAP_FALLBACK;
		const newStep = cardWidth + gap;
		const availableWidth = containerWidth - CAROUSEL_PADDING; // padding: 16px each side
		const newCardsPerView = Math.max(1, Math.floor(availableWidth / newStep));

		if (newStep !== this.step || newCardsPerView !== this.cardsPerView) {
			// O índice é capturado antes de `step` mudar. Saltos de navegação/snap
			// têm destino conhecido e usam `#targetRealIndex`; saltos de boundary
			// do loop e um drag ativo não têm destino próprio — nesses casos a
			// geometria viva (pós-layout e pós-anchoring) é o card visível.
			const savedIndex =
				this.#isJumping && !this.#isBoundaryJump && !this.isDragging
					? this.#targetRealIndex
					: this.#indexAtLeftEdge(carouselEl);
			this.step = newStep;
			this.cardsPerView = newCardsPerView;

			// Restore position after resize
			requestAnimationFrame(() => {
				if (!this.el) return;
				const target = this.blockLen * this.step + savedIndex * this.step;
				this.el.scrollTo({ left: target, behavior: 'instant' });
				this.scrollLeft = this.el.scrollLeft;
			});
		}
	}

	/**
	 * Índice real do card cuja borda esquerda está mais próxima da borda esquerda
	 * visível do carrossel. Lê a geometria viva do DOM (mesmo snapshot de layout
	 * do ResizeObserver), sem depender de `scrollLeft`/`step` — imune ao scroll
	 * anchoring que acompanha o resize.
	 */
	#indexAtLeftEdge(carouselEl: HTMLElement): number {
		const cards = carouselEl.querySelectorAll<HTMLElement>(this.#cardSelector);
		if (!cards.length) return 0;

		const containerLeft = carouselEl.getBoundingClientRect().left;
		let nearest = 0;
		let nearestDistance = Number.POSITIVE_INFINITY;

		for (let i = 0; i < cards.length; i += 1) {
			const distance = Math.abs(cards[i].getBoundingClientRect().left - containerLeft);
			if (distance < nearestDistance) {
				nearestDistance = distance;
				nearest = i;
			}
		}

		return nearest % this.total;
	}

	// ── Anúncio apenas manual (aria-live) ──
	#announceSlide(index: number): void {
		const t = this.#items[index];
		if (!t) return;
		this.liveMessage = `Depoimento ${index + 1} de ${this.total}: ${t.name}, ${t.role}`;
	}

	// ── Navegação ──
	goToReal = (index: number, smooth = true, manual = false): void => {
		const carouselEl = this.el;
		if (!carouselEl || !this.blockLen) return;
		// Não rouba foco de elementos interativos
		const activeTag = document.activeElement?.tagName;
		if (activeTag === 'INPUT' || activeTag === 'TEXTAREA' || activeTag === 'SELECT') return;

		if (manual) this.#announceSlide(index);

		this.#targetRealIndex = index;
		const target = (this.blockLen + index) * this.step;
		this.#isBoundaryJump = false;
		this.#isJumping = true;
		carouselEl.scrollTo({
			left: target,
			behavior: smooth && !this.prefersReducedMotion ? 'smooth' : 'instant',
		});
		this.scrollLeft = target;

		const releaseJump = () => {
			this.#isJumping = false;
		};
		carouselEl.addEventListener('scrollend', releaseJump, { once: true });
		// Fallback timeout for browsers without scrollend support
		if (this.#jumpFallbackTimer) clearTimeout(this.#jumpFallbackTimer);
		this.#jumpFallbackTimer = setTimeout(
			releaseJump,
			smooth ? SMOOTH_RELEASE_MS : BOUNDARY_RELEASE_MS,
		);
	};

	/** Avança para o próximo depoimento real */
	#goNext(): void {
		const next = (this.realIndex + 1) % this.total;
		this.goToReal(next, true);
	}

	// ── Scroll handler com Boundary Detection (rAF throttle) ──
	handleScroll = (): void => {
		if (this.#scrollFrameId !== undefined) return;
		this.#scrollFrameId = requestAnimationFrame(() => this.#processScroll());
	};

	#processScroll(): void {
		this.#scrollFrameId = undefined;
		const carouselEl = this.el;
		if (!carouselEl || this.isDragging || this.#isJumping) return;

		const currentScroll = carouselEl.scrollLeft; // única leitura do frame
		this.scrollLeft = currentScroll;

		const blockWidth = this.blockLen * this.step;
		if (!blockWidth) return;

		// Block 1 → jump to block 2
		if (currentScroll < blockWidth) {
			this.#isJumping = true;
			this.#isBoundaryJump = true;
			this.noSnap = true;
			const newScroll = currentScroll + blockWidth;
			carouselEl.scrollLeft = newScroll;
			this.scrollLeft = newScroll;

			const releaseJump = () => {
				this.#isJumping = false;
				this.#isBoundaryJump = false;
				this.noSnap = false;
			};
			requestAnimationFrame(releaseJump);
			if (this.#jumpFallbackTimer) clearTimeout(this.#jumpFallbackTimer);
			this.#jumpFallbackTimer = setTimeout(releaseJump, BOUNDARY_RELEASE_MS);
		}
		// Block 3 → jump to block 2
		else if (currentScroll >= 2 * blockWidth) {
			this.#isJumping = true;
			this.#isBoundaryJump = true;
			this.noSnap = true;
			const newScroll = currentScroll - blockWidth;
			carouselEl.scrollLeft = newScroll;
			this.scrollLeft = newScroll;

			const releaseJump = () => {
				this.#isJumping = false;
				this.#isBoundaryJump = false;
				this.noSnap = false;
			};
			requestAnimationFrame(releaseJump);
			if (this.#jumpFallbackTimer) clearTimeout(this.#jumpFallbackTimer);
			this.#jumpFallbackTimer = setTimeout(releaseJump, BOUNDARY_RELEASE_MS);
		}
	}

	// ── Drag via Pointer Events ──
	handlePointerDown = (e: PointerEvent): void => {
		const carouselEl = this.el;
		if (!carouselEl || e.button !== 0) return;
		this.isDragging = true;
		this.#startX = e.clientX;
		this.#scrollLeftStart = carouselEl.scrollLeft;
		this.#scrollLeftMax = carouselEl.scrollWidth - carouselEl.clientWidth;
		this.#lastMoveX = e.clientX;
		this.#lastMoveTime = performance.now();
		carouselEl.setPointerCapture(e.pointerId);
		carouselEl.style.cursor = 'grabbing';
		carouselEl.style.userSelect = 'none';
		this.#stopAutoPlay();
	};

	handlePointerMove = (e: PointerEvent): void => {
		const carouselEl = this.el;
		if (!this.isDragging || !carouselEl) return;
		e.preventDefault();
		const dx = this.#startX - e.clientX;
		const nextScroll = Math.min(Math.max(0, this.#scrollLeftStart - dx), this.#scrollLeftMax);
		carouselEl.scrollLeft = nextScroll;
		this.scrollLeft = nextScroll;
		this.#lastMoveX = e.clientX;
		this.#lastMoveTime = performance.now();
	};

	#finishDrag(): void {
		const carouselEl = this.el;
		if (!this.isDragging || !carouselEl) return;
		this.isDragging = false;
		carouselEl.style.cursor = '';
		carouselEl.style.userSelect = '';

		// Calculate swipe velocity
		const dt = performance.now() - this.#lastMoveTime;
		const velocity = dt > 0 && dt < 300 ? (this.#lastMoveX - this.#startX) / dt : 0;
		const absVelocity = Math.abs(velocity);

		const currentScroll = carouselEl.scrollLeft;
		let targetIdx = Math.round(currentScroll / this.step);

		// Momentum: skip extra cards on fast swipe
		if (absVelocity > SWIPE_VELOCITY_THRESHOLD) {
			const extraCards = Math.min(Math.floor(absVelocity * 8), this.total - 1);
			const direction = velocity > 0 ? 1 : -1;
			targetIdx += direction * extraCards;
		}

		// Normalize to middle block
		if (targetIdx < this.blockLen) {
			targetIdx += this.blockLen;
		} else if (targetIdx >= 2 * this.blockLen) {
			targetIdx -= this.blockLen;
		}

		// Anuncia o slide de destino (o texto é o destino, não o frame intermediário)
		const targetReal = (((targetIdx % this.blockLen) + this.blockLen) % this.blockLen) % this.total;
		this.#targetRealIndex = targetReal;
		this.#announceSlide(targetReal);

		// Smooth scroll to target
		this.#isBoundaryJump = false;
		this.#isJumping = true;
		this.noSnap = true;
		carouselEl.scrollTo({ left: targetIdx * this.step, behavior: 'smooth' });
		this.scrollLeft = targetIdx * this.step;

		const releaseJump = () => {
			this.#isJumping = false;
			this.noSnap = false;
			carouselEl?.removeEventListener('scrollend', releaseJump);
		};
		carouselEl.addEventListener('scrollend', releaseJump, { once: true });
		if (this.#jumpFallbackTimer) clearTimeout(this.#jumpFallbackTimer);
		this.#jumpFallbackTimer = setTimeout(releaseJump, SMOOTH_RELEASE_MS);
	}

	handlePointerUp = (_e: PointerEvent): void => {
		this.#finishDrag();
	};

	handlePointerLeave = (_e: PointerEvent): void => {
		if (this.isDragging) this.#finishDrag();
	};

	handlePointerCancel = (_e: PointerEvent): void => {
		if (this.isDragging) this.#finishDrag();
	};

	// ── Keyboard Navigation ──
	handleKeydown = (e: KeyboardEvent): void => {
		if (!this.el) return;
		if (e.key !== 'ArrowLeft' && e.key !== 'ArrowRight') return;
		e.preventDefault();
		this.userPaused = true;
		this.#stopAutoPlay();
		const delta = e.key === 'ArrowLeft' ? -1 : 1;
		this.goToReal((this.realIndex + delta + this.total) % this.total, true, true);
	};

	// ── Auto-play (setTimeout recursivo) ──
	#startAutoPlay(): void {
		if (!this.autoPlayActive || this.prefersReducedMotion) return;
		this.#stopAutoPlay();
		this.#scheduleNext();
	}

	#scheduleNext(): void {
		this.#autoPlayTimer = setTimeout(() => {
			this.#autoPlayTimer = undefined;
			if (!this.autoPlayActive || this.prefersReducedMotion) return;
			this.#goNext();
			this.#scheduleNext();
		}, this.#autoplayInterval);
	}

	#stopAutoPlay(): void {
		if (this.#autoPlayTimer) {
			clearTimeout(this.#autoPlayTimer);
			this.#autoPlayTimer = undefined;
		}
	}

	handleSectionEnter = (): void => {
		this.isHovering = true;
		this.#stopAutoPlay();
	};

	handleSectionLeave = (): void => {
		this.isHovering = false;
	};

	// ── Pausa por foco e toque ──
	handleSectionFocusIn = (e: FocusEvent): void => {
		const target = e.target as Element | null;
		if (!target) return;
		this.isFocusWithin = !target.closest('.testimonials__autoplay');
	};

	handleSectionFocusOut = (e: FocusEvent): void => {
		const next = e.relatedTarget as Node | null;
		if (!next || !this.sectionEl?.contains(next)) {
			this.isFocusWithin = false;
		}
	};

	handleSectionTouchStart = (e: TouchEvent): void => {
		const target = e.target as Element | null;
		if (target?.closest('.testimonials__autoplay')) return;
		this.userPaused = true;
		this.#stopAutoPlay();
	};

	// ── Botão Pausar/Retomar ──
	toggleUserPaused = (): void => {
		this.userPaused = !this.userPaused;
		if (this.userPaused) this.#stopAutoPlay();
	};
}
