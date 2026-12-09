# Plano de Implementação — Issue #40: fix: deploy de assets no domínio customizado (BASE_PATH, CNAME e HTTPS)

**Data:** 2026-12-09
**Tipo:** bug
**Complexidade:** Baixa
**Branch:** fix/deploy-custom-domain

---

## 1. Resumo da Abordagem

O site é publicado no domínio customizado `www.zan.ia.br`, que serve na **raiz**, mas o CI ainda injeta `BASE_PATH=/landpage`, fazendo `__sveltekit.assets` apontar para `/landpage` (404) e criando um mismatch latente entre HTML relativo e assets absolutos. A correção neutraliza o `BASE_PATH` no workflow (deixando-o explicitamente vazio, com comentário documentando o caso de project pages) e versiona `static/CNAME` com o domínio. O "Enforce HTTPS" (hoje `false`) é uma configuração de repositório — aplicada uma única vez após o deploy, via `gh api` ou UI por um admin — e validada com `curl` e `gh api`.

### 1.1 Evidências verificadas (2026-12-09)

| Verificação | Resultado |
|---|---|
| `.github/workflows/deploy.yml:35` | `BASE_PATH: '/${{ github.event.repository.name }}'` (único `BASE_PATH` do CI) |
| `svelte.config.js:14` | `base: process.argv.includes('dev') ? '' : (process.env.BASE_PATH ?? '')` |
| `static/CNAME` | **Ausente** (`git ls-files static/` não lista CNAME) |
| HTML live (`https://www.zan.ia.br/`) | `base: new URL(".", location).pathname.slice(0, -1)` e `assets: "/landpage"` |
| `curl -I https://www.zan.ia.br/landpage/assets/images/cover.png` | **404** |
| `curl -I https://www.zan.ia.br/assets/images/cover.png` | **200** |
| `curl -I http://www.zan.ia.br/` | **200** sem redirect para HTTPS |
| `gh api repos/zan-ia/landpage/pages` | `cname: www.zan.ia.br`, `https_enforced: false`, `build_type: workflow`, cert `approved` (expira 2027-01-23), `protected_domain_state: verified` |
| Permissão do token/usuário no repo | `push: true`, **`admin: false`** → toggle de HTTPS exige owner/admin (ver Riscos) |
| Build local com base `''` | `build/index.html` **sem** campo `assets` e sem `/landpage` (confirma o output esperado pós-fix) |

> Contexto: SvelteKit 2.68 usa `paths.relative` por padrão, por isso o HTML live já gera links `./_app/...` que funcionam na raiz. O que quebra é o `__sveltekit.assets` absoluto (`/landpage`), usado pelo runtime para resolver assets. Remover a base alinha os dois.

## 2. Arquivos a Modificar

| Arquivo | Ação | Justificativa |
|---------|------|---------------|
| `.github/workflows/deploy.yml` | **MODIFICAR** | Trocar `BASE_PATH: '/${{ github.event.repository.name }}'` por `BASE_PATH: ''` com comentário — gera `paths.base = ''`, assets em `/assets` e `/_app` na raiz do domínio |
| `static/CNAME` | **CRIAR** | Conteúdo exato `www.zan.ia.br` + newline final; versiona o domínio e é copiado para `build/CNAME` pelo `adapter-static` |

### Não modificar

| Arquivo | Justificativa |
|---------|---------------|
| `svelte.config.js` | Já lê `process.env.BASE_PATH ?? ''`; com `BASE_PATH=''` o `paths.base` é `''`. O guard `process.argv.includes('dev')` continua útil. **Nenhuma alteração necessária.** |
| `src/**` | Componentes já usam `base` de `$app/paths` (`Header`, `Hero`, `Solutions`, `Authority`, `Footer`, `PageHero`) e `%sveltekit.assets%` no `app.html`; grep não encontrou `/landpage` hardcoded no source. |
| `build/**` | Saída gerada — nunca editar (`.gitignore` já exclui `/build`). |
| `.opencode/skills/deploy-github-pages/SKILL.md` e docs | Conteúdo genérico continua válido; fora do escopo da issue. |

### Diff de referência — `.github/workflows/deploy.yml`

```diff
       - name: Build
         env:
-          BASE_PATH: '/${{ github.event.repository.name }}'
+          # O domínio customizado (www.zan.ia.br) é servido na raiz.
+          # Base vazia gera assets em /assets e /_app.
+          # Para project pages SEM domínio customizado, usar
+          # '/${{ github.event.repository.name }}' e remover static/CNAME.
+          BASE_PATH: ''
         run: npm run build
```

Alternativa equivalente: remover o bloco `env:` inteiro (o `?? ''` de `svelte.config.js` já cobre). A opção com `BASE_PATH: ''` é preferida por documentar a decisão no local exato do bug.

### Conteúdo exato de `static/CNAME`

```text
www.zan.ia.br
```

Sem `https://`, sem barra final, com newline final.

## 3. Padrões a Seguir

- **GitHub Actions:** manter o workflow atual (`checkout@v4`, `setup-node@v4` Node 22 + cache npm, `upload-pages-artifact@v4`, `deploy-pages@v4`); mudança mínima, sem novos steps obrigatórios.
- **SvelteKit `paths.base`:** `''` para domínio customizado na raiz; `process.argv.includes('dev')` mantém o dev em `''`. Com `base=''`, `__sveltekit.assets` deixa de existir no HTML (ou vira raiz) e os links relativos continuam corretos.
- **adapter-static:** `static/` é copiado para `build/`; `static/CNAME` → `build/CNAME`. `strict: true` e `fallback: '404.html'` permanecem inalterados.
- **CNAME com deploy via Actions:** o GitHub documenta que, quando o site é publicado por **custom GitHub Actions workflow**, o arquivo `CNAME` é **ignorado e não é necessário** — a fonte autoritativa do domínio é a configuração de Pages do repositório (`cname` na API). O arquivo é criado porque a issue pede versionamento e porque passa a valer caso a publicação mude para branch (Deploy from a branch). **Não esperar que o `static/CNAME` altere o domínio configurado.**
- **Sem `.nojekyll`:** `actions/deploy-pages` (`build_type: workflow`) não roda Jekyll — desnecessário.
- **Opcional (guard de regressão, não obrigatório):** step pós-build para falhar se o HTML voltar a referenciar a base antiga:

```yaml
      - name: Verify base path
        run: |
          if grep -q '/landpage' build/index.html; then
            echo "::error::build/index.html referencia /landpage; BASE_PATH incorreta"
            exit 1
          fi
```

## 4. Ordem de Implementação

1. Confirmar branch `fix/deploy-custom-domain` (já criada a partir de `main`).
2. Editar `.github/workflows/deploy.yml` (diff da seção 2).
3. Criar `static/CNAME` com o conteúdo exato da seção 2.
4. Rodar as verificações locais (4.1).
5. Commit (`fix(deploy): remove BASE_PATH e versiona CNAME para o domínio customizado`), push, abrir PR com `Closes #40`; merge (HITL).
6. Aguardar o workflow **Deploy to GitHub Pages** concluir com sucesso (`gh run list --workflow deploy.yml -L 3` / `gh run watch <run-id>`).
7. Executar as verificações pós-deploy de assets/CNAME (4.2).
8. Ativar **Enforce HTTPS** (4.3) e validar o redirect 301 + `https_enforced` (4.2).
9. Preencher o checklist da seção 6 na PR/issue.

### 4.1 Verificação local (pré-merge)

```bash
npm run check
npm run build

# Nenhuma referência à base antiga no HTML final
grep -c '/landpage' build/index.html          # esperado: 0
grep -oE '(href|src)="[^"]*"' build/index.html | grep '/landpage' | head   # esperado: vazio
grep -o 'assets:[^,}]*' build/index.html       # esperado: sem match (assets omitido com base '')

# CNAME copiado do static/ para o build
test -f build/CNAME && cat build/CNAME         # esperado: www.zan.ia.br

# Paridade exata com o CI pós-fix (env explícito)
BASE_PATH='' npm run build                     # repetir os checks acima
```

> `npm run dev` já força base `''`; não exportar `BASE_PATH` no shell local ao buildar.

### 4.2 Verificação pós-deploy (live)

```bash
# 1) Configuração do Pages (após o passo 4.3, https_enforced deve virar true)
gh api repos/zan-ia/landpage/pages \
  --jq '{cname, https_enforced, cert: .https_certificate.state, domain: .protected_domain_state}'
# esperado: cname=www.zan.ia.br, cert=approved, domain=verified, https_enforced=true

# 2) HTML na raiz sem referências à base antiga
HTML="$(curl -s https://www.zan.ia.br/)"
echo "$HTML" | grep -c '/landpage'            # esperado: 0
echo "$HTML" | grep -o 'assets:[^,}]*'        # esperado: sem match

# 3) Assets e chunks principais na raiz
curl -sI https://www.zan.ia.br/assets/images/cover.png | head -1        # HTTP/2 200
curl -sI https://www.zan.ia.br/assets/images/zania.logo.ico | head -1   # HTTP/2 200
CHUNK=$(echo "$HTML" | grep -oE './_app/immutable/[^"]+' | head -1 | sed 's|^\./||')
curl -sI "https://www.zan.ia.br/$CHUNK" | head -1                       # HTTP/2 200

# 4) Rotas secundárias continuam servindo CSS/JS
curl -sI https://www.zan.ia.br/sistemas | head -1                       # HTTP/2 200
curl -sI https://www.zan.ia.br/agentes | head -1                        # HTTP/2 200
curl -sI https://www.zan.ia.br/fabrica-midia | head -1                  # HTTP/2 200

# 5) Caminho legado não é mais a fonte dos assets (segue 404, o que é esperado)
curl -sI https://www.zan.ia.br/landpage/assets/images/cover.png | head -1  # HTTP/2 404

# 6) Workflow de deploy
gh run list --workflow deploy.yml -L 3
```

### 4.3 Ativar Enforce HTTPS

Pré-requisito: certificado aprovado (estado atual `approved`, domínio `www.zan.ia.br`, expira em 2027-01-23). Com o certificado válido, o toggle é imediato (propagação de minutos).

**Opção A — CLI (requer admin no repositório):**

```bash
gh api -X PUT repos/zan-ia/landpage/pages -F https_enforced=true
```

- `-F` envia o campo como **boolean** (não usar `-f`, que envia string).
- O usuário/token atual tem `permissions.admin=false` (ver seção 5): se retornar **403/404**, usar a Opção B.

**Opção B — UI (owner/admin):**

1. Abrir `https://github.com/zan-ia/landpage/settings/pages`.
2. Em **Enforce HTTPS**, marcar a opção (habilitada quando o certificado está `approved`).

**Verificação (após A ou B):**

```bash
gh api repos/zan-ia/landpage/pages --jq '.https_enforced'                 # true
curl -sI http://www.zan.ia.br/ | sed -n '1,3p'   # HTTP/1.1 301 ...; Location: https://www.zan.ia.br/
curl -sI https://www.zan.ia.br/ | head -1        # HTTP/2 200
```

## 5. Riscos Identificados

| Risco | Probabilidade | Mitigação |
|-------|---------------|-----------|
| **Project pages sem domínio customizado** — se o domínio for removido no futuro, base `''` quebraria `github.io/landpage` | baixa | Comentário no workflow documenta o rollback: reativar `BASE_PATH: '/${{ github.event.repository.name }}'` **e** remover `static/CNAME` somente se o domínio customizado for desativado |
| **Build/preview local com `BASE_PATH` exportado no shell** — geraria artefato com `/landpage` | baixa | `npm run dev` força `''`; não exportar `BASE_PATH` localmente; conferir `grep -c '/landpage' build/index.html` antes de commitar |
| **Cache de HTML (10 min) e chunks hashed removidos no deploy** — usuário com HTML antigo pode pedir chunk que não existe mais | média | Validar em janela anônima após o deploy; aguardar ~10 min (cache observado `max-age=600`); hard refresh em caso de erro transitório |
| **Rollback de deploy** — reverter para build com `BASE_PATH=/landpage` reintroduz o bug | baixa | Reverter apenas o commit da issue; nunca restaurar `BASE_PATH` enquanto o domínio customizado estiver ativo; `gh run rerun` de run antiga apenas como último recurso |
| **`static/CNAME` divergente do domínio configurado** — em deploy por branch, CNAME divergente pode desverificar o domínio | baixa | Conteúdo exato `www.zan.ia.br`; com Actions o arquivo é ignorado (fonte autoritativa é o `cname` do Pages); validar `gh api ... --jq '.cname, .protected_domain_state'` |
| **Enforce HTTPS sem permissão de admin** — `gh api` retorna 403/404 | média | Owner aplica via UI (Settings → Pages); HITL explícito para o toggle; certificado já `approved` |
| **Certificado em renovação/instável** — toggle pode falhar | baixa | Conferir `.https_certificate.state == "approved"` antes; se falhar, aguardar e repetir |
| **Referência hardcoded a `/landpage` em conteúdo** — não encontrada em `src/**`/`static/**` (grep) | baixa | Checagem final `grep -c '/landpage' build/index.html` = 0 |

## 6. Critérios de Aceitação

Mapeamento direto da issue [#40](https://github.com/zan-ia/landpage/issues/40):

- [ ] **BASE_PATH removido ou vazio no deploy** — `.github/workflows/deploy.yml` com `BASE_PATH: ''` (ou bloco `env` removido), sem `/landpage` no build
- [ ] **`static/CNAME` criado com `www.zan.ia.br`** — validar `cat build/CNAME` após o build e `gh api ... --jq '.cname'` (fonte autoritativa no deploy via Actions)
- [ ] **Enforce HTTPS ativado; `http://` → 301 `https://`** — passo 4.3 executado por admin; `gh api ... --jq '.https_enforced'` = `true`; `curl -I http://www.zan.ia.br/` retorna 301 com `Location: https://...`
- [ ] **Assets/chunks principais retornam 200 na raiz** — `/assets/images/cover.png`, `/assets/images/zania.logo.ico` e um `/_app/immutable/...` extraído do HTML; `__sveltekit.assets` ausente/raiz (não `/landpage`)
- [ ] **`npm run check` passa sem erros**
- [ ] **`npm run build` gera build limpo** — `grep -c '/landpage' build/index.html` = 0
- [ ] **Deploy do workflow "Deploy to GitHub Pages" conclui com sucesso após o merge**
- [ ] **Página inicial e rotas secundárias** (`/sistemas`, `/agentes`, `/fabrica-midia`) carregam CSS/JS sem 404

## 7. Referências

- Issue: [#40](https://github.com/zan-ia/landpage/issues/40)
- Workflow: [`.github/workflows/deploy.yml`](../workflows/deploy.yml)
- Config: [`svelte.config.js`](../../svelte.config.js)
- Skill de deploy: [`.opencode/skills/deploy-github-pages/SKILL.md`](../../.opencode/skills/deploy-github-pages/SKILL.md)
- GitHub Docs — páginas com Actions e CNAME: [Managing a custom domain](https://docs.github.com/en/pages/configuring-a-custom-domain-for-your-github-pages-site/managing-a-custom-domain-for-your-github-pages-site)
- GitHub Docs — REST Pages (`PUT /repos/{owner}/{repo}/pages`, `https_enforced`): [Pages API](https://docs.github.com/en/rest/pages/pages?apiVersion=2022-11-28)
- Docs institucionais: [`docs/INSTITUCIONAL.md`](../../docs/INSTITUCIONAL.md)
