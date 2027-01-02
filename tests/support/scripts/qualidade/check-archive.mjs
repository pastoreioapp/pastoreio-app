import { existsSync, readdirSync, statSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { verificarChange } from "./check-change.mjs";

const raiz = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../../../..");
const HISTORICOS = new Set([
  "2026-12-24-gerenciamento-celulas-secretaria",
  "2026-12-25-gerenciamento-grupos-secretaria",
  "2026-12-25-gerenciamento-usuarios-secretaria",
  "2026-12-26-gerenciamento-trajetoria-secretaria",
  "2026-12-29-modulo-membros",
]);

const arquivo = path.join(raiz, "openspec", "changes", "archive");
const ativos = path.join(raiz, "openspec", "changes");
const erros = [];

if (existsSync(arquivo)) {
  for (const nome of readdirSync(arquivo)) {
    const diretorio = path.join(arquivo, nome);
    if (!statSync(diretorio).isDirectory()) continue;
    if (HISTORICOS.has(nome)) continue;
    const registro = path.join(diretorio, "verificacao.json");
    if (!existsSync(registro)) {
      erros.push(`Change arquivado novo sem verificacao.json: ${nome}`);
      continue;
    }
    erros.push(...verificarChange(diretorio).map((erro) => `${nome}: ${erro}`));
  }
}

if (existsSync(ativos)) {
  for (const nome of readdirSync(ativos)) {
    if (nome === "archive") continue;
    const diretorio = path.join(ativos, nome);
    if (!statSync(diretorio).isDirectory()) continue;
    const registro = path.join(diretorio, "verificacao.json");
    if (!existsSync(registro)) continue;
    const pendencias = verificarChange(diretorio, { exigirTasksMarcadas: false });
    const bloqueioReal = pendencias.filter(
      (erro) =>
        !erro.startsWith("Tasks obrigatórias não marcadas") &&
        !erro.includes("sem cenário"),
    );
    if (bloqueioReal.some((erro) => erro.includes("inválido"))) {
      erros.push(...bloqueioReal.map((erro) => `${nome}: ${erro}`));
    }
  }
}

if (erros.length > 0) {
  for (const erro of erros) console.error(erro);
  process.exit(1);
}

console.log("check:archive ok");
