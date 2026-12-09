# Harness OpenCode 2 — Zan.IA

Harness canônico do projeto. Os arquivos em `.github/agents`, `.github/instructions`, `.github/prompts`, `.github/skills` e `.github/hooks` são a cópia legada do GitHub Copilot e **não são carregados pelo OpenCode**.

## Estrutura

| Caminho | Função | Ativação |
|---------|--------|----------|
| `AGENTS.md` | Contexto do projeto e regras globais | Sempre ativo |
| `opencode.json` | Instructions, permissions, `experimental.todo` | Sempre ativo |
| `.opencode/instructions/` | tool-usage, pipeline-workflow, skills-usage | Sempre ativo |
| `.opencode/agents/` | 9 agentes (`mode` + `permissions`) | Seletor de agente ou `subagent` |
| `.opencode/commands/` | 8 comandos (`$ARGUMENTS`) | `/nome` |
| `.opencode/skills/` | 14 skills sob demanda | Ferramenta `skill` |
| `.opencode/state/` | Estado de runtime (gitignored) | — |

## Comandos

| Comando | Uso |
|---------|-----|
| `/iniciar-bugfix` | Pipeline completo de correção |
| `/iniciar-feature` | Pipeline completo de feature |
| `/iniciar-melhoria` | Pipeline completo de melhoria/refactor |
| `/revisar` | Revisão nas 10 dimensões |
| `/refatorar-css` | Refactor de CSS em subagent |
| `/adicionar-depoimento` | Adicionar depoimento |
| `/adicionar-servico` | Adicionar serviço |
| `/otimizar-seo` | Auditoria de SEO |

## Agentes

| Agente | Modo | Papel |
|--------|------|-------|
| `orquestrador` | `primary` | Coordena issue → branch → plan → implement → review → PR |
| `planejador` | `all` | Plano read-only em `.github/plans/` |
| `implementador` | `all` | Executa o plano e valida build |
| `revisor` | `all` | Revisão read-only em 10 dimensões |
| `criador-conteudo` | `all` | Conteúdo institucional |
| `designer-de-layout` | `all` | Auditoria de UI/UX (read-only) |
| `performance-auditor` | `all` | Auditoria de performance (read-only) |
| `refactor-css` | `subagent` | Refactor de CSS |
| `engenheiro-de-harness` | `all` | Manutenção do harness |

Todos os agentes estão fixados em **`9router/deepseek-flash`** com variantes por papel:

- `#max` — `orquestrador`, `planejador`, `revisor`, `engenheiro-de-harness`
- `#high` — `implementador`, `refactor-css`, `criador-conteudo`, `designer-de-layout`, `performance-auditor`

## Skills

Convenções de código (carregar antes de editar):

- `svelte-conventions`
- `css-conventions`
- `html-conventions`
- `typescript-conventions`
- `style-architecture`
- `project-organization`
- `deploy-github-pages`

Fluxos e conhecimento:

- `criar-section`
- `criar-pagina-institucional`
- `css-comparison-workflow`
- `otimizar-imagens`
- `seo-otimization`
- `pipeline-orquestracao`
- `harness-engineering-reference`

O mapa completo arquivo → skill está em `.opencode/instructions/skills-usage.md`.

## Adicionar ou alterar

### Agente

1. Crie `.opencode/agents/<id>.md`
2. Frontmatter V2: `description`, `mode`, `permissions` (sem `tools`, `agents` ou `handoffs`)
3. Corpo em inglês, `description` em português
4. Siga o template de 7 pontos
5. Atualize `AGENTS.md` e, se necessário, a allowlist de `subagent`

### Comando

1. Crie `.opencode/commands/<nome>.md`
2. Frontmatter: `description`, `agent`, opcional `model`/`subagent`
3. Use `$ARGUMENTS` ou `$1` no corpo
4. Verifique se o `agent` existe

### Skill

1. Crie `.opencode/skills/<id>/SKILL.md`
2. Frontmatter: `name` e `description` (obrigatório para descoberta)
3. O ID é o nome do diretório
4. Mapeie em `.opencode/instructions/skills-usage.md`

## Validação

```bash
npm run check
npm run build
```

Auditoria estática do harness: checklist em `.opencode/skills/harness-engineering-reference/SKILL.md`.

## Documentação oficial

- <https://opencode.ai/docs/agents/>
- <https://opencode.ai/docs/commands/>
- <https://opencode.ai/docs/skills/>
- <https://opencode.ai/docs/instructions/>
- <https://opencode.ai/docs/permissions/>
- <https://opencode.ai/docs/config/>
