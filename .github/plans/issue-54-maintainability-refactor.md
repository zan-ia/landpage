# Plano de Implementação — Issue #54: refactor: manutenibilidade — PhoneMockup, Testimonials/Sistemas, FeatureCard, CSS duplicado e helpers

**Data:** 2026-12-09
**Tipo:** melhoria (refactor)
**Complexidade:** Média
**Branch:** `improve/maintainability-refactor`
**PR:** usar **`Refs #54`** (não `Closes`), pois o critério "componentes < 300 linhas" não é integralmente atingível neste escopo — ver §6.3.

---

## 1. Resumo da Abordagem

Extração de duplicações reais com baixo risco visual: (1) `PhoneMockup.svelte` sai de `sistemas/+page.svelte` com paleta local `--mockup-*` documentada, `var(--font-body)` no lugar de `Inter` e sem `!important`; (2) `FeatureCard` passa a ter uma única árvore de markup via `svelte:element`; (3) o bloco `.differential__header*` duplicado é removido; (4) `$lib/utils/whatsapp.ts` centraliza a URL do WhatsApp usada em 9 arquivos; (5) o `gap = 24` do carrossel passa a ler o gap computado do CSS. Splits de `Testimonials`/`Header` são **deferidos** com justificativa técnica (ver §8). Nenhum redesign, nenhuma dependência nova, nenhuma mudança de SEO.

## 2. Estado Atual Verificado (pós #41/#51/#56/#64/#68/#69)

| Item | Estado verificado |
|---|---|
| `src/routes/sistemas/+page.svelte` | **1066 linhas**. Mockup: template linhas 89–192; CSS linhas 416–825 (410 linhas). **61 hex**, todos no bloco do mockup. `font-family: Inter, -apple-system, sans-serif` na linha 465 (Inter não é carregada). `!important` ×2 nas linhas 682–683. |
| `Testimonials.svelte` | **889 linhas** (autoplay state machine #49/#56, dots 24×24, aria-live). `const gap = 24` na linha 136; CSS do carrossel usa `gap: var(--spacing-gutter)` (24px) na linha 638. |
| `Header.svelte` | **409 linhas** (focus trap #51 coeso: `headerEl`/`navEl`/`toggleEl` + estado `menuOpen`). |
| `FeatureCard.svelte` | **259 linhas**; markup duplicado href/div nas linhas 29–111 (~83 linhas idênticas). |
| `Differential.svelte` | Blocos `.differential__header`, `__header-line` e `__header-label` duplicados byte-a-byte nas linhas 44–65 e 67–88. |
| `whatsappUrl` | Reconstruída em **9 arquivos** (não 7): `Hero`, `CTA`, `Solutions`, `FloatingWhatsApp`, `Header` (`contactHref`), `+error`, `sistemas`, `agentes`, `fabrica-midia`. `src/routes/+page.svelte:28` usa `wa.me/<phone>` **sem** `?text=` (JSON-LD) — URL diferente, fora do escopo (SEO/#69). |
| `src/lib/utils/` | Já contém `intersection-observer.ts` (#62). `src/lib/index.ts` é placeholder — importar direto de `$lib/utils/whatsapp`. |
| `!important` no projeto | Exatamente 2, ambos no mockup (linhas 682–683). Após o refactor: **0**. |
| `Inter` no projeto | Apenas `sistemas/+page.svelte:465`. |
| `check:icons` | `scripts/check-icons.mjs` varre todos os `.svelte` de `src/`; os 11 ícones do mockup já estão no subset — extração não muda nada. |
| Commits recentes | #68 (mobile), #69 (SEO/`Seo.svelte` — padrão de extração de referência), #66 (guardas de observer), #64 (a11y). |

## 3. Arquivos a Modificar

| Arquivo | Ação | Justificativa |
|---|---|---|
| `src/lib/utils/whatsapp.ts` | **criar** | Helper `getWhatsAppUrl()` — fonte única da URL |
| `src/lib/components/PhoneMockup.svelte` | **criar** | Extração do mockup com paleta local documentada |
| `src/routes/sistemas/+page.svelte` | modificar | Remove mockup (template + CSS), importa `PhoneMockup`, usa helper |
| `src/lib/components/FeatureCard.svelte` | modificar | Elimina ~83 linhas duplicadas com `svelte:element` |
| `src/lib/components/Differential.svelte` | modificar | Remove bloco `.differential__header*` duplicado (linhas 67–88) |
| `src/lib/components/Testimonials.svelte` | modificar | `gap` lido do CSS computado (linha 136) |
| `src/lib/components/Hero.svelte` | modificar | Usa `getWhatsAppUrl()`; remove import de `site` (só era usado para WhatsApp) |
| `src/lib/components/CTA.svelte` | modificar | Usa helper; mantém `site` (usa `site.whatsapp.label`) |
| `src/lib/components/Solutions.svelte` | modificar | Usa helper; remove import de `site` |
| `src/lib/components/FloatingWhatsApp.svelte` | modificar | Usa helper; remove import de `site` |
| `src/lib/components/Header.svelte` | modificar | `contactHref()` usa helper; mantém `site` (navItems) |
| `src/routes/+error.svelte` | modificar | Usa helper; remove import de `site` |
| `src/routes/agentes/+page.svelte` | modificar | Usa helper; mantém `site` (`whatsapp.label`) |
| `src/routes/fabrica-midia/+page.svelte` | modificar | Usa helper; mantém `site` (`whatsapp.label`) |

**Não modificar:** `PageCTA.svelte` (continua recebendo `whatsappUrl` por prop — API preservada), `src/routes/+page.svelte` (JSON-LD), `Footer.svelte`, `app.css` (nenhum token novo), `build/`.

## 4. Padrões a Seguir

- **Svelte 5 Runes:** `$props()` tipado, `$derived`, `$effect` com cleanup; sem `export let`/`onMount`.
- **CSS:** scoped por componente, BEM `componente__elemento--modificador`, tokens `var(--color-*)`/`var(--font-*)`/`var(--spacing-*)`; sem hex fora de paleta documentada; sem `!important`; breakpoint 768px.
- **Paleta local:** custom properties `--mockup-*` declaradas no root do componente (nunca em `:root`/`app.css`) — sem poluir o design system.
- **TS:** função exportada com tipo de retorno explícito; `import type` quando aplicável; `resolveJsonModule` já habilitado no `tsconfig.json`.
- **HTML:** manter `aria-hidden="true"` no mockup (decorativo); `role`/`aria-roledescription`/`aria-live` do carrossel intocados; nenhuma mudança de heading.
- **Padrão de extração:** seguir `Seo.svelte` (#69) — componente folha, sem estado global, importado por `$lib/components/`.

## 5. Ordem de Implementação

### Passo 0 — Baseline (antes de qualquer edição)

1. `npm run build` e subir `npm run preview` (porta 4173).
2. Capturar screenshots baseline com Playwright MCP em **375×812** e **1440×900** das rotas `/`, `/sistemas`, `/agentes`, `/fabrica-midia`.
3. Rodar axe (`agent-browser_a11y`) em `/sistemas` e anotar a contagem de violações (baseline de contraste do mockup).
4. Anotar `du -sh build` e tamanhos dos chunks da rota `/sistemas`.

### Passo 1 — Helper `whatsapp.ts` (independente, mecânico)

Criar `src/lib/utils/whatsapp.ts`:

```ts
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
```

Atualizar os 9 consumidores, sempre trocando **apenas** a linha de construção da URL:

| Arquivo | Mudança exata |
|---|---|
| `Hero.svelte` | `import { getWhatsAppUrl } from '$lib/utils/whatsapp';`; remover `import site`; `const whatsappUrl = getWhatsAppUrl();` |
| `CTA.svelte` | adicionar import do helper; manter `site`; `const whatsappUrl = getWhatsAppUrl();` |
| `Solutions.svelte` | adicionar import; remover `site`; `const whatsappUrl = getWhatsAppUrl();` |
| `FloatingWhatsApp.svelte` | adicionar import; remover `site`; `const whatsappUrl = getWhatsAppUrl();` |
| `Header.svelte` | adicionar import; manter `site`; dentro de `contactHref()`: `const whatsapp = getWhatsAppUrl();` |
| `+error.svelte` | adicionar import; remover `site`; `const whatsappUrl = getWhatsAppUrl();` |
| `sistemas/+page.svelte` | adicionar import; manter `site` (label); `const whatsappUrl = getWhatsAppUrl();` |
| `agentes/+page.svelte` | adicionar import; manter `site` (label); `const whatsappUrl = getWhatsAppUrl();` |
| `fabrica-midia/+page.svelte` | adicionar import; manter `site` (label); `const whatsappUrl = getWhatsAppUrl();` |

⚠️ Não migrar `src/routes/+page.svelte:28` (`https://wa.me/${phone}` sem `text`) — é JSON-LD de SEO, comportamento diferente e escopo do #69.

Verificação parcial: `npm run check` e `grep -rn "wa.me" src` → deve restar apenas `src/lib/utils/whatsapp.ts` e `src/routes/+page.svelte`.

### Passo 2 — `FeatureCard` com `svelte:element`

Substituir o `{#if href}…{:else}…{/if}` (linhas 29–111) por uma única árvore:

```svelte
<svelte:element
	this={href ? 'a' : 'div'}
	href={href || undefined}
	class={cardClasses}
>
	{#if featured}<div class="feature-card__glow"></div>{/if}
	<div class="feature-card__icon-wrapper">
		<span class="material-symbols-outlined feature-card__icon">{icon}</span>
	</div>
	<div class="feature-card__body">
		<h3 class="feature-card__title">{title}</h3>
		{#if description}<p class="feature-card__text">{description}</p>{/if}
	</div>
	{#if tags.length > 0}
		<div class="feature-card__tags">
			{#each tags as tag}
				<span class="feature-card__tag">{tag}</span>
			{/each}
		</div>
	{/if}
	{#if features.length > 0}
		<ul class="feature-card__features">
			{#each features as feature}
				<li class="feature-card__feature">
					<span class="material-symbols-outlined feature-card__check">check_circle</span>
					{feature}
				</li>
			{/each}
		</ul>
	{/if}
	{#if metrics.length > 0}
		<div class="feature-card__metrics">
			{#each metrics as metric}
				<div class="feature-card__metric">
					<span class="feature-card__metric-value">
						{metric.value}
						{#if metric.unit}<span class="feature-card__metric-unit">{metric.unit}</span>{/if}
					</span>
					<span class="feature-card__metric-label">{metric.label}</span>
				</div>
			{/each}
		</div>
	{/if}
</svelte:element>
```

- Classes idênticas; sem ARIA hoje, nada a preservar além da semântica `a`/`div`.
- `href={href || undefined}` garante que o `<div>` não receba atributo `href`.
- **Fallback** se `svelte-check` reclamar de `href` em `svelte:element`: usar `{#snippet cardContent()}` + `{#if href}<a {href} class={cardClasses}>{@render cardContent()}</a>{:else}<div class={cardClasses}>{@render cardContent()}</div>{/if}`.
- `npm run check` + verificação visual (cards de `/sistemas`, `/agentes`, `/fabrica-midia`).

### Passo 3 — Dedup `.differential__header*`

Em `Differential.svelte`, **deletar o segundo bloco idêntico** (linhas 67–88: `.differential__header`, `.differential__header-line`, `.differential__header-label`). O primeiro bloco (44–65) permanece. Zero mudança visual — blocos são byte-a-byte iguais. Não extrair componente: a duplicata é literal, a remoção já elimina a manutenção dupla.

### Passo 4 — `gap` do carrossel lido do CSS

Em `Testimonials.svelte:136`, trocar `const gap = 24;` por:

```ts
// Fonte da verdade: `.testimonials__carousel { gap: var(--spacing-gutter) }`.
// Fallback 24 = --spacing-gutter para navegadores que retornam "normal".
const gap = parseFloat(getComputedStyle(carouselEl).columnGap) || 24;
```

- Roda apenas dentro de `$effect`/`ResizeObserver` (client-side) — SSR-safe.
- Comportamento idêntico hoje (24px); se o token mudar, o JS acompanha automaticamente.
- Não tocar em nenhuma lógica de autoplay/foco/aria (#49/#51/#56).

### Passo 5 — Extrair `PhoneMockup.svelte`

**5.1** Criar `src/lib/components/PhoneMockup.svelte` com:
- Script vazio (sem props — conteúdo é estático e decorativo; se um dia precisar variar, adicionar props então).
- Template: mover o conteúdo de `sistemas/+page.svelte` linhas 89–192, com root `<div class="phone-mockup" aria-hidden="true">` (o `aria-hidden` vem junto — mockup é decorativo).
- CSS: mover as regras de `.preview__mockup` até `.result-screen__whatsapp-input-field` (linhas 416–825) + `@keyframes bounce`, renomeando os seletores do shell:
  - `.preview__mockup` → `.phone-mockup`
  - `.preview__phone` → `.phone-mockup__device`
  - `.preview__notch` → `.phone-mockup__notch`
  - `.result-screen*` permanecem (bloco coeso da tela)
- **Não mover** `.preview` (grid, fica na página) nem `.preview__features*` (pertencem à lista de features da página).

**5.2** Paleta local no root `.phone-mockup` (todas as hex concentradas aqui; nenhum token novo em `app.css`):

```css
.phone-mockup {
	/* ── Paleta local do mockup (NÃO são tokens do design system) ──
	   Cores de terceiros (Google Maps, WhatsApp) e do aparelho mantidas
	   literais para fidelidade visual; centralizadas aqui para eliminar
	   hex solto no restante do CSS (#54). */
	--mockup-device-bg: var(--color-surface); /* #0c1324 — igual ao token */
	--mockup-white: #fff;
	--mockup-black: #000;
	--mockup-text: #202124;
	--mockup-text-muted: #5f6368;
	--mockup-text-faint: #bdc1c6;
	--mockup-google-red: #ea4335;
	--mockup-google-yellow: #fbbc04;
	--mockup-google-surface-muted: #f1f3f4;
	--mockup-map-bg: linear-gradient(135deg, #e8f0fe 0%, #d2e3fc 30%, #c6dafc 50%, #e8eaed 70%, #f8f9fa 100%);
	--mockup-map-road: #fff;
	--mockup-map-park-1: #c8e6a0;
	--mockup-map-park-2: #b5d99c;
	--mockup-map-park-3: #d4ecc1;
	--mockup-wa-header-bg: #075e54;
	--mockup-wa-avatar-bg: #128c7e;
	--mockup-wa-chat-bg: #efeae2;
	--mockup-wa-bubble-in: #fff;
	--mockup-wa-bubble-out: #dcf8c6;
	--mockup-wa-input-bg: #f0f2f5;
	--mockup-wa-meta: #8696a0;
}
```

**Mapa hex → var (substituição 1:1, mesmos valores):**

| Hex original | Ocorrências (linhas) | Variável |
|---|---|---|
| `#0c1324` | 427 | `--mockup-device-bg` |
| `#000` | 449 | `--mockup-black` |
| `#fff` / `#ffffff` | 460, 477, 544, 569–575, 605, 704, 723, 766, 818 | `--mockup-white` / `--mockup-map-road` (estradas) / `--mockup-wa-bubble-in` |
| `#202124` | 466, 489, 496, 504, 517, 525, 623, 646, 670, 788 | `--mockup-text` |
| `#5f6368` | 548, 554, 634 | `--mockup-text-muted` |
| `#bdc1c6` | 650 | `--mockup-text-faint` |
| `#ea4335` | 594 | `--mockup-google-red` |
| `#fbbc04` | 640 | `--mockup-google-yellow` |
| `#f1f3f4` | 665 | `--mockup-google-surface-muted` |
| `#e8f0fe…#f8f9fa` | 559 | `--mockup-map-bg` (gradiente inteiro) |
| `#c8e6a0`, `#b5d99c`, `#d4ecc1` | 577–579 | `--mockup-map-park-1/2/3` |
| `#075e54` | 678, 703 | `--mockup-wa-header-bg` |
| `#128c7e` | 717 | `--mockup-wa-avatar-bg` |
| `#efeae2` | 691 | `--mockup-wa-chat-bg` |
| `#dcf8c6` | 677, 775 | `--mockup-wa-bubble-out` |
| `#f0f2f5` | 805 | `--mockup-wa-input-bg` |
| `#8696a0` | 795, 811, 824 | `--mockup-wa-meta` |

- `rgba(...)` existentes (sombras, dots do fundo do chat, drop-shadow do pin) **permanecem literais** — permitidos pela convenção (glass/overlays).
- Após o passo: `grep -o '#[0-9a-fA-F]\{3,8\}' PhoneMockup.svelte` só encontra hex dentro do bloco da paleta.

**5.3** Fonte: trocar `font-family: Inter, -apple-system, sans-serif;` (linha 465) por `font-family: var(--font-body);` (Geist, já carregada). Diferença tipográfica mínima em textos de 7–11px dentro de um telefone de 240px; validar por screenshot.

**5.4** Remover os dois `!important` (linhas 682–683). A regra com escopo Svelte `.result-screen__map-action .material-symbols-outlined` (0,2,0 + hash) vence a global `.material-symbols-outlined` (0,1,0) do `app.css`; `color: inherit` também vence. Confirmar por computed style (`font-size: 12px`).

**5.5** Adicionar guarda de reduced motion para o único loop infinito do componente:

```css
@media (prefers-reduced-motion: reduce) {
	.result-screen__map-marker {
		animation: none;
	}
}
```

**5.6** Atualizar `sistemas/+page.svelte`:

```svelte
import PhoneMockup from '$lib/components/PhoneMockup.svelte';
...
<div class="preview__mockup" aria-hidden="true">…</div>
→
<PhoneMockup />
```

Resultado esperado: página ~1066 → ~550 linhas; `PhoneMockup.svelte` ~520 linhas (ver exceção documentada em §6.3).

### Passo 6 — Verificação final

```bash
npm run check
npm run build
npm run check:icons
# provas por grep
grep -rn "wa.me" src                                  # só utils/whatsapp.ts + JSON-LD da home
grep -rn "!important" src --include='*.svelte' --include='*.css'   # 0
grep -rn "font-family: Inter" src                     # 0
grep -o "#[0-9a-fA-F]\{3,8\}" src/routes/sistemas/+page.svelte | wc -l   # 0
grep -rn "const gap = 24" src                         # 0
```

- Screenshots after em 375/1440 das 4 rotas e diff visual contra o baseline (mockup, cards, carrossel).
- Computed styles no `/sistemas` via browser eval:
  - `.result-screen` → `font-family` contém `Geist`;
  - `.result-screen__map-action--chat .material-symbols-outlined` → `font-size: 12px`, `color: rgb(7, 94, 84)`;
  - `.phone-mockup__device` → `240×480`, `background-color: rgb(12, 19, 36)`;
  - `.phone-mockup` → `min-height: 480px`.
- axe em `/sistemas`: contagem de violações ≤ baseline (dívida de contraste pré-existente do mockup documentada, não introduzir novas).
- `du -sh build` e chunk da rota `/sistemas` antes/depois: variação < ~5 kB; sem dependências novas no `package.json`.

## 6. Critérios de Aceitação

### 6.1 Atendidos neste PR

- [ ] `PhoneMockup.svelte` extraído; sem hex fora da paleta documentada; sem `font-family: Inter`; sem `!important`.
- [ ] `FeatureCard` com uma única árvore de markup (`svelte:element`), classes e semântica idênticas.
- [ ] `.differential__header*` sem bloco duplicado.
- [ ] `$lib/utils/whatsapp.ts` com `getWhatsAppUrl()`; 9 consumidores migrados; URL idêntica (mesmo `encodeURIComponent`).
- [ ] `const gap = 24` substituído por leitura do CSS computado.
- [ ] `npm run check` passa sem erros.
- [ ] `npm run build` gera build limpo.
- [ ] `npm run check:icons` passa (nenhum ícone alterado).
- [ ] Sem regressão visual nas 4 rotas (screenshots 375/1440).
- [ ] `!important` = 0 no projeto; `wa.me` só no helper (+ JSON-LD da home).

### 6.2 Fora do escopo (rastreado em #56)

`role="list"`, breakpoint 1024, `id="solucoes"`, `letter-spacing`, tokens/strict mode. Nenhum redesign, nenhuma dependência nova, nenhuma mudança de SEO.

### 6.3 Não atendido → motivo do `Refs #54` em vez de `Closes`

O critério "componentes < 300 linhas" **não** é atingido integralmente:

| Componente | Linhas após o PR | Justificativa |
|---|---|---|
| `Testimonials.svelte` | ~889 (inalterado) | Complexidade real é a state machine de autoplay (#49/#56), não o card; ver §8 |
| `Header.svelte` | 409 (inalterado) | Focus trap (#51) coeso; ver §8 |
| `PhoneMockup.svelte` | ~520 | Folha apresentacional sem lógica; subdividir (tela Maps × tela Chat) adicionaria risco visual sem ganho real |
| `sistemas/+page.svelte` | ~550 | Redução de ~516 linhas; restante é layout de seções da página |

## 7. Riscos Identificados

| Risco | Probabilidade | Mitigação |
|---|---|---|
| Drift visual no mockup (fontes/tamanhos/cores) | média | Paleta com valores 1:1; screenshots baseline vs after; computed styles; `Inter`→Geist é a única mudança tipográfica intencional (documentada) |
| Escopo das CSS vars: alguma regra fora do root `.phone-mockup` não resolveria as vars | baixa | Todas as regras do mockup são descendentes do root; validar cores computadas de pin, header WA, bubbles |
| `svelte:element` com `href` em `<div>` ou erro de tipo no `svelte-check` | baixa | `href={href || undefined}` omite o atributo; fallback com `{#snippet}` especificado no Passo 2 |
| Helper altera comportamento (phone/mensagem) | baixa | Template string idêntica; teste comparando `href` renderizado antes/depois via browser |
| `getComputedStyle().columnGap` retorna `normal` em navegador antigo | baixa | `parseFloat(...) || 24` mantém o valor atual como fallback |
| Remoção do `!important` muda tamanho do ícone | baixa | Especificidade escopada vence a global; checar computed `font-size: 12px` e screenshot |
| Extração quebra aria-hidden/árvore de acessibilidade | baixa | `aria-hidden` no root do componente; axe antes/depois; nenhum `role` novo |
| Regressão no carrossel (#49/#51/#56) | baixa | Mudança restrita à linha do `gap`; nenhuma lógica de autoplay/foco/aria tocada |

## 8. Decisões de Defer (documentadas)

- **`TestimonialCard` (deferido):** extrair o card (markup 511–534 + CSS 673–765) economizaria ~120 linhas, mas `Testimonials` continuaria ~770 linhas — o custo está na state machine. Além disso, o seletor `.testimonials__carousel--reduced .testimonial__card` (linha 667) cruza a fronteira do componente; com CSS scoped seria necessário `:global` ou prop de classe, arriscando a regra de reduced motion. Follow-up futuro, sem tocar em #49/#51.
- **`HeaderNav` (deferido):** o focus trap (#51) referencia `headerEl`, `navEl`, `toggleEl` e `menuOpen` no mesmo escopo. Extrair o nav exigiria expor bindings/handlers — mais risco de regressão do que os 409 linhas justificam.
- **Subsplit do `PhoneMockup` (deferido):** dividir em `MapScreen`/`ChatScreen` para atingir <300 linhas cada é possível, mas adiciona dois componentes folha e acoplamento visual (48%/flex) sem ganho funcional; registrar como follow-up.

## 9. Referências

- Issue: [#54](https://github.com/zan-ia/zan-ia-landing/issues/54)
- Docs: [`docs/INSTITUCIONAL.md`](../../docs/INSTITUCIONAL.md)
- Skills: `svelte-conventions`, `css-conventions`, `html-conventions`, `style-architecture`, `typescript-conventions`, `project-organization`
- Padrão de extração: `src/lib/components/Seo.svelte` (#69)
- Padrão de helper: `src/lib/utils/intersection-observer.ts` (#62)
- Tokens: `src/lib/app.css` (`--color-surface: #0c1324`, `--font-body`, `--spacing-gutter: 24px`)
