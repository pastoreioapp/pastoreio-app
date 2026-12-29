import type { TrajetoriaService } from "@/modules/trajetoria/application/trajetoria.service";
import type { InscricaoRepository } from "../infra/inscricao.repository";
import type { TurmaRepository } from "../infra/turma.repository";
import type { CursoDoMembroDto, InscricaoCadastroDto } from "./dtos";
import { toCursoDoMembroDto } from "./mapper";
import { StatusTurma } from "../domain/status-turma";

export class InscricaoService {
  constructor(
    private readonly repo: InscricaoRepository,
    private readonly turmaRepo?: TurmaRepository,
    private readonly trajetoriaService?: TrajetoriaService,
  ) { }

  async listCursosDoMembro(membroId: number): Promise<CursoDoMembroDto[]> {
    const rows = await this.repo.findCursosDoMembro(membroId);
    return rows.map(toCursoDoMembroDto);
  }

  async createFromCadastro(
    membroId: number,
    cursos: InscricaoCadastroDto[],
    criadoPor: string,
  ): Promise<void> {
    const selecionados = cursos.filter(
      (curso) =>
        curso.turmaId &&
        curso.status &&
        curso.status !== StatusTurma.NAO_INICIADO,
    );

    if (selecionados.length === 0) return;

    const agora = new Date().toISOString();
    const payloads = selecionados.map((curso) => ({
      turma_id: curso.turmaId,
      participante_id: membroId,
      data_inscricao: agora,
      status: curso.status,
      data_conclusao:
        curso.status === StatusTurma.CONCLUIDO
          ? (curso.dataConclusao ?? null)
          : null,
      criado_em: agora,
      criado_por: criadoPor,
      deletado: false,
    }));

    await this.repo.insertMany(payloads);
  }

  async syncFromCadastro(
    membroId: number,
    cursos: InscricaoCadastroDto[],
    atualizadoPor: string,
  ): Promise<void> {
    const existentes = await this.listCursosDoMembro(membroId);
    const porTurma = new Map(
      existentes.map((curso) => [curso.turmaId, curso]),
    );
    const agora = new Date().toISOString();

    const paraInserir: InscricaoCadastroDto[] = [];

    for (const curso of cursos) {
      if (!curso.turmaId || !curso.status) continue;

      const existente = porTurma.get(curso.turmaId);

      if (curso.status === StatusTurma.NAO_INICIADO) {
        if (existente) {
          await this.repo.softDelete(existente.inscricaoId, atualizadoPor);
        }
        continue;
      }

      if (!existente) {
        paraInserir.push(curso);
        continue;
      }

      const dataConclusao =
        curso.status === StatusTurma.CONCLUIDO
          ? (curso.dataConclusao ?? existente.dataConclusao)
          : null;

      if (
        existente.status !== curso.status ||
        existente.dataConclusao !== dataConclusao
      ) {
        await this.repo.update(existente.inscricaoId, {
          status: curso.status,
          data_conclusao: dataConclusao,
          atualizado_em: agora,
          atualizado_por: atualizadoPor,
        });

        if (
          curso.status === StatusTurma.CONCLUIDO &&
          dataConclusao &&
          this.turmaRepo &&
          this.trajetoriaService
        ) {
          const cursoId = await this.turmaRepo.findCursoIdDaTurma(curso.turmaId);
          if (cursoId != null) {
            await this.trajetoriaService.concluirPassosPorCurso(
              membroId,
              cursoId,
              dataConclusao,
            );
          }
        }
      }
    }

    await this.createFromCadastro(membroId, paraInserir, atualizadoPor);
  }

  async autoinscrever(
    membroId: number,
    turmaId: number,
    criadoPor: string,
  ): Promise<void> {
    const atuais = await this.listCursosDoMembro(membroId);
    if (atuais.some((c) => c.turmaId === turmaId)) {
      throw new Error("Você já está inscrito nesta turma.");
    }

    const agora = new Date().toISOString();
    await this.repo.insertMany([
      {
        turma_id: turmaId,
        participante_id: membroId,
        data_inscricao: agora,
        status: StatusTurma.EM_ANDAMENTO,
        data_conclusao: null,
        criado_em: agora,
        criado_por: criadoPor,
        deletado: false,
      },
    ]);
  }

  async retirarInscricao(
    membroId: number,
    inscricaoId: number,
    atualizadoPor: string,
  ): Promise<void> {
    const atuais = await this.listCursosDoMembro(membroId);
    const inscricao = atuais.find((c) => c.inscricaoId === inscricaoId);
    if (!inscricao) {
      throw new Error("Inscrição não encontrada.");
    }
    if (
      inscricao.status !== StatusTurma.NAO_INICIADO &&
      inscricao.status !== StatusTurma.EM_ANDAMENTO
    ) {
      throw new Error("Só é possível retirar inscrições não concluídas.");
    }
    await this.repo.softDelete(inscricaoId, atualizadoPor);
  }
}
