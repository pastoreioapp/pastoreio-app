# Tasks

"Verificação padrão" significa `npm run lint` e `npx tsc --noEmit` sem erros novos. "Script temporário" é um script com repositories simulados, que não entra no repositório. Nos testes com dados reais, usar contas e pessoas de teste e desfazer no fim.

## 1. Schema do passo e curso

- [ ] 1.1 Escrever `migrations/diagnostico_modulo_membros.sql`, só com `SELECT`, para listar se `passos.curso_id` já existe e cadastros ativos com e-mail ou telefone repetido. Verificar: o arquivo não contém `INSERT`, `UPDATE` nem `DELETE`; em banco de teste, o diagnóstico aponta os conflitos plantados.
- [ ] 1.2 Escrever a migration de schema com `ADD COLUMN IF NOT EXISTS curso_id` em `passos`, referência a `cursos(id)`, sem correção de dados. Depende de 1.1. Verificar em banco de teste: a migration aplica duas vezes sem erro; um passo aceita `curso_id` nulo ou de curso existente.

## 2. Associação da conta ao cadastro

- [ ] 2.1 Domain: regras de normalização de e-mail e telefone e de escolha entre ligar, criar ou recusar, conforme `celulas: [Membros] Associação da conta ao cadastro`. Verificar com script temporário: um candidato liga; zero cria; dois recusam; cadastro já com outra conta recusa; telefone compara só dígitos.
- [ ] 2.2 Infra: consultas de cadastro por `user_id`, e-mail e telefone, e gravação de `user_id` ou criação do cadastro ligado. Extrair tipos se o repository crescer. Depende de 2.1. Verificar: verificação padrão; a busca ignora cadastro excluído ou inativo.
- [ ] 2.3 Application: service único de associação, usado na criação da conta e no perfil sem cadastro. Depende de 2.2. Verificar com script temporário: os cenários de associação, inclusive login de conta antiga sem cadastro que não cria nem liga.
- [ ] 2.4 Adapter: chamar a associação no autocadastro, no primeiro acesso Google, em `GestaoUsuarioService.create` com compensação e no salvamento do perfil próprio. Recusa ambígua no autocadastro encerra a sessão e remove a conta nova. Depende de 2.3. Verificar: verificação padrão; cadastro da Secretaria com e-mail de cadastro já ligado a outra conta é recusado e a conta nova não permanece; conta antiga sem cadastro entra e só associa ao salvar o perfil.

## 3. Recusa de cadastro duplicado

- [ ] 3.1 Application: antes de criar pessoa, recusar e-mail ou telefone já usados em outro cadastro ativo, reutilizando a normalização da associação da conta. Depende de 2.1. Verificar com script temporário: os cenários de `celulas: [Membros] Cadastro de pessoa`; edição do próprio cadastro não recusa; coincidência só de nome permite criar.
- [ ] 3.2 Application e adapter: aplicar a recusa em `CadastroMembroService` / actions de Membros e no cadastro da Secretaria no detalhe da célula. Depende de 3.1. Verificar: verificação padrão; líder recusado ao repetir contato de quem já se registrou no app.
- [ ] 3.3 UI: na recusa do cadastro novo em Membros e no detalhe da Secretaria, orientar a vincular pessoa já cadastrada. Depende de 3.2. Verificar no navegador: cadastro duplicado é recusado; vincular a pessoa existente conclui a inclusão na célula. No mobile, conferir a mensagem e o alcance da ação de vínculo.

## 4. Acesso e landing

- [ ] 4.1 Domain: incluir `/inicio`, `/minha-celula`, `/cursos` e `/agenda` em `navigation.ts` com papel Membro, e a landing da decisão 1 de `design.md`. Verificar com script temporário: só Membro vai a `/inicio`; líder com Membro vai a `/dashboard`; Secretaria sem liderança vai a `/secretaria/celulas`; Membro não acessa `/membros`.
- [ ] 4.2 Application: helper que exige sessão, papel Membro e, nas consultas com dados, cadastro ligado, devolvendo o `membroId` da sessão. Depende de 2.3. Verificar com script temporário: sem papel Membro recusa; sem cadastro devolve ausência; id enviado pela tela é ignorado.
- [ ] 4.3 Adapter e UI de navegação: landing pós-login, OAuth e middleware; seção de menu da área do membro; guards das rotas novas. Minha célula some sem vínculo elegível. Depende de 4.1 e 4.2. Verificar no navegador: membro cai em Início e não vê Central nem Secretaria; líder com Membro cai na Central e vê Início, Cursos e Agenda; visitante não vê Minha célula. No mobile, conferir o menu e o alcance dos itens.

## 5. Trajetória ligada a curso

- [ ] 5.1 Infra e application: ler e gravar `cursoId` no passo; listar cursos não excluídos para a gestão; desligar o curso sem apagar conclusões. Depende de 1.2. Verificar com script temporário: os cenários de `secretaria: [Trajetória] Vínculo de passo a curso`; curso excluído some do vínculo na consulta.
- [ ] 5.2 Application: ao gravar inscrição Concluído, marcar passos ativos ligados àquele curso para aquela pessoa, se pendentes, com a data de conclusão do curso. Inscrição e reabertura não marcam nem desmarcam. Depende de 5.1. Verificar com script temporário: os cenários de `celulas: [Trajetória] Conclusão pelo curso ligado`; passo já concluído mantém a data.
- [ ] 5.3 Adapter e UI: na gestão da trajetória, permitir à Secretaria ligar ou desligar o curso do passo, com `exigirPerfil`. Depende de 5.1. Verificar no navegador: Secretaria liga e desliga o curso; líder é recusado; passo sem curso continua independente. No mobile, conferir o modal do passo.

## 6. Consultas da própria pessoa

- [ ] 6.1 Application e infra: consultas de Início, Minha célula e Agenda pelo `membroId` da sessão, conforme `celulas: [Membro] Consulta da própria trajetória`, `[Membro] Minha célula` e `[Membro] Agenda da própria pessoa`. Depende de 4.2 e 5.1. Verificar com script temporário: membro vê só os próprios dados; duas células elegíveis aparecem juntas; sem vínculo a Agenda não traz encontro; passo ligado devolve o curso.
- [ ] 6.2 Adapter: actions da área do membro que usam o helper da sessão e não recebem `membroId` da tela. Depende de 6.1. Verificar: verificação padrão; action com conta de outra pessoa não devolve trajetória, célula nem agenda alheias; atualizar `src/app/actions/README.md`.

## 7. Cursos da própria pessoa

- [ ] 7.1 Application: consulta das próprias inscrições e autoinscrição ou retirada, só Em andamento ou Não iniciado, no catálogo vigente. Depende de 4.2. Verificar com script temporário: os cenários de `cursos: [Cursos] Autoinscrição da própria pessoa` e `[Cursos] Consulta das próprias inscrições`; concluir é recusado; sem célula a inscrição vale.
- [ ] 7.2 Adapter: actions de Cursos da área do membro com o helper da sessão. Depende de 7.1 e 5.2. Verificar: verificação padrão; membro não altera inscrição alheia; inscrição não conclui passo ligado.

## 8. Telas da área do membro

- [ ] 8.1 UI: Início com a trajetória própria, no recorte mobile-first de `index-membros.html`, estados de ausência e atalho do passo ligado ao curso. Sem cadastro, informa que não há dados. Depende de 6.2 e 4.3. Verificar no navegador: progresso, data, passos sem fase e ausência de trajetória; passo ligado abre Cursos; membro não marca passo. No mobile, conferir saudação, trilha e alcance do atalho.
- [ ] 8.2 UI: Minha célula com os dados básicos e líderes de cada célula elegível, sem lista de membros nem auxiliares. Depende de 6.2 e 4.3. Verificar no navegador: membro vê a própria célula; líder que também é membro de outra vê as duas; visitante é recusado. No mobile, conferir os blocos e o alcance da navegação.
- [ ] 8.3 UI: Cursos com as próprias inscrições, catálogo para inscrever e ação de retirar. Depende de 7.2 e 4.3. Verificar no navegador: inscrição fica Em andamento; retirada some da lista; não há ação de concluir; sem célula a tela abre. No mobile, conferir lista e botões.
- [ ] 8.4 UI: Agenda só leitura com encontros e própria frequência, aulas das turmas inscritas e acompanhamentos pastorais. Depende de 6.2 e 4.3. Verificar no navegador: encontro com frequência própria; sem célula não inventa encontro; aula inscrita aparece. No mobile, conferir a lista e o alcance dos itens.
- [ ] 8.5 UI: perfil próprio, quando a conta ainda não tem cadastro, aplica a associação e mostra a recusa ambígua sem gravar. Depende de 2.4. Verificar no navegador: conta antiga sem cadastro salva o perfil e passa a ver Início com dados; coincidência ambígua recusa. No mobile, conferir o diálogo e os botões.

## 9. Integração

- [ ] 9.1 Percorrer com contas de teste: autocadastro que liga a cadastro prévio; autocadastro que cria cadastro novo; recusa ambígua; membro sem célula; membro com célula; líder recusado ao cadastrar contato repetido e vínculo da pessoa do app; líder com papel Membro; Secretaria ligando passo a curso e liderança concluindo a inscrição. Depende dos blocos 4, 5, 3 e 8. Verificar: cada cenário das specs alteradas se observa na tela ou na recusa; dados reais de outras pessoas permanecem iguais.
- [ ] 9.2 Atualizar `README.md` com as rotas, actions e migration, e `openspec/pendencias.md`: retirar a área do membro e a associação no registro; retirar pendência de cadastro duplicado livre; manter associação manual de contas antigas, RLS e eventos. Verificar: os dois arquivos correspondem ao entregue.
- [ ] 9.3 Rodar `npm run lint`, `npx tsc --noEmit` e `npm run build`. Verificar: os três terminam sem erro.

## Workflow follow-up

- Archive the change after the project's review requirements are satisfied.
- Verify the archived result.
