// Oráculo: celulas [Trajetória] Registro das conclusões; secretaria [Trajetória] Exclusão de passo.
import { describe, expect, it } from "vitest";
import { carregarTrajetoriaAtiva } from "@/modules/trajetoria/application/carregar-trajetoria";
import type { TrajetoriaRepository } from "@/modules/trajetoria/infra/trajetoria.repository";
import { TrajetoriaRepositoryMemoria } from "../trajetoria-repository.fake";

function porta(repo: TrajetoriaRepositoryMemoria) {
  return repo as unknown as TrajetoriaRepository;
}

describe("carregarTrajetoriaAtiva", () => {
  it("devolve null sem trajetória ativa", async () => {
    const repo = new TrajetoriaRepositoryMemoria([]);
    repo.semTrajetoriaAtiva = true;

    await expect(carregarTrajetoriaAtiva(porta(repo))).resolves.toBeNull();
  });

  it("monta fases e passos sem fase, sem os excluídos", async () => {
    const repo = new TrajetoriaRepositoryMemoria([
      { id: 2, grupoId: 10 },
      { id: 1, grupoId: 10 },
      { id: 3, grupoId: 99 },
      { id: 4, grupoId: 10, deletado: true },
    ]);

    const trajetoria = await carregarTrajetoriaAtiva(porta(repo));

    expect(trajetoria?.estrutura.fases.map((f) => f.passos.map((p) => p.id))).toEqual([[1, 2]]);
    expect(trajetoria?.estrutura.semFase.map((p) => p.id)).toEqual([3]);
  });

  it("propaga a falha em vez de devolver trajetória vazia", async () => {
    const repo = new TrajetoriaRepositoryMemoria([{ id: 1, grupoId: 10 }]);
    repo.falharEm = "findPassos";

    await expect(carregarTrajetoriaAtiva(porta(repo))).rejects.toThrow("Falha simulada");
  });
});
