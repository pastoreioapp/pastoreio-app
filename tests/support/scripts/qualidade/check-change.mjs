import { existsSync, readdirSync, readFileSync, statSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const raiz = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../../../..");
const ESTADOS_OK = new Set(["aprovado"]);
const ESTADOS_BLOQUEANTES = new Set([
  "pendente",
  "bloqueado",
  "reprovado",
  "nao_executado",
]);

function ler(arquivo) {
  return readFileSync(arquivo, "utf8");
}

function tasksObrigatorias(tasksMd) {
  const ids = [];
  for (const linha of tasksMd.split(/\r?\n/)) {
    const match = linha.match(/^\s*-\s*\[([ xX])\]\s+(\d+(?:\.\d+)*)\b/);
    if (match) ids.push({ id: match[2], marcada: match[1].toLowerCase() === "x" });
  }
  return ids;
}

function falhar(mensagens) {
  for (const mensagem of mensagens) console.error(mensagem);
  process.exit(1);
}

export function verificarChange(diretorioChange, opcoes = {}) {
  const erros = [];
  const tasksPath = path.join(diretorioChange, "tasks.md");
  const registroPath = path.join(diretorioChange, "verificacao.json");

  if (!existsSync(tasksPath)) {
    erros.push(`tasks.md ausente em ${diretorioChange}`);
    return erros;
  }

  const tasks = tasksObrigatorias(ler(tasksPath));
  if (tasks.length === 0) {
    erros.push("Nenhuma task obrigatória encontrada em tasks.md.");
  }

  const naoMarcadas = tasks.filter((task) => !task.marcada).map((task) => task.id);
  if (naoMarcadas.length > 0 && opcoes.exigirTasksMarcadas !== false) {
    erros.push(`Tasks obrigatórias não marcadas: ${naoMarcadas.join(", ")}`);
  }

  if (!existsSync(registroPath)) {
    erros.push("verificacao.json ausente.");
    return erros;
  }

  let registro;
  try {
    registro = JSON.parse(ler(registroPath));
  } catch {
    erros.push("verificacao.json inválido.");
    return erros;
  }

  const cenarios = Array.isArray(registro.cenarios) ? registro.cenarios : [];
  if (cenarios.length === 0) {
    erros.push("verificacao.json não declara cenários.");
  }

  const idsTasks = new Set(tasks.map((task) => task.id));
  const vistos = new Set();

  for (const cenario of cenarios) {
    if (!cenario?.id) {
      erros.push("Cenário sem identificador estável.");
      continue;
    }
    if (vistos.has(cenario.id)) {
      erros.push(`Cenário duplicado: ${cenario.id}`);
    }
    vistos.add(cenario.id);

    if (!Array.isArray(cenario.tasks) || cenario.tasks.length === 0) {
      erros.push(`Cenário ${cenario.id} sem IDs de task.`);
    } else {
      for (const taskId of cenario.tasks) {
        if (!idsTasks.has(taskId)) {
          erros.push(`Cenário ${cenario.id} referencia task inexistente ${taskId}.`);
        }
      }
    }

    if (!cenario.risco || !cenario.nivel) {
      erros.push(`Cenário ${cenario.id} sem risco ou nível.`);
    }

    if (!cenario.estado) {
      erros.push(`Cenário ${cenario.id} sem estado.`);
    } else if (ESTADOS_BLOQUEANTES.has(cenario.estado) || !ESTADOS_OK.has(cenario.estado)) {
      erros.push(`Cenário ${cenario.id} em estado ${cenario.estado}.`);
    }

    if (cenario.tentativa == null) {
      erros.push(`Cenário ${cenario.id} sem tentativa.`);
    }

    if (!cenario.evidencia) {
      erros.push(`Cenário ${cenario.id} sem evidência.`);
    } else if (
      typeof cenario.evidencia === "string" &&
      (cenario.evidencia.startsWith("tests/") || cenario.evidencia.startsWith("docs/"))
    ) {
      const evidenciaPath = path.join(raiz, cenario.evidencia);
      if (!existsSync(evidenciaPath) && !opcoes.ignorarArquivoEvidencia) {
        erros.push(`Evidência ausente para ${cenario.id}: ${cenario.evidencia}`);
      }
    }
  }

  const tasksCobertas = new Set(cenarios.flatMap((cenario) => cenario.tasks ?? []));
  for (const task of tasks) {
    if (!tasksCobertas.has(task.id)) {
      erros.push(`Task ${task.id} sem cenário no registro de aceite.`);
    }
  }

  return erros;
}

function resolverDiretorio(slugOuCaminho) {
  if (!slugOuCaminho) return null;
  if (existsSync(slugOuCaminho) && statSync(slugOuCaminho).isDirectory()) {
    return path.resolve(slugOuCaminho);
  }
  const ativo = path.join(raiz, "openspec", "changes", slugOuCaminho);
  if (existsSync(ativo)) return ativo;
  const arquivo = path.join(raiz, "openspec", "changes", "archive");
  if (existsSync(arquivo)) {
    const encontrado = readdirSync(arquivo).find(
      (nome) => nome === slugOuCaminho || nome.endsWith(`-${slugOuCaminho}`),
    );
    if (encontrado) return path.join(arquivo, encontrado);
  }
  return null;
}

const executadoDireto =
  process.argv[1] &&
  path.normalize(fileURLToPath(import.meta.url)) === path.normalize(process.argv[1]);

if (executadoDireto) {
  const alvo = process.argv[2];
  if (!alvo) {
    falhar(["Use: npm run check:change -- <slug|diretorio>"]);
  }
  const diretorio = resolverDiretorio(alvo);
  if (!diretorio) {
    falhar([`Change não encontrado: ${alvo}`]);
  }
  const erros = verificarChange(diretorio);
  if (erros.length > 0) falhar(erros);
  console.log(`check:change ok (${path.basename(diretorio)})`);
}
