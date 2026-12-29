import { filtrarVinculosMinhaCelula } from "../domain/minha-celula";
import type { CelulaRepository } from "../infra/celula.repository";
import type { MembrosCelulaRepository } from "../infra/membros-celula.repository";
import type { TrajetoriaService } from "@/modules/trajetoria/application/trajetoria.service";
import type { TrajetoriaDoMembroDto } from "@/modules/trajetoria/application/dtos";
import type { FrequenciaMembroService } from "@/modules/frequencias/application/frequencia-membro.service";
import type { FrequenciaDoMembroDto } from "@/modules/frequencias/application/dtos";
import type { InscricaoService } from "@/modules/cursos/application/inscricao.service";
import type { TurmaService } from "@/modules/cursos/application/turma.service";
import type { CursoDoMembroDto, TurmaParaCadastroDto } from "@/modules/cursos/application/dtos";

export interface CelulaMinhaCelulaDto {
  celulaId: number;
  nome: string;
  categoria: string | null;
  dia: string | null;
  horario: string | null;
  local: string | null;
  lideres: string[];
}

export interface CursosMembroDto {
  inscricoes: CursoDoMembroDto[];
  catalogo: TurmaParaCadastroDto[];
}

export class AreaMembroService {
  constructor(
    private readonly membrosCelulaRepo: MembrosCelulaRepository,
    private readonly celulaRepo: CelulaRepository,
    private readonly trajetoriaService: TrajetoriaService,
    private readonly frequenciaService: FrequenciaMembroService,
    private readonly inscricaoService: InscricaoService,
    private readonly turmaService: TurmaService,
  ) {}

  async getTrajetoria(membroId: number): Promise<TrajetoriaDoMembroDto | null> {
    return this.trajetoriaService.getTrajetoriaDoMembro(membroId);
  }

  async getAgenda(membroId: number): Promise<FrequenciaDoMembroDto[]> {
    return this.frequenciaService.listFrequenciasDoMembro(membroId);
  }

  async getCursos(membroId: number): Promise<CursosMembroDto> {
    const [inscricoes, catalogo] = await Promise.all([
      this.inscricaoService.listCursosDoMembro(membroId),
      this.turmaService.listAtivosParaCadastro(),
    ]);
    return { inscricoes, catalogo };
  }

  async getMinhaCelula(membroId: number): Promise<CelulaMinhaCelulaDto[]> {
    const vinculos = await this.membrosCelulaRepo.findVinculosAtivosByMembroId(
      membroId,
    );
    const elegiveis = filtrarVinculosMinhaCelula(
      vinculos.map((v) => ({
        celulaId: v.celulaId,
        papel: v.papelCelula,
        ativo: true,
      })),
    );

    if (elegiveis.length === 0) {
      return [];
    }

    const ids = Array.from(new Set(elegiveis.map((e) => e.celulaId)));
    const resultado: CelulaMinhaCelulaDto[] = [];

    for (const celulaId of ids) {
      const detalhe = await this.celulaRepo.findById(celulaId);
      resultado.push({
        celulaId,
        nome: detalhe.nome,
        categoria: detalhe.categoria ?? null,
        dia: detalhe.diaSemana ?? null,
        horario: detalhe.horario ?? null,
        local: detalhe.local ?? null,
        lideres: detalhe.lideres
          .map((l) => l.nome)
          .filter((nome): nome is string => Boolean(nome)),
      });
    }

    return resultado;
  }

  temMinhaCelula(membroId: number): Promise<boolean> {
    return this.getMinhaCelula(membroId).then((c) => c.length > 0);
  }
}