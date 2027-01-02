import { readdirSync, readFileSync } from "node:fs";
import path from "node:path";
import { MIGRATIONS_ESPERADAS } from "./constantes.mjs";
import { raiz } from "./processo.mjs";
import {
  aguardarBancoPronto,
  consultarValor,
  executarSql,
  schemaProdutoAplicado,
} from "./sql-local.mjs";

export function listarMigrationsOrdenadas() {
  const pasta = path.join(raiz, "migrations");
  const arquivos = readdirSync(pasta)
    .filter((nome) => /^\d+.*\.sql$/i.test(nome))
    .sort((a, b) => a.localeCompare(b, "en"));

  if (arquivos.join("|") !== MIGRATIONS_ESPERADAS.join("|")) {
    throw new Error(
      `Lista de migrations divergente. Esperado: ${MIGRATIONS_ESPERADAS.join(", ")}. Encontrado: ${arquivos.join(", ")}.`,
    );
  }

  return arquivos.map((nome) => ({
    nome,
    caminho: path.join(pasta, nome),
  }));
}

export function aplicarSchemaSeVazio() {
  aguardarBancoPronto();

  if (schemaProdutoAplicado()) {
    return { aplicadoAgora: false, arquivos: MIGRATIONS_ESPERADAS };
  }

  const migrations = listarMigrationsOrdenadas();
  for (const migration of migrations) {
    const sql = readFileSync(migration.caminho, "utf8");
    try {
      executarSql(sql, { timeout: 120_000 });
    } catch (erro) {
      const detalhe = erro instanceof Error ? erro.message : String(erro);
      throw new Error(`Falha ao aplicar ${migration.nome}: ${detalhe}`);
    }
  }

  if (!schemaProdutoAplicado()) {
    throw new Error("Schema de produto não ficou disponível após as migrations.");
  }

  const ativo = consultarValor(`
    SELECT CASE WHEN EXISTS (
      SELECT 1 FROM information_schema.columns
      WHERE table_schema = 'public'
        AND table_name = 'user_profiles'
        AND column_name = 'ativo'
    ) THEN 'sim' ELSE 'nao' END;
  `);
  if (ativo !== "sim") {
    throw new Error("A migration 08 não deixou user_profiles.ativo disponível.");
  }

  return { aplicadoAgora: true, arquivos: migrations.map((item) => item.nome) };
}
