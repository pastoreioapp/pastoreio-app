// Repositório em memória com dados fictícios, no lugar do banco.
import { contatosCoincidem } from "@/modules/secretaria/domain/contato-cadastro";
import type { Membro } from "@/modules/secretaria/domain/membro";

export function membroFicticio(id: number, dados: Partial<Membro> = {}): Membro {
  return {
    id,
    userId: null,
    nome: `Pessoa Sintética ${id}`,
    email: null,
    telefone: null,
    dataNascimento: null,
    endereco: null,
    estadoCivil: null,
    conjuge: null,
    filhos: null,
    discipulador: null,
    discipulando: null,
    ministerio: null,
    avatarUrl: null,
    ativo: true,
    criadoEm: "2000-01-01T00:00:00.000Z",
    criadoPor: "conta-semente",
    atualizadoEm: null,
    atualizadoPor: null,
    deletado: false,
    ...dados,
  };
}

export class MembroRepositoryMemoria {
  readonly escritas: string[] = [];
  falharAoVincular = false;
  private readonly membros: Membro[];

  constructor(iniciais: Membro[] = []) {
    this.membros = iniciais.map((m) => ({ ...m }));
  }

  estado(): Membro[] {
    return this.membros.map((m) => ({ ...m }));
  }

  async findByUserId(userId: string): Promise<Membro | null> {
    return this.ativosNaoExcluidos(false).find((m) => m.userId === userId) ?? null;
  }

  async findById(id: number): Promise<Membro | null> {
    return this.ativosNaoExcluidos(false).find((m) => m.id === id) ?? null;
  }

  async findCompativeisAssociacao(email?: string | null, telefone?: string | null) {
    return this.ativosNaoExcluidos(true).filter((m) =>
      contatosCoincidem(email, telefone, m.email, m.telefone),
    );
  }

  async findConflitoContatoAtivo(
    email?: string | null,
    telefone?: string | null,
    ignorarMembroId?: number,
  ): Promise<Membro | null> {
    const compativeis = await this.findCompativeisAssociacao(email, telefone);
    return compativeis.find((m) => m.id !== ignorarMembroId) ?? null;
  }

  async vincularUserId(membroId: number, userId: string, atualizadoPor: string): Promise<void> {
    if (this.falharAoVincular) throw new Error("Falha simulada ao vincular.");
    const membro = this.membros.find((m) => m.id === membroId);
    if (!membro) throw new Error("Cadastro inexistente.");
    membro.userId = userId;
    membro.atualizadoPor = atualizadoPor;
    this.escritas.push(`vincular ${membroId}`);
  }

  async save(membro: Membro): Promise<Membro> {
    const salvo = { ...membro, id: this.membros.length + 1000 };
    this.membros.push(salvo);
    this.escritas.push(`criar ${salvo.id}`);
    return { ...salvo };
  }

  private ativosNaoExcluidos(somenteAtivos: boolean): Membro[] {
    return this.estado().filter((m) => !m.deletado && (!somenteAtivos || m.ativo));
  }
}
