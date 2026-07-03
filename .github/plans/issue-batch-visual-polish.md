# Implementation Plan — Visual Polish Batch (Issues #27-#35)

**Date:** 2026-07-03
**Type:** melhoria (batch)
**Complexity:** Alta
**Branch:** `improve/visual-polish-gestalt` (already exists with 1 prior commit)

---

## 1. Summary

Batch implementation of 9 visual polish and UX issues on the landing page, grouped into 4 phases to minimize merge conflicts on overlapping files. Changes span 7 components, 1 data file, 1 new component, and the global CSS. Primary focus: Portuguese translation standardization, Solutions section UX improvements, Differential visual enhancement, WhatsApp CTA fixes/enhancements, testimonial enrichment, scroll-triggered animations, and a floating WhatsApp FAB.

---

## 2. Files Overview

| # | File | Action | Issues |
|---|------|--------|--------|
| 1 | `src/lib/app.css` | MODIFY | #29 (maybe), #33 |
| 2 | `src/lib/components/CTA.svelte` | MODIFY | #29 |
| 3 | `src/lib/data/testimonials.json` | MODIFY | #34 |
| 4 | `src/lib/components/Testimonials.svelte` | MODIFY | #34 |
| 5 | `src/lib/components/Solutions.svelte` | MODIFY | #27, #28, #30, #32 |
| 6 | `src/lib/components/Hero.svelte` | MODIFY | #27 |
| 7 | `src/lib/components/Authority.svelte` | MODIFY | #27 |
| 8 | `src/lib/components/Differential.svelte` | MODIFY | #27, #31 |
| 9 | `src/lib/components/FloatingWhatsApp.svelte` | CREATE | #35 |
| 10 | `src/routes/+layout.svelte` | MODIFY | #35 |

---

## 3. Phase 1 — Independent Changes (No Overlap)

### Step 1.1 — Issue #29: Fix WhatsApp button contrast (WCAG AA)

**File:** `src/lib/components/CTA.svelte`

**Analysis:** Current `--color-whatsapp` is `#25D366` (bright green). WCAG AA requires ~3:1 contrast for non-text elements and ~4.5:1 for text. The button has white text (`--color-on-whatsapp: #ffffff`). Two approaches:

- **Option A (recommended):** Darken WhatsApp green to `#1EB856` — keeps green identity, improves contrast ratio to ~3.5:1 for the button background vs surrounding dark surface.
- **Option B:** Keep `#25D366` but use dark text (`--color-on-primary: #00363f`).

**Decision:** Use **Option A** — change `--color-whatsapp` in `src/lib/app.css` from `#25D366` to `#1EB856`. Update `--shadow-whatsapp` to use the new color. The `--color-on-whatsapp: #ffffff` remains valid since the darker green still passes contrast with white text.

**Changes:**
1. `src/lib/app.css` — `--color-whatsapp: #25D366` → `#1EB856`
2. `src/lib/app.css` — Update `--shadow-whatsapp` rgba values to match new green

**Verification:** Contrast ratio between `#1EB856` (new green) and `#0c1324` (surface) should be ≥ 3:1 for WCAG AA non-text.

---

### Step 1.2 — Issue #34: Add company field to testimonials

**Files:** `src/lib/data/testimonials.json`, `src/lib/components/Testimonials.svelte`

**Analysis:** Current roles contain company info concatenated (e.g., "CEO, TechFlow"). The cleanest approach is to add a `company` field and remove the company from `role`. This avoids breaking the carousel's `liveRegionText` derived value which uses `t.role`.

**Changes to `testimonials.json`:**
Add `"company"` field to each entry. Split current role/company:

| Current `role` | New `role` | New `company` |
|---|---|---|
| "CEO, TechFlow" | "CEO" | "TechFlow" |
| "Diretora de Marketing" | "Diretora de Marketing" | *(remove company if none explicit)* |
| "CTO, Nexus Corp" | "CTO" | "Nexus Corp" |
| "Head de CX, Vértice Digital" | "Head de CX" | "Vértice Digital" |
| "Diretor de TI, Construtora Nova Era" | "Diretor de TI" | "Construtora Nova Era" |
| "CMO, Ecom Brands" | "CMO" | "Ecom Brands" |

**Changes to `Testimonials.svelte`:**
1. Update `Testimonial` interface: add `company?: string`
2. In template, after `<div class="testimonial__role">{t.role}</div>`, optionally add:
   ```svelte
   {#if t.company}
     <div class="testimonial__company">{t.company}</div>
   {/if}
   ```
3. Add `.testimonial__company` style (smaller, slightly less opaque than role)

**Risk:** Low. The `liveRegionText` derived value uses `t.role` which remains unchanged.

---

## 4. Phase 2 — Solutions.svelte Changes (Overlapping, Sequential)

### Step 2.1 — Issue #30: Tablet breakpoint for Solutions grid

**File:** `src/lib/components/Solutions.svelte`

**Analysis:** Current grid uses `repeat(3, 1fr)` at `min-width: 768px` (mobile→3 columns in one jump). Need to add an intermediate breakpoint.

**Changes:**
```css
/* Current */
@media (min-width: 768px) {
  .solutions__grid {
    grid-template-columns: repeat(3, 1fr);
  }
}

/* New */
.solutions__grid {
  display: grid;
  grid-template-columns: 1fr; /* mobile default */
  gap: var(--spacing-gutter);
}

@media (min-width: 768px) {
  .solutions__grid {
    grid-template-columns: repeat(2, 1fr); /* tablet */
  }
}

@media (min-width: 1024px) {
  .solutions__grid {
    grid-template-columns: repeat(3, 1fr); /* desktop */
  }
}
```

**Risk:** Low. Pure CSS change, no markup impact.

---

### Step 2.2 — Issue #32: Standardize Solutions card footers

**File:** `src/lib/components/Solutions.svelte`

**Analysis:** Currently 3 different footer patterns:
1. Card 1: `"Learn more" + arrow_forward_ios`
2. Card 2: `dot + "Active" + arrow_forward_ios` (with pulse animation)
3. Card 3: `"Automated Production" + arrow_forward_ios`

Goal: All 3 cards use `"Saiba mais" + arrow_forward_ios`. Remove `.solutions__card-active`, `.solutions__card-dot`, and the pulse keyframe usage from this component.

**Changes:**
1. Card 2 footer: Remove `<span class="solutions__card-active">` wrapper and dot. Change text to "Saiba mais".
2. Card 1 footer: Change "Learn more" → "Saiba mais"
3. Card 3 footer: Change "Automated Production" → "Produção Automatizada" (this also fulfills #27 for card 3)
4. Remove CSS: `.solutions__card-active`, `.solutions__card-dot`, and the `pulse` animation reference (the `pulse` keyframe stays in app.css as it's used elsewhere).

**Note:** This step handles the "Active" → "Saiba mais" change that overlaps with #27. Card 3's "Automated Production" → "Produção Automatizada" is applied here too since it's part of standardizing the footer.

---

### Step 2.3 — Issue #27 (Solutions parts): Translate remaining labels

**File:** `src/lib/components/Solutions.svelte`

**Analysis:** After step 2.2, only Card 1's "Learn more" needs changing to "Saiba mais" (already done in #32). Verify all 3 cards show "Saiba mais" + arrow_forward_ios. No further changes needed in Solutions for #27.

**Status after #32:** All 3 cards already use "Saiba mais". This step is a verification pass.

---

### Step 2.4 — Issue #28: Add conversion CTA below Solutions grid

**File:** `src/lib/components/Solutions.svelte`

**Analysis:** Need to add a WhatsApp CTA button below the solutions grid with outlined/ghost style.

**Changes:**
1. Import `site` from `$lib/data/site.json` (at top, alongside existing imports)
2. Add `whatsappUrl` derived value (same pattern as CTA.svelte and Hero.svelte)
3. After the `</div>` closing `.solutions__grid`, add:
   ```svelte
   <div class="solutions__cta-wrapper">
     <a href={whatsappUrl} target="_blank" rel="noopener noreferrer" class="solutions__cta">
       <span class="material-symbols-outlined">chat</span>
       Falar com Especialista
     </a>
   </div>
   ```
4. Add CSS:
   - `.solutions__cta-wrapper` — center, margin-top
   - `.solutions__cta` — outlined button: transparent bg, primary color border, primary color text, pill-shaped (`--radius-full`), padding, hover effect with bg fill

**Design tokens to use:**
- `var(--color-primary)` for text and border
- `var(--radius-full)` for pill shape
- `var(--font-display)` for button font
- Hover: `background: rgba(186, 242, 255, 0.1)` for subtle fill

**Risk:** Low. Self-contained addition, no conflict with previous steps.

---

## 5. Phase 3 — Other Section Enhancements

### Step 3.1 — Issue #27 (Hero + Authority): Translate labels

#### Hero.svelte

**Changes:**
1. Badge text: `"Deep Tech Revolution"` → `"Revolução Deep Tech"`
2. Discovery label: `"Discovery"` → `"Descubra"`

#### Authority.svelte

**Changes:**
1. Section label: `"Authority"` → `"Autoridade"`

**Risk:** Low. Text-only changes.

---

### Step 3.2 — Issue #31 + Issue #27 (Differential): Visual enhancement + translation

**File:** `src/lib/components/Differential.svelte`

**Changes (Issue #31):**
1. **Gradient background:** Add `::before` pseudo-element with gradient at 135deg from `rgba(0, 224, 255, 0.08)` to transparent, covering the section.
2. **Card max-width:** Increase from `56rem` to `64rem`.
3. **Icon:** Increase font-size from `48px` to `64px`, add `text-shadow` glow effect (`0 0 20px rgba(0, 224, 255, 0.6)`).
4. **Fade-in-up animation:** Add `animation: fade-in-up 0.8s ease-out both` to `.differential__card`. Respect `prefers-reduced-motion`.

**Changes (Issue #27):**
1. Tag "COST-EFFICIENT" → "CUSTO-BENEFÍCIO"
2. Tag "SCALABLE ARCHITECTURE" → "ARQUITETURA ESCALÁVEL"
3. Tag "AI-FIRST APPROACH" → "ABORDAGEM AI-FIRST"

**Risk:** Low to medium. The icon size increase may require adjusting the icon wrapper. Verify layout at mobile width (48px padding on card could become tight).

---

## 6. Phase 4 — New Features

### Step 4.1 — Issue #35: Floating WhatsApp button

**New file:** `src/lib/components/FloatingWhatsApp.svelte`
**Modified:** `src/routes/+layout.svelte`

**Component design:**
- Fixed position bottom-right (`position: fixed; bottom: 24px; right: 24px`)
- FAB-style: circular, WhatsApp green background, white icon
- Uses Material Symbols `chat` icon
- Links to WhatsApp URL from `site.json`
- Scroll-based visibility: invisible at top, fades in after Hero section
- Respects `prefers-reduced-motion`

**Implementation approach:**
```svelte
<script lang="ts">
  import site from '$lib/data/site.json';
  import { onMount } from 'svelte';

  let isVisible = $state(false);
  let prefersReducedMotion = $state(false);

  const whatsappUrl = `https://wa.me/${site.whatsapp.phone}?text=${encodeURIComponent(site.whatsapp.message)}`;

  $effect(() => {
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
    prefersReducedMotion = mq.matches;
    const handler = () => prefersReducedMotion = mq.matches;
    mq.addEventListener('change', handler);
    return () => mq.removeEventListener('change', handler);
  });

  $effect(() => {
    const handleScroll = () => {
      // Show after ~90vh (Hero height)
      isVisible = window.scrollY > window.innerHeight * 0.7;
    };
    handleScroll();
    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => window.removeEventListener('scroll', handleScroll);
  });
</script>
```

**Styles:**
- `position: fixed; bottom: 24px; right: 24px; z-index: 50`
- `width: 56px; height: 56px; border-radius: var(--radius-full)`
- `background: var(--color-whatsapp)` (after #29 fix, `#1EB856`)
- `box-shadow: 0 4px 16px rgba(30, 184, 86, 0.4)` (WhatsApp shadow)
- Transition opacity/transform based on `isVisible`
- Hover: `transform: scale(1.1)`
- `prefers-reduced-motion: no transition`

**Integration in `+layout.svelte`:**
```svelte
<script lang="ts">
  import '$lib/app.css';
  import Header from '$lib/components/Header.svelte';
  import Footer from '$lib/components/Footer.svelte';
  import FloatingWhatsApp from '$lib/components/FloatingWhatsApp.svelte';

  let { children } = $props();
</script>

<!-- existing skip-link, Header, main -->
{@render children()}
<Footer />
<FloatingWhatsApp />
```

**Risk:** Low. Standalone component, no interference with existing layout. Ensure z-index doesn't overlap with Header/menus.

---

### Step 4.2 — Issue #33: Scroll-triggered animations (MINOR)

**Analysis:** Need to add fade-in-up animations when sections enter the viewport. Two approaches:

- **Option A (utility class in app.css):** Use `@keyframes fade-in-up` already defined. Add a CSS class `.animate-on-scroll` with `animation: fade-in-up 0.6s ease-out both; animation-play-state: paused;` and `.animate-on-scroll--visible { animation-play-state: running; }`. Control via IntersectionObserver in a shared component or in each section.

- **Option B (reusable component):** Create a simple `<ScrollAnimation>` wrapper component that uses IntersectionObserver and toggles a class.

**Recommended: Option B** — a lightweight `ScrollAnimation.svelte` component:

```svelte
<script lang="ts">
  let el = $state<HTMLElement>();
  let isVisible = $state(false);
  let prefersReducedMotion = $state(false);

  $effect(() => {
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
    prefersReducedMotion = mq.matches;
    const handler = () => prefersReducedMotion = mq.matches;
    mq.addEventListener('change', handler);
    return () => mq.removeEventListener('change', handler);
  });

  $effect(() => {
    if (!el || prefersReducedMotion) return;
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          isVisible = true;
          observer.disconnect();
        }
      },
      { threshold: 0.1 }
    );
    observer.observe(el);
    return () => observer.disconnect();
  });
</script>

<div
  bind:this={el}
  class="scroll-animation"
  class:scroll-animation--visible={isVisible}
  class:scroll-animation--reduced={prefersReducedMotion}
>
  {@render children()}
</div>

<style>
  .scroll-animation {
    animation: fade-in-up 0.6s ease-out both;
    animation-play-state: paused;
  }
  .scroll-animation--visible {
    animation-play-state: running;
  }
  .scroll-animation--reduced {
    animation: none;
  }
</style>
```

**Apply to sections:** Wrap each section's root element in `+page.svelte` — Hero, Authority, Solutions, Differential, Testimonials, CTA — or apply inside each component individually. Applying in `+page.svelte` is cleaner and avoids touching each component.

**Changes:**
1. Create `src/lib/components/ScrollAnimation.svelte`
2. In `+page.svelte`, wrap each section import with `<ScrollAnimation>`:

```svelte
<ScrollAnimation><Hero /></ScrollAnimation>
<ScrollAnimation><Authority /></ScrollAnimation>
<ScrollAnimation><Solutions /></ScrollAnimation>
<ScrollAnimation><Differential /></ScrollAnimation>
<ScrollAnimation><Testimonials /></ScrollAnimation>
<ScrollAnimation><CTA /></ScrollAnimation>
```

**Risk:** Low. Adding a wrapper component doesn't affect existing functionality. Using `{@render children()}` is Svelte 5 compatible.

---

## 7. Complete Implementation Order

| Order | Step | Issue | File(s) | Estimated Effort |
|-------|------|-------|---------|-----------------|
| 1 | 1.1 | #29 | `app.css` | ~5 min |
| 2 | 1.2 | #34 | `testimonials.json`, `Testimonials.svelte` | ~10 min |
| 3 | 2.1 | #30 | `Solutions.svelte` (CSS only) | ~5 min |
| 4 | 2.2 | #32 | `Solutions.svelte` (markup + CSS) | ~10 min |
| 5 | 2.3 | #27 (verify) | `Solutions.svelte` | ~2 min |
| 6 | 2.4 | #28 | `Solutions.svelte` (new CTA) | ~10 min |
| 7 | 3.1 | #27 | `Hero.svelte`, `Authority.svelte` | ~5 min |
| 8 | 3.2 | #31 + #27 | `Differential.svelte` | ~15 min |
| 9 | 4.1 | #35 | `FloatingWhatsApp.svelte` (new), `+layout.svelte` | ~15 min |
| 10 | 4.2 | #33 | `ScrollAnimation.svelte` (new), `+page.svelte` | ~15 min |
| — | Verify | All | `npm run check && npm run build` | ~2 min |

**Total estimated effort:** ~90 minutes

---

## 8. Identified Risks

| Risk | Impact | Mitigation |
|------|--------|------------|
| **Solutions.svelte overlap** — 4 issues modify the same file (steps 2.1–2.4) | HIGH — merge conflicts if order is wrong | Follow exact sequential order: CSS → footer → verify → CTA. Each step leaves the file in a clean state before the next. |
| **WhatsApp contrast (#29)** — changing global `--color-whatsapp` token affects any component using it | MEDIUM — only CTA.svelte and new FloatingWhatsApp use it, but verify no other references | Search workspace for `var\(--color-whatsapp\)` before changing. Update `--shadow-whatsapp` accordingly. |
| **Differential icon size increase** — 48px→64px may shift layout | LOW — icon is inside a wrapper, but verify on mobile | Test at 375px viewport width after change |
| **Scroll animation (#33)** — adding wrapper components could affect layout | LOW — `.scroll-animation` has `animation-play-state: paused` initially, no visual impact when not visible | Verify no unwanted `overflow` or `position` side effects |
| **Testimonial company field** — existing `liveRegionText` uses `t.role` which stays unchanged | LOW — no impact | Verify `liveRegionText` still works |
| **Floating WhatsApp z-index** — could overlap with footer or header menus | MEDIUM | Use `z-index: 50` and verify on mobile at bottom of page |

---

## 9. Post-Implementation Verification Checklist

- [ ] `npm run check` passes without errors
- [ ] `npm run build` generates clean build in `build/`
- [ ] Visually consistent across all sections on desktop (1920px)
- [ ] Visually consistent on tablet (768px — check Solutions grid 2 columns)
- [ ] Visually consistent on mobile (375px)
- [ ] WhatsApp button in CTA.svelte has improved contrast (#29)
- [ ] All 3 Solutions cards show "Saiba mais" + arrow_forward_ios (#32)
- [ ] Solutions grid shows 2 columns at tablet (768px) and 3 at desktop (1024px) (#30)
- [ ] CTA button below Solutions grid renders correctly (#28)
- [ ] Hero badge shows "Revolução Deep Tech" (#27)
- [ ] Hero discovery shows "Descubra" (#27)
- [ ] Authority label shows "Autoridade" (#27)
- [ ] Differential tags translated to Portuguese (#27)
- [ ] Differential has gradient background, larger icon with glow (#31)
- [ ] Testimonials show company name below role (#34)
- [ ] Floating WhatsApp button appears after scrolling past Hero (#35)
- [ ] Sections animate in on scroll with fade-in-up (#33)
- [ ] All animations respect `prefers-reduced-motion`

---

## 10. References

- Issues: [#27](https://github.com/zan-ia/landpage/issues/27), [#28](https://github.com/zan-ia/landpage/issues/28), [#29](https://github.com/zan-ia/landpage/issues/29), [#30](https://github.com/zan-ia/landpage/issues/30), [#31](https://github.com/zan-ia/landpage/issues/31), [#32](https://github.com/zan-ia/landpage/issues/32), [#33](https://github.com/zan-ia/landpage/issues/33), [#34](https://github.com/zan-ia/landpage/issues/34), [#35](https://github.com/zan-ia/landpage/issues/35)
- Instructions: [`css.instructions.md`](../instructions/css.instructions.md), [`html.instructions.md`](../instructions/html.instructions.md), [`svelte.instructions.md`](../instructions/svelte.instructions.md), [`style-architecture.instructions.md`](../instructions/style-architecture.instructions.md), [`typescript.instructions.md`](../instructions/typescript.instructions.md)
- Global styles: [`src/lib/app.css`](../../src/lib/app.css)
- Company content: [`docs/INSTITUCIONAL.md`](../../docs/INSTITUCIONAL.md)
