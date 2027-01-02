/** Contas fictícias do ambiente local. Sem dados pessoais reais. */

export const SENHA_FIXTURE = "Fixture-Local-Teste-1";

export const CONTAS = {
  secretaria: {
    chave: "secretaria",
    email: "secretaria.teste@pastoreio.test",
    senha: SENHA_FIXTURE,
    nome: "Secretaria Teste",
    perfis: ["SECRETARIA"],
  },
  lider: {
    chave: "lider",
    email: "lider.teste@pastoreio.test",
    senha: SENHA_FIXTURE,
    nome: "Lider Teste",
    perfis: ["LIDER_CELULA"],
  },
  membro: {
    chave: "membro",
    email: "membro.teste@pastoreio.test",
    senha: SENHA_FIXTURE,
    nome: "Membro Teste",
    perfis: ["MEMBRO"],
  },
};

export const LISTA_CONTAS = [CONTAS.secretaria, CONTAS.lider, CONTAS.membro];
