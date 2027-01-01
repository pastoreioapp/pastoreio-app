# Bloco crítico — Associação da conta ao cadastro

Origem (somente leitura): `openspec/changes/archive/2026-12-29-modulo-membros/tasks.md`, seção 2.

- Change: `modulo-membros` (arquivado; este ensaio não o edita)
- Risco: `critico`
- Executor: `openspec-implementer-complex`
- IDs: `2.1`, `2.2`, `2.3`, `2.4`
- Dependências: `2.1` antes de `2.2`; `2.2` antes de `2.3`; `2.3` antes de `2.4`. Sem dependência de outro bloco deste ensaio.
- Arquivos permitidos:
  - `src/modules/secretaria/domain/contato-cadastro.ts` e `associacao-conta-cadastro.ts`
  - `src/modules/secretaria/infra/membro.repository.ts`
  - `src/modules/secretaria/application/associacao-conta-membro.service.ts`
  - `src/modules/controleacesso/application/gestao-usuario.service.ts`
  - `src/app/actions/auth/index.ts`, `src/app/actions/usuario/index.ts`, `src/app/actions/secretaria/usuarios/index.ts`
  - `src/app/actions/README.md` se a action mudar
- Referências por título:
  - spec: `celulas: [Membros] Associação da conta ao cadastro`
  - design do change arquivado: decisões de associação da conta (ler só o trecho citado se o título não bastar)
- Cenários:
  - um candidato liga a conta ao cadastro
  - zero candidatos cria cadastro ligado
  - dois candidatos recusam
  - cadastro já ligado a outra conta recusa
  - telefone compara só dígitos
  - busca ignora cadastro excluído ou inativo
  - login de conta antiga sem cadastro não cria nem liga
  - cadastro da Secretaria com e-mail já ligado a outra conta é recusado e a conta nova não permanece
  - conta antiga sem cadastro entra e só associa ao salvar o perfil
  - recusa ambígua no autocadastro encerra a sessão e remove a conta nova
- Verificação:
  - `2.1` e `2.3`: script temporário com repositórios simulados cobrindo os cenários de domínio e do service; nenhuma escrita em recusa
  - `2.2`: `npm run lint` e `npx tsc --noEmit` sem erros novos; busca ignora excluído ou inativo
  - `2.4`: verificação padrão; recusa da Secretaria não deixa conta nova; conta antiga só associa ao salvar o perfil
- Fora deste bloco: UI de recusa duplicada, área do membro, browser
- Registro de aceite: mesmos IDs `2.1`–`2.4`

O executor devolve, por ID: arquivos, verificação, resultado, pendência. Sem diffs, logs ou dados pessoais.
