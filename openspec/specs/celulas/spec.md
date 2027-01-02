# Células

## Purpose

Definir o acompanhamento pastoral da célula e as regras de cadastro e vínculo compartilhadas com a Secretaria. A liderança atua no escopo de `controle-de-acesso: [Sessão] Célula da sessão`, conforme `controle-de-acesso: [Perfis] Permissões por perfil`.

## Requirements

### Requirement: [Central] Atenção pastoral

A Central MUST avaliar faltas consecutivas não justificadas nos últimos seis encontros e dias sem pastoreio para o grupo definido em `[Vínculos] Participantes sem função de liderança`. Sem encontros, ninguém é destacado.

- Crítico: 4 faltas ou 90 dias.
- Alerta: 3 faltas ou 60 dias.
- Observação: 2 faltas ou 30 dias.
- Um encontro sem registro de frequência para a pessoa conta como falta.

#### Scenario: Interrupção da sequência
- **WHEN** uma pessoa com faltas consecutivas tem falta justificada no encontro mais recente
- **THEN** a justificativa interrompe a sequência de faltas.

### Requirement: [Central] Desempenho de presença

A Central SHALL considerar até os cinco encontros mais recentes da célula da sessão. O último fornece os totais de presenças, faltas justificadas e faltas não justificadas. Sem frequência registrada, os três totais são zero.

#### Scenario: Histórico suficiente para tendência
- **WHEN** há pelo menos três encontros no período considerado
- **THEN** a tendência compara a média dos dois mais recentes com a dos demais.

### Requirement: [Central] Índice de saúde

A Central MUST calcular a saúde com pesos de 50% para presença, 30% para pastoreio e 20% para metas.

- Sem frequência no último encontro ou sem metas vigentes, o respectivo pilar vale 100.
- O pastoreio usa como denominador o total de frequências do último encontro. Cada pessoa em estado crítico reduz o numerador.
- Faixas: florescendo a partir de 85, saudável de 70 até abaixo de 85, atenção de 50 até abaixo de 70 e crítica abaixo de 50.

#### Scenario: Limite entre faixas
- **WHEN** a saúde da célula atinge exatamente 70 pontos
- **THEN** a classificação é saudável.

### Requirement: [Central] Metas vigentes

A Central SHALL consultar as metas já registradas cujo período inclua a data atual no fuso de São Paulo. O progresso compara o valor alcançado ao esperado e tem limite de 100%.

#### Scenario: Meta superada
- **WHEN** a célula alcança 12 de uma meta de 10
- **THEN** o valor alcançado permanece 12 e o progresso é 100%.

### Requirement: [Encontros] Registro de encontro

Líder e auxiliar SHALL consultar e registrar encontros da célula da sessão. O registro exige tema, data, horário, local, anfitrião e preletor. Pode incluir supervisão, conversões e observações.

- O último encontro é o de data mais recente.
- O lançamento de frequência pela Central considera a semana ISO atual.

#### Scenario: Lançamento semanal
- **WHEN** a liderança inicia o lançamento pela Central
- **THEN** retoma a frequência do encontro da semana ou inicia um encontro se não houver registro na semana.

#### Scenario: Registro sem célula
- **WHEN** um líder ou auxiliar tenta salvar um encontro sem célula na sessão
- **THEN** o sistema recusa o registro.

### Requirement: [Encontros] Registro de frequência

A frequência MUST considerar as pessoas vinculadas na data do encontro, inclusive a liderança. Cada participante começa com falta e pode receber presença, falta justificada ou falta.

#### Scenario: Saída posterior ao encontro
- **WHEN** a liderança lança a frequência de um encontro anterior à saída de uma pessoa então vinculada
- **THEN** essa pessoa participa da chamada.

#### Scenario: Justificativa ausente
- **WHEN** a liderança marca uma falta como justificada sem informar o motivo
- **THEN** o encontro não é salvo.

### Requirement: [Encontros] Revisão e exclusão de encontro

Líder e auxiliar SHALL poder corrigir o encontro e suas frequências a partir dos registros existentes. A edição preserva justificativas mantidas, atualiza os participantes e retira da consulta os que saíram da chamada.

#### Scenario: Exclusão confirmada
- **WHEN** a liderança confirma a exclusão permanente do encontro
- **THEN** o encontro e todas as suas frequências deixam de constar nas consultas da célula.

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

### Requirement: [Membros] Cadastro de pessoa

O cadastro MUST exigir os campos da criação. Na edição, só o nome é obrigatório. E-mail informado precisa ser válido.

- Valem `[Membros] Cadastro independente da conta` e `[Membros] Dados ministeriais e familiares`.
- Sem célula, não há vínculo. Com célula, vale `[Vínculos] Papel inicial`.
- Na criação, contato repetido em cadastro ativo MUST recusar, com a normalização de `[Membros] Associação da conta ao cadastro`. Só o nome repetido não impede.

#### Scenario: Campos obrigatórios na criação
- **WHEN** a liderança tenta cadastrar sem nome, nascimento, e-mail, telefone, endereço, cargo ou ministério
- **THEN** o sistema recusa o cadastro.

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

### Requirement: [Membros] Dados ministeriais e familiares

O cadastro SHALL permitir registrar ministério, discipulado e relações familiares.

- Ministérios: Louvor, Paz Kids, Mídia, Atmosfera e Intercessão. O padrão é Nenhum.
- Discipulador e discípulo são textos livres, sem exigência de vínculo com outro cadastro.
- O cadastro começa com estado civil solteiro e sem filhos. Só pessoas casadas admitem indicação de cônjuge.

#### Scenario: Discipulador sem cadastro
- **WHEN** a liderança informa o nome de um discipulador não cadastrado
- **THEN** a relação consta na ficha sem criar outra pessoa.

### Requirement: [Membros] Histórico individual

A ficha SHALL reunir frequências de encontros, frequências de aulas e acompanhamentos pastorais. Frequências de encontros e de aulas são apenas para consulta.

- A presença registrada indica presença ou ausência. A justificativa acompanha o registro sem converter falta em presença.
- Todo acompanhamento pastoral conta como presença e mantém tipo e observações.
- O registro segue `[Membros] Registro de acompanhamento pastoral`.

#### Scenario: Falta justificada
- **WHEN** a liderança consulta um encontro em que a pessoa faltou com justificativa
- **THEN** o histórico indica ausência e permite consultar a justificativa.

#### Scenario: Consulta de aula
- **WHEN** a liderança consulta a frequência de uma aula na ficha
- **THEN** pode verificar presença e justificativa, mas não lançar frequência.

#### Scenario: Consulta de acompanhamento
- **WHEN** a liderança consulta um acompanhamento pastoral já registrado na ficha
- **THEN** o histórico apresenta a data, o tipo e as observações.

### Requirement: [Membros] Pessoas acompanhadas pela célula

Em Membros, líder e auxiliar SHALL consultar as mesmas pessoas e ter as mesmas ações na ficha. A inclusão exige `[Vínculos] Vínculo ativo` com a célula da sessão, independentemente da situação cadastral.

- Inclui auxiliares, membros e visitantes. Os líderes da célula não são listados.
- A ficha reúne dados pessoais, familiares, ministeriais, discipulado, trajetória, cursos e histórico pastoral.

#### Scenario: Cadastro inativo com vínculo ativo
- **WHEN** a liderança consulta uma pessoa com cadastro inativo e vínculo ativo na célula
- **THEN** a ficha continua disponível.

#### Scenario: Pessoa fora da célula
- **WHEN** um atalho indica uma pessoa ausente do conjunto de vínculos ativos da célula da sessão
- **THEN** Membros não abre a ficha indicada.

#### Scenario: Líderes da célula
- **WHEN** o líder ou um auxiliar acessa Membros
- **THEN** nenhum líder da célula consta na lista e a ficha de um líder não abre nem por atalho.

### Requirement: [Membros] Registro de acompanhamento pastoral

Líder e auxiliar SHALL registrar acompanhamento pastoral na ficha de `[Membros] Pessoas acompanhadas pela célula`. A Secretaria segue `secretaria: [Membros] Acompanhamento pastoral`. Membro não registra.

- Data é obrigatória; observações, opcionais. A data não pode ser futura no fuso de São Paulo.
- Vale `[Vínculos] Vínculo ativo` na célula do registro.
- Consta na ficha, conta como presença e atualiza `[Central] Atenção pastoral`.

#### Scenario: Tipo do acompanhamento
- **WHEN** a liderança registra um acompanhamento
- **THEN** o tipo é Visita, Ligação, Mensagem, Encontro, Oração ou Outro.

#### Scenario: Registro pela liderança
- **WHEN** o líder registra um acompanhamento de um membro da célula da sessão com data e tipo válidos
- **THEN** o acompanhamento passa a constar na ficha dessa pessoa.

#### Scenario: Data futura
- **WHEN** a liderança tenta registrar um acompanhamento com data posterior ao dia atual
- **THEN** o sistema recusa o registro e o histórico da pessoa não muda.

#### Scenario: Pessoa fora da célula
- **WHEN** a liderança tenta registrar acompanhamento de uma pessoa sem vínculo ativo na célula da sessão
- **THEN** o sistema recusa o registro.

#### Scenario: Ficha de líder em Membros
- **WHEN** o líder ou o auxiliar tenta registrar acompanhamento de um líder da célula da sessão
- **THEN** o sistema recusa o registro.

#### Scenario: Membro sem registro
- **WHEN** uma pessoa apenas com o papel Membro tenta registrar acompanhamento pastoral
- **THEN** o sistema recusa o registro.

### Requirement: [Multiplicação] Envio para análise

O envio MUST exigir uma célula Ativa e submeter a proposta à análise da Secretaria. Cada célula admite no máximo uma proposta em análise. Vale `secretaria: [Multiplicação] Decisão humana`.

- Apenas o envio coloca a origem Em multiplicação.
- A origem volta a Ativa com a aprovação, rejeição ou exclusão da solicitação.

#### Scenario: Solicitação enviada
- **WHEN** a liderança envia o planejamento de uma célula Ativa
- **THEN** a célula fica Em multiplicação e a solicitação consta para a Secretaria.

#### Scenario: Segunda solicitação
- **GIVEN** uma célula com multiplicação em análise
- **WHEN** a liderança tenta enviar outro planejamento
- **THEN** o sistema recusa o envio.

### Requirement: [Multiplicação] Exclusão da proposta

Líder e auxiliar SHALL poder excluir definitivamente uma multiplicação da célula da sessão em planejamento ou em análise, mediante confirmação. Uma multiplicação finalizada não pode ser excluída.

#### Scenario: Exclusão durante a análise
- **WHEN** a liderança exclui uma multiplicação em análise
- **THEN** a solicitação deixa de constar para a Secretaria e a célula volta a Ativa.

#### Scenario: Exclusão após a finalização
- **WHEN** a liderança tenta excluir uma multiplicação que já gerou uma célula
- **THEN** o sistema recusa e a nova célula permanece com seus vínculos.

### Requirement: [Multiplicação] Planejamento

Líder e auxiliar SHALL planejar a multiplicação da célula da sessão. A proposta começa em planejamento e exige nome da nova célula, ao menos um participante e um ou mais líderes entre os selecionados. Data e observações são opcionais.

- A seleção segue `[Vínculos] Participantes sem função de liderança`.
- Só em planejamento é possível editar ou enviar a proposta para análise.

#### Scenario: Líder fora da seleção
- **WHEN** a liderança tenta criar um planejamento sem indicar ao menos um dos participantes como líder
- **THEN** o sistema recusa a criação.

#### Scenario: Casal indicado como liderança
- **WHEN** a liderança cria um planejamento indicando dois participantes como líderes da nova célula
- **THEN** o planejamento é gravado com os dois líderes.

#### Scenario: Planejamento enviado
- **WHEN** a liderança envia o planejamento para análise
- **THEN** a proposta deixa de admitir edição e novo envio.

#### Scenario: Reenvio após rejeição
- **WHEN** a liderança ajusta e reenvia uma proposta rejeitada
- **THEN** ela volta para análise.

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

### Requirement: [Trajetória] Progressão entre fases

O líder e o auxiliar SHALL registrar o progresso no cadastro ou na edição em Membros. A ficha só consulta `secretaria: [Trajetória] Fases e passos`. A pessoa consulta em `[Membro] Consulta da própria trajetória`.

- Passo concluído identifica-se pela data, conforme `[Trajetória] Registro das conclusões`.
- Os passos podem ser marcados em qualquer ordem, mesmo com fase anterior incompleta.
- Passo ligado a curso também conclui por `[Trajetória] Conclusão pelo curso ligado`.

#### Scenario: Passos sem fase e fase vazia
- **GIVEN** uma trajetória com passo sem fase e uma fase sem passos
- **WHEN** a liderança consulta a ficha
- **THEN** o passo sem fase consta à parte, depois das fases, e a fase sem passos não consta.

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

O sistema MUST alterar só as conclusões marcadas ou desmarcadas naquele cadastro ou edição. Marcado recebe a data do dia; desmarcado perde a conclusão. As demais mantêm a data original. Curso ligado segue `[Trajetória] Conclusão pelo curso ligado`.

- Passo já excluído não muda e não impede salvar os demais dados. Vale `secretaria: [Trajetória] Exclusão de passo`.
- Sem passos ou sem carga, o sistema informa a situação.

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

### Requirement: [Vínculos] Desvínculo da célula

O desvínculo MUST exigir confirmação e preservar o cadastro e o histórico do vínculo. A liderança pode desvincular apenas membros e visitantes da célula da sessão. A Secretaria também pode desvincular auxiliares.

#### Scenario: Saída confirmada
- **WHEN** a liderança confirma a saída de um visitante
- **THEN** ele deixa de integrar o conjunto de vínculos ativos da célula.

#### Scenario: Tentativa de desvincular liderança
- **WHEN** a liderança tenta desvincular um líder ou auxiliar pelo mesmo processo
- **THEN** o vínculo permanece ativo.

#### Scenario: Desvínculo de auxiliar pela Secretaria
- **WHEN** a Secretaria confirma o desvínculo de um auxiliar
- **THEN** ele fica sem vínculo ativo nessa célula e seu cadastro permanece.

### Requirement: [Vínculos] Exclusividade de vínculo

Considerando todas as células, cada pessoa MUST ser membro de no máximo uma e exercer liderança, como líder ou auxiliar, em no máximo uma.

- Só pode haver um vínculo ativo por pessoa na mesma célula.
- Quem lidera ou auxilia uma célula pode ser membro ou visitante de outra. Visitas não têm limite.
- A troca de célula como membro exige `secretaria: [Vínculos] Transferência entre células`.
- A regra vale para cadastro, vínculo e mudança de papel, em qualquer área.

#### Scenario: Líder como membro de outra célula
- **GIVEN** uma pessoa que lidera uma célula e não é membro de nenhuma
- **WHEN** a Secretaria a vincula como membro a outra célula
- **THEN** o vínculo é criado e a liderança permanece.

#### Scenario: Líder como auxiliar de outra célula
- **GIVEN** uma pessoa que lidera uma célula
- **WHEN** alguém tenta vinculá-la como auxiliar a outra
- **THEN** o sistema recusa o vínculo.

#### Scenario: Líder como visitante
- **GIVEN** uma pessoa que lidera uma célula
- **WHEN** o líder ou o auxiliar de outra célula a vincula como visitante
- **THEN** o vínculo é criado e a liderança permanece.

#### Scenario: Segundo vínculo como membro
- **GIVEN** um visitante da célula que é membro de outra
- **WHEN** a liderança tenta alterar seu papel para membro
- **THEN** o sistema recusa a alteração.

### Requirement: [Vínculos] Papel inicial

Ao cadastrar ou vincular uma pessoa, o sistema MUST admitir auxiliar, membro ou visitante, respeitando `[Vínculos] Exclusividade de vínculo`. O padrão é membro, inclusive para papel inválido. A edição cadastral não atribui nem retira o papel de líder; vale `secretaria: [Vínculos] Designação e troca de líder`.

#### Scenario: Papel não informado
- **WHEN** a liderança cadastra uma pessoa na célula sem indicar papel
- **THEN** a pessoa entra como membro.

### Requirement: [Vínculos] Participantes sem função de liderança

O organograma, a seleção para multiplicação e a avaliação de atenção pastoral MUST considerar membros e visitantes da célula da sessão, sem líderes nem auxiliares.

#### Scenario: Auxiliar no organograma
- **WHEN** a liderança consulta o organograma de uma célula com auxiliares e visitantes
- **THEN** os visitantes integram o organograma, mas os auxiliares não.

### Requirement: [Vínculos] Vínculo ativo

O sistema MUST considerar ativo o vínculo sem exclusão nem data de saída, inclusive para a liderança.

#### Scenario: Alteração de papel em vínculo encerrado
- **WHEN** a liderança tenta alterar o papel de alguém que já saiu da célula
- **THEN** o sistema recusa a alteração.

### Requirement: [Vínculos] Vínculo de pessoa já cadastrada

O sistema SHALL vincular pessoas com cadastro ativo sem criar novo cadastro, conforme `[Vínculos] Papel inicial`. Em Membros, líder e auxiliar vinculam à célula da sessão. A Secretaria vincula a qualquer célula não excluída.

- A seleção apresenta somente o nome da pessoa, as células que integra e o papel em cada uma.

#### Scenario: Pessoa sem célula
- **WHEN** um auxiliar vincula como membro uma pessoa cadastrada que não tem célula
- **THEN** ela passa a integrar a célula da sessão com o cadastro que já possuía.

#### Scenario: Membro de outra célula
- **WHEN** a liderança ou a Secretaria tenta vincular como membro alguém que é membro de outra célula
- **THEN** o sistema recusa o vínculo e informa que a transferência cabe à Secretaria.

## Limitação atual

- O organograma, a seleção para multiplicação e a atenção pastoral podem incluir pessoas com data de saída registrada.
