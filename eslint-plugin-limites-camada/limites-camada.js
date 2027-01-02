"use strict";

const FRAMEWORK =
  /^(react|react-dom|next|next\/.*|@supabase\/.*|@supabase\/ssr)$/;
const SDK_BANCO = /^@supabase\/.*/;
const INFRA_CAMINHO = /(^|\/)infra(\/|$)|(^|\/)shared\/supabase(\/|$)/;
const SERVICE_OU_REPO = /\.(service|repository)(\.[jt]sx?)?$/;

const AUTH_SERVICE =
  "src/modules/controleacesso/application/auth.service.ts";
const AUTH_TIPOS_PERMITIDOS = new Set(["SupabaseClient", "User"]);

function normalizar(caminho) {
  return String(caminho || "").replace(/\\/g, "/");
}

function camadaDoArquivo(arquivo) {
  const path = normalizar(arquivo);
  if (/\/src\/modules\/[^/]+\/domain\//.test(path) || /^src\/modules\/[^/]+\/domain\//.test(path)) {
    return "domain";
  }
  if (
    /\/src\/modules\/[^/]+\/application\//.test(path) ||
    /^src\/modules\/[^/]+\/application\//.test(path)
  ) {
    return "application";
  }
  if (
    /\/src\/app\/actions\//.test(path) ||
    /^src\/app\/actions\//.test(path) ||
    /\/src\/app\/api\//.test(path) ||
    /^src\/app\/api\//.test(path)
  ) {
    return "adapter";
  }
  if (
    /\/src\/ui\//.test(path) ||
    /^src\/ui\//.test(path) ||
    /\/src\/app\//.test(path) ||
    /^src\/app\//.test(path)
  ) {
    return "ui";
  }
  return null;
}

function ehTipo(node) {
  return node.importKind === "type" || node.exportKind === "type";
}

function specifiersDeTipo(node) {
  if (ehTipo(node)) return true;
  if (!node.specifiers || node.specifiers.length === 0) return false;
  return node.specifiers.every(
    (specifier) =>
      specifier.type === "ImportSpecifier" && specifier.importKind === "type",
  );
}

function nomesImportados(node) {
  return (node.specifiers || [])
    .filter((specifier) => specifier.type === "ImportSpecifier")
    .map((specifier) => specifier.imported && specifier.imported.name)
    .filter(Boolean);
}

function resolverFonte(fonte, arquivo) {
  if (!fonte) return "";
  if (fonte.startsWith("@/")) return `src/${fonte.slice(2)}`;
  if (fonte.startsWith(".")) {
    const normalizado = normalizar(arquivo);
    const relativo = normalizado.includes("/src/")
      ? normalizado.slice(normalizado.indexOf("/src/") + 1)
      : normalizado;
    const base = relativo.split("/").slice(0, -1);
    for (const parte of fonte.split("/")) {
      if (parte === "." || parte === "") continue;
      if (parte === "..") base.pop();
      else base.push(parte);
    }
    return base.join("/");
  }
  return fonte;
}

function terminaAuthService(arquivo) {
  return normalizar(arquivo).endsWith(AUTH_SERVICE);
}

function permitidoAuthService(node, fonte) {
  if (fonte !== "@supabase/supabase-js") return false;
  if (!specifiersDeTipo(node)) return false;
  const nomes = nomesImportados(node);
  return (
    nomes.length > 0 && nomes.every((nome) => AUTH_TIPOS_PERMITIDOS.has(nome))
  );
}

module.exports = {
  meta: {
    type: "problem",
    docs: {
      description:
        "Impede imports que atravessam as camadas Domain, Application e UI.",
    },
    schema: [],
    messages: {
      domain:
        "Domain não pode importar framework, infraestrutura ou SDK ({{fonte}}).",
      application:
        "Application não pode importar React, Next.js ou SDK do banco ({{fonte}}).",
      ui: "UI não pode depender de repository ou service em tempo de execução ({{fonte}}).",
    },
  },
  create(context) {
    const arquivo = context.getFilename();
    const camada = camadaDoArquivo(arquivo);
    if (!camada || camada === "adapter") return {};

    function visitar(node) {
      const fonte = node.source && node.source.value;
      if (!fonte || typeof fonte !== "string") return;

      const resolvido = resolverFonte(fonte, arquivo);
      const soTipo = specifiersDeTipo(node);

      if (camada === "domain") {
        if (
          FRAMEWORK.test(fonte) ||
          INFRA_CAMINHO.test(fonte) ||
          INFRA_CAMINHO.test(resolvido) ||
          SERVICE_OU_REPO.test(fonte) ||
          SERVICE_OU_REPO.test(resolvido)
        ) {
          context.report({ node, messageId: "domain", data: { fonte } });
        }
        return;
      }

      if (camada === "application") {
        if (FRAMEWORK.test(fonte) || SDK_BANCO.test(fonte)) {
          if (terminaAuthService(arquivo) && permitidoAuthService(node, fonte)) {
            return;
          }
          context.report({ node, messageId: "application", data: { fonte } });
        }
        return;
      }

      if (camada === "ui") {
        const alvoServicoOuRepo =
          SERVICE_OU_REPO.test(fonte) || SERVICE_OU_REPO.test(resolvido);
        const alvoInfra =
          /(^|\/)infra(\/|$)/.test(fonte) || /(^|\/)infra(\/|$)/.test(resolvido);

        if ((alvoServicoOuRepo || alvoInfra) && !soTipo) {
          context.report({ node, messageId: "ui", data: { fonte } });
        }
      }
    }

    return {
      ImportDeclaration: visitar,
      ExportNamedDeclaration: visitar,
      ExportAllDeclaration: visitar,
    };
  },
};
