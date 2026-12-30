# Spec Delta

## ADDED Requirements

### Requirement: [Membro] Agenda da própria pessoa

A pessoa com papel Membro e cadastro ligado SHALL consultar a própria Agenda. Entram encontros das células com vínculo ativo, com a própria frequência, aulas das turmas em que está inscrita e os próprios acompanhamentos pastorais.

- Sem vínculo, a Agenda não inclui encontros.
- Frequência de aula, quando houver, é só consulta, como em `[Membros] Histórico individual`.
- A Agenda não inclui dados de outra pessoa.

#### Scenario: Encontro com frequência
- **GIVEN** um membro com vínculo ativo e frequência lançada em um encontro da célula
- **WHEN** ele consulta a Agenda
- **THEN** o encontro aparece com a própria presença ou ausência.

#### Scenario: Sem célula
- **WHEN** um membro sem vínculo ativo consulta a Agenda
- **THEN** nenhum encontro de célula é apresentado
- **AND** aulas e acompanhamentos da própria pessoa continuam visíveis, se existirem.

#### Scenario: Aula da turma inscrita
- **WHEN** o membro consulta a Agenda e há aula de uma turma em que está inscrito
- **THEN** a aula consta na Agenda, com a própria frequência quando já registrada.

### Requirement: [Membro] Consulta da própria trajetória

A pessoa com papel Membro e cadastro ligado SHALL consultar em Início a própria trajetória de `secretaria: [Trajetória] Fases e passos`, só em leitura.

- Cada fase e passo consta como concluído ou pendente, com a data quando houver.
- Valem passos sem fase e fase sem passos de `[Trajetória] Progressão entre fases`.
- Passo ligado a curso abre esse curso, conforme `cursos: [Cursos] Independência da trajetória e da célula`.
- Sem trajetória ativa ou sem passos, Início informa a ausência.

#### Scenario: Progresso próprio
- **WHEN** o membro abre Início e tem passos concluídos e pendentes
- **THEN** vê cada fase e passo com a situação e a data de conclusão quando houver.

#### Scenario: Trajetória ausente
- **WHEN** o membro abre Início e não há trajetória ativa
- **THEN** Início informa a ausência e Cursos e Agenda continuam acessíveis.

#### Scenario: Tentativa de marcar passo
- **WHEN** o membro tenta marcar um passo da própria trajetória
- **THEN** o sistema recusa e a conclusão não é gravada.

### Requirement: [Membro] Minha célula

Minha célula SHALL existir só com cadastro ligado e vínculo ativo de membro ou auxiliar. Líder que também é membro ou auxiliar de outra célula vê as duas. Visitante não entra. Sem célula elegível, Início, Cursos e Agenda seguem disponíveis.

- De cada célula constam identificação, categoria, dia, horário, local e líderes.
- Não lista os demais membros nem os auxiliares, não abre ficha alheia e não mostra histórico de vínculos.

#### Scenario: Membro da célula
- **WHEN** um membro com vínculo ativo de membro abre Minha célula
- **THEN** vê a identificação, a categoria, o dia, o horário, o local e os líderes dessa célula.

#### Scenario: Auxiliar
- **WHEN** um auxiliar abre Minha célula
- **THEN** vê a célula em que auxilia.

#### Scenario: Duas células
- **GIVEN** um líder de uma célula que também é membro de outra
- **WHEN** ele abre Minha célula
- **THEN** vê as duas células.

#### Scenario: Visitante
- **WHEN** um visitante tenta abrir Minha célula
- **THEN** o sistema recusa e o menu não é oferecido.

#### Scenario: Sem vínculo elegível
- **WHEN** um membro sem vínculo de membro, auxiliar ou a combinação de líder com outra célula acessa a área
- **THEN** Minha célula não aparece e Início, Cursos e Agenda continuam disponíveis.

### Requirement: [Membros] Associação da conta ao cadastro

Ao criar conta, ou ao salvar o perfil de conta ainda sem cadastro ligado, o sistema MUST ligar a conta ao único cadastro ativo sem conta com o mesmo e-mail ou telefone, ou criar cadastro ativo ligado a ela.

- Mais de um cadastro compatível, ou cadastro que já tenha outra conta, recusa a operação.
- Cadastro da liderança continua nascendo sem conta. Login de conta já existente não associa.
- Telefone compara só dígitos. E-mail ignora maiúsculas.

#### Scenario: Ligação pelo e-mail
- **GIVEN** um único cadastro ativo, sem conta, com o mesmo e-mail
- **WHEN** a pessoa cria a conta
- **THEN** a conta fica ligada a esse cadastro e nenhum cadastro novo é criado.

#### Scenario: Criação sem coincidência
- **WHEN** a pessoa cria a conta e nenhum cadastro ativo sem conta tem o mesmo e-mail ou telefone
- **THEN** nasce um cadastro ativo ligado à conta, sem vínculo de célula.

#### Scenario: Coincidência ambígua
- **GIVEN** dois cadastros ativos sem conta com o mesmo telefone
- **WHEN** alguém tenta criar a conta com esse telefone
- **THEN** o sistema recusa e nenhum cadastro é ligado.

#### Scenario: Conta existente no login
- **GIVEN** uma conta já existente sem cadastro ligado
- **WHEN** a pessoa apenas inicia a sessão
- **THEN** nenhum cadastro é criado nem ligado.

### Requirement: [Trajetória] Conclusão pelo curso ligado

Quando a inscrição da pessoa no curso ligado ao passo passa a Concluído, o sistema MUST marcar esse passo como concluído com a data de conclusão do curso. Inscrever-se não marca o passo. Reabrir a inscrição não desmarca o passo. Passo já concluído mantém a data original.

#### Scenario: Curso finalizado
- **GIVEN** um passo ligado a um curso e a pessoa inscrita nesse curso
- **WHEN** a inscrição passa a Concluído
- **THEN** o passo consta como concluído com a data de conclusão do curso.

#### Scenario: Apenas inscrição
- **WHEN** a pessoa se inscreve no curso ligado ao passo
- **THEN** o passo continua pendente.

#### Scenario: Passo já concluído
- **GIVEN** um passo já concluído em data anterior
- **WHEN** a inscrição do curso ligado passa a Concluído
- **THEN** a data original da conclusão do passo permanece.

## MODIFIED Requirements

### Requirement: [Membros] Cadastro de pessoa

O cadastro MUST exigir nome, nascimento, e-mail, telefone, endereço, cargo e ministério. Na edição, só o nome é obrigatório. Quando informado, o e-mail precisa ser válido.

- Valem `[Membros] Cadastro independente da conta` e `[Membros] Dados ministeriais e familiares`.
- Sem célula informada, não há vínculo. Com célula, vale `[Vínculos] Papel inicial`.
- Na criação, e-mail ou telefone informado que coincida com outro cadastro ativo não excluído MUST recusar a operação, com a mesma normalização de `[Membros] Associação da conta ao cadastro`. Coincidência só de nome não impede.

#### Scenario: Atualização de cadastro incompleto
- **WHEN** a liderança corrige o nome de uma pessoa sem data de nascimento registrada
- **THEN** a ausência dessa data não impede a correção.

#### Scenario: Criação com e-mail já cadastrado
- **GIVEN** um cadastro ativo com o mesmo e-mail
- **WHEN** a liderança tenta cadastrar outra pessoa informando esse e-mail
- **THEN** o sistema recusa o cadastro e nenhuma pessoa nova é gravada.

#### Scenario: Criação com telefone já cadastrado
- **GIVEN** um cadastro ativo com o mesmo telefone, comparado só pelos dígitos
- **WHEN** a Secretaria tenta cadastrar outra pessoa informando esse telefone
- **THEN** o sistema recusa o cadastro e nenhuma pessoa nova é gravada.

### Requirement: [Membros] Cadastro independente da conta

O cadastro de pessoa pela célula MUST começar ativo e sem conta vinculada. A edição preserva a associação existente.

- Coincidência de e-mail ou telefone com outro cadastro ativo não excluído impede novo cadastro na criação, conforme `[Membros] Cadastro de pessoa`. Coincidência só de nome não impede.
- Não há associação manual de conta a cadastro preexistente.
- A associação automática ocorre só nos casos de `[Membros] Associação da conta ao cadastro`.

#### Scenario: Conta posterior ao cadastro
- **GIVEN** uma pessoa cadastrada pela liderança sem conta vinculada
- **WHEN** alguém entra com uma conta já existente de mesmo e-mail, sem criar conta nova
- **THEN** o cadastro permanece sem conta até valer `[Membros] Associação da conta ao cadastro` (por exemplo ao salvar o perfil).

#### Scenario: Conta nova com cadastro prévio
- **GIVEN** uma pessoa cadastrada pela liderança sem conta vinculada
- **WHEN** alguém cria uma conta com o mesmo e-mail e esse é o único cadastro compatível
- **THEN** a conta fica ligada a esse cadastro, conforme `[Membros] Associação da conta ao cadastro`.

#### Scenario: Pessoa já cadastrada no app
- **GIVEN** um cadastro ativo ligado a conta, criado no registro do app
- **WHEN** a liderança tenta cadastrar outra pessoa com o mesmo e-mail ou telefone
- **THEN** o sistema recusa o cadastro
- **AND** a inclusão na célula só pode ocorrer por `[Vínculos] Vínculo de pessoa já cadastrada`.

### Requirement: [Membros] Cadastro pela liderança

Líder e auxiliar SHALL cadastrar pessoas em Membros conforme `[Membros] Cadastro de pessoa`, vinculando-as à célula da sessão. A edição se limita a `[Membros] Pessoas acompanhadas pela célula`. A manutenção cadastral não permite excluir, inativar ou reativar a pessoa.

- Na criação, vale a recusa de `[Membros] Cadastro de pessoa`. Pessoa já cadastrada entra na célula por `[Vínculos] Vínculo de pessoa já cadastrada`.

#### Scenario: Edição de auxiliar
- **WHEN** o líder atualiza o ministério de um auxiliar da sua célula em Membros
- **THEN** o cadastro do auxiliar passa a refletir o novo ministério.

#### Scenario: Cadastro sem célula na sessão
- **WHEN** alguém com perfil Líder ou Auxiliar acessa Membros sem célula na sessão
- **THEN** o sistema informa a ausência de célula vinculada e não permite iniciar o cadastro nessa área.

#### Scenario: Contato de pessoa já cadastrada
- **GIVEN** uma pessoa já cadastrada no sistema
- **WHEN** o líder tenta cadastrá-la de novo com o mesmo e-mail ou telefone
- **THEN** o sistema recusa o cadastro e nenhum vínculo novo é criado por esse fluxo.

### Requirement: [Trajetória] Progressão entre fases

O líder e o auxiliar SHALL registrar o progresso no cadastro ou na edição da pessoa em Membros. A ficha permite apenas consultar a trajetória definida em `secretaria: [Trajetória] Fases e passos`, com o progresso por fase. A própria pessoa consulta em `[Membro] Consulta da própria trajetória`.

- A data de conclusão identifica um passo concluído, conforme `[Trajetória] Registro das conclusões`.
- Os passos podem ser marcados em qualquer ordem, mesmo com fases anteriores incompletas.
- Passos sem fase constam à parte, depois das fases. Fase sem passos não consta.
- Passo ligado a curso também pode ser concluído por `[Trajetória] Conclusão pelo curso ligado`.

#### Scenario: Avanço entre fases
- **WHEN** a pessoa conclui o último passo pendente de uma fase
- **THEN** a fase consta como concluída e as demais mantêm o próprio progresso.

#### Scenario: Fase anterior incompleta
- **GIVEN** uma pessoa com passos pendentes na primeira fase
- **WHEN** a liderança marca um passo da terceira fase
- **THEN** o passo consta como concluído e os da primeira fase continuam pendentes.

#### Scenario: Passo sem fase no cadastro
- **GIVEN** que a trajetória tem um passo sem fase
- **WHEN** a liderança cadastra uma pessoa e marca esse passo
- **THEN** ele consta como concluído na ficha, fora das fases.

### Requirement: [Trajetória] Registro das conclusões

O sistema MUST alterar só as conclusões dos passos marcados ou desmarcados naquele cadastro ou edição. Passo marcado recebe a data do dia; desmarcado, perde a conclusão. As demais mantêm a data original. A conclusão automática pelo curso ligado segue `[Trajetória] Conclusão pelo curso ligado`.

- Alterar um passo já excluído não tem efeito nem impede salvar os demais dados. Vale `secretaria: [Trajetória] Exclusão de passo`.
- Se a trajetória não tiver passos ou não carregar, o sistema informa a situação.

#### Scenario: Trajetória indisponível durante a edição
- **GIVEN** que não foi possível carregar a trajetória da pessoa
- **WHEN** a liderança salva outras alterações cadastrais
- **THEN** as conclusões anteriores permanecem intactas.

#### Scenario: Edição sem mudança na trajetória
- **WHEN** a liderança altera só o telefone de uma pessoa com passos concluídos
- **THEN** todas as conclusões permanecem com as datas originais.

#### Scenario: Desmarcação de um passo
- **WHEN** a liderança desmarca um dos passos concluídos e salva
- **THEN** só a conclusão desse passo é retirada.

#### Scenario: Passo excluído durante a edição
- **GIVEN** a liderança com a edição de uma pessoa aberta
- **WHEN** a Secretaria exclui um passo e, depois, a liderança salva a edição com esse passo marcado
- **THEN** os demais dados são salvos e o passo excluído não recebe conclusão.

#### Scenario: Trajetória sem passos
- **WHEN** a liderança abre o cadastro e a trajetória não tem passos
- **THEN** o sistema informa que não há passos e permite cadastrar a pessoa.
