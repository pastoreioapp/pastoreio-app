import {
  dataIsoAcompanhamento,
  rotuloTipoAcompanhamento,
} from "../domain/acompanhamento-pastoral";
import type { AcompanhamentoPastoralDto } from "../application/dtos";
import type {
  AcompanhamentoPastoralJoinRow,
  AcompanhamentoPastoralRow,
} from "./acompanhamento-pastoral.types";

export function extrairAcompanhamento(
  row: AcompanhamentoPastoralJoinRow,
): AcompanhamentoPastoralRow | null {
  const raw = row.acompanhamentos_pastorais;
  if (!raw) return null;
  return Array.isArray(raw) ? (raw[0] ?? null) : raw;
}

export function toAcompanhamentoPastoralDto(
  row: AcompanhamentoPastoralRow,
  membroId: number,
): AcompanhamentoPastoralDto {
  return {
    id: Number(row.id),
    membroId,
    data: dataIsoAcompanhamento(String(row.data)),
    tipo: row.tipo,
    tipoLabel: rotuloTipoAcompanhamento(row.tipo),
    observacoes: row.observacoes,
  };
}
