# Spec Delta

## ADDED Requirements

### Requirement: [Trajetória] Vínculo de passo a curso

A Secretaria SHALL ligar ou desligar um passo ativo a um curso não excluído. O vínculo é opcional e explícito. Sem esse vínculo, vale `cursos: [Cursos] Independência da trajetória e da célula`.

- Um passo admite no máximo um curso. O mesmo curso pode ligar-se a mais de um passo.
- Desligar o curso não apaga conclusões já gravadas.
- Excluir o passo ou o curso desfaz o vínculo nas consultas, sem apagar conclusões nem inscrições.

#### Scenario: Ligação explícita
- **WHEN** a Secretaria liga um passo a um curso
- **THEN** o passo passa a abrir esse curso na trajetória da pessoa.

#### Scenario: Passo sem curso
- **WHEN** a Secretaria cria um passo sem indicar curso
- **THEN** o passo permanece independente das inscrições.

#### Scenario: Desligar o curso
- **GIVEN** um passo ligado a um curso, já concluído por uma pessoa
- **WHEN** a Secretaria desfaz o vínculo
- **THEN** o passo continua concluído e as inscrições não mudam.

#### Scenario: Vínculo sem permissão
- **WHEN** um líder tenta ligar um passo a um curso
- **THEN** o sistema recusa e a trajetória não muda.

## MODIFIED Requirements

### Requirement: [Membros] Cadastro pela Secretaria

A Secretaria SHALL cadastrar e editar pessoas no detalhe de qualquer célula não excluída, conforme `celulas: [Membros] Cadastro de pessoa`. O novo cadastro recebe vínculo com a célula consultada.

- A edição abrange qualquer papel, inclusive o de líder.
- No cadastro e na edição, a Secretaria registra o progresso conforme `celulas: [Trajetória] Progressão entre fases`.
- Na criação, vale a recusa de `celulas: [Membros] Cadastro de pessoa`. Pessoa já cadastrada entra na célula por `celulas: [Vínculos] Vínculo de pessoa já cadastrada`.

#### Scenario: Cadastro no detalhe
- **WHEN** a Secretaria cadastra uma pessoa no detalhe de uma célula
- **THEN** a pessoa passa a integrar essa célula com o papel informado.

#### Scenario: Registro da trajetória
- **WHEN** a Secretaria marca um passo disponível ao editar uma pessoa no detalhe da célula
- **THEN** o passo passa a constar como concluído na ficha.

#### Scenario: Contato de pessoa já cadastrada
- **GIVEN** uma pessoa já cadastrada no sistema
- **WHEN** a Secretaria tenta cadastrá-la de novo no detalhe de uma célula com o mesmo e-mail ou telefone
- **THEN** o sistema recusa o cadastro e nenhum vínculo novo é criado por esse fluxo.