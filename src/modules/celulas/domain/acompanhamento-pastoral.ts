export enum TipoAcompanhamentoPastoral {
  VISITA = "Visita",
  LIGACAO = "Ligação",
  MENSAGEM = "Mensagem",
  ENCONTRO = "Encontro",
  ORACAO = "Oração",
  OUTRO = "Outro",
}

export const TIPOS_ACOMPANHAMENTO_PASTORAL = Object.values(
  TipoAcompanhamentoPastoral,
);

export const OBSERVACOES_ACOMPANHAMENTO_MAX = 2000;

export function isTipoAcompanhamentoPastoral(
  value: unknown,
): value is TipoAcompanhamentoPastoral {
  return (
    typeof value === "string" &&
    TIPOS_ACOMPANHAMENTO_PASTORAL.includes(value as TipoAcompanhamentoPastoral)
  );
}

export function parseTipoAcompanhamentoPastoral(
  value: unknown,
): TipoAcompanhamentoPastoral | null {
  if (typeof value !== "string") return null;
  const trimmed = value.trim();
  return isTipoAcompanhamentoPastoral(trimmed) ? trimmed : null;
}

export function rotuloTipoAcompanhamento(tipo: string | null | undefined): string {
  const parsed = parseTipoAcompanhamentoPastoral(tipo);
  if (parsed) return parsed;
  const livre = tipo?.trim();
  return livre ? livre : "Acompanhamento";
}

/** Extrai YYYY-MM-DD de data ou timestamp, sem depender de fuso. */
export function dataIsoAcompanhamento(valor: string): string {
  return valor.slice(0, 10);
}

export function isDataIsoValida(valor: string): boolean {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(valor)) return false;
  const [ano, mes, dia] = valor.split("-").map(Number);
  const data = new Date(Date.UTC(ano, mes - 1, dia));
  return (
    data.getUTCFullYear() === ano &&
    data.getUTCMonth() === mes - 1 &&
    data.getUTCDate() === dia
  );
}

export function hojeSaoPaulo(agora: Date = new Date()): string {
  return new Intl.DateTimeFormat("en-CA", {
    timeZone: "America/Sao_Paulo",
  }).format(agora);
}
