import { afterEach, describe, expect, it } from "vitest";
import { MembroRepository } from "@/modules/secretaria/infra/membro.repository";
import {
  clienteComo,
  inserirCadastro,
  marcarCadastroExcluido,
} from "../../support/sessao";

const criados: number[] = [];

afterEach(async () => {
  if (criados.length === 0) return;
  const client = await clienteComo("secretaria");
  for (const id of criados.splice(0)) {
    await marcarCadastroExcluido(client, id);
  }
});

describe("MembroRepository.findConflitoContatoAtivo", () => {
  it("encontra cadastro ativo com o mesmo contato", async () => {
    const client = await clienteComo("secretaria");
    const repo = new MembroRepository(client);
    const email = `conflito.ativo.${Date.now()}@pastoreio.test`;
    const id = await inserirCadastro(client, {
      nome: "Cadastro Ativo Fixture",
      email,
    });
    criados.push(id);

    const conflito = await repo.findConflitoContatoAtivo(email, null);
    expect(conflito?.id).toBe(id);
  });

  it("ignora cadastro inativo e cadastro excluído", async () => {
    const client = await clienteComo("secretaria");
    const repo = new MembroRepository(client);
    const sufixo = Date.now();
    const emailInativo = `conflito.inativo.${sufixo}@pastoreio.test`;
    const emailExcluido = `conflito.excluido.${sufixo}@pastoreio.test`;

    const inativoId = await inserirCadastro(client, {
      nome: "Cadastro Inativo Fixture",
      email: emailInativo,
      ativo: false,
    });
    const excluidoId = await inserirCadastro(client, {
      nome: "Cadastro Excluido Fixture",
      email: emailExcluido,
      deletado: true,
    });
    criados.push(inativoId, excluidoId);

    expect(await repo.findConflitoContatoAtivo(emailInativo, null)).toBeNull();
    expect(await repo.findConflitoContatoAtivo(emailExcluido, null)).toBeNull();
  });
});
