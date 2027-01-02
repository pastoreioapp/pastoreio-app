import { mkdirSync, writeFileSync, existsSync, unlinkSync } from "node:fs";
import path from "node:path";
import { caminhoEstadoLocal } from "../../tests/support/ambiente-local.mjs";
import { PROJECT_ID } from "./constantes.mjs";

export function gravarEstadoLocal(estado) {
  const arquivo = caminhoEstadoLocal();
  mkdirSync(path.dirname(arquivo), { recursive: true });
  writeFileSync(arquivo, `${JSON.stringify(estado, null, 2)}\n`, "utf8");
}

export function apagarEstadoLocal() {
  const arquivo = caminhoEstadoLocal();
  if (existsSync(arquivo)) unlinkSync(arquivo);
}

export function injetarNoProcesso(chaves) {
  process.env.NEXT_PUBLIC_SUPABASE_URL = chaves.url;
  process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY = chaves.anonKey;
  process.env.SUPABASE_SERVICE_ROLE_KEY = chaves.serviceRoleKey;
}

export function montarEstado({ chaves, fixtures, verificacao, schema }) {
  return {
    projectId: PROJECT_ID,
    url: chaves.url,
    anonKey: chaves.anonKey,
    serviceRoleKey: chaves.serviceRoleKey,
    contas: fixtures.contas,
    celulas: fixtures.celulas,
    trajetoria: fixtures.trajetoria,
    schema,
    verificacao: {
      contasAutenticadas: verificacao.contasAutenticadas,
      dataApi: verificacao.dataApi,
    },
  };
}
