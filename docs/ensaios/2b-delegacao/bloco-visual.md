# Bloco visual — Listagem e detalhe de usuários

Origem (somente leitura): `openspec/changes/archive/2026-12-25-gerenciamento-usuarios-secretaria/tasks.md`, seção 3, task 3.2.

- Change: `gerenciamento-usuarios-secretaria` (arquivado; este ensaio não o edita)
- Risco: `visual`
- Executor da implementação: `openspec-implementer`
- Executor da verificação: `openspec-ui-verifier`
- IDs: `3.2`
- Dependências: `3.1` (navegação, página e hook da listagem) pronta
- Arquivos permitidos:
  - `src/app/(private)/secretaria/usuarios/page.tsx`
  - `src/app/(private)/secretaria/usuarios/components/`
  - `src/app/(private)/secretaria/usuarios/hooks/`
- Referências por título:
  - spec: `controle-de-acesso: [Usuários] Consulta de contas`
  - design do change: listagem e detalhe da gestão de usuários
- Cenários:
  - filtrar uma conta inativa
  - filtrar uma conta com dois papéis
  - sem contas, aparece o estado vazio
  - no mobile, lista ou detalhe por vez e o "Voltar" alcançável
- Verificação:
  - implementação: lint e tipos sem erros novos; tela criada com busca, filtro por papel e por status, detalhe com papéis e status; conta inativa aparece na consulta
  - browser desktop, perfil Secretaria: filtrar inativa; filtrar conta com dois papéis; estado vazio
  - browser mobile: lista ou detalhe por vez; "Voltar" visível e alcançável; não repetir os filtros
- Fora deste bloco: cadastro (`3.3`), alteração de papéis (`3.4`), regras de domínio
- Registro de aceite: mesmo ID `3.2`

O implementer devolve arquivos e verificação local. O verifier devolve `CONCLUÍDO`/`FALHOU`/`BLOQUEADO` e o resultado por perfil no desktop, mais layout e alcance no mobile.
