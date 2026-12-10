# Plano de Implementação — Issue #41: SEO head — títulos duplicados, home sem meta/OG/canonical e `site.url` incorreto

**Data:** 2026-12-09
**Tipo:** bug
**Complexidade:** Média
**Branch:** `fix/seo-head`

---

## 1. Resumo da Abordagem

Criar um componente reutilizável `Seo.svelte` que emite `<title>`, `description`, canonical, Open Graph, Twitter Card e JSON-LD opcional a partir de props, e usá-lo nas 4 rotas públicas. Remover o `<title>` estático de `src/app.html` para que cada rota seja dona do próprio título (fim da duplicação). Corrigir `site.site.url` para `https://www.zan.ia.br` (fonte única dos URLs absolutos), publicar `static/sitemap.xml` e referenciá-lo em `static/robots.txt`. O `+error.svelte` permanece inalterado (noindex, sem canonical).

### Estado atual verificado (2026-12-09)

| Evidência | Resultado |
|-----------|-----------|
| `build/sistemas.html` | 2 `<title>`: `ZAN.IA \| Deep Tech Systems` (app.html) + `Sites & Landing Pages \| ZAN.IA` (`<svelte:head>`) |
| `https://www.zan.ia.br/sistemas` | 200; o primeiro título vence |
| `https://www.zan.ia.br/sistemas/` | **404** → canonical/sitemap **não podem ter barra final** nas rotas internas |
| Home (`build/index.html` e live) | só o título do `app.html`; sem `description`, canonical, OG ou Twitter |
| `src/lib/data/site.json` | `"url": "https://zan-ia.com"` (sem consumidores em `src/` hoje — seguro corrigir) |
| `static/robots.txt` | allow-all, sem linha `Sitemap:` |
| `static/sitemap.xml` | não existe; live retorna 404 |
| `build/404.html` | shell SPA do `fallback`; **não** contém o head do `+error.svelte` (renderizado só no cliente) |
| `static/CNAME` | `www.zan.ia.br`; apex `zan.ia.br` não responde → canonical sempre com `www` |

### Decisões de design

1. **Componente `Seo.svelte` (opção b)** em vez de blocos `<svelte:head>` duplicados: 4 páginas + defaults compartilhados (locale, site name, imagem OG, URLs absolutos). Reduz duplicação e evita divergência de canonical/OG.
2. **Fluxo do título:** `app.html` não tem `<title>`; cada rota renderiza o seu via `Seo.svelte` → `<svelte:head>` → `%sveltekit.head%`. Exatamente um `<title>` por página pré-renderizada.
3. **OG image:** reutilizar `cover-1536.webp` (1536×1024, WebP). AVIF é rejeitado por vários crawlers sociais; WebP é suportado pelos principais (Facebook/X/LinkedIn/Slack). O ideal é 1200×630 (1,91:1), mas 3:2 é aceito e recortado; imagem dedicada 1200×630 fica como follow-up.
4. **Sitemap estático** (`static/sitemap.xml`) com as 4 rotas fixas, sem `<lastmod>` (não há valor estável/verdadeiro; omitir é melhor que mentir). Alternativa gerada por `+server.ts` fica registrada como evolução futura.
5. **JSON-LD:** um único bloco `@graph` com `Organization` + `WebSite`, apenas na home, via prop `jsonLd` do `Seo`.
6. **Erro/404:** sem canonical e com `noindex`. Canonical para a home seria incorreto (sinalizaria que o 404 é a home); a página não tem URL estável e não deve ser indexada.
7. **`site.json`:** apenas corrigir `url`; `site.name` já existe e será usado; **não** criar `tagline` (não seria consumido).

---

## 2. Arquivos a Modificar

| Arquivo | Ação | Justificativa |
|---------|------|---------------|
| `src/lib/data/site.json` | modificar | `site.site.url` → `https://www.zan.ia.br`; fonte única dos URLs absolutos |
| `src/lib/components/Seo.svelte` | criar | Componente único de head SEO (title/description/canonical/OG/Twitter/JSON-LD) |
| `src/app.html` | modificar | Remover `<title>` estático (causa da duplicação); manter theme-color, favicon, preload do hero, comentário de fontes e `%sveltekit.head%` |
| `src/routes/+page.svelte` | modificar | Adicionar `<Seo>` da home + JSON-LD Organization/WebSite |
| `src/routes/sistemas/+page.svelte` | modificar | Substituir `<svelte:head>` por `<Seo>` (title/description existentes + canonical/OG/Twitter) |
| `src/routes/agentes/+page.svelte` | modificar | Idem |
| `src/routes/fabrica-midia/+page.svelte` | modificar | Idem; encurtar description para ≤155 caracteres |
| `static/robots.txt` | modificar | Adicionar `Sitemap: https://www.zan.ia.br/sitemap.xml` |
| `static/sitemap.xml` | criar | 4 URLs públicas absolutas, sem barra final (exceto `/`) |
| `src/routes/+error.svelte` | **não alterar** | Já tem `<title>` + `noindex`; validar que continua funcionando sem o título do `app.html` |

---

## 3. Padrões a Seguir

- **Svelte 5 Runes:** `$props()` e `$derived()`; `<script lang="ts">` obrigatório; sem `export let`/`$:`.
- **Head por rota:** tags de SEO somente via `<svelte:head>` (dentro do `Seo.svelte`); nada de title/description/OG/canonical no `app.html` ou no layout.
- **URLs absolutos:** canonical, `og:url`, `og:image` e `twitter:image` sempre `https://www.zan.ia.br/...`; **nunca** `%sveltekit.assets%` ou caminhos relativos (`./`).
- **Canonical sem barra final** em rotas internas (`/sistemas`, `/agentes`, `/fabrica-midia`) porque `/sistemas/` retorna 404 no GitHub Pages; a home é `/` (com barra, é a raiz).
- **HTML:** `<html lang="pt-BR">` já correto; charset/viewport continuam no `app.html`; sem headings/estrutura visual alterados.
- **CSS:** nenhum CSS novo (componente sem `<style>`).
- **JSON-LD:** `{@html}` dentro de `<script type="application/ld+json">` para evitar escape de aspas; escapar `<` como `\u003c` para impedir quebra de `</script>`; dados 100% estáticos (sem XSS).
- **Dados:** `site.json` como fonte de `url`, `name` e `whatsapp.phone`; sem hardcode duplicado do domínio nas páginas.

---

## 4. Ordem de Implementação

### Passo 1 — `src/lib/data/site.json`

Alterar apenas a linha 5:

```diff
-		"url": "https://zan-ia.com",
+		"url": "https://www.zan.ia.br",
```

Verificação: `whatsappUrl` é montado com `site.whatsapp.phone`/`message` (não usa `url`); `site.site.version` no Footer continua igual. Nenhum outro consumidor de `site.site.url` existe hoje.

### Passo 2 — Criar `src/lib/components/Seo.svelte`

```svelte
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
		jsonLd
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
	const jsonLdText = $derived(
		jsonLd ? JSON.stringify(jsonLd).replace(/</g, '\\u003c') : ''
	);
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
		<script type="application/ld+json">{@html jsonLdText}</script>
	{/if}
</svelte:head>
```

**Props e defaults:**

| Prop | Tipo | Default | Uso |
|------|------|---------|-----|
| `title` | `string` | — | Título completo (já inclui `\| ZAN.IA`); ≤60 caracteres |
| `description` | `string` | — | ≤155 caracteres; alinhada ao `docs/INSTITUCIONAL.md` |
| `path` | `string` | — | Rota absoluta sem barra final (`/`, `/sistemas`, …) |
| `image` | `string` | `/assets/images/cover-1536.webp` | Resolvido contra `site.site.url` |
| `imageWidth` / `imageHeight` | `number` | `1536` / `1024` | Dimensões reais da imagem OG |
| `type` | `'website' \| 'article'` | `'website'` | `og:type` |
| `noindex` | `boolean` | `false` | Erro/404: emite `robots noindex`, sem canonical/OG |
| `jsonLd` | `Record<string, unknown>` | — | Bloco JSON-LD único (apenas home) |

Defaults fixos no componente: `og:site_name` = `site.site.name` (`ZAN.IA`), `og:locale` = `pt_BR`, `twitter:card` = `summary_large_image`.

### Passo 3 — `src/app.html`

Remover a linha 19 e deixar um comentário indicando a responsabilidade por rota:

```diff
-		<title>ZAN.IA | Deep Tech Systems</title>
+		<!-- Título e metadados são definidos por rota via <svelte:head> (Seo.svelte). -->
```

Manter sem alterações: `charset`, `viewport`, `color-scheme`, `theme-color`, `text-scale`, preload do `cover-1536.avif`, favicon `zania.logo.ico`, comentário de fontes self-hosted, `%sveltekit.head%` e o `<noscript>`.

**Fluxo do título após a mudança:**

1. Pré-render (`adapter-static`): o `<title>` do `Seo.svelte` de cada rota é injetado em `%sveltekit.head%` → HTML estático com 1 título.
2. Navegação SPA: o SvelteKit substitui o `<title>` no `<head>` ao montar a nova página.
3. Fallback `404.html`: o shell não tem título no HTML bruto (era o título do `app.html`); o `+error.svelte` define o título no cliente após a hidratação. Como a resposta é 404 e `noindex`, o impacto em SEO é nulo — ver riscos.

### Passo 4 — Home `src/routes/+page.svelte`

Adicionar imports e o JSON-LD no script; renderizar `<Seo>` antes do `<Hero />`:

```svelte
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
				name: 'ZAN.IA',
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
				name: 'ZAN.IA',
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
<!-- demais seções inalteradas -->
```

**JSON-LD — decisões:**
- `logo`: `zania.logo.ico` é a marca real (favicon). `authority-circuit.webp` é uma foto macro de circuitos (alt descritivo), **não** um logo — não usar. O ICO tem 64×64 (abaixo dos 112×112 recomendados pelo Google); se o Rich Results acusar, remover `logo` (schema continua válido) ou adicionar um PNG 512×512 em follow-up.
- `sameAs`: **omitido** — não há perfis sociais oficiais no site/`site.json`; inventar seria alegação falsa. O WhatsApp entra como `contactPoint.url`.
- Sem `aggregateRating`, `address`, `founder` ou outros dados não verificados.

### Passo 5 — Páginas internas

Substituir o bloco `<svelte:head>` existente por `<Seo ... />` e adicionar o import. Metadados exatos:

| Rota | `title` (len) | `description` (len) | `path` |
|------|---------------|---------------------|--------|
| `/sistemas` | `Sites & Landing Pages \| ZAN.IA` (30) | `Sites modernos e landing pages que colocam seu negócio no mapa. Presença digital para pequenos e médios negócios. Apareça no Google, Facebook e Instagram.` (154) | `/sistemas` |
| `/agentes` | `Agentes & Automação \| ZAN.IA` (28) | `Agentes e automação de próxima geração. Força de trabalho digital inteligente 24/7 para atendimento, vendas e gestão operacional com IA preditiva.` (146) | `/agentes` |
| `/fabrica-midia` | `Fábrica de Mídia IA \| ZAN.IA` (28) | `Fábrica de Mídia IA: produção cinematográfica supervisionada. E-books, audiobooks, podcasts e vídeos dark gerados por IA com especialistas.` (139) | `/fabrica-midia` |

Exemplo (`sistemas`):

```svelte
<script lang="ts">
	// imports existentes…
	import Seo from '$lib/components/Seo.svelte';
</script>

<Seo
	title="Sites & Landing Pages | ZAN.IA"
	description="Sites modernos e landing pages que colocam seu negócio no mapa. Presença digital para pequenos e médios negócios. Apareça no Google, Facebook e Instagram."
	path="/sistemas"
/>
```

> As descriptions de `sistemas` e `agentes` já estavam dentro do limite e alinhadas ao conteúdo — manter. A de `fabrica-midia` tinha 163 caracteres (truncaria no Google) — encurtar para 139. Todas derivam do `docs/INSTITUCIONAL.md` (seções 2.1 e 2.2).

### Passo 6 — `src/routes/+error.svelte`

**Nenhuma alteração.** Continua com:

```svelte
<svelte:head>
	<title>{isNotFound ? 'Página não encontrada' : 'Erro'} | ZAN.IA</title>
	<meta name="robots" content="noindex" />
</svelte:head>
```

Sem canonical (página sem URL estável e não indexável), sem OG. Validar que o título continua aparecendo após a hidratação do fallback `404.html` (ver Passo 8).

### Passo 7 — `static/robots.txt` e `static/sitemap.xml`

**`static/robots.txt`** (substituir o conteúdo):

```txt
# Allow crawling everything by default
User-agent: *
Allow: /

Sitemap: https://www.zan.ia.br/sitemap.xml
```

**`static/sitemap.xml`** (criar):

```xml
<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
	<url>
		<loc>https://www.zan.ia.br/</loc>
	</url>
	<url>
		<loc>https://www.zan.ia.br/sistemas</loc>
	</url>
	<url>
		<loc>https://www.zan.ia.br/agentes</loc>
	</url>
	<url>
		<loc>https://www.zan.ia.br/fabrica-midia</loc>
	</url>
</urlset>
```

- Sem `<lastmod>` (não há data estável/verdadeira); sem `changefreq`/`priority` (ignorados pelo Google).
- URLs sem barra final, iguais aos canonicals (verificado: `/sistemas/` = 404).
- Manutenção: ao adicionar rota pública, atualizar este arquivo (registrado nos riscos).

### Passo 8 — Verificação

```bash
npm run check
npm run build
```

**8.1 — Contagem por HTML pré-renderizado** (esperado: 1 de cada):

```bash
for f in build/index.html build/sistemas.html build/agentes.html build/fabrica-midia.html; do
  echo "== $f"
  grep -c '<title>' "$f"                 # 1
  grep -c 'rel="canonical"' "$f"         # 1
  grep -c 'name="description"' "$f"      # 1
  grep -c 'property="og:title"' "$f"     # 1
  grep -c 'name="twitter:card"' "$f"     # 1
done
```

**8.2 — Canonicals absolutos e sem placeholder:**

```bash
grep -o 'rel="canonical" href="[^"]*"' build/*.html
# esperado: https://www.zan.ia.br/ , .../sistemas , .../agentes , .../fabrica-midia
grep -oE '(og:url|og:image|twitter:image)" content="[^"]*"' build/index.html
grep -c '%sveltekit.assets%' build/index.html   # 0 (placeholders resolvidos no build)
```

**8.3 — JSON-LD (parse real):**

```bash
node -e "
const fs = require('fs');
const html = fs.readFileSync('build/index.html', 'utf8');
const m = html.match(/<script type=\"application\/ld\+json\">([\s\S]*?)<\/script>/);
if (!m) throw new Error('JSON-LD ausente');
const data = JSON.parse(m[1]);
const types = data['@graph'].map((n) => n['@type']);
if (!types.includes('Organization') || !types.includes('WebSite')) throw new Error('tipos ausentes: ' + types);
console.log('JSON-LD OK:', types.join(', '));
"
```

**8.4 — Sitemap XML válido:**

```bash
python3 -c "import xml.etree.ElementTree as ET; ET.parse('static/sitemap.xml'); print('sitemap OK')"
```

**8.5 — 404 (preview local):**

```bash
npm run preview &
curl -s http://localhost:4173/rota-inexistente | grep -o '<title>[^<]*</title>'   # shell sem título (esperado)
# abrir no browser: após hidratação, título = "Página não encontrada | ZAN.IA" e meta robots noindex
```

**8.6 — Pós-deploy (live):**

```bash
for p in / /sistemas /agentes /fabrica-midia; do
  echo "== $p"
  curl -s "https://www.zan.ia.br$p" | grep -o '<title>[^<]*</title>'
  curl -s "https://www.zan.ia.br$p" | grep -o 'rel="canonical" href="[^"]*"'
done
curl -s https://www.zan.ia.br/robots.txt
curl -sI https://www.zan.ia.br/sitemap.xml | head -1        # HTTP/2 200
curl -s https://www.zan.ia.br/sitemap.xml | grep -c '<loc>' # 4
```

**8.7 — Lighthouse SEO (manual/pós-deploy):**

```bash
npx lighthouse https://www.zan.ia.br/ --only-categories=seo \
  --chrome-flags="--headless" --output=json --output-path=/tmp/lh-seo.json
node -e "console.log('SEO score:', require('/tmp/lh-seo.json').categories.seo.score)"
```

**8.8 — Validadores externos (manual):** Rich Results Test (JSON-LD), Facebook Sharing Debugger e Twitter Card Validator (OG/Twitter), prévia de link no WhatsApp (imagem WebP).

---

## 5. Riscos Identificados

| Risco | Probabilidade | Mitigação |
|-------|---------------|-----------|
| **404 fallback sem `<title>` no HTML bruto** (o shell SPA não renderiza o head do `+error.svelte` até hidratar) | alta (certo) | Resposta 404 + `noindex` no cliente; páginas de erro não são indexáveis. Título aparece após hidratação. Documentar como trade-off aceito; não reintroduzir `<title>` no `app.html` |
| **OG image WebP 1536×1024** (não é 1200×630; WhatsApp pode não exibir WebP) | média | WebP suportado por Facebook/X/LinkedIn/Slack; dimensões reais declaradas em `og:image:width/height`. Se a prévia do WhatsApp falhar, follow-up: `og-image.jpg` 1200×630 dedicado |
| **JSON-LD inválido/escapado** (aspas viram entidades ou `</script>` quebra o HTML) | baixa/média | `{@html}` + escape de `<` para `\u003c`; parse com `JSON.parse` no build e Rich Results Test |
| **Canonical/OG com URL relativa ou `%sveltekit.assets%`** | baixa | URLs absolutos derivados de `site.site.url` no `Seo.svelte`; verificação 8.2 |
| **Sitemap desatualizado ao adicionar rotas** | média | Arquivo estático documentado; checklist de nova rota inclui atualizar `sitemap.xml`. Evolução futura: rota `+server.ts` pré-renderizada gerando o XML |
| **Barra final divergente** (`/sistemas/` = 404) | baixa | Canonical, OG e sitemap sem barra final (exceto `/`), conforme verificado no live |
| **Duplicação de tags** se alguém adicionar title/OG no `app.html`/layout no futuro | baixa | Regra documentada: somente `Seo.svelte` emite tags de SEO; `app.html` sem `<title>` |
| **Flash de título na navegação SPA** | baixa | Título já vem no HTML pré-renderizado (sem flash no load inicial); na navegação client-side o SvelteKit atualiza o título ao montar a rota |
| **`site.url` quebrar consumidores** | baixa | Verificado: nenhum uso de `site.site.url` em `src/` hoje; `whatsappUrl` não depende de `url` |
| **Regressão do `+error.svelte`** | baixa | Arquivo não alterado; validar título/noindex no preview e no live |

---

## 6. Critérios de Aceitação

Mapeados à issue #41:

- [ ] `<title>` removido de `src/app.html`; nenhuma página pública tem título duplicado (1 `<title>` em `index.html`, `sistemas.html`, `agentes.html`, `fabrica-midia.html`)
- [ ] Home com `<title>`, `description`, canonical, Open Graph e Twitter Card via `<Seo>`
- [ ] `/sistemas`, `/agentes` e `/fabrica-midia` com canonical, OG e Twitter (além de title/description)
- [ ] `site.site.url` = `https://www.zan.ia.br`; `whatsappUrl` e demais consumidores intactos
- [ ] `static/sitemap.xml` existe, é XML válido e lista as 4 rotas públicas com URLs absolutas sem barra final
- [ ] `static/robots.txt` referencia `https://www.zan.ia.br/sitemap.xml`
- [ ] JSON-LD único (`Organization` + `WebSite`) na home, parseável e sem dados falsos
- [ ] `+error.svelte` mantém `noindex` e **não** emite canonical
- [ ] `npm run check` passa sem erros
- [ ] `npm run build` gera build limpo (5 HTMLs: 4 rotas + `404.html`)
- [ ] Pós-deploy: `curl` confirma 1 título/canonical por rota, `sitemap.xml` 200 e Lighthouse SEO = 100
- [ ] PR com `Closes #41` no corpo

---

## 7. Referências

- Issue: [#41](https://github.com/zan-ia/landpage/issues/41)
- Docs: [`docs/INSTITUCIONAL.md`](../../docs/INSTITUCIONAL.md) — seções 2.1 (tecnologia) e 2.2 (mídia)
- Skills: `seo-otimization`, `html-conventions`, `svelte-conventions`, `style-architecture` (sem mudança visual)
- Deploy: `static/CNAME` (`www.zan.ia.br`), `.github/workflows/deploy.yml` (`BASE_PATH: ''`, raiz)
- Planos relacionados: [`issue-40-deploy-custom-domain.md`](./issue-40-deploy-custom-domain.md), [`issue-53-fonts-critical-path.md`](./issue-53-fonts-critical-path.md)
- SvelteKit: `<svelte:head>` + `%sveltekit.head%` (head por rota)
