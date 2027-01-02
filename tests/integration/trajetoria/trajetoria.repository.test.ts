import { afterEach, describe, expect, it } from "vitest";
import { TrajetoriaService } from "@/modules/trajetoria/application/trajetoria.service";
import { TrajetoriaRepository } from "@/modules/trajetoria/infra/trajetoria.repository";
import { clienteComo, estadoLocal } from "../../support/sessao";

const DATA_ORIGINAL = "2020-01-15";

afterEach(async () => {
  const estado = estadoLocal();
  const client = await clienteComo("lider");
  const passos = Object.values(estado.trajetoria.passos);
  await client
    .from("membros_passos")
    .delete()
    .eq("membro_id", estado.contas.membro.membroId)
    .in("passo_id", passos);
});

describe("TrajetoriaRepository e conclusões", () => {
  it("preserva a data original e altera só os passos pedidos", async () => {
    const estado = estadoLocal();
    const client = await clienteComo("lider");
    const repo = new TrajetoriaRepository(client);
    const service = new TrajetoriaService(repo);
    const membroId = estado.contas.membro.membroId;
    const passoPreservado = estado.trajetoria.passos["Passo da fase"];
    const passoNovo = estado.trajetoria.passos["Passo seguinte da fase"];
    const passoIntocado = estado.trajetoria.passos["Passo sem fase"];

    await repo.insertPassosConcluidos(membroId, [passoPreservado]);

    const { error: erroData } = await client
      .from("membros_passos")
      .update({ data_conclusao: DATA_ORIGINAL })
      .eq("membro_id", membroId)
      .eq("passo_id", passoPreservado);
    if (erroData) throw new Error(erroData.message);

    await service.registrarAlteracoes(membroId, {
      marcados: [passoPreservado, passoNovo],
      desmarcados: [],
    });

    const depoisDaMarcacao = await repo.findPassosDoMembro(membroId);
    const preservado = depoisDaMarcacao.find(
      (passo) => passo.passoId === passoPreservado,
    );
    const novo = depoisDaMarcacao.find((passo) => passo.passoId === passoNovo);
    const intocado = depoisDaMarcacao.find(
      (passo) => passo.passoId === passoIntocado,
    );

    expect(preservado?.dataConclusao?.slice(0, 10)).toBe(DATA_ORIGINAL);
    expect(novo?.dataConclusao).toBeTruthy();
    expect(intocado).toBeUndefined();

    await service.registrarAlteracoes(membroId, {
      marcados: [],
      desmarcados: [passoNovo],
    });

    const depoisDaDesmarcacao = await repo.findPassosDoMembro(membroId);
    expect(
      depoisDaDesmarcacao.find((passo) => passo.passoId === passoPreservado)
        ?.dataConclusao?.slice(0, 10),
    ).toBe(DATA_ORIGINAL);
    expect(
      depoisDaDesmarcacao.find((passo) => passo.passoId === passoNovo),
    ).toBeUndefined();
  });
});
