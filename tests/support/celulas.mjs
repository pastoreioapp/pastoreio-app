/** Duas células fictícias. Status ATIVA combina com ativa = true. */

export const CELULAS = {
  norte: {
    chave: "norte",
    nome: "Celula Teste Norte",
    diaSemana: "Quarta",
    horario: "20:00:00",
    local: "Sala Norte Fixture",
    categoria: "Jovens",
    ativa: true,
    status: "ATIVA",
  },
  sul: {
    chave: "sul",
    nome: "Celula Teste Sul",
    diaSemana: "Quinta",
    horario: "19:30:00",
    local: "Sala Sul Fixture",
    categoria: "Adultos",
    ativa: true,
    status: "ATIVA",
  },
};

export const VINCULOS = {
  liderNorte: {
    conta: "lider",
    celula: "norte",
    papel: "LIDER_CELULA",
  },
  membroNorte: {
    conta: "membro",
    celula: "norte",
    papel: "MEMBRO",
  },
};
