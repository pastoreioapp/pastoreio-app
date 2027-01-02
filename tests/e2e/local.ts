import { readFileSync } from "node:fs";
import path from "node:path";
import { createClient, type SupabaseClient } from "@supabase/supabase-js";

export const CONTAS = {
  secretaria: {
    email: "secretaria.teste@pastoreio.test",
    senha: "Fixture-Local-Teste-1",
  },
  lider: {
    email: "lider.teste@pastoreio.test",
    senha: "Fixture-Local-Teste-1",
  },
  membro: {
    email: "membro.teste@pastoreio.test",
    senha: "Fixture-Local-Teste-1",
  },
} as const;

export type ChaveConta = keyof typeof CONTAS;

type EstadoLocal = {
  url: string;
  anonKey: string;
  contas: Record<string, { membroId: number }>;
  trajetoria: { trajetoriaId: number };
};

export function estadoLocal(): EstadoLocal {
  const arquivo = path.resolve(__dirname, "../support/.estado-local.json");
  return JSON.parse(readFileSync(arquivo, "utf8")) as EstadoLocal;
}

export async function clienteComo(chave: ChaveConta): Promise<SupabaseClient> {
  const estado = estadoLocal();
  const conta = CONTAS[chave];
  const client = createClient(estado.url, estado.anonKey, {
    auth: { persistSession: false, autoRefreshToken: false },
  });
  const { error } = await client.auth.signInWithPassword({
    email: conta.email,
    password: conta.senha,
  });
  if (error) {
    throw new Error(`A conta fictícia ${chave} não autenticou no ambiente local.`);
  }
  return client;
}
