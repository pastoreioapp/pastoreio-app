import { existsSync, readFileSync } from "node:fs";
import path from "node:path";
import { PORTAS, PROJECT_ID } from "./constantes.mjs";
import { executar, raiz, supabaseWorkdir } from "./processo.mjs";

const HOSTS_LOCAIS = new Set(["localhost", "127.0.0.1"]);

export function exigirDockerAtivo() {
  const docker = executar("docker", ["info"], { timeout: 20_000 });
  if (!docker.ok) {
    throw new Error(
      "Docker precisa estar ativo para o ambiente de teste. Sem Docker a suíte falha e não usa o ambiente hospedado.",
    );
  }
}

export function ehUrlLocal(valor) {
  if (!valor || typeof valor !== "string") return false;

  try {
    const url = new URL(valor);
    return HOSTS_LOCAIS.has(url.hostname);
  } catch {
    return false;
  }
}

export function exigirUrlLocal(valor, origem) {
  if (!ehUrlLocal(valor)) {
    throw new Error(
      `Destino recusado (${origem}): a URL precisa ser localhost ou 127.0.0.1.`,
    );
  }
}

export function recusarDestinoRemotoNoProcesso() {
  const candidatas = [
    ["NEXT_PUBLIC_SUPABASE_URL", process.env.NEXT_PUBLIC_SUPABASE_URL],
    ["PASTOREIO_TESTE_DESTINO_URL", process.env.PASTOREIO_TESTE_DESTINO_URL],
  ];

  for (const [nome, valor] of candidatas) {
    if (valor) exigirUrlLocal(valor, nome);
  }
}

function lerConfigToml() {
  const arquivo = path.join(supabaseWorkdir, "supabase", "config.toml");
  if (!existsSync(arquivo)) {
    throw new Error(
      "tests/support/supabase/config.toml ausente. O projeto de teste não está configurado.",
    );
  }
  return readFileSync(arquivo, "utf8");
}

function valorToml(texto, chave) {
  const padrao = new RegExp(`^${chave}\\s*=\\s*"([^"]+)"`, "m");
  const match = texto.match(padrao);
  return match?.[1] ?? null;
}

function portaToml(texto, secao, chave = "port") {
  const bloco = texto.split(`[${secao}]`)[1];
  if (!bloco) return null;
  const corte = bloco.split(/\n\[/)[0];
  const match = corte.match(new RegExp(`^${chave}\\s*=\\s*(\\d+)`, "m"));
  return match ? Number(match[1]) : null;
}

export function exigirIdentidadeDoProjeto() {
  const config = lerConfigToml();
  const projectId = valorToml(config, "project_id");
  if (projectId !== PROJECT_ID) {
    throw new Error(
      `Instância alheia recusada: project_id esperado ${PROJECT_ID}.`,
    );
  }

  const portas = {
    api: portaToml(config, "api"),
    db: portaToml(config, "db"),
    studio: portaToml(config, "studio"),
    smtp: portaToml(config, "local_smtp"),
  };

  if (
    portas.api !== PORTAS.api ||
    portas.db !== PORTAS.db ||
    portas.studio !== PORTAS.studio ||
    portas.smtp !== PORTAS.smtp
  ) {
    throw new Error(
      "Instância alheia recusada: as portas do config.toml não são as do projeto de teste.",
    );
  }

  if (existsSync(path.join(supabaseWorkdir, "supabase", ".temp", "project-ref"))) {
    throw new Error(
      "Há vínculo remoto em tests/support/supabase/.temp/project-ref. O ambiente de teste não se vincula a projeto hospedado.",
    );
  }

  return { projectId, portas };
}

export function listarContainersProprios() {
  const resultado = executar("docker", [
    "ps",
    "-a",
    "--filter",
    `name=${PROJECT_ID}`,
    "--format",
    "{{.Names}}\t{{.Ports}}\t{{.Status}}",
  ]);

  if (!resultado.ok) {
    throw new Error("Não foi possível inspecionar os containers do ambiente de teste.");
  }

  return resultado.stdout
    .split(/\r?\n/)
    .map((linha) => linha.trim())
    .filter(Boolean)
    .map((linha) => {
      const partes = linha.split("\t");
      return {
        nome: partes[0] ?? "",
        portas: partes[1] ?? "",
        estado: partes[2] ?? "",
      };
    })
    .filter(
      (item) =>
        item.nome.endsWith(`_${PROJECT_ID}`) || item.nome.endsWith(PROJECT_ID),
    );
}

function containerEmExecucao(container) {
  return /^Up\b/i.test(container.estado);
}

export function exigirContainersPropriosOuAusentes() {
  const containers = listarContainersProprios();
  if (containers.length === 0) return containers;

  const kong = containers.find(
    (item) => item.nome.includes("supabase_kong_") && containerEmExecucao(item),
  );
  const db = containers.find(
    (item) => item.nome.includes("supabase_db_") && containerEmExecucao(item),
  );

  if (kong && !kong.portas.includes(String(PORTAS.api))) {
    throw new Error(
      "Instância alheia recusada: o gateway local não está na porta de API do projeto de teste.",
    );
  }

  if (db && !db.portas.includes(String(PORTAS.db))) {
    throw new Error(
      "Instância alheia recusada: o banco local não está na porta do projeto de teste.",
    );
  }

  return containers;
}

export function exigirStatusLocal(status) {
  const urlApi = status?.apiUrl;
  const urlDb = status?.dbUrl;
  exigirUrlLocal(urlApi, "status.api");

  if (urlDb) {
    let hostDb = "";
    try {
      hostDb = new URL(urlDb.replace(/^postgresql:/, "http:")).hostname;
    } catch {
      hostDb = "";
    }
    if (!HOSTS_LOCAIS.has(hostDb)) {
      throw new Error(
        "Destino recusado (status.db): o banco precisa ser localhost ou 127.0.0.1.",
      );
    }
  }

  const portaApi = Number(new URL(urlApi).port);
  if (portaApi !== PORTAS.api) {
    throw new Error(
      "Instância alheia recusada: a porta da API em execução não é a do projeto de teste.",
    );
  }
}
