# Arquitetura do Projeto (Next.js Full Stack + Clean Architecture)

Regras arquiteturais **obrigatórias**. Não são sugestões.

## Precedência e carregamento

1. Este arquivo vale em toda sessão: regras obrigatórias, limites de responsabilidade e o mapa abaixo.
2. `.cursor/rules/*.mdc` detalha só a camada dos arquivos em edição. Não duplica exemplos.
3. `docs/padroes/` guarda templates e trechos longos. Consulte sob demanda, só o arquivo da camada.

Em conflito, este arquivo prevalece. A regra da camada detalha, sem contradizer. Pergunte antes de violar qualquer regra daqui.

Nenhum agente precisa ler toda a documentação. Leia este arquivo e a regra da camada em que está trabalhando.

## Mapa das regras aplicáveis

| Contexto | Arquivos em edição | Regra da camada | Exemplos sob demanda |
|----------|--------------------|-----------------|----------------------|
| Domain | `src/modules/*/domain/**` | `.cursor/rules/domain.mdc` | `docs/padroes/domain.md` |
| Application | `src/modules/*/application/**` | `.cursor/rules/application.mdc` | `docs/padroes/application.md` |
| Infra | `src/modules/*/infra/**` | `.cursor/rules/infra.mdc` | `docs/padroes/infra.md` |
| Server Action / API | `src/app/actions/**`, `src/app/api/**` | `.cursor/rules/server-actions.mdc` | `docs/padroes/server-actions.md` |
| Hook, store, context | `src/ui/hooks/**`, `src/ui/stores/**`, `src/app/**/hooks/**` | `.cursor/rules/ui-hooks.mdc` | `docs/padroes/ui-hooks.md` |
| Página / layout | `src/app/**/page.tsx`, `src/app/**/layout.tsx` | `.cursor/rules/pages.mdc` | `docs/padroes/pages.md` |
| Página com UI própria | as mesmas páginas e layouts | também `.cursor/rules/design-system.mdc` | `docs/padroes/design-visual.md` |
| Componente visual | `src/ui/components/**`, `src/app/**/components/**` | `.cursor/rules/ui-components.mdc` e `design-system.mdc` | `docs/padroes/ui-components.md`, `docs/padroes/design-visual.md` |
| Tema | `src/ui/utils/theme.ts` | `.cursor/rules/design-system.mdc` | `docs/padroes/design-visual.md` |
| Migration | `migrations/**` | este arquivo, seção 6 | — |

## 1. Princípios

O domínio não conhece Next.js, React, Supabase ou qualquer framework. Se Next.js for removido, o domínio continua funcionando sem alterações.

- Next.js (`app/`) é adapter. React é apresentação. Supabase é infraestrutura.
- Nenhuma regra de negócio depende diretamente dessas tecnologias.
- Fluxo: `UI → Adapters (Server Actions / API) → Application → Infra e/ou Domain`. Infra pode depender de Domain. Dependências inversas são proibidas.
- Concessão: `application` pode depender de repositórios concretos de `infra` da mesma feature. O isolamento obrigatório continua sendo do `domain`.

## 2. Estrutura

```text
src/app/                 # routing, server actions, api, pages
src/ui/                  # components, hooks, contexts, stores
src/modules/<feature>/   # domain, application, infra
src/shared/supabase/     # clients usados por infra e app/
```

Cada feature organiza `domain`, `application` e `infra`. `domain` e `application` são testáveis sem framework. Fetch/HTTP não pertencem ao domínio nem à aplicação. React, Next.js, hooks e contexts não pertencem a `modules/*/domain` nem a `modules/*/application`.

## 3. Limites de responsabilidade

**Domain** (`modules/*/domain`): regras, invariantes e validações. Nunca acessa banco, DTOs de UI, HTTP ou infraestrutura.

**Application** (`modules/*/application`): orquestra o caso de uso, chama repositórios da própria feature e pode usar interfaces quando houver ganho real. Pode importar repositórios concretos de `infra/` da mesma feature. Nunca conhece React, Next.js, Supabase SDK, hooks, contexts ou fetch.

**Infra** (`modules/*/infra`): banco, integrações, repositórios concretos, mappers, payloads e row types. Pode implementar interfaces do domínio quando houver benefício claro. Extraia `Payload`/`Record`/`Row`/`Mapper` para arquivos dedicados quando o repository crescer (`usuario.types.ts`, `usuario.mapper.ts`).

**Hooks**: local principal `ui/hooks`. Hooks de uma única feature podem ficar co-localizados (`app/(private)/membros/hooks`). Chamam Server Actions ou APIs, gerenciam loading/error/success e adaptam dados para a UI. Não contêm regra de negócio, não criam entidades de domínio e não instanciam repositories ou services.

**Contexts** (`ui/contexts`): estado global de UI, sessão, tema, permissões.

**Stores** (`ui/stores`): estado compartilhado e cache de UI. Nunca substituem Use Cases.

**Server Actions** (`app/actions`): CRUD interno, forms e ações da UI. Sempre chamam um Use Case. Sem regra de negócio. Sem try/catch: o erro sobe pelo Next.js.

**API Routes** (`app/api/**/route.ts`): consumidores externos, contrato HTTP ou versionamento. Traduzem HTTP → DTO → Use Case → HTTP.

CRUD interno da UI usa Server Actions. CRUD exposto usa API Routes. Os dois podem reutilizar o mesmo Use Case.

**UI**: chama actions; não instancia repositories ou services. Imports de domain/application na UI são só de tipos (`import type`), salvo DTO já usado como tipo.

**Páginas**: adapters que compõem UI. Sem regra de negócio e sem instanciar service, repository ou client de infraestrutura.

## 4. Convenções

Arquivos: entidade `membro.ts` (kebab-case); tipos gerais de domain `types.ts`; service `membro.service.ts`; DTOs e mapper de application `dtos.ts` e `mapper.ts`; repository `membro.repository.ts`; tipos e mapper de infra `usuario.types.ts` e `mapper.ts` ou `membros-celula.mapper.ts`; actions `actions/<feature>/index.ts`; componente PascalCase `.tsx`; hook `use` + camelCase.

Tipos: entidade/DTO `interface` PascalCase; enum PascalCase; service `*Service`; repository `*Repository`; DTO com sufixo `Dto`; props React `type Props`.

Propriedades: domínio e DTOs em camelCase português (`criadoEm`, `celulaId`); banco em snake_case; rotas públicas em kebab-case português. Só mappers de `infra/` convertem snake_case ↔ camelCase.

Imports: relativos na mesma feature; `@/` entre módulos, shared e em Server Actions; `import type` quando for só tipo.

Exports: named exports. `export default` só onde o Next.js exige (`page.tsx`, `layout.tsx`).

Simplicidade para time misto. Interfaces só com benefício claro de desacoplamento. Reutilize Use Cases entre actions e API.

## 5. Erros

- Repository: destruture `{ data, error }`; se `error`, `throw new Error(error.message)`; não encontrado → mensagem descritiva em português; sem `console.error`.
- Service: pode lançar `new Error("Mensagem descritiva")`.
- Action: sem try/catch.
- Hook/UI: try/catch na action; `error instanceof Error ? error.message : "mensagem padrão"`; erro em estado local (`setErro`).

## 6. Supabase e migrations

- Server: `await createClient()` de `@/shared/supabase/server`. Browser: `createClient()` síncrono de `@/shared/supabase/client`. Nunca crie o client no escopo do módulo. Repository recebe `SupabaseClient` no constructor.
- Tabela como constante. `.maybeSingle()` se puder não existir; `.single()` se deve existir. Listagens com `.eq("deletado", false)`.
- Auth server-side: `supabase.auth.getUser()`, nunca `getSession()`. Auditoria (`criado_por`, `atualizado_por`): a action obtém `user.id` e passa ao service.
- `migrations/` só altera estrutura (`CREATE`, `ALTER`, `DROP`, índices, constraints, comentários). Sem `INSERT`/`UPDATE`/`DELETE`. Correção de dados é manual, após diagnóstico. Diagnóstico fica em arquivo separado, só com `SELECT`.

## 7. Fluxo ao implementar

1. Identifique a camada e se já existe módulo, service ou repository reutilizável.
2. Ordem: Domain → Application (Service + DTOs) → Infra → Adapter → UI.
3. Siga a regra da camada no mapa. Abra `docs/padroes/` só se precisar do template.
4. Antes de concluir: pasta correta; domain sem React/Next/Supabase; application sem React/Next/Supabase; action só instancia e chama service; UI sem repository/service; domínio em camelCase; named exports; `@/` no cross-module e `./` no local.
