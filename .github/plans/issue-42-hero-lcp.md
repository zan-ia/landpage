# Plano de Implementação — Issue #42: improve: LCP do hero — cover.png 1,67 MB + Material Symbols 1,15 MB

**Data:** 2026-12-09
**Tipo:** melhoria
**Complexidade:** Média
**Branch:** improve/hero-lcp

---

## 1. Resumo da Abordagem

Substituir o `cover.png` (1.672.447 B, 1536×1024) por oito derivadas responsivas AVIF + WebP (480/768/1152/1536w), servidas via `<picture>` com `srcset`, `sizes="100vw"`, `width`/`height` explícitos e `fetchpriority="high"`, mais um `preload` no `app.html` com `imagesrcset`/`imagesizes`. Em paralelo, trocar o link da fonte completa do Material Symbols (~1.147.810 B) por um subset via `icon_names` com os **53 ícones** efetivamente usados (65.512 B medidos, com os quatro eixos `opsz,wght,FILL,GRAD`). O `cover.png` original é removido de `static/` depois da validação, para não ser deployado.

Com base nas medições locais (ImageMagick 7.1.2-18 + Google Fonts), a transferência do hero cai de ~1,67 MB para 15–38 KB (AVIF selecionado por viewport/DPR) e a fonte de ícones de ~1,15 MB para ~64 KB. A meta é levar o LCP mobile de 16,8–17,0 s para < 2,0 s e a transferência total de 2.915 KiB para ~250–300 KB, mantendo `npm run check` e `npm run build` limpos.

### 1.1 Evidências verificadas (2026-12-09)

| Verificação | Resultado |
|---|---|
| `identify static/assets/images/cover.png` | PNG, **1536×1024**, **1.672.447 B** |
| `grep -rn "cover.png" src/` | Única referência: `src/lib/components/Hero.svelte:12` |
| `src/app.html:11` | Link atual `Material+Symbols+Outlined:wght,FILL@100..700,0..1` (fonte completa, ~1.147.810 B no audit) |
| Subset Google Fonts medido (53 ícones, 4 eixos) | CSS **781 B**; WOFF2 **65.512 B** (`display=block`; com `swap` o tamanho é o mesmo) |
| ImageMagick | `7.1.2-18 Q16`, delegates `AVIF` (libheif 1.21.2) e `WEBP` (libwebp 1.5.0) disponíveis |
| Derivadas medidas (AVIF q50 / WebP q75) | 480: **8.120 / 11.720 B** · 768: **15.256 / 23.914 B** · 1152: **25.731 / 44.252 B** · 1536: **37.742 / 70.022 B** |
| Base atual (`BASE_PATH=''`) | `build/index.html` gera `src="./assets/images/cover.png"`; `%sveltekit.assets%` também vira `.` (favicon `./assets/images/zania.logo.ico`) |
| Rotas prerenderizadas | `build/index.html`, `build/sistemas.html`, `build/agentes.html`, `build/fabrica-midia.html` |
| `npm run check` na branch | **0 erros, 0 avisos** (baseline antes das mudanças) |
| Todos os 53 nomes de ícones | Resolvem 200 no endpoint SVG do Material Symbols (sem typo) |
| `ScrollAnimation` no home | Hero embrulhado em `<ScrollAnimation>`; animação `fade-in-up 0.6s` com `animation-play-state: paused` e opacity 0 até o JS/IntersectionObserver |
| `logo.png` (1.475.317 B) | **Não referenciado** em `src/`; fora do escopo, mas permanece no `build/` (follow-up) |

> Baseline Lighthouse mobile da issue: LCP **16,8–17,0 s**, transfer **2.915 KiB**, score **56–57**. `cover.png` = 57,4% do peso; fonte completa do Material Symbols = 39,4%.

## 2. Arquivos a Modificar

| Arquivo | Ação | Justificativa |
|---------|------|---------------|
| `static/assets/images/cover-480.avif` … `cover-1536.avif` | **CRIAR** (4) | Derivadas AVIF responsivas do hero |
| `static/assets/images/cover-480.webp` … `cover-1536.webp` | **CRIAR** (4) | Fallback WebP (universal) e `src` do `<img>` |
| `static/assets/images/cover.png` | **DELETAR** | 1,67 MB não deve ser deployado; nenhuma referência restante |
| `src/lib/components/Hero.svelte` | **MODIFICAR** | Trocar `<img>` por `<picture>` com AVIF/WebP, `srcset`/`sizes`, `width`/`height`, `fetchpriority` e `decoding` |
| `src/app.html` | **MODIFICAR** | Adicionar `preload` do LCP e substituir o link do Material Symbols por subset com `icon_names` |
| `src/routes/+page.svelte` | **MODIFICAR (recomendado)** | Remover o wrapper `ScrollAnimation` apenas do `<Hero />`; a animação de 0,6 s adia o LCP do hero |
| `scripts/check-icons.mjs` | **CRIAR** | Script de regressão que compara todos os ícones usados com o `icon_names` (usado na verificação) |
| `package.json` | **MODIFICAR (opcional)** | Atalho `"check:icons": "node scripts/check-icons.mjs"` |

### Não modificar

| Arquivo | Justificativa |
|---|---|
| `svelte.config.js` / `.github/workflows/deploy.yml` | Base já é `''` para o domínio customizado (issue #40); `paths.relative` do SvelteKit 2.68 continua gerando `./assets/...`, consistente entre `{base}` e `%sveltekit.assets%` |
| `build/**` | Saída gerada — nunca editar (`.gitignore` já exclui `/build`) |
| `static/assets/images/logo.png`, `hero-bg.webp`, `zania-landing-page-*` | Sem referência no `src/`; limpeza é follow-up separado, fora do escopo desta issue |
| `src/lib/data/*.json` | Nenhum nome de ícone precisa mudar; o subset é montado a partir dos valores atuais |

### 2.1 Derivadas de imagem — especificação exata

| Arquivo | Dimensões | Formato | Qualidade | Tamanho medido | Alvo |
|---|---|---|---|---|---|
| `cover-480.avif` | 480×320 | AVIF | q50 | **8.120 B** | ≤ 10 KB |
| `cover-768.avif` | 768×512 | AVIF | q50 | **15.256 B** | ≤ 18 KB |
| `cover-1152.avif` | 1152×768 | AVIF | q50 | **25.731 B** | ≤ 30 KB |
| `cover-1536.avif` | 1536×1024 | AVIF | q50 | **37.742 B** | ≤ 45 KB |
| `cover-480.webp` | 480×320 | WebP | q75 | **11.720 B** | ≤ 15 KB |
| `cover-768.webp` | 768×512 | WebP | q75 | **23.914 B** | ≤ 28 KB |
| `cover-1152.webp` | 1152×768 | WebP | q75 | **44.252 B** | ≤ 50 KB |
| `cover-1536.webp` | 1536×1024 | WebP | q75 | **70.022 B** | ≤ 80 KB |

- Total das 8 derivadas: **236.757 B (~231 KB)**; o original sozinho tem 1.672.447 B.
- Seleção esperada no navegador: 390 px @ DPR 3 → `cover-1152.avif` (25,7 KB); 390 px @ DPR 2 → `cover-768.avif` (15,3 KB); desktop 1440 px @ DPR 1 → `cover-1536.avif` (37,7 KB); 320 px @ DPR 1 → `cover-480.avif` (8,1 KB).
- A imagem é fundo decorativo com `opacity: 0.4` e overlay de gradiente; a perda visual em q50/q75 é mascarada. Se houver banding no teste visual, subir AVIF para q55 (46,9 KB em 1536) e WebP para q80 (79,4 KB em 1536).

### 2.2 Comandos ImageMagick (executar da raiz do repo)

```bash
set -euo pipefail
cd static/assets/images

for w in 480 768 1152 1536; do
  magick cover.png -resize "${w}x" -strip -quality 50 "cover-${w}.avif"
  magick cover.png -resize "${w}x" -strip -define webp:method=6 -quality 75 "cover-${w}.webp"
done

# Conferência de dimensões, formato e tamanho
for f in cover-*.avif cover-*.webp; do
  magick identify -format "%f %wx%h %m %b\n" "$f"
done

# Conferência do total (esperado ~231 KB)
du -ch cover-*.avif cover-*.webp | tail -1
```

- `-resize "${w}x"` preserva o aspect ratio 3:2 (480×320, 768×512, 1152×768, 1536×1024).
- `-strip` remove metadados; `-define webp:method=6` usa a compressão WebP mais lenta/eficiente.
- As imagens são **commitadas** em `static/assets/images/`; o CI não precisa de ImageMagick (os arquivos já são estáticos).

### 2.3 `src/lib/components/Hero.svelte` — markup exato

Substituir o bloco atual (linhas 8–17) por:

```svelte
<section class="hero">
	<div class="hero__bg">
		<div class="hero__overlay"></div>
		<picture class="hero__picture">
			<source
				type="image/avif"
				srcset="{base}/assets/images/cover-480.avif 480w, {base}/assets/images/cover-768.avif 768w, {base}/assets/images/cover-1152.avif 1152w, {base}/assets/images/cover-1536.avif 1536w"
				sizes="100vw"
			/>
			<source
				type="image/webp"
				srcset="{base}/assets/images/cover-480.webp 480w, {base}/assets/images/cover-768.webp 768w, {base}/assets/images/cover-1152.webp 1152w, {base}/assets/images/cover-1536.webp 1536w"
				sizes="100vw"
			/>
			<img
				src="{base}/assets/images/cover-1536.webp"
				alt=""
				class="hero__image"
				width="1536"
				height="1024"
				loading="eager"
				fetchpriority="high"
				decoding="async"
			/>
		</picture>
	</div>
	<!-- ... hero__content e hero__discovery permanecem inalterados ... -->
</section>
```

**CSS exato** — adicionar `.hero__picture` antes de `.hero__image` e incluir `display: block` no `.hero__image`:

```css
.hero__picture {
	display: block;
	width: 100%;
	height: 100%;
}

.hero__image {
	display: block;
	width: 100%;
	height: 100%;
	object-fit: cover;
}
```

- `{base}` continua vindo de `$app/paths`; no build atual ele vira `.` (relativo), exatamente como `%sveltekit.assets%` no `app.html`. Os dois URLs resolvem para o mesmo caminho absoluto em `/`, `/sistemas`, `/agentes` e `/fabrica-midia`.
- `width="1536" height="1024"` declararam o aspect ratio (3:2), mas o CSS `width/height: 100%` + `object-fit: cover` mantém o comportamento visual atual (fundo full-bleed).
- `alt=""` é correto: a imagem é decorativa; o `<h1>` carrega o conteúdo.
- `loading="eager"` explícito porque é o LCP; **não** usar `loading="lazy"`.
- `fetchpriority="high"` permanece (um único por página).
- `decoding="async"` evita decodificação síncrona bloqueante; se o Lighthouse apontar atraso de decode, testar `decoding="sync"` como ajuste fino (não é o padrão do projeto).

### 2.4 `src/app.html` — preload exato do LCP

Inserir **logo após** `<meta name="text-scale" content="scale" />` e **antes** do `<title>`:

```html
<!-- LCP do hero: mesmo candidato AVIF do <picture> em Hero.svelte -->
<link
	rel="preload"
	as="image"
	type="image/avif"
	href="%sveltekit.assets%/assets/images/cover-1536.avif"
	imagesrcset="%sveltekit.assets%/assets/images/cover-480.avif 480w, %sveltekit.assets%/assets/images/cover-768.avif 768w, %sveltekit.assets%/assets/images/cover-1152.avif 1152w, %sveltekit.assets%/assets/images/cover-1536.avif 1536w"
	imagesizes="100vw"
	fetchpriority="high"
/>
```

- `%sveltekit.assets%` é substituído globalmente por SvelteKit (inclusive dentro de `imagesrcset`). No build atual com base `''`, o valor é `.`; o HTML final fica `./assets/images/...`, idêntico ao `srcset` gerado por `{base}` no Hero.
- **Não** adicionar `crossorigin`: a imagem é same-origin; um `crossorigin` divergente entre preload e `<img>` faria o navegador baixar duas vezes.
- O `type="image/avif"` faz navegadores sem AVIF ignorarem o preload; nesse caso o `<picture>` baixa o WebP normalmente. Não criar um segundo preload WebP (baixaria os dois em navegadores com AVIF).
- `imagesrcset` + `imagesizes` evitam baixar 1536 no mobile: o navegador escolhe 1152/768/480 conforme viewport × DPR.
- **Escopo do preload:** o `app.html` é global, então `/sistemas`, `/agentes` e `/fabrica-midia` (que não usam `cover.*`) também baixam ~25–38 KB à toa. Se o orçamento dessas rotas importar, mover o `<link rel="preload">` para um `<svelte:head>` no `src/routes/+page.svelte` (home), trocando `%sveltekit.assets%` por `{base}` importado de `$app/paths`; o restante do plano não muda. A opção do `app.html` é a preferida aqui por garantir o preload no HTML inicial antes de qualquer JS.

### 2.5 `src/app.html` — link exato do Material Symbols subsetado

Substituir a linha atual do Material Symbols por (uma única linha; `&` escapado como `&amp;`):

```html
<link
	href="https://fonts.googleapis.com/css2?family=Material+Symbols+Outlined:opsz,wght,FILL,GRAD@20..48,100..700,0..1,-50..200&amp;icon_names=add_circle,ads_click,api,arrow_back,arrow_forward,arrow_forward_ios,bolt,call,campaign,chat,chat_bubble,check_circle,close,description,directions,forum,groups,hub,keyboard_double_arrow_down,language,location_on,manage_search,memory,menu,menu_book,mic,mic_external_on,more_vert,movie,movie_filter,palette,phone_iphone,photo_camera,public,rocket_launch,schedule,search,search_off,sentiment_satisfied,settings_input_component,share,smart_toy,smartphone,spatial_audio_off,star,support_agent,sync,trending_up,verified,verified_user,video_settings,visibility,web_asset&amp;display=block"
	rel="stylesheet"
/>
```

- **53 ícones**, ordenados alfabeticamente (o Google Fonts recomenda a lista ordenada; a API aceita fora de ordem, mas a ordenação evita diff ruidoso).
- Eixos: `opsz,wght,FILL,GRAD@20..48,100..700,0..1,-50..200` — inclui `FILL 0..1` usado pelos badges/estrelas e mantém `opsz`/`GRAD` nos defaults do Material Symbols.
- `display=block` elimina o FOUT de ligaduras (o texto literal `chat`, `memory` etc. não pisca); ícones ficam invisíveis por até 3 s apenas se a fonte falhar. Se o time preferir o comportamento atual, trocar para `display=swap` — o subset continua valendo.
- Tamanho medido do WOFF2 retornado: **65.512 B** (vs. ~1.147.810 B da fonte completa). O CSS tem 781 B.
- **Otimização opcional com medição:** como o site só varia `FILL`, o link `...Outlined:wght,FILL@100..700,0..1&amp;icon_names=...` retorna **20.648 B** e preserva o rendering atual (sem eixos `opsz`/`GRAD`). O plano adota a forma completa de 4 eixos por ser a recomendada na auditoria; usar a forma de 2 eixos apenas se o orçamento de bytes exigir.

### 2.6 Inventário completo dos 53 ícones

> `ProcessStep.svelte` **não** usa ícones (apenas número/título/descrição). `Header` usa `memory` + ternário `menu`/`close`; `PageHero` usa `badgeIcon`, `primaryCtaIcon`, `secondaryCtaIcon` e o literal `keyboard_double_arrow_down`; `PageCTA` usa `buttonIcon`; `FeatureCard` usa `icon` + `check_circle`.

| # | Ícone | Origem |
|---|---|---|
| 1 | `add_circle` | `sistemas/+page.svelte:183` |
| 2 | `ads_click` | `sistemas.json` (`urgency.cards`, `missing.items`) |
| 3 | `api` | `agentes.json` (`connectivity`) |
| 4 | `arrow_back` | `sistemas/+page.svelte:148` |
| 5 | `arrow_forward` | `PageHero.svelte` default de `secondaryCtaIcon` (não renderizado hoje; margem de segurança) |
| 6 | `arrow_forward_ios` | `Solutions.svelte:28,43,57` |
| 7 | `bolt` | `Hero.svelte:20`; `fabrica-midia.json` (`fusion`); `sistemas.json` (`stats`) |
| 8 | `call` | `sistemas/+page.svelte:138` |
| 9 | `campaign` | `sistemas.json` (`preview`, `solutions`) |
| 10 | `chat` | `Hero.svelte:33`, `CTA.svelte:13`, `FloatingWhatsApp.svelte:37`, `Solutions.svelte:65`, `sistemas/+page.svelte:134`; CTAs/hero de `agentes.json`, `fabrica-midia.json`, `sistemas.json` |
| 11 | `chat_bubble` | `agentes.json` (`cta.buttonIcon`) |
| 12 | `check_circle` | `Differential.svelte:16,20,24`; `FeatureCard.svelte:50,91` |
| 13 | `close` | `Header.svelte:114` (ternário `menuOpen`) |
| 14 | `description` | `agentes.json` (`secondaryCta.icon`) |
| 15 | `directions` | `sistemas/+page.svelte:130` |
| 16 | `forum` | `sistemas.json` (`missing.items`) |
| 17 | `groups` | `sistemas.json` (`stats.items`) |
| 18 | `hub` | `agentes.json` (`connectivity.items`) |
| 19 | `keyboard_double_arrow_down` | `PageHero.svelte:81` |
| 20 | `language` | `sistemas.json` (`solutions.cards`) |
| 21 | `location_on` | `sistemas/+page.svelte:112` |
| 22 | `manage_search` | `sistemas.json` (`urgency.cards`) |
| 23 | `memory` | `Header.svelte:88`, `Footer.svelte:13` |
| 24 | `menu` | `Header.svelte:114` (ternário `menuOpen`) |
| 25 | `menu_book` | `fabrica-midia.json` (`services.cards`) |
| 26 | `mic` | `sistemas/+page.svelte:108` |
| 27 | `mic_external_on` | `fabrica-midia.json` (`services.cards`) |
| 28 | `more_vert` | `sistemas/+page.svelte:154` |
| 29 | `movie` | `fabrica-midia.json` (`hero.badgeIcon`) |
| 30 | `movie_filter` | `fabrica-midia.json` (`services.cards`) |
| 31 | `palette` | `fabrica-midia.json` (`fusion.items`) |
| 32 | `phone_iphone` | `sistemas.json` (`preview.items`) |
| 33 | `photo_camera` | `sistemas.json` (`missing.items`) |
| 34 | `public` | `sistemas.json` (`hero.badgeIcon`) |
| 35 | `rocket_launch` | `fabrica-midia.json` (`cta.buttonIcon`) |
| 36 | `schedule` | `sistemas.json` (`missing.items`) |
| 37 | `search` | `sistemas/+page.svelte:106` |
| 38 | `search_off` | `sistemas.json` (`missing.items`) |
| 39 | `sentiment_satisfied` | `sistemas/+page.svelte:185` |
| 40 | `settings_input_component` | `agentes.json` (`capabilities.cards`) |
| 41 | `share` | `sistemas.json` (`solutions.cards`) |
| 42 | `smart_toy` | `Solutions.svelte:35`; `FeatureCard.svelte` default; `agentes.json` (`hero.badgeIcon`) |
| 43 | `smartphone` | `sistemas.json` (`missing.items`) |
| 44 | `spatial_audio_off` | `fabrica-midia.json` (`services.cards`) |
| 45 | `star` | `Testimonials.svelte:443`; `sistemas/+page.svelte:121` |
| 46 | `support_agent` | `agentes.json` (`capabilities.cards`) |
| 47 | `sync` | `agentes.json` (`connectivity.items`) |
| 48 | `trending_up` | `agentes.json` (`capabilities.cards`); `sistemas.json` (`stats.items`) |
| 49 | `verified` | `fabrica-midia.json` (`fusion.items`) |
| 50 | `verified_user` | `Differential.svelte:8` |
| 51 | `video_settings` | `Solutions.svelte:49` |
| 52 | `visibility` | `fabrica-midia.json` (`secondaryCta.icon`); `sistemas.json` (`preview.items`) |
| 53 | `web_asset` | `Solutions.svelte:20` |

### 2.7 `scripts/check-icons.mjs` — script de verificação

Salvar como `scripts/check-icons.mjs` (recomendado) ou rodar a partir de `/tmp` com `APP_HTML=build/index.html`. Ele coleta literais, ternários, valores de JSON e defaults de componentes, e compara com o `icon_names` do `src/app.html` (ou do HTML construído):

```js
#!/usr/bin/env node
// Compara todos os ligatures usados em src/ com o subset de icon_names em src/app.html.
import { readFileSync, readdirSync, statSync } from 'node:fs';
import { join } from 'node:path';

const root = process.cwd();
const walk = (dir) =>
	readdirSync(dir).flatMap((entry) => {
		const p = join(dir, entry);
		return statSync(p).isDirectory() ? walk(p) : p.endsWith('.svelte') ? [p] : [];
	});

const used = new Set();

// 1. Literais e ternários dentro de <span class="...material-symbols-outlined...">
const spanRe = /class="[^"]*material-symbols-outlined[^"]*"[^>]*>([\s\S]*?)<\/span>/g;
for (const file of walk(join(root, 'src'))) {
	const text = readFileSync(file, 'utf8');
	for (const match of text.matchAll(spanRe)) {
		const content = match[1].trim();
		if (/^[a-z0-9_]+$/.test(content)) {
			used.add(content);
			continue;
		}
		for (const name of content.matchAll(/'([a-z0-9_]+)'/g)) used.add(name[1]);
	}
}

// 2. Valores de JSON cujo campo contém "icon"
const walkJson = (value) => {
	if (Array.isArray(value)) return value.forEach(walkJson);
	if (value && typeof value === 'object') {
		for (const [key, val] of Object.entries(value)) {
			if (typeof val === 'string' && /icon/i.test(key)) used.add(val);
			else walkJson(val);
		}
	}
};
const dataDir = join(root, 'src/lib/data');
for (const file of readdirSync(dataDir).filter((f) => f.endsWith('.json'))) {
	walkJson(JSON.parse(readFileSync(join(dataDir, file), 'utf8')));
}

// 3. Defaults de componentes renderizados dinamicamente
for (const icon of ['bolt', 'chat', 'smart_toy', 'arrow_forward', 'keyboard_double_arrow_down', 'check_circle']) {
	used.add(icon);
}

// 4. Lista declarada no app.html (ou no HTML construído via APP_HTML=...)
const html = readFileSync(process.env.APP_HTML || join(root, 'src/app.html'), 'utf8');
const match = html.match(/icon_names=([^&"']+)/);
if (!match) {
	console.error('❌ icon_names não encontrado em src/app.html');
	process.exit(1);
}
const declared = new Set(match[1].split(',').map((s) => s.trim()).filter(Boolean));

const missing = [...used].filter((icon) => !declared.has(icon)).sort();
const unused = [...declared].filter((icon) => !used.has(icon)).sort();

console.log(`Usados: ${used.size} | Declarados: ${declared.size}`);
if (missing.length) console.log('❌ Faltando no icon_names:', missing.join(', '));
if (unused.length) console.log('ℹ️  Declarados sem uso (ok se intencional):', unused.join(', '));
if (missing.length) process.exit(1);
console.log('✅ Todos os ícones usados estão no subset.');
```

- Execução contra a fonte: `node scripts/check-icons.mjs` → `Usados: 53 | Declarados: 53`.
- Execução contra o build: `APP_HTML=build/index.html node scripts/check-icons.mjs` (garante que o HTML final tem o subset, não só o fonte).
- Se `scripts/` não existir, criar o diretório. O script não tem dependências.

### 2.8 Mitigação de LCP no home (`src/routes/+page.svelte`) — recomendada

O hero está dentro de `<ScrollAnimation>`, cuja animação começa **pausada em opacity 0** (`animation: fade-in-up 0.6s ease-out both; animation-play-state: paused`) e só roda depois da hidratação + IntersectionObserver. Isso adiciona ~0,6 s (ou mais, sob throttling de JS) ao LCP do hero, justamente o elemento que a issue quer otimizar.

Recomendação: **remover o wrapper apenas do Hero**, mantendo as demais seções animadas:

```svelte
<!-- src/routes/+page.svelte -->
<Hero />
<ScrollAnimation><Authority /></ScrollAnimation>
<ScrollAnimation><Solutions /></ScrollAnimation>
<ScrollAnimation><Differential /></ScrollAnimation>
<ScrollAnimation><Testimonials /></ScrollAnimation>
<ScrollAnimation><CTA /></ScrollAnimation>
```

- O hero é above-the-fold; não precisa de animação de entrada.
- Sem o wrapper, o `<img>` e o `<h1>` pintam com o HTML/CSS iniciais, e o LCP deixa de depender da hidratação.
- Se o time quiser manter a animação, a alternativa é criar um prop `immediate` em `ScrollAnimation` que dispense o observer e rode a animação assim que o componente montar — mais código para o mesmo ganho.

## 3. Padrões a Seguir

- **Imagens:** assets em `static/assets/images/`, referência `{base}/assets/images/...`, `<picture>` com AVIF + WebP, `width`/`height` explícitos, `alt=""` para decorativo, `fetchpriority="high"` apenas no hero, `loading="eager"` no hero e `loading="lazy"` nas demais imagens (já existentes).
- **Svelte 5 Runes:** nenhum estado novo; `base` continua importado de `$app/paths`; `<source>`/`<img>` são markup declarativo, sem `$effect`.
- **CSS:** `<style>` scoped no componente, BEM `hero__picture`/`hero__image`, sem `!important`, sem hex hardcoded; usar os tokens de `app.css` apenas onde já são usados.
- **HTML:** `<picture>` semântico, `preload` no `<head>` antes dos CSS de fonte, `%sveltekit.assets%` para o base path, sem `crossorigin` same-origin.
- **Ícones:** Material Symbols via Google Fonts com `icon_names` ordenado, `display=block` para evitar FOUT de ligaduras, subset de 4 eixos (`opsz,wght,FILL,GRAD`); qualquer ícone novo deve entrar no `icon_names` e passar no script.
- **Base path:** `{base}` e `%sveltekit.assets%` devem continuar renderizando `.`/`./assets/...` no build com `BASE_PATH=''`; não hardcodar `/assets` em `app.html`.

## 4. Ordem de Implementação

1. Confirmar a branch `improve/hero-lcp` (já criada a partir de `main`) e o baseline `npm run check`.
2. Gerar as 8 derivadas com os comandos da seção 2.2; conferir dimensões/tamanhos na tabela 2.1.
3. Editar `Hero.svelte` (seção 2.3) e rodar `npm run check`.
4. Editar `app.html`: adicionar o `preload` (seção 2.4) e substituir o link do Material Symbols (seção 2.5).
5. Criar `scripts/check-icons.mjs` (seção 2.7) — opcionalmente adicionar `"check:icons": "node scripts/check-icons.mjs"` ao `package.json` — e rodar `node scripts/check-icons.mjs`.
6. Remover o original: `git rm static/assets/images/cover.png`; conferir que nenhum `grep -rn "cover.png" src/ static/` restou.
7. Aplicar a mitigação do `ScrollAnimation` no home (seção 2.8) — recomendada para garantir margem no LCP.
8. Rodar `npm run check && npm run build`; executar a verificação local completa (seção 4.1).
9. Fazer o teste visual em 320/768/1440/2560 px (enquadramento e qualidade a 0,4 de opacity) e, se possível, Lighthouse mobile (seção 4.1).
10. Commit (`improve(hero): otimiza LCP com AVIF/WebP e subset do Material Symbols`), push, PR com `Closes #42`; após o merge, validar o deploy (seção 4.2) e fechar a issue.

### 4.1 Verificação local (pré-merge)

```bash
# 1) Qualidade de código e build
npm run check
npm run build

# 2) Derivadas: tamanhos, dimensões e original fora do deploy
ls -l static/assets/images/cover-*
du -ch static/assets/images/cover-*.{avif,webp} | tail -1       # esperado ~231 KB
test ! -f build/assets/images/cover.png && echo "OK: cover.png não deployado"
ls -l build/assets/images/cover-*                                # 8 arquivos

# 3) HTML construído: <picture>, srcset, width/height e preload
# (grep -n porque o <link> do preload é multilinha no app.html)
grep -o '<picture[^>]*>' build/index.html
grep -o 'srcset="[^"]*cover-[^"]*"' build/index.html
grep -o 'imagesrcset="[^"]*cover-[^"]*"' build/index.html
grep -n 'rel="preload"' build/index.html
grep -n 'as="image"' build/index.html
grep -o 'width="1536"' build/index.html
grep -o 'height="1024"' build/index.html

# 4) Base path: placeholder substituído e mesmo prefixo em todas as rotas
if grep -q '%sveltekit.assets%' build/index.html; then
  echo "ERRO: %sveltekit.assets% não substituído"; exit 1
else
  echo "OK: %sveltekit.assets% substituído"
fi
for f in build/index.html build/agentes.html build/sistemas.html build/fabrica-midia.html; do
  echo "== $f"
  grep -o 'imagesrcset="[^"]*"' "$f" | head -1
  grep -o 'rel="icon" href="[^"]*"' "$f" | head -1
done
# Esperado: ambos com ./assets/... em todas as rotas (consistente com o favicon)

# 5) Subset de ícones: fonte e HTML construído
node scripts/check-icons.mjs
APP_HTML=build/index.html node scripts/check-icons.mjs

# 6) Google Fonts: subset real (53 ícones; esperado ~65.512 B)
ICONS="add_circle,ads_click,api,arrow_back,arrow_forward,arrow_forward_ios,bolt,call,campaign,chat,chat_bubble,check_circle,close,description,directions,forum,groups,hub,keyboard_double_arrow_down,language,location_on,manage_search,memory,menu,menu_book,mic,mic_external_on,more_vert,movie,movie_filter,palette,phone_iphone,photo_camera,public,rocket_launch,schedule,search,search_off,sentiment_satisfied,settings_input_component,share,smart_toy,smartphone,spatial_audio_off,star,support_agent,sync,trending_up,verified,verified_user,video_settings,visibility,web_asset"
URL="https://fonts.googleapis.com/css2?family=Material+Symbols+Outlined:opsz,wght,FILL,GRAD@20..48,100..700,0..1,-50..200&icon_names=${ICONS}&display=block"
curl -sS -A "Mozilla/5.0 (Linux; Android 13) AppleWebKit/537.36 Chrome/120 Mobile Safari/537.36" -o /tmp/ms-subset.css -w "CSS %{http_code} %{size_download} B\n" "$URL"
FONT=$(grep -oE 'https://fonts.gstatic.com[^)]+' /tmp/ms-subset.css | head -1)
curl -sS -o /dev/null -w "WOFF2 %{size_download} B\n" "$FONT"     # esperado ~65.512 B

# 7) Lighthouse mobile (opcional, se disponível)
npm run preview -- --port 4173 &
npx --yes lighthouse http://localhost:4173/ \
  --only-categories=performance \
  --form-factor=mobile \
  --throttling-method=simulate \
  --chrome-flags="--headless=new --no-sandbox" \
  --output=json --output-path=/tmp/lh-hero.json --quiet
node -e "const r=require('/tmp/lh-hero.json');console.log('LCP',r.audits['largest-contentful-paint'].displayValue,'| transfer',r.audits['total-byte-weight'].displayValue,'| score',Math.round(r.categories.performance.score*100))"
```

- **Meta local:** LCP < 2,5 s, transfer < 500 KB, score ≥ 90 (alvo da issue: ~95).
- Se o Lighthouse não estiver disponível no ambiente, usar o DevTools mobile throttling e conferir no Network que a imagem selecionada é `cover-1152.avif`/`cover-768.avif` e que o WOFF2 tem ~64 KB (não 1,1 MB).
- **Teste visual:** 320 px (crop central), 768 px, 1440 px e 2560 px; comparar com o PNG original em uma aba lado a lado. O overlay de gradiente e a opacity 0,4 devem mascarar os artefatos de q50/q75.

### 4.2 Verificação pós-deploy (opcional)

```bash
SITE="https://www.zan.ia.br"

# AVIF/WebP servidos na raiz, com 200
curl -sI "$SITE/assets/images/cover-1536.avif" | sed -n '1,6p'
curl -sI "$SITE/assets/images/cover-1536.webp" | head -1
# Conferir Content-Type (image/avif / image/webp); se vier octet-stream, o browser
# ainda decodifica por sniffing, mas registrar para follow-up de MIME no Pages.

# HTML live: picture + preload + subset
curl -s "$SITE/" | grep -o 'imagesrcset="[^"]*"' | head -1
curl -s "$SITE/" | grep -o 'icon_names=[^&"]*' | head -1
curl -sI "$SITE/assets/images/cover.png" | head -1      # esperado 404 (original removido)
```

## 5. Riscos Identificados

| Risco | Probabilidade | Mitigação |
|-------|---------------|-----------|
| **Ícone faltando no subset** — ligadura vira texto literal (`chat`, `memory`, `verified` etc.) | média | Script `check-icons.mjs` compara literais, ternários, JSON e defaults; rodar contra `src/app.html` e `build/index.html`; lista ordenada e validada (53/53 nomes resolvem no endpoint SVG do Google) |
| **Navegador sem AVIF / MIME incorreto no Pages** — `<source type="image/avif">` ignorado, ou AVIF servido como `application/octet-stream` e não decodificado | baixa | O `<source type="image/webp">` e o `src` WebP cobrem navegadores sem AVIF; após o deploy, conferir `Content-Type` com `curl -I`. Se o AVIF não renderizar no Pages, colocar o source WebP primeiro (ou remover o AVIF) — o WebP de 1536 tem 70 KB e ainda resolve o LCP |
| **Regressão visual a 0,4 de opacity** — banding/artefatos em gradientes escuros | baixa/média | Teste em 320/768/1440/2560; se necessário, subir AVIF para q55 (46,9 KB) e WebP para q80 (79,4 KB); o overlay e a opacity mascaram a maior parte |
| **Preload não casa com o `<img>`** — URL diferente (ex.: `/assets` vs `./assets`) ou `crossorigin` divergente → download duplo ou 404 em rota aninhada | média | Usar `%sveltekit.assets%` no `app.html` e `{base}` no Hero (ambos viram `.`/`./assets` no build atual); não usar `crossorigin`; conferir `imagesrcset` e favicon nas 4 páginas construídas |
| **Base path quebrado em rota aninhada** — `./assets` resolve relativo à URL | baixa | O deploy atual serve `agentes.html` em `/agentes` (sem barra final), então `./assets` resolve para `/assets`; validar as 4 páginas; se o deploy mudar para diretórios com barra final, reavaliar `paths.relative`/`assets` |
| **Perda do original `cover.png`** — sem fallback PNG no repo | baixa | O binário continua no histórico do git (`git log -- static/assets/images/cover.png`); gerar/validar as derivadas antes do `git rm`; o original não é necessário em produção |
| **HTML antigo em cache** — usuário com HTML pré-deploy ainda pede `cover.png` (404) por até ~10 min | baixa | A imagem é decorativa; o fallback é o fundo escuro + overlay. Se o negócio exigir zero janela, manter `cover.png` por um ciclo de deploy e remover no seguinte (não recomendado: 1,67 MB no artefato) |
| **`ScrollAnimation` adiciona ~0,6 s ao LCP** — hero invisível até hidratação + animação | média | Remover o wrapper apenas do `<Hero />` (seção 2.8); o restante das seções mantém a animação |
| **Google Fonts retorna a fonte completa** — `icon_names` ignorado/typo no link | baixa | Medir o WOFF2 com `curl` (~65,5 KB, não ~1,1 MB); validar `HTTP 200` e `font-display: block`; o script pega ícones ausentes, mas não um link malformado — conferir o CSS retornado |
| **`display=block` deixa ícones invisíveis** — se a fonte falhar, fallback após 3 s | baixa | O Google Fonts é a mesma dependência atual. Se o time preferir, trocar para `display=swap`; o subset de 65 KB reduz muito a janela de FOUT |
| **`logo.png` (1,47 MB) continua no `build/`** — não é transferido, mas infla o artefato | alta (estado atual) | Fora do escopo desta issue; abrir follow-up para remover assets não referenciados (`logo.png`, `hero-bg.webp`, `zania-landing-page-*`) |

## 6. Critérios de Aceitação

Mapeamento direto da issue [#42](https://github.com/zan-ia/landpage/issues/42):

- [ ] **`cover.png` substituído por AVIF/WebP otimizados** — 8 derivadas em `static/assets/images/` (480/768/1152/1536w, AVIF q50 + WebP q75); original removido de `static/` e ausente de `build/`.
- [ ] **`<picture>` com `srcset`, `width`, `height`, `preload`** — Hero com `<picture>` + `<source>` AVIF/WebP + `sizes="100vw"` + `width="1536" height="1024"` + `fetchpriority="high"` + `decoding="async"`; `app.html` com `preload` `as="image"` usando `imagesrcset`/`imagesizes` e `%sveltekit.assets%`.
- [ ] **Material Symbols com subset de todos os ícones usados** — link com `icon_names` contendo os 53 ícones; `check-icons.mjs` retorna 53/53 na fonte e no build; nenhuma ligadura literal nas rotas `/`, `/sistemas`, `/agentes`, `/fabrica-midia`.
- [ ] **Lighthouse mobile LCP < 2,5 s e transfer < 500 KB** — medir com o build local; meta esperada ~1,5–2,0 s e ~250–300 KB (baseline 16,8–17,0 s / 2.915 KiB); score ≥ 90 (alvo ~95).
- [ ] **`npm run check` passa sem erros** — 0 erros/avisos.
- [ ] **`npm run build` gera build limpo** — sem `%sveltekit.assets%` no HTML, sem `cover.png` em `build/`, com as 8 derivadas copiadas.
- [ ] **Base `''` preservada** — `./assets/...` consistente entre `srcset`, `imagesrcset` e favicon nas 4 páginas prerenderizadas.
- [ ] **Sem regressão visual** — enquadramento e qualidade aceitáveis em 320/768/1440/2560 px, com a imagem a 0,4 de opacity sob o overlay.

## 7. Referências

- Issue: [#42](https://github.com/zan-ia/landpage/issues/42)
- Docs institucionais: [`docs/INSTITUCIONAL.md`](../../docs/INSTITUCIONAL.md)
- Guia do projeto: [`AGENTS.md`](../../AGENTS.md)
- Componente do hero: [`src/lib/components/Hero.svelte`](../../src/lib/components/Hero.svelte)
- Template HTML: [`src/app.html`](../../src/app.html)
- Config de base: [`svelte.config.js`](../../svelte.config.js)
- Workflow de deploy: [`.github/workflows/deploy.yml`](../workflows/deploy.yml)
- Plano da base customizada (issue #40): [`issue-40-deploy-custom-domain.md`](./issue-40-deploy-custom-domain.md)
- Skills: [`otimizar-imagens`](../../.opencode/skills/otimizar-imagens/SKILL.md), [`css-conventions`](../../.opencode/skills/css-conventions/SKILL.md), [`html-conventions`](../../.opencode/skills/html-conventions/SKILL.md)
- Google Fonts — Material Symbols com `icon_names`: [Fonts API](https://developers.google.com/fonts/docs/getting_started)
- ImageMagick — AVIF/WebP: [ImageMagick formats](https://imagemagick.org/script/formats.php)
