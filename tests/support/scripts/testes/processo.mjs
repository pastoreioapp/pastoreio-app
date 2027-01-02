import { spawnSync } from "node:child_process";
import path from "node:path";
import { fileURLToPath } from "node:url";

export const raiz = path.resolve(
  path.dirname(fileURLToPath(import.meta.url)),
  "../../../..",
);

/** Diretório que contém `tests/support/supabase/` (flag --workdir do CLI). */
export const supabaseWorkdir = path.join(raiz, "tests", "support");

export function executar(comando, args, opcoes = {}) {
  const resultado = spawnSync(comando, args, {
    cwd: opcoes.cwd ?? raiz,
    encoding: "utf8",
    env: opcoes.env ?? process.env,
    shell: opcoes.shell ?? false,
    input: opcoes.input,
    timeout: opcoes.timeout,
    windowsHide: true,
  });

  return {
    ok: resultado.status === 0,
    status: resultado.status ?? 1,
    stdout: resultado.stdout ?? "",
    stderr: resultado.stderr ?? "",
    error: resultado.error,
  };
}

export function executarNpxSupabase(args, opcoes = {}) {
  const comando = process.platform === "win32" ? "npx.cmd" : "npx";
  return executar(comando, ["supabase", "--workdir", supabaseWorkdir, ...args], {
    ...opcoes,
    shell: process.platform === "win32",
  });
}

export function mensagemFalha(resultado) {
  const partes = [];
  if (resultado.error?.message) partes.push(resultado.error.message);
  const saida = `${resultado.stderr}\n${resultado.stdout}`.trim();
  if (saida) partes.push(saida);
  return partes.join("\n") || `código ${resultado.status}`;
}
