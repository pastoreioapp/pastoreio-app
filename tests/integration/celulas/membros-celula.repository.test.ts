import { afterEach, describe, expect, it } from "vitest";
import { PapelCelula } from "@/modules/celulas/domain/papel-celula";
import { MembrosCelulaRepository } from "@/modules/celulas/infra/membros-celula.repository";
import {
  clienteComo,
  estadoLocal,
  inserirCadastro,
  marcarCadastroExcluido,
} from "../../support/sessao";

let membroId: number | null = null;

afterEach(async () => {
  if (membroId == null) return;
  const client = await clienteComo("secretaria");
  await client
    .from("membros_celula")
    .update({
      deletado: true,
      data_saida: new Date().toISOString().slice(0, 10),
      atualizado_em: new Date().toISOString(),
      atualizado_por: "fixture-teste",
    })
    .eq("membro_id", membroId);
  await marcarCadastroExcluido(client, membroId);
  membroId = null;
});

describe("vínculos incompatíveis concorrentes", () => {
  it("aceita um único vínculo ativo de membro e deixa estado final válido", async () => {
    const estado = estadoLocal();
    const clientA = await clienteComo("secretaria");
    const clientB = await clienteComo("secretaria");
    membroId = await inserirCadastro(clientA, {
      nome: "Cadastro Concorrencia Fixture",
      email: `concorrencia.${Date.now()}@pastoreio.test`,
    });

    const repoA = new MembrosCelulaRepository(clientA);
    const repoB = new MembrosCelulaRepository(clientB);

    const resultados = await Promise.allSettled([
      repoA.vincular(
        estado.celulas.norte,
        membroId,
        PapelCelula.MEMBRO,
        "fixture-teste",
      ),
      repoB.vincular(
        estado.celulas.sul,
        membroId,
        PapelCelula.MEMBRO,
        "fixture-teste",
      ),
    ]);

    const sucessos = resultados.filter((item) => item.status === "fulfilled");
    const falhas = resultados.filter((item) => item.status === "rejected");
    expect(sucessos).toHaveLength(1);
    expect(falhas).toHaveLength(1);

    const { data, error } = await clientA
      .from("membros_celula")
      .select("celula_id, papel_celula, data_saida, deletado")
      .eq("membro_id", membroId)
      .eq("deletado", false)
      .is("data_saida", null);

    if (error) throw new Error(error.message);
    expect(data).toHaveLength(1);
    expect(data?.[0]?.papel_celula).toBe(PapelCelula.MEMBRO);
    expect([estado.celulas.norte, estado.celulas.sul]).toContain(
      Number(data?.[0]?.celula_id),
    );
  });
});
