# Spec Delta

## ADDED Requirements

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

### Requirement: [Cursos] Consulta das próprias inscrições

A pessoa com papel Membro e cadastro ligado SHALL consultar as próprias inscrições, inclusive depois de sair da célula. Sem célula, a consulta continua disponível. A lista segue as situações de `[Cursos] Inscrição em turma`: Em andamento e Concluído com data; Não iniciado não aparece.

#### Scenario: Consulta sem célula
- **WHEN** um membro sem vínculo de célula consulta Cursos
- **THEN** vê as próprias inscrições visíveis.

#### Scenario: Inscrição de outra pessoa na consulta
- **WHEN** o membro tenta consultar as inscrições de outra pessoa
- **THEN** o sistema recusa a consulta.

## MODIFIED Requirements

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
