export interface CandidatoAssociacaoCadastro {
  id: number;
  userId: string | null;
}

export type DecisaoAssociacaoConta =
  | { tipo: "nada" }
  | { tipo: "criar" }
  | { tipo: "ligar"; membroId: number }
  | { tipo: "recusar" };

export function decidirAssociacaoContaCadastro(
  jaTemCadastroLigado: boolean,
  candidatos: readonly CandidatoAssociacaoCadastro[],
): DecisaoAssociacaoConta {
  if (jaTemCadastroLigado) {
    return { tipo: "nada" };
  }

  const semConta = candidatos.filter((c) => c.userId == null || c.userId === "");

  if (semConta.length === 0) {
    if (candidatos.length > 0) {
      return { tipo: "recusar" };
    }
    return { tipo: "criar" };
  }

  if (semConta.length === 1) {
    return { tipo: "ligar", membroId: semConta[0].id };
  }

  return { tipo: "recusar" };
}

export const MENSAGEM_RECUSA_ASSOCIACAO_AMBIGUA =
  "Não foi possível associar sua conta a um cadastro existente. Entre em contato com a secretaria para regularizar seus dados.";