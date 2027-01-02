// Oráculo: celulas [Membros] Associação da conta ao cadastro; [Membros] Cadastro de pessoa.
import { describe, expect, it } from "vitest";
import { AssociacaoContaMembroService } from "@/modules/secretaria/application/associacao-conta-membro.service";
import { MembroService } from "@/modules/secretaria/application/membro.service";
import { MENSAGEM_RECUSA_ASSOCIACAO_AMBIGUA } from "@/modules/secretaria/domain/associacao-conta-cadastro";
import type { Membro } from "@/modules/secretaria/domain/membro";
import type { MembroRepository } from "@/modules/secretaria/infra/membro.repository";
import { membroFicticio, MembroRepositoryMemoria } from "../membro-repository.fake";

function montar(iniciais: Membro[] = []) {
  const repo = new MembroRepositoryMemoria(iniciais);
  const porta = repo as unknown as MembroRepository;
  const service = new AssociacaoContaMembroService(porta, new MembroService(porta));
  return { repo, service };
}

describe("AssociacaoContaMembroService.associarOuCriarCadastro", () => {
  it("liga o único candidato com o mesmo e-mail, sem criar outro", async () => {
    const { repo, service } = montar([
      membroFicticio(1, { email: "pessoa@exemplo.test" }),
      membroFicticio(2, { email: "outra@exemplo.test" }),
    ]);

    const ligado = await service.associarOuCriarCadastro(
      { userId: "conta-nova", email: " Pessoa@Exemplo.TEST " },
      "conta-auditora",
    );

    expect(ligado).toMatchObject({ id: 1, userId: "conta-nova", atualizadoPor: "conta-auditora" });
    expect(repo.escritas).toEqual(["vincular 1"]);
    expect(repo.estado().map((m) => m.userId)).toEqual(["conta-nova", null]);
  });

  it("cria cadastro ativo e normalizado quando não há candidato", async () => {
    const { repo, service } = montar([membroFicticio(1, { email: "outra@exemplo.test" })]);

    const criado = await service.associarOuCriarCadastro(
      {
        userId: "conta-nova",
        nome: "  Pessoa Sintética  ",
        email: "Nova@Exemplo.TEST",
        telefone: "+55 (11) 90000-0001",
      },
      "conta-auditora",
    );

    expect(criado).toMatchObject({
      userId: "conta-nova",
      nome: "Pessoa Sintética",
      email: "nova@exemplo.test",
      telefone: "11900000001",
      ativo: true,
      criadoPor: "conta-auditora",
    });
    expect(repo.escritas).toEqual([`criar ${criado.id}`]);
    expect(repo.estado()).toHaveLength(2);
  });

  it.each([
    [
      "dois cadastros sem conta com o mesmo telefone",
      [
        membroFicticio(1, { telefone: "(11) 90000-0001" }),
        membroFicticio(2, { telefone: "5511900000001" }),
      ],
    ],
    [
      "cadastro compatível já com outra conta",
      [membroFicticio(1, { telefone: "11900000001", userId: "conta-outra" })],
    ],
  ])("recusa %s sem escrever nada", async (_caso, iniciais) => {
    const { repo, service } = montar(iniciais);

    await expect(
      service.associarOuCriarCadastro(
        { userId: "conta-nova", telefone: "11900000001" },
        "conta-auditora",
      ),
    ).rejects.toThrow(MENSAGEM_RECUSA_ASSOCIACAO_AMBIGUA);

    expect(repo.escritas).toEqual([]);
    expect(repo.estado()).toEqual(iniciais);
  });

  it("devolve o cadastro já ligado sem nova escrita", async () => {
    const iniciais = [
      membroFicticio(1, { userId: "conta-ligada" }),
      membroFicticio(2, { email: "pessoa@exemplo.test" }),
    ];
    const { repo, service } = montar(iniciais);

    const existente = await service.associarOuCriarCadastro(
      { userId: "conta-ligada", email: "pessoa@exemplo.test" },
      "conta-auditora",
    );

    expect(existente.id).toBe(1);
    expect(repo.escritas).toEqual([]);
    expect(repo.estado()).toEqual(iniciais);
  });

  it("mantém o candidato sem conta quando o vínculo falha", async () => {
    const iniciais = [membroFicticio(1, { email: "pessoa@exemplo.test" })];
    const { repo, service } = montar(iniciais);
    repo.falharAoVincular = true;

    await expect(
      service.associarOuCriarCadastro(
        { userId: "conta-nova", email: "pessoa@exemplo.test" },
        "conta-auditora",
      ),
    ).rejects.toThrow("Falha simulada ao vincular.");

    expect(repo.estado()).toEqual(iniciais);
  });
});

describe("AssociacaoContaMembroService.exigirContatoNaoDuplicado", () => {
  const iniciais = [membroFicticio(1, { telefone: "(11) 90000-0001" })];

  it("recusa telefone de outro cadastro ativo", async () => {
    const { service } = montar(iniciais);

    await expect(service.exigirContatoNaoDuplicado(null, "+55 11 90000-0001")).rejects.toThrow(
      "Já existe um cadastro ativo",
    );
  });

  it("ignora o próprio cadastro na edição", async () => {
    const { service } = montar(iniciais);

    await expect(
      service.exigirContatoNaoDuplicado(null, "11900000001", 1),
    ).resolves.toBeUndefined();
  });
});
