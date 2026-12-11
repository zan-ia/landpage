# Plano de Implementação — Issue #88: fix(css): build minifier drops unprefixed backdrop-filter and kills glass blur in production

**Data:** 2026-12-11
**Tipo:** bug
**Complexidade:** Baixa
**Branch:** `fix/backdrop-filter-build`
**Base:** `main` @ `247df3a`; build que reproduz o bug = `HEAD` (`37c9f80`, PR #89)

---

## 1. Resumo da Abordagem

O Lightning CSS (minificador padrão do Vite 8) canoniza `backdrop-filter` e `-webkit-backdrop-filter` como a mesma propriedade e, quando as duas estão declaradas na mesma regra, mantém **apenas a última**. Como o fonte declara a padrão primeiro e a prefixada depois, o build emite só a prefixada — que o Chromium ignora. A correção inverte a ordem dos pares nos 4 pontos do projeto (prefixada primeiro, padrão por último), de modo que o build emita as duas propriedades; uma guarda pós-build (`check:css`) passa a falhar se o par padrão/prefixado se desfizer, e as skills de convenção documentam a ordem. Nenhuma mudança de configuração do Vite é necessária.

---

## 2. Causa Raiz

### 2.1 Estado atual do fonte e do build

Declarações afetadas (todas com a padrão **antes** da prefixada):

| Arquivo | Linhas | Regra | Valor |
|---------|--------|-------|-------|
| `src/lib/app.css` | 363–364 | `.glass-panel` | `blur(12px)` |
| `src/lib/components/Header.svelte` | 183–184 | `.header` | `blur(24px)` |
| `src/lib/components/HeaderNav.svelte` | 113–114 | `.header__nav` (mobile) | `blur(24px)` |
| `src/lib/components/TestimonialCard.svelte` | 64–65 | `.testimonial__card` | `none` (override de performance) |

Evidência no build atual (`build/_app/immutable/assets/*.css`, HEAD `37c9f80`):

```
0.tRFx-5Qa.css  → -webkit-backdrop-filter: blur(12px) | blur(24px) | blur(24px)
2.Cn_Bl8oq.css  → -webkit-backdrop-filter: none
```

Contagem de ocorrências **sem prefixo** (`(?<!-webkit-)backdrop-filter`): **0** em todos os CSS do build. O mesmo colapso aparece em `.svelte-kit/output/{client,server}`, ou seja, acontece na minificação do Vite, não no adapter.

### 2.2 O que o Lightning CSS faz com o par (probe)

Probe executado com o próprio `lightningcss@1.32.0` do projeto (`transform({ minify: true })`), com e sem os targets que o Vite 8 usa por padrão (`chrome111`, `edge111`, `firefox114`, `safari16.4`, `ios16.4`):

| Variante no fonte | minify sem targets | minify + targets do Vite |
|-------------------|--------------------|--------------------------|
| `backdrop-filter` só | `.a{backdrop-filter:blur(12px)}` | `.a{-webkit-backdrop-filter:blur(12px);backdrop-filter:blur(12px)}` |
| `-webkit-backdrop-filter` só | `.a{-webkit-backdrop-filter:blur(12px)}` | `.a{-webkit-backdrop-filter:blur(12px)}` |
| **padrão → prefixada (atual)** | `.a{-webkit-backdrop-filter:blur(12px)}` | `.a{-webkit-backdrop-filter:blur(12px)}` |
| **prefixada → padrão (proposto)** | `.a{backdrop-filter:blur(12px)}` | `.a{-webkit-backdrop-filter:blur(12px);backdrop-filter:blur(12px)}` |
| `@supports (backdrop-filter)` só padrão | mantém o wrapper + padrão | expande para `@supports ((-webkit-…) or (padrão))` + ambas |

Conclusão do probe:

1. O Lightning CSS trata as duas declarações como **a mesma propriedade** (variantes de prefixo) e colapsa o par pela regra de cascata: **a última vence**.
2. Quando a sobrevivente é a **prefixada**, ele não sintetiza a padrão — saída só prefixada (bug atual).
3. Quando a sobrevivente é a **padrão**, ele emite o par na ordem correta (`-webkit-` primeiro, padrão depois) para os targets configurados — exatamente o que o Safari precisa.
4. `@supports` não resolve o colapso (variante 7 do probe: com as duas dentro do wrapper, sai só a prefixada) e adiciona complexidade; descartado.

### 2.3 Stack e configuração (por que o Lightning CSS roda)

- `vite@8.1.0` + `lightningcss@1.32.0` (dependência do Vite).
- `vite.config.ts` só registra `sveltekit()`; não há `css.transformer`, `build.cssMinify` nem `css.lightningcss` customizados.
- Em `node_modules/vite/dist/node/chunks/node.js`:
  - L32399: `cssMinify: merged.cssMinify ?? (consumer === "server" ? "lightningcss" : !!merged.minify)` → no build client, o default `minify: true` faz `cssMinify: true`;
  - L22439: a branch `'esbuild'` só é usada se `cssMinify === 'esbuild'`; caso contrário cai no Lightning CSS;
  - L22463–22468: `transform({ ...config.css.lightningcss, targets: convertTargets(config.build.cssTarget), minify: true })`.
- L32398: `cssTarget: merged.cssTarget ?? merged.target`; o default de `build.target` é `baseline-widely-available` → `["chrome111","edge111","firefox114","safari16.4","ios16.4"]` (`chunks/logger.js` L182–188).

### 2.4 Confirmação no Chromium e suporte Safari

Probe no Chromium instalado do Playwright (`159.0.8154.6`):

| CSS injetado | `getComputedStyle(el).backdropFilter` |
|--------------|----------------------------------------|
| `-webkit-backdrop-filter: blur(12px)` só | **`none`** |
| `backdrop-filter: blur(12px)` só | `blur(12px)` |
| ambas (qualquer ordem, sem minificar) | `blur(12px)` |

Ou seja, o Chromium atual não reconhece a forma prefixada como alias; por isso o glass some em produção.

Safari: a propriedade **sem prefixo** só passou a ser suportada no **Safari 18.0** (Apple, Safari 18 Release Notes — “Added support for the unprefixed `backdrop-filter`”). Safari 9–17.x depende de `-webkit-backdrop-filter`. Como o target default do Vite 8 inclui **Safari/iOS 16.4**, o prefixo continua obrigatório. A correção precisa emitir **as duas** propriedades.

### 2.5 Efeito colateral em `TestimonialCard`

O card do carrossel sobrescreve o vidro global com `backdrop-filter: none` para evitar 18 camadas de composição durante o scroll (comentário L61–63). Hoje isso também colapsa para `-webkit-backdrop-filter:none` apenas. Depois de corrigir `.glass-panel`, se o par do card não for corrigido junto, o Chromium passaria a aplicar `blur(12px)` do `.glass-panel` nos 18 cards — regressão de performance e de intenção visual. O card **precisa** entrar no fix.

---

## 3. Design da Correção

### 3.1 Opções avaliadas

| Opção | Avaliação | Veredito |
|-------|-----------|----------|
| **(a) Prefixada primeiro, padrão por último** | Probe comprova que o build emite as duas. Diff mínimo (mover 1 linha por regra), prefixo explícito preservado independentemente de config/targets, funciona também em `dev` (sem minificação) no Safari antigo. | ✅ **Escolhida** |
| (b) Remover a duplicata `-webkit-` e deixar o Lightning prefixar | Probe comprova que o minifier sintetiza o par a partir da padrão. Porém passa a depender de `cssMinify` = Lightning CSS + targets default; se o build migrar para esbuild (sem autoprefix) ou o target subir para Safari 18, o prefixo desaparece sem aviso. Em `dev` no Safari < 18 não haveria blur. | ❌ Não escolhida (frágil fora do build atual) |
| (c) Configurar `css.lightningcss.targets` ou `build.cssMinify: 'esbuild'` | Não é necessário: o target default já exige o prefixo. `esbuild` perderia a prefixação automática e a minificação moderna do Lightning CSS; adiciona superfície de config para um problema de ordem de declaração. | ❌ Descartada |
| (d) Envolver em `@supports (backdrop-filter: …)` | O probe mostra que o wrapper é reescrito e o par interno continua colapsando quando as duas estão dentro. Adiciona complexidade sem resolver a causa. | ❌ Descartada |
| (e) Guarda pós-build + CI | Não corrige sozinha, mas o bug é silencioso (passou pelo PR #89 e só foi visto em inspeção manual). Custa ~35 linhas e protege contra regressão de ordem, mudança de minificador e upgrade do Vite. | ✅ **Complemento escolhido** |

### 3.2 Mudanças exatas no CSS

Regra canônica: **`-webkit-backdrop-filter` primeiro, `backdrop-filter` por último.** O comentário canônico fica no `app.css`; os demais pontos seguem a mesma ordem.

**(1) `src/lib/app.css` L360–367:**

```css
/* ── Glass Panel (issue #50) ── */
.glass-panel {
	background: rgba(15, 23, 42, 0.7);
	/* Prefixo primeiro; a padrão por último. O Lightning CSS colapsa o par
	   mantendo a última declaração — padrão por último preserva as duas (#88). */
	-webkit-backdrop-filter: blur(12px);
	backdrop-filter: blur(12px);
	border: 1px solid var(--color-primary-a10);
	border-radius: var(--radius-lg);
}
```

**(2) `src/lib/components/Header.svelte` L182–185:**

```css
		background: rgba(12, 19, 36, 0.8);
		-webkit-backdrop-filter: blur(24px);
		backdrop-filter: blur(24px);
		border-bottom: 1px solid var(--color-outline-variant-a15);
```

**(3) `src/lib/components/HeaderNav.svelte` L112–114:**

```css
			background: rgba(12, 19, 36, 0.98);
			-webkit-backdrop-filter: blur(24px);
			backdrop-filter: blur(24px);
			border-left: 1px solid var(--color-outline-variant-a15);
```

**(4) `src/lib/components/TestimonialCard.svelte` L61–65** — manter o comentário de performance e acrescentar a nota de ordem:

```css
		/* 18 cards no carrossel: cada backdrop-filter cria uma camada de composição
		   durante o scroll. O fundo atrás do carrossel é uniforme (dark surface),
		   então o blur não agrega — o vidro é definido por borda + transparência.
		   Prefixo primeiro e padrão por último: o Lightning CSS mantém a última (#88). */
		-webkit-backdrop-filter: none;
		backdrop-filter: none;
```

Nada mais muda no CSS de produção: mesma especificidade, mesmos valores, mesma ordem de cascata efetiva (a padrão continua vencendo a prefixada nos browsers modernos).

### 3.3 Por que preserva Safari

- O prefixo é mantido **explicitamente** no fonte — o Safari 16.4 (target default do Vite) e anteriores continuam recebendo `-webkit-backdrop-filter`.
- O probe com os targets do Vite comprova a saída `-webkit-backdrop-filter:…;backdrop-filter:…` para a ordem proposta.
- A guarda §4 exige que **toda** ocorrência prefixada no build tenha a equivalente padrão e que exista pelo menos uma prefixada — ou seja, o contrato Safari/Chromium não pode se desfazer em silêncio.
- Safari 18+ usa a padrão; Safari 9–17.x usa a prefixada.

### 3.4 Atualização das skills de convenção

Os dois documentos que reproduzem o snippet do `.glass-panel` mostram a ordem que causa o bug; precisam ser corrigidos para não reintroduzi-lo:

- `.opencode/skills/css-conventions/SKILL.md` §4 (snippet por volta da L117–124)
- `.opencode/skills/style-architecture/SKILL.md` §2 “Glass Panel Pattern” (snippet por volta da L60–66)

Nos dois: inverter o par e adicionar uma nota curta logo após o snippet:

```css
.glass-panel {
  background: rgba(15, 23, 42, 0.7);
  -webkit-backdrop-filter: blur(12px);
  backdrop-filter: blur(12px);
  border: 1px solid var(--color-primary-a10);
  border-radius: var(--radius-lg);
}
```

> **Ordem importa (#88):** declare `-webkit-backdrop-filter` **antes** de `backdrop-filter`. O
> minificador do Vite 8 (Lightning CSS) colapsa o par mantendo a última declaração; com a padrão
> por último, o build emite as duas. `npm run check:css` valida o build.

As cópias legadas em `.github/skills/` não contêm esse snippet (verificado por grep), então não precisam de mudança.

---

## 4. Guarda Pós-Build (`check:css`)

### 4.1 Decisão de escopo

**Incluir nesta PR.** O bug é silencioso por natureza: o fonte parece correto, `npm run check`/`lint` passam e a falha só aparece no CSS emitido. A guarda é pequena, determinística e fecha o ciclo no CI/deploy. Ela não substitui os testes visuais — apenas impede que o contrato `prefixado + padrão` volte a quebrar sem ninguém notar.

### 4.2 Script `scripts/check-css.mjs` (novo)

```js
#!/usr/bin/env node
// Guarda pós-build (#88): o Lightning CSS colapsa o par prefixado/padrão de
// backdrop-filter mantendo a última declaração. Toda ocorrência prefixada no
// CSS emitido precisa ter a equivalente sem prefixo, e vice-versa.
import { existsSync, readFileSync, readdirSync } from 'node:fs';
import { join } from 'node:path';

const assetsDir = join(process.cwd(), 'build', '_app', 'immutable', 'assets');
if (!existsSync(assetsDir)) {
	console.error('❌ build/_app/immutable/assets não encontrado — rode `npm run build` antes.');
	process.exit(1);
}

const escapeRegExp = (value) => value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
const cssFiles = readdirSync(assetsDir).filter((file) => file.endsWith('.css'));

let prefixed = 0;
let paired = 0;
const missing = [];

for (const file of cssFiles) {
	const css = readFileSync(join(assetsDir, file), 'utf8');
	for (const match of css.matchAll(/-webkit-backdrop-filter:([^;}]+)/g)) {
		prefixed += 1;
		const unprefixed = new RegExp(`(?<!-webkit-)backdrop-filter:${escapeRegExp(match[1])}`);
		if (unprefixed.test(css)) paired += 1;
		else missing.push(`${file}: -webkit-backdrop-filter:${match[1]}`);
	}
}

if (missing.length > 0 || prefixed === 0 || paired === 0) {
	console.error('❌ Contrato de prefixos de backdrop-filter quebrado no build:');
	for (const item of missing) console.error(`   - sem par padrão → ${item}`);
	if (prefixed === 0)
		console.error('   - nenhuma declaração -webkit-backdrop-filter (Safari < 18 sem blur)');
	if (paired === 0) console.error('   - nenhuma declaração backdrop-filter sem prefixo');
	process.exit(1);
}

console.log(`✅ backdrop-filter: ${paired}/${prefixed} par(es) prefixado + padrão no build.`);
```

Validação do regex contra fixtures: `-webkit-backdrop-filter:blur(12px)` sem a padrão → falha; com as duas → passa; `none` com as duas → passa. O lookbehind `(?<!-webkit-)` impede que a prefixada conte como a padrão.

### 4.3 Wiring

**(1) `package.json`** — novo script após `check:icons`:

```json
"check:css": "node scripts/check-css.mjs",
```

**(2) `.github/workflows/ci.yml`** — passo após o `Build` no job `check`:

```yaml
      - name: Check CSS prefix contract
        run: npm run check:css
```

**(3) `.github/workflows/deploy.yml`** — mesmo passo no job `build`, após o `Build` e antes do `Upload artifact`, para proteger o artefato que realmente vai ao ar:

```yaml
      - name: Check CSS prefix contract
        run: npm run check:css
```

Não acoplar ao `npm run build` (sem `postbuild`): a guarda é um gate explícito, com mensagem de erro própria, executado depois do build em cada contexto. Localmente: `npm run build && npm run check:css`.

---

## 5. Ordem de Implementação

1. `src/lib/app.css`: inverter o par de `.glass-panel` + comentário canônico.
2. `src/lib/components/Header.svelte`: inverter o par de `.header`.
3. `src/lib/components/HeaderNav.svelte`: inverter o par de `.header__nav`.
4. `src/lib/components/TestimonialCard.svelte`: inverter o par de `.testimonial__card` + nota no comentário.
5. `.opencode/skills/css-conventions/SKILL.md` e `.opencode/skills/style-architecture/SKILL.md`: atualizar o snippet e a nota de ordem.
6. `scripts/check-css.mjs`: criar a guarda.
7. `package.json`: adicionar `check:css`.
8. `.github/workflows/ci.yml` e `.github/workflows/deploy.yml`: adicionar o passo.
9. Prova antes/depois (§8.4) e gates completos (§8.1).
10. Commit `fix(css): keep unprefixed backdrop-filter in build` + PR com `Closes #88`.

---

## 6. Arquivos a Modificar

| Arquivo | Ação | Justificativa |
|---------|------|---------------|
| `src/lib/app.css` | modificar | Ordem do par em `.glass-panel` + comentário canônico |
| `src/lib/components/Header.svelte` | modificar | Ordem do par em `.header` |
| `src/lib/components/HeaderNav.svelte` | modificar | Ordem do par em `.header__nav` (menu mobile) |
| `src/lib/components/TestimonialCard.svelte` | modificar | Ordem do par do override `none` (evita regressão de composição) |
| `.opencode/skills/css-conventions/SKILL.md` | modificar | Snippet/nota de ordem — evitar reintrodução |
| `.opencode/skills/style-architecture/SKILL.md` | modificar | Snippet/nota de ordem — evitar reintrodução |
| `scripts/check-css.mjs` | criar | Guarda pós-build do contrato prefixado/padrão |
| `package.json` | modificar | Script `check:css` |
| `.github/workflows/ci.yml` | modificar | Passo `Check CSS prefix contract` após o build |
| `.github/workflows/deploy.yml` | modificar | Mesmo passo antes do upload do artefato |
| `.github/plans/issue-88-backdrop-filter.md` | criar | Este plano |

Sem mudanças em `vite.config.ts`, `svelte.config.js`, dependências ou parâmetros do minificador.

---

## 7. Padrões a Seguir

- **CSS:** propriedades agrupadas por afinidade (não ordenar alfabeticamente); `backdrop-filter` é a única exceção documentada em que a ordem do par importa. Valores já existentes, sem `!important`, sem hex novo.
- **Svelte:** nenhuma mudança de markup, script ou reatividade; só blocos `<style>`.
- **Skills:** `.opencode/` é a fonte canônica; atualizar os dois documentos na mesma PR. `.opencode/**` está no `.prettierignore`.
- **Scripts Node:** ESM (`"type": "module"`), `node:fs`/`node:path`, tabs, single quotes, `printWidth: 100` (Prettier). Seguir o estilo de `scripts/check-icons.mjs` (mensagens com emoji, `process.exit(1)`).
- **Workflows:** passos nomeados em inglês, `run: npm run …`, sem novas actions.
- **Commits/PR:** Conventional Commits; `Closes #88` no corpo; HITL antes do merge.

---

## 8. Verificação

### 8.1 Gates

| Gate | Comando | Esperado |
|------|---------|----------|
| Formatação | `npm run format:check` | limpo |
| Lint | `npm run lint` | sem erros |
| Tipos/Svelte | `npm run check` | 0 erros |
| Ícones | `npm run check:icons` | OK |
| Build | `npm run build` | build limpo |
| Guarda CSS | `npm run check:css` | `✅ … par(es) prefixado + padrão` |
| E2E | `npm run test:e2e` | **20/20** (8 smoke + 12 testimonials) |

`CI=1 npm run test:e2e` força build + preview novos na porta 4173 (sem reutilizar servidor antigo).

### 8.2 Grep no CSS emitido

```bash
# Prefixadas (esperado: blur(12px), blur(24px) x2, none)
grep -ho -- '-webkit-backdrop-filter:[^;}]*' build/_app/immutable/assets/*.css | sort | uniq -c

# Sem prefixo (esperado: as mesmas 4 ocorrências)
grep -hoP -- '(?<!-webkit-)backdrop-filter:[^;}]*' build/_app/immutable/assets/*.css | sort | uniq -c
```

Esperado após o fix:

```
      1 -webkit-backdrop-filter:blur(12px)
      2 -webkit-backdrop-filter:blur(24px)
      1 -webkit-backdrop-filter:none
      1 backdrop-filter:blur(12px)
      2 backdrop-filter:blur(24px)
      1 backdrop-filter:none
```

A guarda `npm run check:css` deve passar (4/4 pares).

### 8.3 Estilo computado no Chromium (preview de produção)

```bash
npm run build
npm run preview -- --port 4173 --strictPort   # em background
node --input-type=module - <<'EOF'
import { chromium } from '@playwright/test';
const browser = await chromium.launch();
const page = await browser.newPage({ viewport: { width: 1440, height: 900 } });
await page.goto('http://localhost:4173/');
const glass = page.locator('.glass-panel').first();
console.log('glass-panel :', await glass.evaluate((el) => getComputedStyle(el).backdropFilter));
console.log('header      :', await page.locator('.header').evaluate((el) => getComputedStyle(el).backdropFilter));
await page.setViewportSize({ width: 390, height: 844 });
await page.locator('button[aria-controls="primary-navigation"]').click();
console.log('header nav  :', await page.locator('.header__nav').evaluate((el) => getComputedStyle(el).backdropFilter));
console.log('card        :', await page.locator('.testimonial__card').first().evaluate((el) => getComputedStyle(el).backdropFilter));
await browser.close();
EOF
```

Esperado: `glass-panel = blur(12px)`, `header = blur(24px)`, `header nav = blur(24px)`, `card = none`.

### 8.4 Prova “falha antes, passa depois”

1. **Antes do fix de CSS** (com o script já criado): rodar `npm run check:css` sobre o build atual do HEAD → deve falhar listando as 4 declarações (`blur(12px)`, `blur(24px)` ×2, `none`). No preview atual, `getComputedStyle(.glass-panel).backdropFilter` → `none`.
2. **Depois do fix**: `npm run build` → `npm run check:css` passa; o probe §8.3 retorna `blur(12px)`/`blur(24px)`.
3. Registrar no PR o output das duas execuções e a versão do Chromium (`159.0.8154.6`).

### 8.5 Regressão visual e rotas

- 4 rotas (`/`, `/agentes`, `/fabrica-midia`, `/sistemas`): abrir no preview em 375 px e 1440 px; o header e os `.glass-panel`/`.glass-panel--elevated` devem manter fundo, borda, raio e agora o blur; nenhuma mudança de layout, espaçamento ou tipografia.
- Screenshots de verificação em `/tmp` (não versionar): topo da home em 375 e 1440, e uma seção com card de vidro sobre conteúdo (ex.: Solutions/Differential) para evidenciar o blur.
- `e2e 20/20` e axe (smoke) inalterados: nenhuma violação nova, nenhum erro de console.
- Menu mobile: abrir em 390 px e confirmar `blur(24px)` no painel; cards do carrossel seguem sem blur (`none`).

### 8.6 Limite de verificação Safari

Só o Chromium está instalado no ambiente/CI. A garantia Safari é verificada por: (a) inspeção do build contendo `-webkit-backdrop-filter` e a padrão; (b) a guarda `check:css`; (c) Safari 18+ usa a padrão. Um teste manual em Safari/iOS real (ou `npx playwright install webkit` para um spot-check local, sem adicionar projeto ao CI) fica recomendado no corpo do PR — não é gate automatizado.

---

## 9. Riscos Identificados

| Risco | Probabilidade | Impacto | Mitigação |
|-------|---------------|---------|-----------|
| Safari < 18 perder blur se o prefixo for removido em um refactor futuro | baixa | alto | Prefixo explícito no fonte; comentário canônico; guarda exige prefixada + padrão |
| Outra declaração `backdrop-filter` fora dos 4 pontos | muito baixa | médio | Grep em `src/` confirmou só os 4 arquivos; a guarda cobre qualquer nova ocorrência no build |
| `TestimonialCard` ficar sem o `none` efetivo e ligar 18 camadas de composição | média se esquecido | médio | Incluído explicitamente no fix e na verificação (§8.3/§8.5) |
| Lightning CSS mudar o comportamento de dedupe em upgrade do Vite | baixa | alto | Ordem explícita + guarda pós-build; CI falha se a padrão ou a prefixada desaparecer |
| Vite mudar o default de `cssMinify`/`cssTarget` (ex.: Safari 18+) e parar de emitir prefixo | baixa | médio | A ordem mantém o prefixo no fonte; guarda exige `-webkit-` presente e falha com mensagem clara para revisão |
| Guarda com falso positivo/negativo no regex | baixa | baixo | Lookbehind testado contra fixtures (broken/fixed/none); roda sobre CSS minificado sem comentários; mensagens listam arquivo e valor |
| Build de deploy com `BASE_PATH: ''` gerar caminho/arquivo diferente | muito baixa | baixo | Guarda varre `build/_app/immutable/assets/*.css` por glob, independente de hash/base |
| `@supports`/feature queries existentes alterarem o resultado | nula | baixo | Nenhum `@supports` de backdrop-filter no projeto; probe descartou a variante |
| Diferença dev × produção (dev não minifica) | esperada | baixo | Em dev ambas as declarações já funcionam; a verificação de blur é feita no preview de produção |

---

## 10. Critérios de Aceitação (mapeados à #88)

- [ ] O CSS emitido contém `backdrop-filter` **sem prefixo** (além de `-webkit-backdrop-filter`) para `blur(12px)`, `blur(24px)` e `none` — comprovado por grep (§8.2) e por `npm run check:css`.
- [ ] `getComputedStyle(.glass-panel).backdropFilter` = `blur(12px)` no Chromium do preview de produção; header e menu mobile = `blur(24px)`; card do carrossel = `none`.
- [ ] Glass visível em produção (header + painéis) em 375 px e 1440 px, sem mudança de layout.
- [ ] Safari suportado: build mantém `-webkit-backdrop-filter` (Safari 16.4 target default do Vite) e a padrão; guarda impede prefixo órfão.
- [ ] `npm run format:check`, `npm run lint`, `npm run check`, `npm run check:icons`, `npm run build` e `npm run check:css` passam.
- [ ] `npm run test:e2e` verde: 20/20; axe sem novas violações serious/critical; console sem erros novos.
- [ ] Skills `css-conventions` e `style-architecture` documentam a ordem correta.
- [ ] PR com `Closes #88` no corpo.

---

## 11. Referências

- Issue: [#88](https://github.com/zan-ia/landpage/issues/88)
- Contexto do design system: PR #89 / `37c9f80` (`improve(design-system): unify CTAs, glass, section rhythm and mobile type`)
- Vite: `node_modules/vite/dist/node/chunks/node.js` (L22435–22470, L32398–32399); `chunks/logger.js` L182–188 (`ESBUILD_BASELINE_WIDELY_AVAILABLE_TARGET`)
- Lightning CSS: `lightningcss@1.32.0`; probe `transform({ minify: true })` com e sem targets
- Chromium: Playwright `159.0.8154.6`; Safari não-prefixado desde 18.0 (Apple Safari 18 Release Notes)
- Código: `src/lib/app.css` L360–367; `Header.svelte` L182–185; `HeaderNav.svelte` L112–114; `TestimonialCard.svelte` L61–65
- Skills: `.opencode/skills/css-conventions/SKILL.md`, `.opencode/skills/style-architecture/SKILL.md`
- Guarda existente como referência de estilo: `scripts/check-icons.mjs`
- Docs: [`docs/INSTITUCIONAL.md`](../../docs/INSTITUCIONAL.md)
