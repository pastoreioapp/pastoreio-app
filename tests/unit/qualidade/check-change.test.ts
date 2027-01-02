import path from "node:path";
import { describe, expect, it } from "vitest";
import { verificarChange } from "../../support/scripts/qualidade/check-change.mjs";

const fixtures = path.resolve(
  __dirname,
  "../../support/scripts/qualidade/fixtures/check-change",
);

describe("check:change", () => {
  it("aceita registro aprovado", () => {
    expect(verificarChange(path.join(fixtures, "aprovado"))).toEqual([]);
  });

  it("recusa cenário pendente", () => {
    const erros = verificarChange(path.join(fixtures, "pendente"));
    expect(erros.some((erro) => erro.includes("pendente"))).toBe(true);
  });

  it("recusa cenário bloqueado", () => {
    const erros = verificarChange(path.join(fixtures, "bloqueado"));
    expect(erros.some((erro) => erro.includes("bloqueado"))).toBe(true);
  });

  it("recusa evidência ausente", () => {
    const erros = verificarChange(path.join(fixtures, "evidencia-ausente"));
    expect(erros.some((erro) => erro.includes("evidência"))).toBe(true);
  });
});
