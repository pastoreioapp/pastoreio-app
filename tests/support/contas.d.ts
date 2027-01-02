export const SENHA_FIXTURE: string;

export const CONTAS: {
  secretaria: ContaFixture;
  lider: ContaFixture;
  membro: ContaFixture;
};

export const LISTA_CONTAS: ContaFixture[];

export interface ContaFixture {
  chave: string;
  email: string;
  senha: string;
  nome: string;
  perfis: string[];
}
