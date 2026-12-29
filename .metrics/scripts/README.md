# Métricas OpenSpec + Cursor

Instrumentação **local** para medir tempo, progresso de `tasks.md`, tamanho da implementação (Git), orquestração de subagents e consumo (via CSV do Cursor) por **change** do OpenSpec.

## Uso

```bash
# Relatório de um change (ativo ou arquivado)
npm run metrics -- gerenciamento-celulas-secretaria

# Incluir CSV exportado em https://cursor.com/dashboard/usage
npm run metrics -- meu-change --csv C:\Users\...\usage.csv

# Sem hooks: atribuir todas as linhas do CSV a este change
npm run metrics -- meu-change --csv C:\Users\...\usage.csv --all-rows

# Forçar o intervalo Git do tamanho da implementação
npm run metrics -- meu-change --from main --to feat/meu-change

# Histórico consolidado
npm run metrics:history

# Testes
npm run metrics:test
```

Retomada de apply sem comando explícito no prompt (quando há mais de um change ativo):

```
[metrics:nome-do-change]
```

## Coleta automática (hooks)

Arquivo [`.cursor/hooks.json`](../../.cursor/hooks.json) chama `.metrics/scripts/collector.mjs` nos eventos:

- `beforeSubmitPrompt` — inicia turno em apply (`/openspec-apply-change`, `/opsx:apply`, `openspec apply`, skill anexada) e continua o mesmo change nos prompts seguintes da conversa; na primeira apply do change grava o HEAD em `.metrics/git-baselines.json`
- `subagentStart` / `subagentStop` — orquestração
- `preCompact` — compactações do agente principal
- `stop` — encerra o turno

Dados em `/.metrics/` (ignorado pelo Git).

### Validar no Windows

1. Salve `hooks.json` e reinicie o Cursor se os hooks não aparecerem.
2. Abra **Settings → Hooks** (ou canal de saída **Hooks**).
3. Envie um prompt de apply com um único change ativo ou `[metrics:<change>]`.
4. Confirme arquivos em `.metrics/turns/*.jsonl`.

**Pendente na implementação da Secretaria:** esse change já está arquivado; o relatório mostra **40/40** em `tasks.md`, mas tempo/custo/subagents retroativos só existirão após applies instrumentados ou importação de CSV alinhada ao período real.

## Tamanho da implementação

O relatório mede o diff Git do change para cruzar custo/tokens com volume de código.

Ordem de resolução do intervalo:

1. `--from` e `--to`, se informados
2. Branch `feat/<change>` (ou outra branch cujo nome termina com o slug) contra `main`
3. Baseline gravado no início da apply até o `HEAD` atual, incluindo working tree
4. Branch atual, se o nome contém o slug

**Produto** = `src/` + `migrations/`. O diff completo também aparece, separado por área (`openspec/`, `.metrics/`, outros).

Para comparar crescimento entre features, use `linhas alteradas de produto` (`inserções + exclusões`) e as razões **tokens / 100 linhas** e **valor de tabela / 100 linhas**. Changes já mergeados entram na série enquanto a branch `feat/<change>` existir.

## Tipos de token

O CSV v3 separa o consumo em quatro colunas, e o relatório passa a somá-las no change e por modelo:

- `Input (w/ Cache Write)` — contexto gravado no cache
- `Input (w/o Cache Write)` — input novo, ainda não cacheado
- `Cache Read` — releitura de contexto já visto; em apply de agente costuma ser a maior fatia
- `Output Tokens` — texto, código e tool calls gerados

`Total Tokens` continua no histórico. A fatia de **cache read** entra no resumo e no `metrics:history` para comparar changes com o mesmo volume e perfis diferentes. CSV antigo sem essas colunas soma zero nos tipos e mantém só o total.

## Limitações

- O CSV do Cursor **não** traz `conversation_id`; custo/tokens são **estimativa** por intervalo UTC + modelos observados.
- Os horários do CSV vêm em **UTC** (`...Z`), 3 horas à frente do horário de Brasília. O relatório converte para o fuso local.
- Quando `Cost` vem `Included`, o cobrado adicional é US$ 0; o relatório estima o **valor de uso pela tabela** de preços.
- Sem arquivos em `.metrics/turns/`, o CSV ainda pode ser somado (`--all-rows` ou ausência de intervalo de hooks).
- Conversas simultâneas no mesmo período podem distorcer a atribuição.
- Tokens de contexto (`preCompact`) ≠ tokens faturados.
- `subagentStop` pode não trazer `subagent_id`; inícios e términos são contados separadamente.
- Retrabalho pós-apply e bugs posteriores: anotação manual.
- Tamanho depende de Git: sem branch `feat/<change>`, sem baseline de apply e sem `--from/--to`, o bloco fica N/D.
- Squash merge: a branch da feature continua sendo a fonte do diff; o commit em `main` não precisa citar o slug.
- Working tree só entra quando o `HEAD` atual é o tip do intervalo medido.

## Exportar CSV

1. [Cursor Usage](https://cursor.com/dashboard/usage) → exportar CSV.
2. Colunas esperadas: `Date`, `Model`, `Total Tokens`, `Cost` (formatos v1–v3). O formato v3 também traz `Input (w/ Cache Write)`, `Input (w/o Cache Write)`, `Cache Read` e `Output Tokens`.

Não calcule preço por tabela fixa; use o `Cost` do CSV.