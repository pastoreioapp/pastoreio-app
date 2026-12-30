# Design

## Context

Motivação em `proposal.md`. Comportamento em `specs/`. Estado atual que condiciona a solução:

- `APP_ROUTE_ACCESS` não inclui `MEMBRO`. Login e OAuth mandam todo mundo a `/dashboard`; o membro cai em `/nao-autorizado`. A seção atual do menu da liderança também se chama "Minha célula", mas aponta para Central, Membros, Encontros, Organograma e Multiplicação.
- A sessão só resolve `celulaId` com vínculo ativo de líder ou auxiliar (`findCelulaContextByMembroId`). Membro e visitante ficam sem célula na sessão.
- Autocadastro público usa `supabase.auth.signUp` no cliente. Google cria a conta no callback. A Secretaria cria conta com compensação em `GestaoUsuarioService.create`. Nenhum desses fluxos grava `membros.user_id`.
- Salvar o perfil próprio faz upsert por `user_id` e cria cadastro novo se não houver linha. Não procura cadastro antigo.
- Trajetória, cursos e frequência da ficha já têm leitura por `membroId`. As actions atuais não conferem se esse id é o da sessão. Inscrição só ocorre no cadastro da liderança.
- `passos` na migration inicial não tem `curso_id`. O ambiente já teve essa coluna fora das migrations. Conclusão de curso já grava `inscricoes.status = CONCLUIDO` e `data_conclusao`.
- Não há módulo de eventos. Aulas e acompanhamentos existem no banco e só aparecem na ficha.

## Goals / Non-Goals

**Goals:**

- Autorizar a área do membro no servidor, sempre pelo cadastro da sessão.
- Criar ou ligar o cadastro na criação da conta, com recusa e compensação quando a coincidência for ambígua.
- Reusar as leituras atuais de trajetória, cursos e frequência, com recorte da própria pessoa.
- Ligar passo a curso sem reabrir a gestão inteira da trajetória.

**Non-Goals:**

- Unificar a célula da sessão da liderança com as células de Minha célula.
- Associar contas antigas no login.
- Lançar frequência, gerir catálogo de cursos ou criar eventos.
- RLS no banco.

## Decisions

### 1. Rotas e landing da área do membro

Rotas novas, em português e kebab-case: `/inicio`, `/minha-celula`, `/cursos`, `/agenda`. Entram em `navigation.ts` com `allowedRoles` contendo `MEMBRO`. Minha célula também exige o vínculo de `celulas: [Membro] Minha célula`; a rota pode existir e a guarda de dados recusa visitante ou ausência de vínculo elegível.

Landing depois do login, OAuth e middleware de quem já está autenticado:

1. Líder ou auxiliar → `/dashboard`
2. Senão, Secretaria ou Administrador da Igreja → `/secretaria/celulas`
3. Senão, Membro → `/inicio`

O menu da área do membro é uma seção própria. A seção atual da liderança permanece; o rótulo "Minha célula" da liderança pode continuar, porque aponta para outras rotas. Início segue `index-membros.html` no mobile. As outras telas usam o design system vigente, em coluna única no `xs`.

*Alternativa:* reusar `/dashboard` para o membro. Descartada: a Central já é da liderança e o membro não deve vê-la.

### 2. Sessão e autorização da própria pessoa

`celulaId` da sessão continua sendo só o da liderança, conforme `controle-de-acesso: [Sessão] Célula da sessão`. A área do membro não usa essa célula. Cada consulta resolve o `membroId` da sessão e, quando precisar, os vínculos ativos dessa pessoa.

Novo helper de aplicação, no espírito de `exigirLiderancaCelula`: exige sessão, papel Membro e cadastro ligado; devolve o `membroId`. As actions da área do membro ignoram qualquer id de pessoa enviado pela tela.

Sem cadastro ligado, as actions devolvem ausência de dados, sem criar cadastro no login.

*Alternativa:* gravar na sessão todas as células do membro. Descartada: Minha célula pode ter duas células, e a célula da liderança já tem outro significado.

### 3. Associação da conta ao cadastro

Um único service aplica `celulas: [Membros] Associação da conta ao cadastro`:

1. Se já existe `membros.user_id` da conta, não faz nada.
2. Busca cadastros ativos, não excluídos, sem `user_id`, com o mesmo e-mail normalizado ou o mesmo telefone só com dígitos.
3. Zero candidatos: cria cadastro ativo com nome, e-mail e telefone disponíveis, sem vínculo de célula.
4. Um candidato: grava `user_id` nesse cadastro.
5. Mais de um candidato, ou candidato já com outra conta: recusa.

Pontos de chamada:

- Autocadastro e Google: depois que a conta existe e a sessão pode ser lida no servidor. No Google, só na primeira montagem da conta, quando ainda não há cadastro ligado e a conta acaba de nascer. Conta antiga sem cadastro não entra nessa regra no login.
- Secretaria: no `create`, depois da conta e dos papéis, no mesmo fluxo de compensação. Se a associação falhar, desfaz a conta.
- Perfil próprio: se ainda não houver cadastro ligado, associa ou cria antes de atualizar os campos. Se a associação for recusada, não grava o perfil.

No autocadastro público, a conta Auth já nasceu no cliente. Se a associação for recusada, a action encerra a sessão e remove a conta recém-criada com a chave de serviço, para não deixar conta órfã. Sem chave de serviço, a recusa ainda impede o uso e a pendência operacional fica explícita no apply.

*Alternativa:* associar só por e-mail. Descartada: o produto pediu e-mail ou telefone.

### 4. Recusa de cadastro duplicado

`createFromUI` / `updateFromUI` de membro e o cadastro no detalhe da Secretaria consultam, antes de inserir, se já existe cadastro ativo não excluído com o mesmo e-mail normalizado ou o mesmo telefone em dígitos. Reusa as funções de normalização da decisão 3. Coincidência só de nome permite cadastro. Na recusa, a UI orienta a usar o fluxo de vincular pessoa existente (`[Vínculos] Vínculo de pessoa já cadastrada`). A edição de cadastro existente não recusa o próprio e-mail ou telefone.

*Alternativa:* permitir duplicata e depender de correção pastoral. Descartada: contas novas já nascem com cadastro e o líder recriaria a mesma pessoa.

### 5. Leituras e autoinscrição

Início reusa a montagem da trajetória da ficha, filtrada pelo `membroId` da sessão. Passo com `cursoId` ganha o destino de Cursos daquele curso.

Cursos lista as inscrições atuais da pessoa e o mesmo catálogo de `listAtivosParaCadastro`. Inscrever grava Em andamento. Retirar faz o mesmo soft delete de Não iniciado. Conclusão continua só na liderança ou na Secretaria.

Agenda monta uma lista única, só leitura:

- encontros das células com qualquer vínculo ativo da pessoa, com a própria frequência quando houver;
- aulas das turmas com inscrição visível;
- acompanhamentos pastorais da pessoa.

Sem inscrição ou sem aula cadastrada, a Agenda não inventa aula. Sem módulo de eventos, nada de evento entra.

Minha célula lista cada vínculo elegível com os dados básicos da célula e os líderes. Não reusa a lista de Membros.

### 6. Passo ligado a curso

Migration em `migrations/`:

- `ALTER TABLE passos ADD COLUMN IF NOT EXISTS curso_id bigint REFERENCES cursos(id)`;
- sem `INSERT`, `UPDATE` ou `DELETE`.

A gestão da trajetória passa a ler e gravar `cursoId` no passo. Curso excluído some do vínculo nas consultas.

Quando `InscricaoService` grava Concluído, um caso de uso de trajetória marca os passos ativos ligados àquele curso para aquela pessoa, se ainda pendentes, com a `data_conclusao` da inscrição. Vale para conclusão feita pela liderança ou pela Secretaria. Reabrir a inscrição não desmarca o passo.

*Alternativa:* trigger no banco. Descartada: o projeto mantém a regra nos services.

### 7. Conferência no servidor

Toda action nova da área do membro chama o helper da decisão 2. Cadastro novo de pessoa aplica a decisão 4 antes de gravar. Autoinscrição recusa turma fora do catálogo e recusa conclusão. A gestão do vínculo passo-curso usa `exigirPerfil` de Secretaria ou Administrador da Igreja, como as demais operações da trajetória.

Actions antigas da ficha continuam com a pendência já registrada; este change não as reabre, salvo o gancho da conclusão do curso.

## Risks / Trade-offs

- [Conta Auth criada e associação recusada] → Compensar apagando a conta nova; no autocadastro público isso depende da chave de serviço.
- [E-mail ou telefone repetido em cadastros antigos] → Recusar novo cadastro e orientar vínculo; na criação de conta, recusar se ambíguo.
- [Duas seções chamadas Minha célula] → Rotas e papéis distintos; o apply confere o menu de cada perfil.
- [`curso_id` já existe no banco e não na migration] → `ADD COLUMN IF NOT EXISTS`
- [Conclusão de curso sem data] → A spec vigente já exige data; a conclusão automática usa essa data.
- [Actions antigas ainda aceitam `membroId` da tela] → A área do membro não as reutiliza sem o helper da sessão.

## Migration Plan

1. Aplicar a migration de schema.
2. Publicar o código. Contas novas passam a nascer com cadastro. Contas antigas seguem até salvar o perfil.
3. Rollback: reverter o código. A coluna `curso_id` pode permanecer; vínculos gravados deixam de ser lidos.

## Open Questions

Nenhuma que altere spec, abordagem ou tasks. O texto da recusa de associação ambígua pode seguir o padrão das outras recusas do produto.
