---
name: create-openspec-pr
description: Create a concise, technically grounded Pull Request description from the current implementation.
---

# Create OpenSpec PR

## Goal

Turn the completed implementation into a clear PR that helps reviewers quickly
understand **what changed, why, and what may be affected**. Base every claim on
the current Git diff, relevant code, and evidence already available from the
implementation.

## Efficient workflow

1. **Reuse context first.** Use the current conversation, OpenSpec change, and
   validation results already produced. Do not re-read artifacts or repeat checks
   whose relevant content/results are already available.
2. **Establish scope.** Check the current branch, working-tree status, base branch,
   and PR template/conventions if present. Review the branch diff against its base,
   including renames and deletions. Separate this change from unrelated local work.
3. **Understand only what matters.** Use the diff to identify changed areas. Read
   surrounding code or trace dependencies only where needed to explain behavior,
   contracts, architecture, or impact. Do not explore unrelated modules or read
   broad documentation speculatively.
4. **Assess proportionally.** Describe direct changes and likely affected
   components, consumers, integrations, data, or operations. Investigate security
   surfaces only when relevant (for example, authentication, authorization,
   tenant isolation, input validation, sensitive data, secrets, or dependencies).
   Increase depth for high-risk changes; keep routine changes brief.
5. **Report validation accurately.** Reuse checks already run. Do not rerun full
   test/build/lint suites by default. Run a focused check only when it is necessary
   to resolve a material uncertainty and is reasonably scoped. Distinguish passed,
   failed, skipped, and not run; never imply a check was executed when it was not.
6. **Prepare the PR.** Follow the repository's PR template when available.
   Otherwise use the structure below, omitting sections that add no useful
   information. Write in the repository's usual language; default to Brazilian
   Portuguese when unclear.
7. **Create or update it.** The active request to open a PR authorizes the PR
   workflow, but not staging or committing files. Use the repository's available
   authenticated provider CLI/integration. Check for an existing PR before
   creating one; update it instead of duplicating it.

## PR description

Keep it direct, didactic, and specific. Explain observable behavior and technical
consequences, not a chronological account of the coding process.

```markdown
## Contexto
[Problema e objetivo da mudança.]

## O que foi desenvolvido
- [Principais comportamentos e alterações.]

## Impacto arquitetural e blast radius
[Componentes/camadas alterados e dependências ou consumidores potencialmente afetados.]
[Use uma tabela compacta por área/arquivos; inclua caminhos dos arquivos mais relevantes.]
[Inclua um Mermaid flowchart pequeno somente se esclarecer o fluxo ou as relações; caso contrário, não use diagrama.]

## Segurança
[Impactos concretos nos controles relevantes. Se nada direto foi identificado no escopo analisado, diga isso sem afirmar risco zero.]

## Validação
- [Teste/comando executado]: [resultado real.]

## Pontos de atenção
[Riscos, compatibilidade, migração ou rollout; omita se não houver.]
```

## Quality rules

- Group files by responsibility; do not dump the full file list or create one
  diagram node per file. Show only relationships supported by code or docs.
- Separate confirmed impact from plausible downstream impact. Do not imply every
  consumer was exhaustively checked.
- Include architecture and security details only when they help reviewers assess
  the change. Never invent benefits, test results, issue IDs, or guarantees.
- Prefer the existing PR template and conventions over the suggested structure.
- Do not claim "no security impact" or "fully secure"; state only what was reviewed.

## Safety and PR operations

- Never stage, commit, amend, reset, rebase, discard, or force-push changes.
- Never include unrelated local changes. Uncommitted/untracked files are not part
  of the remote PR; if required changes are uncommitted, prepare the description
  and report that the PR cannot yet represent the full implementation.
- Push only committed changes on the current feature branch when PR creation was
  explicitly requested. Never push to the default/protected branch or force-push.
  Stop if the target remote/base or consequences are ambiguous.
- Do not create duplicate PRs. Verify creation/update with the provider and report
  the URL only after confirmation.
- If the CLI/integration, authentication, or branch state prevents creation,
  return the complete title and description, plus the specific blocker. Do not
  claim that a PR was opened.

## Final response

Report the PR title, whether it was created, updated, or only prepared, the
verified URL (if any), and relevant validation results or blockers. If the PR was
created/updated, do not paste its entire body again. If it could not be opened,
provide the complete Markdown description for copying.
