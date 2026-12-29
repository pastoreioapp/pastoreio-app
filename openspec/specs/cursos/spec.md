# Cursos

## Purpose

Definir a elegibilidade das turmas e o ciclo das inscrições de cada pessoa, independentemente da trajetória e da célula.

## Requirements

### Requirement: [Cursos] Autoinscrição da própria pessoa

A pessoa com papel Membro e cadastro ligado SHALL inscrever-se e retirar a própria inscrição em turma do catálogo de `[Cursos] Elegibilidade das turmas`. A inscrição nasce Em andamento. O membro MUST NOT marcar Concluído nem alterar inscrição de outra pessoa.

- Retirar a inscrição segue Não iniciado em `[Cursos] Inscrição em turma`.
- Sem célula, a autoinscrição continua disponível.
- Vale `[Cursos] Independência da trajetória e da célula`.

#### Scenario: Inscrição pelo membro
- **WHEN** o membro se inscreve em uma turma do catálogo
- **THEN** a inscrição passa a constar como Em andamento na própria consulta.

#### Scenario: Retirada da própria inscrição
- **WHEN** o membro retira a inscrição Em andamento
- **THEN** ela deixa de constar na própria lista.

#### Scenario: Conclusão recusada
- **WHEN** o membro tenta marcar a própria inscrição como Concluído
- **THEN** o sistema recusa e a inscrição permanece Em andamento.

#### Scenario: Inscrição de outra pessoa
- **WHEN** o membro tenta inscrever outra pessoa
- **THEN** o sistema recusa e nenhuma inscrição alheia muda.

### Requirement: [Cursos] Conclusão de curso

A conclusão MUST exigir uma data, mesmo que fora do período da turma. Cancelar a conclusão preserva a situação anterior.

#### Scenario: Retorno ao curso
- **WHEN** a liderança altera uma inscrição de Concluído para Em andamento
- **THEN** a inscrição permanece visível sem data de conclusão.

### Requirement: [Cursos] Elegibilidade das turmas

O catálogo MUST incluir turmas não excluídas de cursos existentes e não excluídos, independentemente da classificação EMP, da atividade do curso ou da situação da turma.

- Inscrições de cursos ou turmas excluídos não aparecem na ficha.
- A edição inclui inscrições visíveis mesmo quando a turma não consta no catálogo.

#### Scenario: Curso inativo
- **WHEN** a liderança consulta as turmas de um curso inativo, mas não excluído
- **THEN** as turmas não excluídas continuam disponíveis para inscrição.

### Requirement: [Cursos] Consulta das próprias inscrições

A pessoa com papel Membro e cadastro ligado SHALL consultar as próprias inscrições, inclusive depois de sair da célula. Sem célula, a consulta continua disponível. A lista segue as situações de `[Cursos] Inscrição em turma`: Em andamento e Concluído com data; Não iniciado não aparece.

#### Scenario: Consulta sem célula
- **WHEN** um membro sem vínculo de célula consulta Cursos
- **THEN** vê as próprias inscrições visíveis.

#### Scenario: Inscrição de outra pessoa na consulta
- **WHEN** o membro tenta consultar as inscrições de outra pessoa
- **THEN** o sistema recusa a consulta.

### Requirement: [Cursos] Gestão de inscrições

A liderança e a Secretaria SHALL gerir inscrições no cadastro e na edição da pessoa, nos respectivos escopos de `celulas: [Membros] Cadastro pela liderança` e `secretaria: [Membros] Cadastro pela Secretaria`.

- A gestão de inscrições não inclui criar ou editar cursos e turmas.
- Na ficha, as inscrições são apenas para consulta, pela data de conclusão ou, na falta dela, pelo período da turma. Para frequências, vale `celulas: [Membros] Histórico individual`.

#### Scenario: Alteração pela liderança
- **WHEN** um auxiliar registra uma inscrição ao editar uma pessoa da célula da sessão
- **THEN** a inscrição passa a constar na ficha dessa pessoa.

#### Scenario: Alteração pela Secretaria
- **WHEN** a Secretaria registra uma inscrição ao editar uma pessoa no detalhe da célula
- **THEN** a inscrição passa a constar na ficha dessa pessoa.

### Requirement: [Cursos] Independência da trajetória e da célula

As inscrições MUST permanecer associadas à pessoa após o desvínculo da célula. Inscrever a pessoa não conclui passos de trajetória. Concluir passos não gera inscrições, salvo a conclusão automática de `celulas: [Trajetória] Conclusão pelo curso ligado` quando a Secretaria ligou o passo ao curso, conforme `secretaria: [Trajetória] Vínculo de passo a curso`.

#### Scenario: Curso homônimo na trajetória
- **WHEN** a liderança conclui um passo com o nome de um curso, sem vínculo explícito entre o passo e o curso
- **THEN** as inscrições da pessoa permanecem inalteradas.

#### Scenario: Inscrição em passo ligado
- **GIVEN** um passo ligado a um curso
- **WHEN** a pessoa se inscreve nesse curso
- **THEN** o passo permanece pendente.

#### Scenario: Conclusão do curso ligado
- **GIVEN** um passo ligado a um curso
- **WHEN** a inscrição da pessoa nesse curso passa a Concluído
- **THEN** o passo é concluído conforme `celulas: [Trajetória] Conclusão pelo curso ligado`.

### Requirement: [Cursos] Inscrição em turma

O sistema SHALL controlar a situação por pessoa e turma ao salvar o cadastro, inclusive para várias turmas do mesmo curso.

- Em andamento ou Concluído cria, atualiza ou restabelece a inscrição.
- Não iniciado é o padrão. Não cria inscrição e retira a existente da ficha, sem histórico consultável de retiradas.
- Uma situação ausente ou desconhecida é interpretada na consulta como Não iniciado.

#### Scenario: Retirada de apenas uma inscrição
- **GIVEN** uma pessoa inscrita em duas turmas do mesmo curso
- **WHEN** a liderança salva uma delas como Não iniciado
- **THEN** apenas a outra inscrição permanece visível.

## Limitação atual

Se o catálogo carregar, mas a consulta das inscrições falhar, salvar a edição sem remarcar as turmas pode retirar da ficha inscrições anteriores.
