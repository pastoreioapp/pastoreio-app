export type AcompanhamentoPastoralRow = {
  id: number;
  data: string;
  tipo: string | null;
  observacoes: string | null;
};

export type AcompanhamentoPastoralJoinRow = {
  acompanhamentos_pastorais:
    | AcompanhamentoPastoralRow
    | AcompanhamentoPastoralRow[]
    | null;
};

export type AcompanhamentoPastoralPayload = {
  data: string;
  tipo: string;
  observacoes: string | null;
};
