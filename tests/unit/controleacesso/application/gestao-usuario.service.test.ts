// Oráculo: controle-de-acesso [Usuários] Cadastro de conta.
import { describe, expect, it } from "vitest";
import type { CreateContaUsuarioDto } from "@/modules/controleacesso/application/dtos";
import { GestaoUsuarioService } from "@/modules/controleacesso/application/gestao-usuario.service";
import type { AcessoConta, ContaAuth } from "@/modules/controleacesso/domain/conta-usuario";
import type { ContaAuthRepository } from "@/modules/controleacesso/infra/conta-auth.repository";
import type { NovaContaAuth } from "@/modules/controleacesso/infra/conta-auth.types";
import type { UserProfileRepository } from "@/modules/controleacesso/infra/user-profile.repository";
import { AssociacaoContaMembroService } from "@/modules/secretaria/application/associacao-conta-membro.service";
import { MembroService } from "@/modules/secretaria/application/membro.service";
import { MENSAGEM_RECUSA_ASSOCIACAO_AMBIGUA } from "@/modules/secretaria/domain/associacao-conta-cadastro";
import type { Membro } from "@/modules/secretaria/domain/membro";
import type { MembroRepository } from "@/modules/secretaria/infra/membro.repository";
import {
  membroFicticio,
  MembroRepositoryMemoria,
} from "../../secretaria/membro-repository.fake";

const SOLICITANTE = "conta-secretaria";
const CONTA_NOVA = "conta-nova";

type Opcoes = {
  membros?: Membro[];
  solicitanteAtivo?: boolean;
  falharAcesso?: boolean;
  falharExclusao?: boolean;
};

function montar(opcoes: Opcoes = {}) {
  const contas: ContaAuth[] = [];
  const acessos: AcessoConta[] = [
    { userId: SOLICITANTE, perfis: ["SECRETARIA"], ativo: opcoes.solicitanteAtivo ?? true },
  ];
  const escritas: string[] = [];

  const contaAuth = {
    create: async (dados: NovaContaAuth): Promise<ContaAuth> => {
      const conta = {
        id: CONTA_NOVA,
        nome: dados.nome ?? "",
        email: dados.email ?? "",
        telefone: dados.telefone ?? "",
      };
      contas.push(conta);
      escritas.push("criar conta");
      return conta;
    },
    delete: async (id: string): Promise<void> => {
      if (opcoes.falharExclusao) throw new Error("Falha simulada ao apagar.");
      contas.splice(contas.findIndex((c) => c.id === id), 1);
      escritas.push("apagar conta");
    },
  };
  const perfis = {
    findAcesso: async (userId: string) => acessos.find((a) => a.userId === userId) ?? null,
    createAcesso: async (userId: string, papeis: string[]): Promise<void> => {
      if (opcoes.falharAcesso) throw new Error("Falha simulada ao gravar o acesso.");
      acessos.push({ userId, perfis: papeis, ativo: true });
      escritas.push("criar acesso");
    },
  };

  const membroRepo = new MembroRepositoryMemoria(opcoes.membros);
  const porta = membroRepo as unknown as MembroRepository;
  const service = new GestaoUsuarioService(
    contaAuth as unknown as ContaAuthRepository,
    perfis as unknown as UserProfileRepository,
    new AssociacaoContaMembroService(porta, new MembroService(porta)),
  );

  return { service, contas, acessos, escritas, membroRepo };
}

function pedido(dados: Partial<CreateContaUsuarioDto> = {}): CreateContaUsuarioDto {
  return {
    nome: "Pessoa Sintética",
    email: "nova@exemplo.test",
    senha: "senha-ficticia",
    papeis: ["SECRETARIA"],
    ...dados,
  };
}

describe("GestaoUsuarioService.create: recusas sem escrita", () => {
  it.each([
    ["sem papel", { papeis: [] }, "Informe ao menos um papel"],
    ["com papel administrativo", { papeis: ["ADMINISTRADOR_IGREJA"] }, "não podem ser atribuídos"],
    ["sem e-mail e telefone", { email: "  ", telefone: "" }, "Informe um e-mail ou telefone"],
    ["com senha curta", { senha: "12345" }, "pelo menos 6 caracteres"],
    ["com e-mail inválido", { email: "sem-arroba" }, "e-mail válido"],
    ["com telefone inválido", { telefone: "123" }, "telefone válido"],
  ])("recusa o cadastro %s", async (_caso, dados, mensagem) => {
    const { service, escritas, membroRepo } = montar();

    await expect(service.create(pedido(dados), SOLICITANTE)).rejects.toThrow(mensagem);

    expect(escritas).toEqual([]);
    expect(membroRepo.escritas).toEqual([]);
  });

  it("recusa solicitante inativo", async () => {
    const { service, escritas, membroRepo } = montar({ solicitanteAtivo: false });

    await expect(service.create(pedido(), SOLICITANTE)).rejects.toThrow("Sua conta está inativa.");

    expect(escritas).toEqual([]);
    expect(membroRepo.escritas).toEqual([]);
  });
});

describe("GestaoUsuarioService.create: sucesso", () => {
  it("cria conta ativa, acesso e cadastro ligado", async () => {
    const { service, contas, acessos, membroRepo } = montar();

    const dto = await service.create(
      pedido({ email: " Nova@Exemplo.TEST ", telefone: "(11) 90000-0001" }),
      SOLICITANTE,
    );

    expect(dto).toMatchObject({
      id: CONTA_NOVA,
      email: "nova@exemplo.test",
      perfis: ["SECRETARIA"],
      ativo: true,
      propriaConta: false,
    });
    expect(contas.map((c) => c.telefone)).toEqual(["+5511900000001"]);
    expect(acessos).toContainEqual({ userId: CONTA_NOVA, perfis: ["SECRETARIA"], ativo: true });
    expect(membroRepo.estado()).toEqual([
      expect.objectContaining({
        userId: CONTA_NOVA,
        email: "nova@exemplo.test",
        telefone: "11900000001",
        criadoPor: SOLICITANTE,
      }),
    ]);
  });

  it("liga o cadastro que já existia, usando só o telefone", async () => {
    const { service, membroRepo } = montar({
      membros: [membroFicticio(1, { telefone: "11900000001" })],
    });

    await service.create(pedido({ email: undefined, telefone: "11 90000-0001" }), SOLICITANTE);

    expect(membroRepo.escritas).toEqual(["vincular 1"]);
    expect(membroRepo.estado().map((m) => m.userId)).toEqual([CONTA_NOVA]);
  });
});

describe("GestaoUsuarioService.create: compensação", () => {
  it("apaga a conta criada quando a associação é ambígua", async () => {
    const iniciais = [
      membroFicticio(1, { email: "nova@exemplo.test", userId: "conta-outra" }),
    ];
    const { service, contas, escritas, membroRepo } = montar({ membros: iniciais });

    await expect(service.create(pedido(), SOLICITANTE)).rejects.toThrow(
      MENSAGEM_RECUSA_ASSOCIACAO_AMBIGUA,
    );

    expect(contas).toEqual([]);
    expect(escritas).toEqual(["criar conta", "criar acesso", "apagar conta"]);
    expect(membroRepo.estado()).toEqual(iniciais);
  });

  it("apaga a conta criada quando a gravação do vínculo falha", async () => {
    const iniciais = [membroFicticio(1, { email: "nova@exemplo.test" })];
    const { service, contas, membroRepo } = montar({ membros: iniciais });
    membroRepo.falharAoVincular = true;

    await expect(service.create(pedido(), SOLICITANTE)).rejects.toThrow(
      "Falha simulada ao vincular.",
    );

    expect(contas).toEqual([]);
    expect(membroRepo.estado()).toEqual(iniciais);
  });

  it("apaga a conta e não mexe em cadastros quando o acesso falha", async () => {
    const { service, contas, membroRepo } = montar({ falharAcesso: true });

    await expect(service.create(pedido(), SOLICITANTE)).rejects.toThrow(
      "Falha simulada ao gravar o acesso.",
    );

    expect(contas).toEqual([]);
    expect(membroRepo.escritas).toEqual([]);
  });

  it("avisa que ficou incompleto quando não consegue apagar a conta", async () => {
    const { service, contas, membroRepo } = montar({
      membros: [membroFicticio(1, { email: "nova@exemplo.test", userId: "conta-outra" })],
      falharExclusao: true,
    });

    await expect(service.create(pedido(), SOLICITANTE)).rejects.toThrow(
      "A operação ficou incompleta",
    );

    // Estado residual, não desejado: a conta sobra porque a exclusão falhou. O
    // cenário "nenhuma conta nova permanece utilizável" não é garantido aqui.
    expect(contas.map((c) => c.id)).toEqual([CONTA_NOVA]);
    expect(membroRepo.escritas).toEqual([]);
  });
});
