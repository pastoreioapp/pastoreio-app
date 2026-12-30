# Spec Delta

## ADDED Requirements

### Requirement: [Membro] Acesso à própria área

O sistema MUST autorizar Início, Cursos e Agenda quando a conta tiver o papel Membro. Minha célula segue `celulas: [Membro] Minha célula`. Sem outro papel, o acesso fica na área do membro.

- Exige cadastro ligado, conforme `celulas: [Membros] Associação da conta ao cadastro`. Sem cadastro, não há dados da pessoa.
- Consulta só os próprios dados e não abre ficha alheia.
- Papel da conta e da célula seguem `[Usuários] Independência do vínculo na célula`.

#### Scenario: Membro nas quatro áreas
- **WHEN** uma pessoa apenas com o papel Membro, com cadastro ligado e vínculo ativo de membro, acessa Início, Minha célula, Cursos e Agenda
- **THEN** o sistema autoriza as quatro áreas.

#### Scenario: Membro sem acesso da liderança
- **WHEN** uma pessoa apenas com o papel Membro tenta abrir a Central, Membros, Encontros, Organograma, Multiplicação ou a Secretaria
- **THEN** o sistema recusa o acesso.

#### Scenario: Consulta de outra pessoa
- **WHEN** o membro tenta consultar trajetória, cursos, agenda ou célula de outra pessoa
- **THEN** o sistema recusa a consulta e nenhum dado alheio é apresentado.

#### Scenario: Conta existente sem cadastro
- **GIVEN** uma conta já existente, só com o papel Membro e sem cadastro de pessoa ligado
- **WHEN** ela inicia a sessão
- **THEN** entra na área do membro e não vê trajetória, cursos, agenda nem célula.

#### Scenario: Liderança sem papel Membro
- **WHEN** um líder ou auxiliar sem o papel Membro tenta abrir Início, Cursos ou Agenda da área do membro
- **THEN** o sistema recusa o acesso.

#### Scenario: Liderança com papel Membro
- **WHEN** um líder que também tem o papel Membro acessa Início, Cursos e Agenda
- **THEN** o sistema autoriza essas áreas da própria pessoa.

## MODIFIED Requirements

### Requirement: [Conta] Atualização do perfil próprio

Ao salvar o perfil próprio, o sistema MUST atualizar o cadastro ligado à conta autenticada. Se ainda não houver cadastro ligado, MUST aplicar `celulas: [Membros] Associação da conta ao cadastro`.

- A pessoa pode atualizar identificação, contato, endereço, nascimento, estado civil e informação sobre filhos.
- A credencial de entrada, o ministério, o discipulado e o cônjuge não são editáveis pelo perfil.

#### Scenario: Primeiro registro pelo perfil
- **WHEN** uma pessoa autenticada sem cadastro associado salva seu perfil
- **THEN** o sistema cria um cadastro ativo vinculado à conta, ou liga o cadastro único compatível, conforme `celulas: [Membros] Associação da conta ao cadastro`.

#### Scenario: Atualização sem sessão
- **WHEN** uma pessoa sem sessão tenta atualizar o perfil
- **THEN** o sistema recusa a alteração.

#### Scenario: Associação ambígua ao salvar o perfil
- **GIVEN** uma conta autenticada sem cadastro ligado, cujo e-mail coincide com dois cadastros ativos sem conta
- **WHEN** a pessoa salva o perfil próprio
- **THEN** o sistema recusa a gravação e nenhum cadastro é criado nem ligado.

### Requirement: [Conta] Identidade da conta

Ao autenticar, o sistema SHALL usar os perfis da conta e o cadastro de membro já associado, se houver.

- Na ausência de perfil válido, atribuir e gravar o perfil Membro.
- Autenticar uma conta já existente não cria cadastro de membro.
- Criar conta aplica `celulas: [Membros] Associação da conta ao cadastro`.
- O primeiro perfil identifica a pessoa no perfil próprio, mas não limita suas permissões.
- O cadastro pela Secretaria grava os papéis informados e não aplica o perfil Membro por omissão, conforme `[Usuários] Cadastro de conta`.

#### Scenario: Primeira entrada sem cadastro ou perfil
- **WHEN** uma conta já existente, sem perfil nem cadastro associado, inicia uma sessão
- **THEN** ela recebe o perfil Membro e permanece sem cadastro de membro.

#### Scenario: Conta cadastrada pela Secretaria
- **WHEN** a Secretaria cadastra uma conta só com o papel Secretaria e essa pessoa entra
- **THEN** a sessão usa o papel Secretaria e o cadastro de pessoa segue `celulas: [Membros] Associação da conta ao cadastro`.

### Requirement: [Perfis] Permissões por perfil

O sistema MUST permitir o acesso a uma área quando pelo menos um perfil da conta a autorizar, inclusive no acesso direto.

- Somente líder e auxiliar têm acesso à Central da célula, Membros, Organograma, Encontros e Multiplicação.
- Somente Secretaria e Administrador da Igreja têm acesso à gestão de células, grupos e organograma da igreja, trajetória e usuários e à deliberação das multiplicações, em todas as células e grupos.
- O perfil Membro autoriza a área da própria pessoa, conforme `[Membro] Acesso à própria área`. Isoladamente, não concede as permissões da liderança nem da Secretaria.

#### Scenario: Permissões acumuladas
- **WHEN** uma pessoa com os perfis Líder e Secretaria consulta o detalhe de uma célula
- **THEN** o perfil Secretaria autoriza a consulta, independentemente da ordem dos perfis.

#### Scenario: Liderança sem permissão administrativa
- **WHEN** um líder ou auxiliar sem perfil Secretaria nem Administrador da Igreja tenta acessar a gestão de células, de grupos ou da trajetória
- **THEN** o sistema recusa o acesso.

#### Scenario: Secretaria sem perfil de liderança
- **WHEN** uma pessoa apenas com o perfil Secretaria tenta abrir a Central da célula pelo endereço
- **THEN** a Central não é exibida e ela é levada à gestão de células.

#### Scenario: Administrador da Igreja
- **WHEN** um Administrador da Igreja acessa as solicitações de multiplicação
- **THEN** ele pode aprová-las ou rejeitá-las.

#### Scenario: Secretaria na gestão de usuários
- **WHEN** uma pessoa apenas com o perfil Secretaria acessa a gestão de usuários
- **THEN** ela consulta as contas e pode cadastrar, atualizar, ativar, inativar e atribuir papéis.

#### Scenario: Liderança sem gestão de usuários
- **WHEN** um líder ou auxiliar sem perfil Secretaria nem Administrador da Igreja tenta acessar a gestão de usuários
- **THEN** o sistema recusa o acesso.

#### Scenario: Membro na própria área
- **WHEN** uma pessoa apenas com o perfil Membro acessa Início
- **THEN** o sistema autoriza a consulta da própria trajetória.

### Requirement: [Perfis] Tela inicial por perfil

O sistema MUST definir a tela inicial da sessão conforme os perfis da conta.

- Com perfil Líder ou Auxiliar, mesmo acumulado com outros, inicia na Central da célula.
- Sem esses perfis, Secretaria e Administrador da Igreja iniciam na gestão de células.
- Apenas com o perfil Membro, inclusive logo após criar a conta, a pessoa inicia em Início.

#### Scenario: Entrada da Secretaria
- **WHEN** uma pessoa apenas com o perfil Secretaria se autentica
- **THEN** ela acessa a gestão de células, sem passar por uma recusa de acesso.

#### Scenario: Entrada de membro
- **WHEN** uma pessoa apenas com o perfil Membro se autentica
- **THEN** ela inicia em Início e não vê a Central da célula.

#### Scenario: Líder que também é da Secretaria
- **WHEN** uma pessoa com os perfis Líder e Secretaria se autentica
- **THEN** ela inicia na Central da célula e também pode acessar a gestão de células.

#### Scenario: Líder que também é membro
- **WHEN** uma pessoa com os perfis Líder e Membro se autentica
- **THEN** ela inicia na Central da célula.

### Requirement: [Usuários] Cadastro de conta

Secretaria e Administrador da Igreja SHALL cadastrar conta ativa com credencial de entrada e ao menos um papel de `[Usuários] Atribuição de papéis`. O cadastro aplica `celulas: [Membros] Associação da conta ao cadastro`. O autocadastro público permanece e segue `[Conta] Identidade da conta`.

#### Scenario: Cadastro com papel Secretaria
- **WHEN** a Secretaria cadastra uma conta com o papel Secretaria
- **THEN** a conta nasce ativa com esse papel e o cadastro de pessoa é criado ou ligado conforme `celulas: [Membros] Associação da conta ao cadastro`.

#### Scenario: Cadastro sem papel
- **WHEN** a Secretaria tenta cadastrar uma conta sem papel
- **THEN** o sistema recusa o cadastro.

#### Scenario: Autocadastro continua
- **WHEN** uma pessoa cria a própria conta pelo cadastro público
- **THEN** a conta recebe o papel Membro, conforme `[Conta] Identidade da conta`.

#### Scenario: Associação ambígua no cadastro da Secretaria
- **GIVEN** um cadastro de pessoa já ligado a outra conta, com o mesmo e-mail informado
- **WHEN** a Secretaria tenta cadastrar a nova conta
- **THEN** o sistema recusa o cadastro e nenhuma conta nova permanece utilizável.
