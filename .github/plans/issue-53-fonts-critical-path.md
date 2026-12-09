# Plano de Implementação — Issue #53: fontes no caminho crítico (self-host dos woff2)

**Data:** 2026-12-09
**Tipo:** melhoria
**Complexidade:** Média
**Branch:** improve/fonts-critical-path

> **Escopo deste PR:** somente o caminho crítico de fontes (self-host dos 3 woff2 variáveis + subset woff2 do Material Symbols, `@font-face` local, remoção dos 2 `<link>` externos e atualização do script de ícones).
> **Fora do escopo (permanece em #53):** assets órfãos, carrossel DOM/`backdrop-filter`/rAF/scroll e headers de cache.

---

## 1. Resumo da Abordagem

Auto-hospedar em `static/assets/fonts/` os três woff2 variáveis (subset `latin`) usados por Space Grotesk, Geist e JetBrains Mono, mais o woff2 do subset de 53 ícones do Material Symbols, declarando os `@font-face` e a classe `.material-symbols-outlined` em `src/lib/app.css` com `font-display: swap`. Em seguida, remover os dois `<link>` de `fonts.googleapis.com` de `src/app.html` (mantendo o preload do hero) e atualizar `scripts/check-icons.mjs`, que hoje lê a lista de ícones da URL do Google.

Objetivo de negócio/técnico: eliminar as duas requisições de CSS render-blocking de terceiros (1.509 B / 892 ms + 587 B / 195 ms), o `uses-rel-preconnect` (250 ms) e o `display=block` dos ícones, reduzindo o **render delay** de 2,98 s (80% do LCP de 3,75 s) para levar o **LCP live abaixo de 2,5 s**, sem alterar a identidade visual nem os overrides `FILL 1` dos componentes.

### 1.1 Evidências verificadas (2026-12-09)

| Verificação | Resultado |
|---|---|
| Lighthouse live pós-#58 | Score **79**, LCP **3,75 s**, render delay **2,98 s (80%)**; LCP = `section.hero > picture > img.hero__image`, preload baixado em **477 ms** (o atraso é de render, não de download) |
| `render-blocking-resources` | CSS de texto Google **1.509 B** (wasted **892 ms**); CSS Material Symbols **587 B** (195 ms) |
| `uses-rel-preconnect` / ícones | **250 ms**; Material Symbols com **`display=block`** |
| CSS do Google (UA Chrome 131) | As 5 declarações de Space Grotesk (300–700), as 4 de Geist (300–600) e as 2 de JetBrains Mono (400–500) apontam para **o mesmo arquivo woff2 por família** ⇒ são **fontes variáveis**; um único `@font-face` com range de peso por família é correto |
| Payloads medidos | Geist **29.288 B**, Space Grotesk **22.320 B**, JetBrains Mono **31.340 B**, Material Symbols **65.512 B** (total ≈ **148,5 KB**) |
| `src/app.html` | Linhas 20–24: dois `<link>` externos (texto e Material Symbols); preload do hero nas linhas 8–17 deve permanecer |
| `src/lib/app.css` | **Não** tem `@font-face` nem `.material-symbols-outlined`; ambos vêm do CSS do Google hoje |
| Base path | `svelte.config.js` → `base: ''` (dev e deploy com `BASE_PATH: ''`); `static/` é copiado para a raiz de `build/` ⇒ `/assets/fonts/...` funciona hoje |
| `scripts/check-icons.mjs` | Lê `icon_names=` de `src/app.html` (linha 51). **Remover o link quebra o script** — precisa ser atualizado para ler a lista local |
| Ordem do CSS no build | `build/index.html` carrega `0.*.css` (app.css/tokens) **antes** de `2.*.css` (estilos scoped do Hero). Logo, `.material-symbols-outlined` global vem antes dos overrides `FILL 1` de mesma especificidade ⇒ os overrides continuam vencendo |
| Overrides `FILL 1` | **11 regras em 7 arquivos**: `Hero.svelte:124`, `Differential.svelte:119`, `FeatureCard.svelte:222`, `PageHero.svelte:131`, `Testimonials.svelte:628`, `fabrica-midia/+page.svelte:212`, `sistemas/+page.svelte:382,593,639,855,915` |
| Ícones | **53 nomes** declarados e **53 usados** (`npm run check:icons` ⇒ `Usados: 53 | Declarados: 53 ✅`) |
| Licenças | Space Grotesk, Geist e JetBrains Mono: **SIL OFL 1.1**; Material Symbols: **Apache 2.0** — self-host/redistribuição permitidos |

### 1.2 Decisão sobre preload de fontes: **não preloadar**

- O elemento LCP é a **imagem do hero**, já preloadada com `fetchpriority="high"` e baixada em 477 ms. Preloadar 4 fontes (≈ 83 KB de texto + 65,5 KB de ícones) disputaria banda com o único recurso que define o LCP em mobile.
- Com `font-display: swap`, o texto pinta imediatamente com a fallback e troca quando a fonte local chega; como as fontes agora são **same-origin** e não há CSS render-blocking externo, a chegada é rápida.
- O font de ícones é usado acima da dobra (header/hero), mas continua sendo **65,5 KB**; preloadar competiria com o hero. Se o flash de ligaduras for visível em 3G lento, a mitigação é pontual (ver riscos), não o preload padrão.
- Reavaliar apenas **se** o LCP live continuar ≥ 2,5 s após o deploy, medindo o impacto de preloadar somente a fonte de display (Space Grotesk) ou a de ícones — nunca as quatro.

---

## 2. Arquivos a Modificar

| Arquivo | Ação | Justificativa |
|---------|------|---------------|
| `static/assets/fonts/space-grotesk-latin-var.woff2` | **CRIAR** | Fonte variável 300–700, subset `latin` |
| `static/assets/fonts/geist-latin-var.woff2` | **CRIAR** | Fonte variável 300–600, subset `latin` |
| `static/assets/fonts/jetbrains-mono-latin-var.woff2` | **CRIAR** | Fonte variável 400–500, subset `latin` |
| `static/assets/fonts/material-symbols-outlined-subset.woff2` | **CRIAR** | Subset dos 53 ícones usados, eixos `opsz,wght,FILL,GRAD` |
| `src/lib/app.css` | **MODIFICAR** | Adicionar 4 `@font-face` + classe global `.material-symbols-outlined` |
| `src/app.html` | **MODIFICAR** | Remover os 2 `<link>` externos; manter o preload do hero |
| `scripts/material-symbols-icons.txt` | **CRIAR** | Nova fonte da verdade dos 53 ícones (antes vivia na URL do Google) |
| `scripts/check-icons.mjs` | **MODIFICAR** | Ler a lista local e validar a existência do woff2 (o parser atual depende de `icon_names=` no `app.html`) |
| `.github/plans/issue-53-fonts-critical-path.md` | **CRIAR** | Este plano |

### Não modificar

| Arquivo | Justificativa |
|---|---|
| `src/routes/+layout.svelte` | `import '$lib/app.css'` já existe (linha 2); a ordem global → scoped está correta |
| Componentes com `FILL 1` | Os 11 overrides scoped continuam válidos; não mover para o CSS global |
| `svelte.config.js` / `.github/workflows/deploy.yml` | `base`/`BASE_PATH` já são `''` (domínio customizado); sem relação com fontes |
| `build/**` | Saída gerada — nunca editar |
| Assets órfãos, `Testimonials.svelte` (DOM/blur), rAF/scroll, headers de cache | Fora do escopo deste PR (permanecem em #53) |

---

## 3. Padrões a Seguir

- **Assets self-hosted:** arquivos em `static/assets/fonts/`, nomes kebab-case, referência absoluta `/assets/fonts/...` no CSS. O `adapter-static` copia `static/` para a raiz de `build/`.
- **CSS global:** `@font-face` no topo de `src/lib/app.css`, **antes** de `:root`; a classe `.material-symbols-outlined` junto ao bloco de fontes. Sem cores hardcoded, sem `!important`, sem Tailwind.
- **Ícones:** a classe global define o default (`FILL 0`, `wght 400`, `GRAD 0`, `opsz 24`); os componentes continuam sobrescrevendo com `font-variation-settings: 'FILL' 1;` no CSS scoped. A evidência de ordem no build garante que o override vence.
- **HTML:** `src/app.html` mantém `<!doctype html>`, `lang="pt-BR"`, preload do LCP, `<title>`, favicon e `%sveltekit.head%` por último. Sem `preconnect` (não há mais origem externa de fontes).
- **Convenção de commit/PR:** `improve(fonts): auto-hospedar woff2 e remover Google Fonts do caminho crítico`. **Não usar `Closes #53`** neste PR: os demais itens da issue continuam abertos; usar `Refs #53` e registrar os follow-ups no corpo do PR.
- **Licenças:** manter a proveniência das fontes (URLs de origem e licenças) neste plano; opcionalmente criar `static/assets/fonts/README.md` com fonte/licença de cada arquivo.

---

## 4. Ordem de Implementação

### 4.1 Passo 1 — Criar `scripts/material-symbols-icons.txt` (fonte da verdade)

Criar o arquivo com os 53 nomes, **um por linha** (o `paste -sd,` monta a URL; o `check-icons.mjs` lê a lista). Conteúdo exato:

```text
add_circle
ads_click
api
arrow_back
arrow_forward
arrow_forward_ios
bolt
call
campaign
chat
chat_bubble
check_circle
close
description
directions
forum
groups
hub
keyboard_double_arrow_down
language
location_on
manage_search
memory
menu
menu_book
mic
mic_external_on
more_vert
movie
movie_filter
palette
phone_iphone
photo_camera
public
rocket_launch
schedule
search
search_off
sentiment_satisfied
settings_input_component
share
smart_toy
smartphone
spatial_audio_off
star
support_agent
sync
trending_up
verified
verified_user
video_settings
visibility
web_asset
```

Validar: `wc -l scripts/material-symbols-icons.txt` ⇒ **53**.

> Motivo: com o Google, adicionar um ícone era só editar a URL; com o subset self-hosted, a lista precisa existir no repo para (a) gerar a URL de download, (b) o `check:icons` detectar ícones faltantes e (c) documentar a regeneração.

### 4.2 Passo 2 — Baixar e validar os 4 woff2

Executar na raiz do repo, na branch `improve/fonts-critical-path`:

```bash
mkdir -p static/assets/fonts

# UA moderno: garante woff2 variável (sem UA, o Google devolve TTF)
UA="Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36"

# 1) CSS das 3 famílias de texto, exatamente os pesos usados hoje
curl -fsSL -H "User-Agent: $UA" \
  'https://fonts.googleapis.com/css2?family=Space+Grotesk:wght@300;400;500;600;700&family=JetBrains+Mono:wght@400;500&family=Geist:wght@300;400;500;600&display=swap' \
  -o /tmp/fonts-text.css

# 2) Extrai SOMENTE os blocos latin (unicode-range U+0000-00FF) no formato "Família|URL"
#    (as versões dos arquivos mudam com o tempo; este comando é a fonte da verdade)
awk 'BEGIN{RS="}"}
/unicode-range: U\+0000-00FF/ {
  fam="?"; url="?";
  if (match($0, /font-family: '\''[^'\'']+'\''/)) fam=substr($0, RSTART+14, RLENGTH-15);
  if (match($0, /url\(https:[^)]+\)/)) url=substr($0, RSTART+4, RLENGTH-5);
  print fam"|"url
}' /tmp/fonts-text.css | sort -u | tee /tmp/font-urls.txt
# Saída esperada (3 linhas):
# Geist|https://fonts.gstatic.com/s/geist/v5/gyByhwUxId8gMEwcGFU.woff2
# JetBrains Mono|https://fonts.gstatic.com/s/jetbrainsmono/v24/...xDcwg.woff2
# Space Grotesk|https://fonts.gstatic.com/s/spacegrotesk/v22/...PbF4Cw.woff2

# 3) Download com nomes explícitos
while IFS='|' read -r fam url; do
  case "$fam" in
    "Space Grotesk")  out="space-grotesk-latin-var.woff2" ;;
    "Geist")          out="geist-latin-var.woff2" ;;
    "JetBrains Mono") out="jetbrains-mono-latin-var.woff2" ;;
    *) echo "Família inesperada: $fam" >&2; exit 1 ;;
  esac
  curl -fsSL -o "static/assets/fonts/$out" "$url"
done < /tmp/font-urls.txt

# 4) Material Symbols: CSS do subset dos 53 ícones
ICONS=$(paste -sd, scripts/material-symbols-icons.txt)
curl -fsSL -H "User-Agent: $UA" \
  "https://fonts.googleapis.com/css2?family=Material+Symbols+Outlined:opsz,wght,FILL,GRAD@20..48,100..700,0..1,-50..200&icon_names=${ICONS}&display=block" \
  -o /tmp/material-symbols.css

# 5) Extrai a URL do woff2 do kit e baixa
MS_URL=$(grep -o 'https://fonts.gstatic.com[^)]*' /tmp/material-symbols.css | head -1)
curl -fsSL -o static/assets/fonts/material-symbols-outlined-subset.woff2 "$MS_URL"

# 6) Verificação de integridade e tamanho
file static/assets/fonts/*.woff2
stat -c '%n %s bytes' static/assets/fonts/*.woff2
du -b static/assets/fonts/*.woff2
```

**Sizes esperados (tolerância ±2 KB):**

| Arquivo | Esperado |
|---|---|
| `space-grotesk-latin-var.woff2` | ≈ 22,3 KB (22.288 B) |
| `geist-latin-var.woff2` | ≈ 29,4 KB (29.400 B) |
| `jetbrains-mono-latin-var.woff2` | ≈ 31,4 KB (31.432 B) |
| `material-symbols-outlined-subset.woff2` | ≈ 65,5 KB (65.492 B) |
| **Total** | **≈ 148,6 KB** |

`file` deve reportar **Web Open Font Format (Version 2)** nos 4 arquivos; qualquer arquivo < 1 KB ou > 100 KB deve ser tratado como falha de download.

**Fallback (URLs verificadas em 2026-12-09, caso os comandos de extração retornem versões novas):**

```text
Space Grotesk: https://fonts.gstatic.com/s/spacegrotesk/v22/V8mDoQDjQSkFtoMM3T6r8E7mPbF4Cw.woff2
Geist: https://fonts.gstatic.com/s/geist/v5/gyByhwUxId8gMEwcGFU.woff2
JetBrains Mono: https://fonts.gstatic.com/s/jetbrainsmono/v24/tDbv2o-flEEny0FZhsfKu5WU4zr3E_BX0PnT8RD8yKwBNntkaToggR7BYRbKPxDcwg.woff2
Material Symbols: https://fonts.gstatic.com/l/font?kit=kJEhBvYX7BgnkSrUwT8OhrdQw4oELdPIeeII9v6oFsL7HLI5fGngqMogWKQ4h9UPXPrH2QOGy2QWqQTl35OgW6pIxK7JSkORwvVH2t5LGJzq3OUSA16zGARnmD0Ljah5vrz3IKgZRXe5UYS6uQ7Vs4tftb9FrqOa_jQ7JG5UQzyzHPil&skey=b8dc2088854b122f&v=v389
```

> As URLs acima são versionadas (`v5`, `v22`, `v24`, kit `v389`); depois do download, o site não depende mais do Google em runtime.

### 4.3 Passo 3 — `src/lib/app.css`: `@font-face` + classe de ícones

**Local de inserção:** imediatamente após o banner de comentário do topo (linha 4) e **antes** de `/* ── Design Tokens (Material Design 3 — Dark Mode) ── */` (linha 6). Não alterar os tokens `--font-display` / `--font-body` / `--font-code` (linhas 61–63).

```css
/* ── Fontes self-hosted (woff2, subset latin) ── */
/* Space Grotesk: variável 300–700; o CSS do Google aponta todos os pesos para o mesmo arquivo. */
@font-face {
    font-family: 'Space Grotesk';
    font-style: normal;
    font-weight: 300 700;
    font-display: swap;
    src: url('/assets/fonts/space-grotesk-latin-var.woff2') format('woff2');
    unicode-range: U+0000-00FF, U+0131, U+0152-0153, U+02BB-02BC, U+02C6, U+02DA, U+02DC, U+0304, U+0308, U+0329, U+2000-206F, U+20AC, U+2122, U+2191, U+2193, U+2212, U+2215, U+FEFF, U+FFFD;
}

/* Geist: variável 300–600 (pesos usados hoje). */
@font-face {
    font-family: 'Geist';
    font-style: normal;
    font-weight: 300 600;
    font-display: swap;
    src: url('/assets/fonts/geist-latin-var.woff2') format('woff2');
    unicode-range: U+0000-00FF, U+0131, U+0152-0153, U+02BB-02BC, U+02C6, U+02DA, U+02DC, U+0304, U+0308, U+0329, U+2000-206F, U+20AC, U+2122, U+2191, U+2193, U+2212, U+2215, U+FEFF, U+FFFD;
}

/* JetBrains Mono: variável 400–500 (pesos usados hoje). */
@font-face {
    font-family: 'JetBrains Mono';
    font-style: normal;
    font-weight: 400 500;
    font-display: swap;
    src: url('/assets/fonts/jetbrains-mono-latin-var.woff2') format('woff2');
    unicode-range: U+0000-00FF, U+0131, U+0152-0153, U+02BB-02BC, U+02C6, U+02DA, U+02DC, U+0304, U+0308, U+0329, U+2000-206F, U+20AC, U+2122, U+2191, U+2193, U+2212, U+2215, U+FEFF, U+FFFD;
}

/* Material Symbols Outlined: subset dos 53 ícones; sem unicode-range (usa ligaduras/PUA). */
@font-face {
    font-family: 'Material Symbols Outlined';
    font-style: normal;
    font-weight: 100 700;
    font-display: swap;
    src: url('/assets/fonts/material-symbols-outlined-subset.woff2') format('woff2');
}

.material-symbols-outlined {
    font-family: 'Material Symbols Outlined';
    font-weight: normal;
    font-style: normal;
    font-size: 24px;
    line-height: 1;
    letter-spacing: normal;
    text-transform: none;
    display: inline-block;
    white-space: nowrap;
    word-wrap: normal;
    direction: ltr;
    -webkit-font-feature-settings: 'liga';
    -webkit-font-smoothing: antialiased;
    font-variation-settings: 'FILL' 0, 'wght' 400, 'GRAD' 0, 'opsz' 24;
}
```

**Decisões explícitas:**

1. **Um `@font-face` por família, com range de peso** — verificado que o CSS do Google devolve o mesmo woff2 para todos os pesos de cada família (fontes variáveis). Os ranges espelham os pesos carregados hoje (paridade visual): Space Grotesk `300 700`, Geist `300 600`, JetBrains Mono `400 500`.
2. **`unicode-range` mantido** nos 3 text fonts, com o valor exato do bloco `latin` do Google. Ele cobre **todo o pt-BR** (`U+0000-00FF`: ç U+00E7, ã U+00E3, õ U+00F5, á/é/í/ó/ú, â/ê/ô, à U+00E0) e também travessões/aspas tipográficas (`U+2000-206F`) e `€` (`U+20AC`). Sem ele, o navegador tentaria aplicar a fonte a scripts não incluídos no arquivo (glifos ausentes). **Não remover.**
3. **Material Symbols sem `unicode-range`** e com o CSS copiado do Google; a única adaptação é a linha `font-variation-settings` com os defaults explícitos (`FILL 0`, `wght 400`, `GRAD 0`, `opsz 24`). O CSS gerado hoje pelo Google para o subset **não** traz essa linha, mas os defaults do arquivo são exatamente esses; explicitá-los garante o mesmo default em qualquer navegador.
4. **`FILL 1` preservado:** os 11 overrides scoped continuam vencendo porque o CSS global (`0.*.css`) é carregado antes do CSS das páginas/componentes (`2.*.css` etc.) e a especificidade é a mesma (uma classe). Verificação obrigatória: estrelas dos depoimentos, `check_circle` e badges preenchidos. **Não** adicionar `!important` nem mover os overrides.
5. **Sem `font-stretch`/`font-style` extras**; `font-style: normal` em todos.

> **Caveat de base path:** `url('/assets/fonts/...')` é absoluto e funciona com `base = ''` (domínio customizado na raiz). Se o site algum dia for servido em subpath (`BASE_PATH` não vazio), esses URLs apontariam para a raiz do domínio e quebrariam. Nesse cenário, mover as fontes para `src/lib/assets/fonts/` e referenciá-las por caminho relativo no CSS (o Vite emite URLs com hash sob `_app/immutable/` e respeita o base) ou injetar o base via variável de build. Documentar isso em comentário no bloco de fontes.

### 4.4 Passo 4 — `src/app.html`: remover os dois links externos

**Antes (linhas 20–24):**

```html
        <link href="https://fonts.googleapis.com/css2?family=Space+Grotesk:wght@300;400;500;600;700&amp;family=JetBrains+Mono:wght@400;500&amp;family=Geist:wght@300;400;500;600&amp;display=swap" rel="stylesheet" />
        <link
            href="https://fonts.googleapis.com/css2?family=Material+Symbols+Outlined:opsz,wght,FILL,GRAD@20..48,100..700,0..1,-50..200&amp;icon_names=add_circle,ads_click,api,arrow_back,arrow_forward,arrow_forward_ios,bolt,call,campaign,chat,chat_bubble,check_circle,close,description,directions,forum,groups,hub,keyboard_double_arrow_down,language,location_on,manage_search,memory,menu,menu_book,mic,mic_external_on,more_vert,movie,movie_filter,palette,phone_iphone,photo_camera,public,rocket_launch,schedule,search,search_off,sentiment_satisfied,settings_input_component,share,smart_toy,smartphone,spatial_audio_off,star,support_agent,sync,trending_up,verified,verified_user,video_settings,visibility,web_asset&amp;display=block"
            rel="stylesheet"
        />
```

**Depois (substituir as 5 linhas por 1 comentário):**

```html
        <!-- Fontes self-hosted: @font-face em src/lib/app.css (sem requests externos) -->
```

**O que NÃO muda:** o `<link rel="preload" as="image" ... fetchpriority="high">` do hero (linhas 8–17), `<title>`, o favicon e `%sveltekit.head%`. **Não** adicionar `preconnect` para `fonts.googleapis.com`/`fonts.gstatic.com` — não há mais origem externa. O `%sveltekit.head%` continua por último no `<head>`.

### 4.5 Passo 5 — Atualizar `scripts/check-icons.mjs`

O script atual lê `icon_names=` de `src/app.html`; sem o link, ele falha com “icon_names não encontrado”. Alterações:

1. Importar `existsSync`:
   ```diff
   -import { readFileSync, readdirSync, statSync } from 'node:fs';
   +import { existsSync, readFileSync, readdirSync, statSync } from 'node:fs';
   ```
2. Substituir a seção 4 (linhas 49–56) por:
   ```js
   // 4. Lista do subset self-hosted (uma por linha)
   const listPath = join(root, 'scripts', 'material-symbols-icons.txt');
   if (!existsSync(listPath)) {
       console.error('❌ scripts/material-symbols-icons.txt não encontrado');
       process.exit(1);
   }
   const declared = new Set(
       readFileSync(listPath, 'utf8')
           .split(/\r?\n/)
           .map((s) => s.trim())
           .filter(Boolean)
   );

   // 5. Garante que o woff2 self-hosted existe (static/ é copiado para build/)
   const fontPath = join(root, 'static', 'assets', 'fonts', 'material-symbols-outlined-subset.woff2');
   if (!existsSync(fontPath) || statSync(fontPath).size === 0) {
       console.error('❌ static/assets/fonts/material-symbols-outlined-subset.woff2 ausente ou vazio');
       process.exit(1);
   }
   ```
3. Atualizar o comentário do topo (linha 2) para: `// Compara todos os ligatures usados em src/ com o subset self-hosted (scripts/material-symbols-icons.txt).`

Manter a checagem de `missing`/`unused` e o `process.exit(1)` como estão. O `APP_HTML=...` deixa de existir.

### 4.6 Passo 6 — Gates locais

```bash
npm run check        # 0 erros
npm run check:icons  # Usados: 53 | Declarados: 53 ✅
npm run build        # build estático limpo
```

### 4.7 Passo 7 — Não preloadar fontes

Conforme §1.2, nenhum `<link rel="preload" as="font">` deve ser adicionado. A única requisição com prioridade alta continua sendo a imagem do hero.

---

## 5. Riscos Identificados

| Risco | Probabilidade | Mitigação |
|-------|---------------|-----------|
| **FOUT/CLS** nas 3 fontes de texto com `swap` (troca de métricas) | Média | Fontes same-origin e pequenas; o LCP é a imagem, não o texto; medir CLS local/live (< 0,1). Se regredir, usar fallback com `size-adjust`/`ascent-override` ou ajustar o fallback do `body`/títulos — sem trocar para `block`. |
| **Flash de ligaduras** dos ícones com `swap` (ex.: “chat” como texto até a fonte chegar) | Média | A fonte tem 65,5 KB e é same-origin; o flash tende a ser mínimo. Se visível em 3G lento, trocar **somente** o `font-display` do `@font-face` de ícones para `block` (os ícones ficam ocultos por até 3 s, sem texto cru) ou, em último caso, preloadar só o woff2 de ícones. |
| **Glyphs ausentes** (pt-BR) | Baixa | O `unicode-range` latin cobre U+0000–00FF (inclui ç/ã/õ/á/é/í/ó/ú/â/ê/ô/à) e U+2000–206F; validar visualmente os textos acentuados nas 4 rotas. Não remover o `unicode-range`. |
| **Overrides `FILL 1` quebrados** pela classe global | Baixa | Ordem do CSS verificada (`0.*.css` antes de `2.*.css`); mesma especificidade, o override scoped vence. Testar estrelas, `check_circle`, badges e ícones do hero. Se algum ícone perder o preenchimento, inspecionar a ordem/regra antes de qualquer `!important`. |
| **Base path/subpath** no futuro | Baixa (hoje) | `base = ''` e domínio na raiz; `/assets/fonts/...` funciona. Documentar o caveat no CSS; se `BASE_PATH` voltar, migrar para `src/lib/assets` + URLs relativas processadas pelo Vite. |
| **Licenciamento** | Baixa | OFL 1.1 (Space Grotesk, Geist, JetBrains Mono) e Apache 2.0 (Material Symbols) permitem self-host/redistribuição; manter proveniência (URLs/licenças) neste plano ou em `static/assets/fonts/README.md`. |
| **Cache sem hash de conteúdo** | Média | `static/assets` é servido com `max-age=600` e os nomes são estáveis. Para esta entrega não há stale (arquivos novos); em atualizações futuras, versionar o nome (`-v2`) ou tratar cache no follow-up de #53 (fora do escopo). |
| **Manutenção do subset de ícones** | Média | Antes, adicionar ícone = editar URL do Google; agora exige atualizar `scripts/material-symbols-icons.txt` e **re-baixar** o woff2. O `check:icons` falha se um ícone usado não estiver na lista; documentar o fluxo no cabeçalho do script/plano. |
| **Deriva de versão das URLs do Google** | Baixa | URLs versionadas; os arquivos são copiados para o repo, sem dependência de runtime. Re-baixar apenas ao regenerar o subset. |
| **Vite resolver `url('/assets/fonts/...')`** | Baixa | Caminho absoluto de public dir é preservado pelo Vite. Validar no CSS construído (`grep` das 4 URLs); se houver erro de resolução, manter o caminho público absoluto (não usar `%sveltekit.assets%` no CSS, que não é interpolado). |
| **Download corrompido/404** | Baixa | `curl -f`, `file`, `stat` e `cmp` static ↔ build; repetir o download se o tamanho divergir > 2 KB. |

---

## 6. Verificação

### 6.1 Gates do projeto

```bash
npm run check
npm run check:icons   # esperado: Usados: 53 | Declarados: 53 ✅
npm run build
```

### 6.2 Fontes presentes no build e idênticas ao source

```bash
ls -l build/assets/fonts/
for f in static/assets/fonts/*.woff2; do
  cmp "$f" "build/assets/fonts/$(basename "$f")" && echo "OK $(basename "$f")"
done
stat -c '%n %s bytes' build/assets/fonts/*.woff2
# esperado: 4 arquivos, ~148,6 KB no total
```

### 6.3 Zero referências externas de fontes no build

```bash
if grep -rnI -E 'fonts\.(googleapis|gstatic)\.com' build/; then
  echo '❌ ainda há referência externa'; else echo '✅ nenhuma referência a Google Fonts'; fi

if grep -q 'Material+Symbols' build/index.html; then
  echo '❌ link Material Symbols ainda presente'; else echo '✅ sem link Material Symbols no HTML'; fi
if grep -q 'fonts.googleapis' build/index.html; then
  echo '❌ link de texto ainda presente'; else echo '✅ sem link de texto no HTML'; fi
```

> O `grep` deve percorrer HTML, CSS e JS; `-I` ignora binários. Nenhum match é aceitável.

### 6.4 `@font-face` e classe no CSS construído

```bash
echo "CSS com @font-face: $(grep -l '@font-face' build/_app/immutable/assets/*.css)"
grep -oh '@font-face' build/_app/immutable/assets/*.css | wc -l          # 4
grep -oh 'Material Symbols Outlined' build/_app/immutable/assets/*.css | wc -l  # >= 2 (face + classe)
grep -oh 'material-symbols-outlined' build/_app/immutable/assets/*.css | wc -l  # >= 1
grep -ohE '/assets/fonts/[a-z0-9-]+\.woff2' build/_app/immutable/assets/*.css | sort -u
# esperado:
# /assets/fonts/geist-latin-var.woff2
# /assets/fonts/jetbrains-mono-latin-var.woff2
# /assets/fonts/material-symbols-outlined-subset.woff2
# /assets/fonts/space-grotesk-latin-var.woff2
```

Conferir também que a classe global está no CSS carregado **antes** do CSS das páginas (a ordem dos `<link>` em `build/index.html` deve manter `0.*.css` antes de `2.*.css`), preservando os `FILL 1`.

### 6.5 Lighthouse local (preview)

```bash
npm run preview   # http://localhost:4173
# em outro terminal:
npx lighthouse http://localhost:4173/ \
  --chrome-flags="--headless=new" \
  --only-categories=performance \
  --form-factor=mobile \
  --throttling-method=simulate \
  --output=json --output-path=/tmp/lh-fonts-local.json

node -e "const a=require('/tmp/lh-fonts-local.json').audits; \
console.log('LCP', a['largest-contentful-paint'].displayValue); \
console.log('CLS', a['cumulative-layout-shift'].displayValue); \
console.log('render-blocking', (a['render-blocking-resources'].details?.items||[]).map(i=>i.url)); \
console.log('preconnect score', a['uses-rel-preconnect']?.score);"
```

Esperado: nenhum item de `render-blocking` apontando para `fonts.googleapis.com`/`fonts.gstatic.com` (o CSS first-party remanescente é esperado); `uses-rel-preconnect` sem penalidade; LCP local baixo e CLS < 0,1. (O preview local não substitui a medição live — ver 6.8.)

### 6.6 Ícones 53/53 e overrides `FILL 1`

No console do DevTools em `http://localhost:4173/`, após o load:

```js
await document.fonts.ready;
const icons = `add_circle ads_click api arrow_back arrow_forward arrow_forward_ios bolt call campaign
chat chat_bubble check_circle close description directions forum groups hub keyboard_double_arrow_down
language location_on manage_search memory menu menu_book mic mic_external_on more_vert movie movie_filter
palette phone_iphone photo_camera public rocket_launch schedule search search_off sentiment_satisfied
settings_input_component share smart_toy smartphone spatial_audio_off star support_agent sync trending_up
verified verified_user video_settings visibility web_asset`.trim().split(/\s+/);

const box = document.createElement('div');
box.style.cssText = 'position:fixed;inset:0;z-index:99999;overflow:auto;background:#0c1324;color:#dce1fb;padding:16px;display:grid;grid-template-columns:repeat(8,1fr);gap:12px;font:10px monospace';
box.innerHTML = icons.map((n) => `<div style="text-align:center"><span class="material-symbols-outlined" style="display:block;font-size:32px">${n}</span>${n}</div>`).join('');
document.body.append(box);
```

Esperado: **53 glyphs** visíveis (nenhum nome de ligadura renderizado como texto). Fechar/recarregar depois. Verificar separadamente nas páginas: estrelas dos depoimentos (`star` com `FILL 1`), `check_circle` do Differential/FeatureCard, badges do Hero/PageHero e ícones do header — todos preenchidos como hoje.

### 6.7 Glyphs pt-BR

Verificar visualmente (Hero/Soluções/Depoimentos) e, se necessário, no console:

```js
await document.fonts.ready;
const chars = 'çãõáéíóúâêôà ÇÃÕÁÉÍÓÚÂÊÔÀ';
const measure = (font) => {
  const el = document.createElement('span');
  el.textContent = chars;
  el.style.cssText = `position:absolute;left:-9999px;font:24px ${font}`;
  document.body.append(el);
  const w = Math.round(el.getBoundingClientRect().width);
  el.remove();
  return w;
};
for (const [fam, fallback] of [['Geist', 'sans-serif'], ['Space Grotesk', 'sans-serif'], ['JetBrains Mono', 'monospace']]) {
  console.log(fam, measure(`"${fam}"`), '| fallback', fallback, measure(fallback));
}
```

Esperado: nenhum “tofu” (□) e largura diferente da fallback correspondente (indicando que a fonte local foi usada; monospace pode coincidir em largura, então confirme visualmente). Verificar palavras reais: “Soluções”, “Inteligência”, “Automação”, “Mídia”, “São Paulo”, “não”, “ação”, “conexão”.

### 6.8 Pós-deploy (live)

Após o merge e o deploy do GitHub Actions:

```bash
npx lighthouse https://www.zan.ia.br/ \
  --form-factor=mobile --only-categories=performance \
  --output=json --output-path=/tmp/lh-fonts-live.json

node -e "const a=require('/tmp/lh-fonts-live.json').audits; \
console.log('LCP', a['largest-contentful-paint'].displayValue); \
console.log('CLS', a['cumulative-layout-shift'].displayValue); \
console.log('fonts externas', (a['network-requests'].details.items||[]).filter(i=>/fonts\.(googleapis|gstatic)/.test(i.url)).map(i=>i.url));"

if curl -s https://www.zan.ia.br/ | grep -q 'fonts.googleapis\|fonts.gstatic'; then
  echo '❌ HTML live ainda referencia fontes externas'; else echo '✅ HTML live sem fontes externas'; fi
```

**Meta:** LCP **< 2,5 s** (era 3,75 s), render delay bastante reduzido, CLS **< 0,1**, zero requests a `fonts.googleapis.com`/`fonts.gstatic.com`, ícones visíveis no primeiro paint útil. Comparar com o baseline pós-#58 (score 79 / LCP 3,75 s).

---

## 7. Critérios de Aceitação

Mapeados ao **escopo de fontes** de #53 (os demais critérios da issue permanecem em aberto):

- [ ] Os 4 woff2 estão em `static/assets/fonts/` (3 variáveis `latin` + subset de 53 ícones), com tamanhos ≈ 22,3 KB / 29,4 KB / 31,4 KB / 65,5 KB e `file` = WOFF2.
- [ ] `src/lib/app.css` contém os 4 `@font-face` (com `font-display: swap`, ranges de peso e `unicode-range` latin nos text fonts) e a classe `.material-symbols-outlined` com `FILL 0`/`wght 400`/`GRAD 0`/`opsz 24` explícitos.
- [ ] Os 11 overrides `font-variation-settings: 'FILL' 1` dos componentes continuam funcionando (estrelas, checks, badges).
- [ ] Os dois `<link>` de `fonts.googleapis.com` foram removidos de `src/app.html`; o preload do hero, o favicon e `%sveltekit.head%` permanecem; não há `preconnect` de fontes.
- [ ] `scripts/check-icons.mjs` lê `scripts/material-symbols-icons.txt` (53 linhas) e valida o woff2; `npm run check:icons` ⇒ `Usados: 53 | Declarados: 53 ✅`.
- [ ] `npm run check` e `npm run build` passam sem erros.
- [ ] `build/assets/fonts/` contém os 4 arquivos (idênticos ao `static/`); o CSS construído tem 4 `@font-face`, a classe e as 4 URLs locais.
- [ ] `grep` em `build/` não encontra `fonts.googleapis.com` nem `fonts.gstatic.com`; `build/index.html` não tem link de Material Symbols.
- [ ] Ícones **53/53** renderizam (auditoria visual) e os textos acentuados em pt-BR (ç/ã/õ/á/é/í/ó/ú/â/ê/ô/à) não usam tofu.
- [ ] Lighthouse local: sem `render-blocking` de fontes de terceiros e sem penalidade de `uses-rel-preconnect`; CLS < 0,1.
- [ ] Pós-deploy live: **LCP < 2,5 s**, zero requests de fontes externas e CLS < 0,1.
- [ ] Nenhum item fora do escopo foi alterado (assets órfãos, carrossel/blur, rAF/scroll, headers de cache).

> **PR:** usar `Refs #53` (não `Closes #53`), porque os demais itens da issue continuam abertos; listar no corpo os follow-ups (assets órfãos, carrossel DOM/blur, rAF/scroll, cache).

---

## 8. Referências

- Issue: [#53](https://github.com/zan-ia/landpage/issues/53) — evidência Lighthouse pós-#58 no comentário (LCP 3,75 s / render delay 2,98 s / CSS 892 ms + 195 ms / preconnect 250 ms / `display=block`)
- PR anterior: #58 (hero AVIF/WebP + subset Material Symbols)
- Plano anterior: [`.github/plans/issue-42-hero-lcp.md`](./issue-42-hero-lcp.md)
- [`AGENTS.md`](../../AGENTS.md) — stack, convenções, deploy, pipeline
- [`docs/INSTITUCIONAL.md`](../../docs/INSTITUCIONAL.md) — conteúdo institucional
- Skills: `.opencode/skills/css-conventions/SKILL.md`, `html-conventions/SKILL.md`, `deploy-github-pages/SKILL.md`
- Google Fonts CSS (texto): `https://fonts.googleapis.com/css2?family=Space+Grotesk:wght@300;400;500;600;700&family=JetBrains+Mono:wght@400;500&family=Geist:wght@300;400;500;600&display=swap`
- Google Fonts CSS (ícones, 53): `https://fonts.googleapis.com/css2?family=Material+Symbols+Outlined:opsz,wght,FILL,GRAD@20..48,100..700,0..1,-50..200&icon_names=<53 nomes>&display=block`
- Licenças: SIL OFL 1.1 (Space Grotesk, Geist, JetBrains Mono) e Apache 2.0 (Material Symbols)
