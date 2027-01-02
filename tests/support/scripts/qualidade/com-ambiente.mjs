import { spawnSync } from "node:child_process";
import { existsSync, readFileSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const raiz = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../../../..");
const estadoArquivo = path.join(raiz, "tests", "support", ".estado-local.json");

function ehLocal(url) {
  try {
    const host = new URL(url).hostname;
    return host === "localhost" || host === "127.0.0.1";
  } catch {
    return false;
  }
}

if (!existsSync(estadoArquivo)) {
  console.error(
    "Estado local ausente. Suba o ambiente com node tests/support/scripts/testes/ambiente.mjs up.",
  );
  process.exit(1);
}

const estado = JSON.parse(readFileSync(estadoArquivo, "utf8"));
if (!ehLocal(estado.url)) {
  console.error("Destino recusado: o ambiente de teste precisa ser local.");
  process.exit(1);
}

const env = {
  ...process.env,
  NEXT_PUBLIC_SUPABASE_URL: estado.url,
  NEXT_PUBLIC_SUPABASE_ANON_KEY: estado.anonKey,
  SUPABASE_SERVICE_ROLE_KEY: estado.serviceRoleKey,
};

const [comando, ...args] = process.argv.slice(2);
if (!comando) {
  console.error(
    "Use: node tests/support/scripts/qualidade/com-ambiente.mjs <comando> [...args]",
  );
  process.exit(1);
}

const resultado = spawnSync(comando, args, {
  cwd: raiz,
  env,
  stdio: "inherit",
  shell: process.platform === "win32",
});

process.exit(resultado.status ?? 1);
