// Repositório em memória com dados fictícios, no lugar do banco.
import type { MembroPasso } from "@/modules/trajetoria/domain/trajetoria";

type Passo = { id: number; grupoId: number | null; deletado?: boolean };

export const HOJE_SIMULADO = "2000-06-15";

export class TrajetoriaRepositoryMemoria {
  readonly escritas: string[] = [];
  semTrajetoriaAtiva = false;
  falharEm: "findPassos" | "insertPassosConcluidos" | null = null;
  private readonly conclusoes: Map<number, string>;

  constructor(
    private readonly passos: Passo[],
    conclusoes: Record<number, string> = {},
  ) {
    this.conclusoes = new Map(
      Object.keys(conclusoes).map((id) => [Number(id), conclusoes[Number(id)]]),
    );
  }

  /** Conclusões do único membro simulado, por id de passo. */
  estado(): Record<number, string> {
    const estado: Record<number, string> = {};
    this.conclusoes.forEach((data, id) => {
      estado[id] = data;
    });
    return estado;
  }

  async findAtiva() {
    return this.semTrajetoriaAtiva ? null : { id: 1, nome: "Trajetória Sintética" };
  }

  async findFases() {
    return [{ id: 10, nome: "Fase Sintética", ordem: 1 }];
  }

  async findPassos() {
    if (this.falharEm === "findPassos") throw new Error("Falha simulada ao carregar.");
    return this.passos
      .filter((p) => !p.deletado)
      .map((p) => ({
        id: p.id,
        nome: `Passo ${p.id}`,
        ordem: p.id,
        grupoId: p.grupoId,
        cursoId: null,
      }));
  }

  async findPassosDoMembro(membroId: number): Promise<MembroPasso[]> {
    return Array.from(this.conclusoes.entries()).map(([passoId, dataConclusao]) => ({
      membroId,
      passoId,
      status: "Concluído",
      dataInicio: null,
      dataConclusao,
    })) as MembroPasso[];
  }

  /** Como o upsert real: reinserir um passo concluído trocaria a data. */
  async insertPassosConcluidos(_membroId: number, passoIds: number[]): Promise<void> {
    if (passoIds.length === 0) return;
    if (this.falharEm === "insertPassosConcluidos") throw new Error("Falha simulada ao gravar.");
    passoIds.forEach((id) => this.conclusoes.set(id, HOJE_SIMULADO));
    this.escritas.push(`inserir ${passoIds.join(",")}`);
  }

  async deletePassos(_membroId: number, passoIds: number[]): Promise<void> {
    if (passoIds.length === 0) return;
    passoIds.forEach((id) => this.conclusoes.delete(id));
    this.escritas.push(`apagar ${passoIds.join(",")}`);
  }
}
