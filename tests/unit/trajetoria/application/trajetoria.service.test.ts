// Oráculo: celulas [Trajetória] Registro das conclusões; secretaria [Trajetória] Exclusão de passo.
import { describe, expect, it } from "vitest";
import { TrajetoriaService } from "@/modules/trajetoria/application/trajetoria.service";
import type { TrajetoriaRepository } from "@/modules/trajetoria/infra/trajetoria.repository";
import { HOJE_SIMULADO, TrajetoriaRepositoryMemoria } from "../trajetoria-repository.fake";

const MEMBRO = 1;
const DATA_ANTIGA = "2000-01-10";

// 1 e 2 em fase, 3 sem fase, 4 excluído.
const PASSOS = [
  { id: 1, grupoId: 10 },
  { id: 2, grupoId: 10 },
  { id: 3, grupoId: null },
  { id: 4, grupoId: 10, deletado: true },
];

function montar(conclusoes: Record<number, string> = {}) {
  const repo = new TrajetoriaRepositoryMemoria(PASSOS, conclusoes);
  const service = new TrajetoriaService(repo as unknown as TrajetoriaRepository);
  return { repo, service };
}

describe("TrajetoriaService.registrarAlteracoes", () => {
  it("marca só os pedidos, com ou sem fase, uma vez cada", async () => {
    const { repo, service } = montar({ 1: DATA_ANTIGA });

    await service.registrarAlteracoes(MEMBRO, { marcados: [2, 3, 2], desmarcados: [] });

    expect(repo.estado()).toEqual({ 1: DATA_ANTIGA, 2: HOJE_SIMULADO, 3: HOJE_SIMULADO });
    expect(repo.escritas).toEqual(["inserir 2,3"]);
  });

  it("não reinsere passo já concluído e preserva a data", async () => {
    const { repo, service } = montar({ 1: DATA_ANTIGA });

    await service.registrarAlteracoes(MEMBRO, { marcados: [1], desmarcados: [] });

    expect(repo.estado()).toEqual({ 1: DATA_ANTIGA });
    expect(repo.escritas).toEqual([]);
  });

  it("desmarca só os pedidos e mantém as demais datas", async () => {
    const { repo, service } = montar({ 1: DATA_ANTIGA, 2: DATA_ANTIGA, 3: DATA_ANTIGA });

    await service.registrarAlteracoes(MEMBRO, { marcados: [], desmarcados: [2] });

    expect(repo.estado()).toEqual({ 1: DATA_ANTIGA, 3: DATA_ANTIGA });
    expect(repo.escritas).toEqual(["apagar 2"]);
  });

  it("não conclui passo excluído ou inexistente, mas grava os demais", async () => {
    const { repo, service } = montar();

    await service.registrarAlteracoes(MEMBRO, { marcados: [4, 999, 2], desmarcados: [] });

    expect(repo.estado()).toEqual({ 2: HOJE_SIMULADO });
    expect(repo.escritas).toEqual(["inserir 2"]);
  });

  it("conserva a conclusão de passo excluído pedido para desmarcar", async () => {
    const { repo, service } = montar({ 4: DATA_ANTIGA });

    await service.registrarAlteracoes(MEMBRO, { marcados: [], desmarcados: [4] });

    expect(repo.estado()).toEqual({ 4: DATA_ANTIGA });
    expect(repo.escritas).toEqual([]);
  });

  it("não escreve nada com as listas vazias", async () => {
    const { repo, service } = montar({ 1: DATA_ANTIGA });

    await service.registrarAlteracoes(MEMBRO, { marcados: [], desmarcados: [] });

    expect(repo.estado()).toEqual({ 1: DATA_ANTIGA });
    expect(repo.escritas).toEqual([]);
  });

  it("não escreve quando não há trajetória ativa", async () => {
    const { repo, service } = montar({ 1: DATA_ANTIGA });
    repo.semTrajetoriaAtiva = true;

    await service.registrarAlteracoes(MEMBRO, { marcados: [2], desmarcados: [1] });

    expect(repo.estado()).toEqual({ 1: DATA_ANTIGA });
    expect(repo.escritas).toEqual([]);
  });

  it.each(["findPassos", "insertPassosConcluidos"] as const)(
    "mantém as conclusões anteriores quando %s falha",
    async (operacao) => {
      const { repo, service } = montar({ 1: DATA_ANTIGA });
      repo.falharEm = operacao;

      await expect(
        service.registrarAlteracoes(MEMBRO, { marcados: [2], desmarcados: [1] }),
      ).rejects.toThrow("Falha simulada");

      expect(repo.estado()).toEqual({ 1: DATA_ANTIGA });
      expect(repo.escritas).toEqual([]);
    },
  );
});
