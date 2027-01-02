import { createClient, type SupabaseClient } from "@supabase/supabase-js";
import {
  carregarEstadoLocal,
  injetarAmbienteLocal,
} from "./ambiente-local.mjs";
import { CONTAS } from "./contas.mjs";

type ContaFixture = {
  chave: string;
  email: string;
  senha: string;
  nome: string;
  perfis: string[];
};

export type ChaveConta = keyof typeof CONTAS;

export function estadoLocal() {
  return injetarAmbienteLocal(carregarEstadoLocal());
}

export async function clienteComo(chave: ChaveConta): Promise<SupabaseClient> {
  const estado = estadoLocal();
  const conta: ContaFixture = CONTAS[chave];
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

export async function inserirCadastro(
  client: SupabaseClient,
  dados: {
    nome: string;
    email: string;
    telefone?: string | null;
    ativo?: boolean;
    deletado?: boolean;
  },
): Promise<number> {
  const { data, error } = await client
    .from("membros")
    .insert({
      nome: dados.nome,
      email: dados.email,
      telefone: dados.telefone ?? null,
      ativo: dados.ativo ?? true,
      criado_em: new Date().toISOString(),
      criado_por: "fixture-teste",
      deletado: dados.deletado ?? false,
    })
    .select("id")
    .single();

  if (error) throw new Error(error.message);
  if (!data?.id) throw new Error("Não foi possível criar o cadastro fictício.");
  return Number(data.id);
}

export async function marcarCadastroExcluido(
  client: SupabaseClient,
  membroId: number,
): Promise<void> {
  const { error } = await client
    .from("membros")
    .update({
      deletado: true,
      atualizado_em: new Date().toISOString(),
      atualizado_por: "fixture-teste",
    })
    .eq("id", membroId);

  if (error) throw new Error(error.message);
}
