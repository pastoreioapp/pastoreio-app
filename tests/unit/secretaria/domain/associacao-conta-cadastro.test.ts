// Oráculo: celulas [Membros] Associação da conta ao cadastro.
import { describe, expect, it } from "vitest";
import { decidirAssociacaoContaCadastro } from "@/modules/secretaria/domain/associacao-conta-cadastro";

describe("decidirAssociacaoContaCadastro", () => {
  it("não faz nada quando a conta já tem cadastro ligado", () => {
    expect(
      decidirAssociacaoContaCadastro(true, [
        { id: 1, userId: null },
        { id: 2, userId: null },
      ]),
    ).toEqual({ tipo: "nada" });
  });

  it("cria quando não há candidato", () => {
    expect(decidirAssociacaoContaCadastro(false, [])).toEqual({ tipo: "criar" });
  });

  it.each([null, ""])("liga o único candidato sem conta (userId %j)", (userId) => {
    expect(decidirAssociacaoContaCadastro(false, [{ id: 7, userId }])).toEqual({
      tipo: "ligar",
      membroId: 7,
    });
  });

  it("recusa quando há vários candidatos sem conta", () => {
    expect(
      decidirAssociacaoContaCadastro(false, [
        { id: 1, userId: null },
        { id: 2, userId: null },
      ]),
    ).toEqual({ tipo: "recusar" });
  });

  it("recusa quando o candidato já tem outra conta", () => {
    expect(decidirAssociacaoContaCadastro(false, [{ id: 1, userId: "conta-outra" }])).toEqual({
      tipo: "recusar",
    });
  });

  // DIVERGÊNCIA spec x código: a spec recusa "mais de um cadastro compatível, ou
  // cadastro que já tenha outra conta"; o código descarta o que já tem conta e
  // liga o restante. Quando o produto for corrigido, trocar `it.fails` por `it`.
  it.fails("DIVERGÊNCIA: recusa um candidato sem conta junto de outro já com conta", () => {
    expect(
      decidirAssociacaoContaCadastro(false, [
        { id: 1, userId: null },
        { id: 2, userId: "conta-outra" },
      ]),
    ).toEqual({ tipo: "recusar" });
  });
});
