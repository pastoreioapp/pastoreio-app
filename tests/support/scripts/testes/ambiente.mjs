import { PROJECT_ID } from "./constantes.mjs";
import {
  exigirContainersPropriosOuAusentes,
  exigirDockerAtivo,
  exigirIdentidadeDoProjeto,
  exigirStatusLocal,
  recusarDestinoRemotoNoProcesso,
} from "./guardas.mjs";
import { executarNpxSupabase, mensagemFalha } from "./processo.mjs";
import { aplicarSchemaSeVazio } from "./schema.mjs";
import { aguardarBancoPronto } from "./sql-local.mjs";
import { prepararFixtures } from "./preparar-fixtures.mjs";
import { verificarContasEPermissoes } from "./verificar.mjs";
import {
  apagarEstadoLocal,
  gravarEstadoLocal,
  injetarNoProcesso,
  montarEstado,
} from "./estado.mjs";

function extrairJson(texto) {
  const inicio = texto.indexOf("{");
  const fim = texto.lastIndexOf("}");
  if (inicio < 0 || fim <= inicio) return null;
  try {
    return JSON.parse(texto.slice(inicio, fim + 1));
  } catch {
    return null;
  }
}

function lerStatus() {
  const resultado = executarNpxSupabase(
    ["status", "--output-format", "json"],
    { timeout: 30_000 },
  );
  if (!resultado.ok) {
    return null;
  }

  return extrairJson(resultado.stdout) ?? extrairJson(`${resultado.stdout}\n${resultado.stderr}`);
}

function extrairChaves(status) {
  const url = status.API_URL ?? status.apiUrl ?? status.api?.url;
  const anonKey =
    status.ANON_KEY ??
    status.anonKey ??
    status.PUBLISHABLE_KEY ??
    status.auth?.anon_key;
  const serviceRoleKey =
    status.SERVICE_ROLE_KEY ??
    status.serviceRoleKey ??
    status.SECRET_KEY ??
    status.auth?.service_role_key;
  const dbUrl = status.DB_URL ?? status.dbUrl ?? status.db?.url;

  if (!url || !anonKey || !serviceRoleKey) {
    throw new Error("O status local não devolveu URL e chaves da instância.");
  }

  return { url, anonKey, serviceRoleKey, dbUrl };
}

function instanciaPareceNoAr() {
  const status = lerStatus();
  if (!status) return null;
  try {
    const chaves = extrairChaves(status);
    exigirStatusLocal({ apiUrl: chaves.url, dbUrl: chaves.dbUrl });
    return chaves;
  } catch {
    return null;
  }
}

function iniciarInstancia() {
  const start = executarNpxSupabase(["start", "--yes"], {
    timeout: 10 * 60_000,
  });
  if (!start.ok) {
    throw new Error(`Falha ao subir o Supabase local: ${mensagemFalha(start)}`);
  }
}

function pararInstanciaPropria() {
  const stop = executarNpxSupabase(
    ["stop", "--project-id", PROJECT_ID, "--no-backup", "--yes"],
    { timeout: 120_000 },
  );

  if (!stop.ok) {
    const texto = mensagemFalha(stop).toLowerCase();
    const jaParada =
      texto.includes("not running") ||
      texto.includes("no such") ||
      texto.includes("cannot find") ||
      texto.includes("failed to inspect");
    if (!jaParada) {
      throw new Error(`Falha ao encerrar a instância de teste: ${mensagemFalha(stop)}`);
    }
  }
}

async function subir() {
  recusarDestinoRemotoNoProcesso();
  exigirIdentidadeDoProjeto();
  exigirDockerAtivo();

  let propriaNoAr = false;
  try {
    const jaNoAr = instanciaPareceNoAr();
    if (!jaNoAr) {
      iniciarInstancia();
    }
    propriaNoAr = true;

    const status = lerStatus();
    if (!status) {
      throw new Error("A instância local não respondeu ao status após o start.");
    }

    const chaves = extrairChaves(status);
    exigirStatusLocal({ apiUrl: chaves.url, dbUrl: chaves.dbUrl });
    injetarNoProcesso(chaves);
    aguardarBancoPronto();

    const schema = aplicarSchemaSeVazio();
    const fixtures = await prepararFixtures(chaves);
    const verificacao = await verificarContasEPermissoes(chaves);

    gravarEstadoLocal(
      montarEstado({ chaves, fixtures, verificacao, schema }),
    );

    console.log("ambiente:up ok");
    console.log(`schema: ${schema.arquivos.join(", ")}`);
    console.log(
      `auth: ${verificacao.contasAutenticadas.join(", ")} autenticaram na API local`,
    );
    console.log(
      `data-api authenticated: user_profiles HTTP ${verificacao.dataApi.authenticatedSelectUserProfiles}, membros HTTP ${verificacao.dataApi.authenticatedSelectMembros}`,
    );
  } catch (erro) {
    if (propriaNoAr) {
      try {
        pararInstanciaPropria();
      } catch {
        // A falha original prevalece; down posterior tenta de novo.
      }
    }
    apagarEstadoLocal();
    throw erro;
  }
}

function descer() {
  exigirIdentidadeDoProjeto();

  try {
    exigirDockerAtivo();
  } catch (erro) {
    apagarEstadoLocal();
    throw erro;
  }

  exigirContainersPropriosOuAusentes();

  const status = lerStatus();
  if (status?.API_URL || status?.apiUrl) {
    try {
      const url = status.API_URL ?? status.apiUrl ?? status.api?.url;
      const dbUrl = status.DB_URL ?? status.dbUrl ?? status.db?.url;
      exigirStatusLocal({ apiUrl: url, dbUrl });
    } catch (erro) {
      throw new Error(
        `Limpeza recusada: a instância em execução não é a de teste. ${
          erro instanceof Error ? erro.message : String(erro)
        }`,
      );
    }
  }

  pararInstanciaPropria();
  apagarEstadoLocal();
  console.log("ambiente:down ok");
}

async function resetar() {
  recusarDestinoRemotoNoProcesso();
  exigirIdentidadeDoProjeto();
  descer();
  await subir();
  console.log("ambiente:reset ok");
}

const comando = process.argv[2];

try {
  if (comando === "up") {
    await subir();
  } else if (comando === "down") {
    descer();
  } else if (comando === "reset") {
    await resetar();
  } else {
    throw new Error(
      "Use: node tests/support/scripts/testes/ambiente.mjs up|down|reset",
    );
  }
} catch (erro) {
  console.error(erro instanceof Error ? erro.message : String(erro));
  process.exit(1);
}
