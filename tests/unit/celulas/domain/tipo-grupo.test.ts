// Oráculo: secretaria [Grupos] Tipos e ordem dos grupos.
import { describe, expect, it } from "vitest";
import {
  isTipoGrupo,
  parseTipoGrupo,
  TIPO_GRUPO_SUPERIOR,
  TipoGrupo,
} from "@/modules/celulas/domain/tipo-grupo";

describe("parseTipoGrupo", () => {
  it.each([
    [" área ", TipoGrupo.AREA],
    ["Sede", TipoGrupo.SEDE],
    ["SETOR", TipoGrupo.SETOR],
  ])("normaliza %j", (entrada, esperado) => {
    expect(parseTipoGrupo(entrada)).toBe(esperado);
  });

  it.each(["", "Célula", "SETORES", 1, null, undefined, ["SETOR"]])(
    "recusa o formato inválido %j",
    (entrada) => {
      expect(parseTipoGrupo(entrada)).toBeNull();
      expect(isTipoGrupo(entrada)).toBe(false);
    },
  );
});

describe("TIPO_GRUPO_SUPERIOR", () => {
  it("segue a cadeia Setor, Área, Distrito, Campus, Rede, Sede", () => {
    const cadeia: TipoGrupo[] = [];
    let tipo: TipoGrupo | null = TipoGrupo.SETOR;
    while (tipo !== null) {
      cadeia.push(tipo);
      tipo = TIPO_GRUPO_SUPERIOR[tipo];
    }

    expect(cadeia).toEqual(["SETOR", "AREA", "DISTRITO", "CAMPUS", "REDE", "SEDE"]);
  });
});
