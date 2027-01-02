// Oráculo: celulas [Trajetória] Registro das conclusões.
import { describe, expect, it } from "vitest";
import { validarAlteracoesTrajetoria } from "@/modules/trajetoria/application/alteracoes-trajetoria";
import { ErroTrajetoria } from "@/modules/trajetoria/application/erro-trajetoria";

describe("validarAlteracoesTrajetoria", () => {
  it.each([undefined, null])("não altera conclusões quando o campo é %j", (valor) => {
    expect(validarAlteracoesTrajetoria(valor)).toBeUndefined();
  });

  it("devolve só marcados e desmarcados", () => {
    expect(
      validarAlteracoesTrajetoria({ marcados: [1, 2], desmarcados: [3], extra: true }),
    ).toEqual({ marcados: [1, 2], desmarcados: [3] });
  });

  it("aceita listas vazias", () => {
    expect(validarAlteracoesTrajetoria({ marcados: [], desmarcados: [] })).toEqual({
      marcados: [],
      desmarcados: [],
    });
  });

  it.each([
    ["formato antigo em lista", [1, 2, 3]],
    ["lista vazia antiga", []],
    ["texto", "1,2"],
    ["sem desmarcados", { marcados: [1] }],
    ["sem marcados", { desmarcados: [1] }],
    ["id em texto", { marcados: ["1"], desmarcados: [] }],
    ["id fracionado", { marcados: [], desmarcados: [1.5] }],
    ["id nulo", { marcados: [null], desmarcados: [] }],
    ["id NaN", { marcados: [Number.NaN], desmarcados: [] }],
  ])("recusa %s", (_caso, valor) => {
    expect(() => validarAlteracoesTrajetoria(valor)).toThrow(ErroTrajetoria);
    expect(() => validarAlteracoesTrajetoria(valor)).toThrow("Recarregue a página");
  });
});
