// Oráculo: celulas [Membros] Associação da conta ao cadastro; [Membros] Cadastro de pessoa.
import { describe, expect, it } from "vitest";
import {
  contatosCoincidem,
  digitosTelefoneCadastro,
  normalizarEmailCadastro,
} from "@/modules/secretaria/domain/contato-cadastro";

describe("normalizarEmailCadastro", () => {
  it("remove espaços e ignora maiúsculas", () => {
    expect(normalizarEmailCadastro("  Pessoa.Um@Exemplo.TEST ")).toBe("pessoa.um@exemplo.test");
  });

  it.each([null, undefined, "", "   "])("trata %j como não informado", (valor) => {
    expect(normalizarEmailCadastro(valor)).toBeNull();
  });
});

describe("digitosTelefoneCadastro", () => {
  it.each([
    ["(11) 90000-0001", "11900000001"],
    ["+55 (11) 90000-0001", "11900000001"],
    ["5511900000001", "11900000001"],
    ["+55 11 3000-0001", "1130000001"],
  ])("compara %s só pelos dígitos, sem o DDI", (entrada, esperado) => {
    expect(digitosTelefoneCadastro(entrada)).toBe(esperado);
  });

  it.each([
    ["(55) 90000-0001", "55900000001"],
    ["(55) 3000-0001", "5530000001"],
  ])("não confunde o DDD 55 de %s com o DDI", (entrada, esperado) => {
    expect(digitosTelefoneCadastro(entrada)).toBe(esperado);
  });

  it.each([null, undefined, "", "sem número", "() -"])("trata %j como não informado", (valor) => {
    expect(digitosTelefoneCadastro(valor)).toBeNull();
  });
});

describe("contatosCoincidem", () => {
  it("coincide pelo e-mail, mesmo com telefones diferentes", () => {
    expect(
      contatosCoincidem("A@Exemplo.test", "11900000001", " a@exemplo.test ", "11900000002"),
    ).toBe(true);
  });

  it("coincide pelo telefone, mesmo com e-mails diferentes", () => {
    expect(
      contatosCoincidem("a@exemplo.test", "+55 (11) 90000-0001", "b@exemplo.test", "11900000001"),
    ).toBe(true);
  });

  it("não coincide quando os dois contatos diferem", () => {
    expect(
      contatosCoincidem("a@exemplo.test", "11900000001", "b@exemplo.test", "11900000002"),
    ).toBe(false);
  });

  it("não considera contatos ausentes como iguais", () => {
    expect(contatosCoincidem(null, null, null, null)).toBe(false);
    expect(contatosCoincidem("", " ", "  ", "-")).toBe(false);
    expect(contatosCoincidem("a@exemplo.test", null, null, "11900000001")).toBe(false);
  });
});
