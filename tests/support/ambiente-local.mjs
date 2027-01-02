import { existsSync, readFileSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const raiz = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../..");
const arquivoEstado = path.join(raiz, "tests", "support", ".estado-local.json");

export function caminhoEstadoLocal() {
  return arquivoEstado;
}

export function carregarEstadoLocal() {
  if (!existsSync(arquivoEstado)) {
    throw new Error(
      "Estado local ausente. Execute node tests/support/scripts/testes/ambiente.mjs up.",
    );
  }

  return JSON.parse(readFileSync(arquivoEstado, "utf8"));
}

export function injetarAmbienteLocal(estado = carregarEstadoLocal()) {
  if (!estado?.url || !estado?.anonKey || !estado?.serviceRoleKey) {
    throw new Error("Estado local incompleto para injetar o ambiente de teste.");
  }

  process.env.NEXT_PUBLIC_SUPABASE_URL = estado.url;
  process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY = estado.anonKey;
  process.env.SUPABASE_SERVICE_ROLE_KEY = estado.serviceRoleKey;
  return estado;
}
