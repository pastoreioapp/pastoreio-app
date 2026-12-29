# Proposal

## Why

A conta só com o papel Membro autentica e cai em acesso não autorizado. Trajetória, cursos, frequência e dados da célula já existem, mas só a liderança e a Secretaria os consultam. O membro autenticado precisa de uma área própria, mobile-first, para acompanhar a própria vida na igreja sem abrir ficha alheia.

## What Changes

- Conta só com Membro passa a entrar em Início. Líder ou auxiliar, mesmo acumulando Membro, continua caindo na Central. Secretaria e Administrador da Igreja, sem liderança, continuam na gestão de células.
- Com o papel Membro, a conta vê Início, Cursos e Agenda. Minha célula só aparece com vínculo ativo de membro ou auxiliar, ou quando a pessoa lidera uma célula e também é membro ou auxiliar de outra. Visitante não abre Minha célula.
- **BREAKING** — Criar conta no autocadastro, no Google ou pela Secretaria passa a criar o cadastro de pessoa ou a ligá-lo a um cadastro ativo, sem conta, com o mesmo e-mail ou o mesmo telefone. Coincidência ambígua recusa o cadastro da conta. Contas já existentes sem cadastro não mudam no login; ao salvar o perfil, vale a mesma regra de ligar ou criar.
- **BREAKING** — Novo cadastro de pessoa pela liderança ou pela Secretaria recusa e-mail ou telefone já usados em outro cadastro ativo. Quem já se registrou no app entra na célula só por vincular pessoa já cadastrada.
- **BREAKING** — A Secretaria pode ligar um passo da trajetória a um curso. Concluir a inscrição desse curso marca o passo. Inscrever-se não marca o passo. Continua valendo que marcar passo, sozinho, não gera inscrição.
- Início consulta a trajetória da própria pessoa. Passo ligado a curso abre esse curso. Sem trajetória ou sem passos, Início informa a ausência.
- Minha célula mostra identificação, categoria, dia, horário, local e líderes de cada célula elegível. Não lista membros, auxiliares, ficha alheia nem histórico de vínculos.
- Cursos consulta as inscrições da própria pessoa, inclusive sem célula. O membro se inscreve em turma do catálogo vigente, fica Em andamento e pode retirar a própria inscrição. Não marca Concluído.
- Agenda reúne encontros das células com vínculo ativo, com a própria frequência, aulas das turmas inscritas e acompanhamentos pastorais da própria pessoa. Sem célula, não inventa encontros.
- O membro consulta somente os próprios dados. Ministério, discipulado, cônjuge e credencial continuam fora da edição do perfil próprio.
- Toda consulta e inscrição da área do membro confere a sessão e o cadastro ligado à conta.

### Fora de escopo

- Cadastro, vínculo, transferência e ficha pastoral da liderança ou da Secretaria, salvo a ligação automática da conta nova ao cadastro.
- Marcar passo pela liderança, lançar frequência de encontro ou de aula, registrar acompanhamento pastoral e gerir cursos, turmas ou aulas.
- Associar contas já existentes no login e tela de associação manual de conta a cadastro.
- Histórico de vínculos, lista dos demais membros, notificações, Ajustes, Tema e Suporte.
- Eventos da igreja, que o sistema ainda não tem.
- RLS no banco, retorno à página pedida depois do login e área do Administrador do Sistema.

## Capabilities

### New Capabilities

Nenhuma. Membros continua subcontexto, não capability.

### Modified Capabilities

- `controle-de-acesso`: landing e permissões do papel Membro; criação ou ligação do cadastro de pessoa ao criar conta; área do membro exige esse cadastro; consulta só dos próprios dados. A célula da sessão da liderança permanece em `[Sessão] Célula da sessão`.
- `celulas`: consulta da própria trajetória, de Minha célula, da própria frequência e da Agenda; conclusão automática do passo ligado a curso finalizado; recusa de cadastro duplicado por e-mail ou telefone. Cadastro independente da conta deixa de valer para conta nova.
- `cursos`: consulta e autoinscrição da própria pessoa; independência da trajetória passa a admitir o passo explicitamente ligado a um curso.
- `secretaria`: gestão da trajetória passa a ligar ou desligar passo e curso; cadastro de conta passa a criar ou ligar o cadastro de pessoa; cadastro de pessoa no detalhe da célula segue a recusa de contato repetido.

## Impact

- Navegação, landing pós-login, sessão e guards: `navigation.ts`, `MenuItems.tsx`, `auth.service.ts`, `ProtectedRoute`.
- Autocadastro, Google, cadastro de conta da Secretaria e perfil próprio: passam a criar ou ligar `membros.user_id`.
- Novas rotas da área do membro e Server Actions que ignoram `membroId` enviado pela tela e usam o cadastro da sessão.
- Trajetória: `passos.curso_id` entra em uso; migration para declarar a coluna se ainda não estiver no schema versionado; gestão em `/secretaria/trajetoria`.
- Cursos: inscrição e retirada pela própria pessoa, reusando o catálogo e as situações atuais.
- Agenda: leitura de encontros, frequências, aulas e acompanhamentos já existentes. Sem tela nova de lançamento.
- Referência visual de Início: `index-membros.html`. Demais telas seguem o design system vigente, em recorte mobile-first.
