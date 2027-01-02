import { PROJECT_ID } from "./constantes.mjs";
import { executar, mensagemFalha } from "./processo.mjs";

function nomeContainerDb() {
  return `supabase_db_${PROJECT_ID}`;
}

export function executarSql(sql, opcoes = {}) {
  const args = [
    "exec",
    "-i",
    nomeContainerDb(),
    "psql",
    "-U",
    "postgres",
    "-d",
    "postgres",
    "-v",
    "ON_ERROR_STOP=1",
    "-X",
    "-q",
  ];

  if (opcoes.tuplesOnly) {
    args.push("-t", "-A");
  }

  const resultado = executar("docker", args, {
    input: sql,
    timeout: opcoes.timeout ?? 60_000,
  });

  if (!resultado.ok) {
    throw new Error(mensagemFalha(resultado));
  }

  return resultado.stdout.trim();
}

export function consultarValor(sql) {
  return executarSql(sql, { tuplesOnly: true });
}

export function schemaProdutoAplicado() {
  const valor = consultarValor(`
    SELECT CASE
      WHEN to_regclass('public.membros') IS NULL THEN 'nao'
      WHEN NOT EXISTS (
        SELECT 1
        FROM information_schema.columns
        WHERE table_schema = 'public'
          AND table_name = 'user_profiles'
          AND column_name = 'ativo'
      ) THEN 'parcial'
      WHEN NOT EXISTS (
        SELECT 1
        FROM information_schema.columns
        WHERE table_schema = 'public'
          AND table_name = 'celulas'
          AND column_name = 'status'
      ) THEN 'parcial'
      ELSE 'sim'
    END;
  `);

  if (valor === "parcial") {
    throw new Error(
      "Schema local incompleto. Execute node tests/support/scripts/testes/ambiente.mjs reset.",
    );
  }

  return valor === "sim";
}

export function aguardarBancoPronto(timeoutMs = 60_000) {
  const inicio = Date.now();
  let ultimoErro = "banco local ainda não respondeu";

  while (Date.now() - inicio < timeoutMs) {
    try {
      const valor = consultarValor("SELECT 1;");
      if (valor === "1") return;
      ultimoErro = `resposta inesperada do banco: ${valor}`;
    } catch (erro) {
      ultimoErro = erro instanceof Error ? erro.message : String(erro);
    }
    Atomics.wait(new Int32Array(new SharedArrayBuffer(4)), 0, 0, 1000);
  }

  throw new Error(`O banco local não ficou pronto: ${ultimoErro}`);
}
