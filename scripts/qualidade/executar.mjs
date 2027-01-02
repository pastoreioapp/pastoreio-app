import { spawnSync } from "node:child_process";

export function executarNpm(script, extraArgs = []) {
  const resultado = spawnSync(
    process.platform === "win32" ? "npm.cmd" : "npm",
    ["run", script, "--", ...extraArgs],
    {
      encoding: "utf8",
      env: process.env,
      shell: process.platform === "win32",
    },
  );

  return {
    ok: resultado.status === 0,
    status: resultado.status ?? 1,
    stdout: resultado.stdout ?? "",
    stderr: resultado.stderr ?? "",
    error: resultado.error,
  };
}

export function executarNode(arquivo, extraArgs = []) {
  const resultado = spawnSync(process.execPath, [arquivo, ...extraArgs], {
    encoding: "utf8",
    env: process.env,
  });

  return {
    ok: resultado.status === 0,
    status: resultado.status ?? 1,
    stdout: resultado.stdout ?? "",
    stderr: resultado.stderr ?? "",
    error: resultado.error,
  };
}

export function imprimirFalha(nome, resultado) {
  console.error(`\n[${nome}] falhou`);
  if (resultado.error) {
    console.error(resultado.error.message);
  }
  if (resultado.stdout) process.stderr.write(resultado.stdout);
  if (resultado.stderr) process.stderr.write(resultado.stderr);
}

export function rodarPassos(passos) {
  for (const passo of passos) {
    const resultado = passo.executar();
    if (!resultado.ok) {
      imprimirFalha(passo.nome, resultado);
      process.exit(resultado.status);
    }
    console.log(`${passo.nome}: ok`);
  }
}
