import {
  hojeSaoPaulo,
  isDataIsoValida,
  OBSERVACOES_ACOMPANHAMENTO_MAX,
  parseTipoAcompanhamentoPastoral,
} from "../domain/acompanhamento-pastoral";
import { PapelCelula } from "../domain/papel-celula";
import type { AcompanhamentoPastoralRepository } from "../infra/acompanhamento-pastoral.repository";
import type { MembrosCelulaRepository } from "../infra/membros-celula.repository";
import type {
  AcompanhamentoPastoralDto,
  CreateAcompanhamentoPastoralDto,
} from "./dtos";

type AcessoAcompanhamento = {
  permitirLider: boolean;
};

function exigirIdPositivo(valor: number, mensagem: string): number {
  if (!Number.isInteger(valor) || valor <= 0) {
    throw new Error(mensagem);
  }
  return valor;
}

export class AcompanhamentoPastoralService {
  constructor(
    private readonly repo: AcompanhamentoPastoralRepository,
    private readonly membrosCelulaRepo: MembrosCelulaRepository,
  ) {}

  async list(
    membroId: number,
    celulaId: number,
    acesso: AcessoAcompanhamento,
  ): Promise<AcompanhamentoPastoralDto[]> {
    await this.exigirPessoaDaCelula(membroId, celulaId, acesso);
    return this.repo.findByMembroId(membroId);
  }

  async create(
    dto: CreateAcompanhamentoPastoralDto,
    celulaId: number,
    acesso: AcessoAcompanhamento,
  ): Promise<AcompanhamentoPastoralDto> {
    const membroId = exigirIdPositivo(
      dto.membroId,
      "Pessoa inválida para o acompanhamento.",
    );
    exigirIdPositivo(celulaId, "Célula inválida para o acompanhamento.");

    await this.exigirPessoaDaCelula(membroId, celulaId, acesso);

    const data = dto.data?.trim() ?? "";
    if (!isDataIsoValida(data)) {
      throw new Error("Informe uma data válida para o acompanhamento.");
    }
    if (data > hojeSaoPaulo()) {
      throw new Error("A data do acompanhamento não pode ser futura.");
    }

    const tipo = parseTipoAcompanhamentoPastoral(dto.tipo);
    if (!tipo) {
      throw new Error("Informe o tipo do acompanhamento.");
    }

    const observacoesBrutas = dto.observacoes?.trim() ?? "";
    if (observacoesBrutas.length > OBSERVACOES_ACOMPANHAMENTO_MAX) {
      throw new Error(
        `As observações devem ter no máximo ${OBSERVACOES_ACOMPANHAMENTO_MAX} caracteres.`,
      );
    }

    return this.repo.create(membroId, {
      data: `${data}T12:00:00`,
      tipo,
      observacoes: observacoesBrutas.length > 0 ? observacoesBrutas : null,
    });
  }

  private async exigirPessoaDaCelula(
    membroId: number,
    celulaId: number,
    acesso: AcessoAcompanhamento,
  ): Promise<void> {
    exigirIdPositivo(membroId, "Pessoa inválida para o acompanhamento.");
    exigirIdPositivo(celulaId, "Célula inválida para o acompanhamento.");

    const vinculo = await this.membrosCelulaRepo.findVinculoAtivoNaCelula(
      celulaId,
      membroId,
    );

    if (!vinculo) {
      throw new Error("Esta pessoa não pertence à célula informada.");
    }

    if (
      !acesso.permitirLider &&
      vinculo.papelCelula === PapelCelula.LIDER_CELULA
    ) {
      throw new Error("A ficha de um líder não está disponível em Membros.");
    }
  }
}
