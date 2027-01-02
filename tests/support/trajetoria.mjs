/** Trajetória ativa fictícia: uma fase, passos na fase e um passo sem fase. */

export const TRAJETORIA = {
  nome: "Trajetoria Teste Local",
  descricao: "Trajetoria ficticia para o ambiente descartavel.",
  ativa: true,
  fase: {
    nome: "Fase Inicial Teste",
    ordem: 1,
  },
  passos: [
    { nome: "Passo da fase", ordem: 1, naFase: true },
    { nome: "Passo seguinte da fase", ordem: 2, naFase: true },
    { nome: "Passo sem fase", ordem: 3, naFase: false },
  ],
};
