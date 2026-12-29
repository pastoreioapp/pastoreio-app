import { PapelCelula } from "./papel-celula";

export interface VinculoCelulaResumo {
  celulaId: number;
  papel: PapelCelula | null;
  ativo: boolean;
}

/**
 * Vínculos elegíveis para Minha célula: membro ou auxiliar ativo;
 * líder também entra quando há outro vínculo de membro ou auxiliar.
 */
export function filtrarVinculosMinhaCelula(
  vinculos: readonly VinculoCelulaResumo[],
): VinculoCelulaResumo[] {
  const ativos = vinculos.filter((v) => v.ativo);
  const temMembroOuAuxiliar = ativos.some(
    (v) =>
      v.papel === PapelCelula.MEMBRO ||
      v.papel === PapelCelula.AUXILIAR_CELULA,
  );

  return ativos.filter((v) => {
    if (
      v.papel === PapelCelula.MEMBRO ||
      v.papel === PapelCelula.AUXILIAR_CELULA
    ) {
      return true;
    }
    if (v.papel === PapelCelula.LIDER_CELULA && temMembroOuAuxiliar) {
      return true;
    }
    return false;
  });
}

export function temVinculoMinhaCelula(
  vinculos: readonly VinculoCelulaResumo[],
): boolean {
  return filtrarVinculosMinhaCelula(vinculos).length > 0;
}