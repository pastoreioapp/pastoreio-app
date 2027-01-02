export function caminhoEstadoLocal(): string;

export function carregarEstadoLocal(): {
  projectId: string;
  url: string;
  anonKey: string;
  serviceRoleKey: string;
  contas: Record<
    string,
    { userId: string; membroId: number; email: string; perfis: string[] }
  >;
  celulas: { norte: number; sul: number };
  trajetoria: {
    trajetoriaId: number;
    faseId: number;
    passos: Record<string, number>;
  };
};

export function injetarAmbienteLocal(
  estado?: ReturnType<typeof carregarEstadoLocal>,
): ReturnType<typeof carregarEstadoLocal>;
