import { AUDITORIA_FIXTURE } from "./constantes.mjs";
import { LISTA_CONTAS } from "../../tests/support/contas.mjs";
import { CELULAS, VINCULOS } from "../../tests/support/celulas.mjs";
import { TRAJETORIA } from "../../tests/support/trajetoria.mjs";
import { executarSql, consultarValor } from "./sql-local.mjs";

function sqlLiteral(valor) {
  if (valor == null) return "NULL";
  return `'${String(valor).replace(/'/g, "''")}'`;
}

function sqlArrayTexto(valores) {
  return `ARRAY[${valores.map((item) => sqlLiteral(item)).join(", ")}]::text[]`;
}

async function adminFetch(url, serviceRoleKey, caminho, opcoes = {}) {
  const resposta = await fetch(`${url}${caminho}`, {
    ...opcoes,
    headers: {
      apikey: serviceRoleKey,
      Authorization: `Bearer ${serviceRoleKey}`,
      "Content-Type": "application/json",
      ...(opcoes.headers ?? {}),
    },
  });

  const texto = await resposta.text();
  let corpo = null;
  if (texto) {
    try {
      corpo = JSON.parse(texto);
    } catch {
      corpo = { message: texto };
    }
  }

  return { ok: resposta.ok, status: resposta.status, corpo };
}

async function listarUsuarios(url, serviceRoleKey) {
  const usuarios = [];
  for (let pagina = 1; pagina <= 20; pagina += 1) {
    const resultado = await adminFetch(
      url,
      serviceRoleKey,
      `/auth/v1/admin/users?page=${pagina}&per_page=200`,
    );
    if (!resultado.ok) {
      throw new Error("Não foi possível listar as contas locais de Auth.");
    }
    const lote = resultado.corpo?.users ?? [];
    usuarios.push(...lote);
    if (lote.length < 200) break;
  }
  return usuarios;
}

async function garantirContaAuth(url, serviceRoleKey, conta, existentes) {
  const atual = existentes.find(
    (usuario) => usuario.email?.toLowerCase() === conta.email.toLowerCase(),
  );

  if (atual?.id) {
    const atualizacao = await adminFetch(
      url,
      serviceRoleKey,
      `/auth/v1/admin/users/${atual.id}`,
      {
        method: "PUT",
        body: JSON.stringify({
          password: conta.senha,
          email_confirm: true,
          user_metadata: { full_name: conta.nome },
        }),
      },
    );
    if (!atualizacao.ok) {
      throw new Error(`Não foi possível atualizar a conta fictícia ${conta.chave}.`);
    }
    return atual.id;
  }

  const criacao = await adminFetch(url, serviceRoleKey, "/auth/v1/admin/users", {
    method: "POST",
    body: JSON.stringify({
      email: conta.email,
      password: conta.senha,
      email_confirm: true,
      user_metadata: { full_name: conta.nome },
    }),
  });

  if (!criacao.ok || !criacao.corpo?.id) {
    throw new Error(`Não foi possível criar a conta fictícia ${conta.chave}.`);
  }

  return criacao.corpo.id;
}

function limparDadosFixture() {
  const emails = LISTA_CONTAS.map((conta) => sqlLiteral(conta.email)).join(", ");
  const nomesCelulas = `${sqlLiteral(CELULAS.norte.nome)}, ${sqlLiteral(CELULAS.sul.nome)}`;
  const nomeTrajetoria = sqlLiteral(TRAJETORIA.nome);

  executarSql(`
    DELETE FROM public.membros_passos
    WHERE membro_id IN (SELECT id FROM public.membros WHERE email IN (${emails}));
  `);
  executarSql(`
    DELETE FROM public.membros_celula
    WHERE membro_id IN (SELECT id FROM public.membros WHERE email IN (${emails}))
       OR celula_id IN (
         SELECT id FROM public.celulas
         WHERE nome IN (${nomesCelulas})
       );
  `);
  executarSql(`DELETE FROM public.membros WHERE email IN (${emails});`);
  executarSql(`DELETE FROM public.celulas WHERE nome IN (${nomesCelulas});`);
  executarSql(`
    DELETE FROM public.passos
    WHERE trajetoria_id IN (
      SELECT id FROM public.trajetoria WHERE nome = ${nomeTrajetoria}
    );
  `);
  executarSql(`
    DELETE FROM public.grupos_trajetoria
    WHERE trajetoria_id IN (
      SELECT id FROM public.trajetoria WHERE nome = ${nomeTrajetoria}
    );
  `);
  executarSql(`DELETE FROM public.trajetoria WHERE nome = ${nomeTrajetoria};`);
}

function inserirPerfil(userId, perfis) {
  executarSql(`
    INSERT INTO public.user_profiles (user_id, profile, ativo)
    VALUES (${sqlLiteral(userId)}::uuid, ${sqlArrayTexto(perfis)}, true)
    ON CONFLICT (user_id) DO UPDATE
      SET profile = EXCLUDED.profile,
          ativo = true;
  `);
}

function inserirMembro(userId, conta) {
  executarSql(`
    INSERT INTO public.membros (
      user_id, nome, email, ativo, criado_em, criado_por, deletado
    ) VALUES (
      ${sqlLiteral(userId)}::uuid,
      ${sqlLiteral(conta.nome)},
      ${sqlLiteral(conta.email)},
      true,
      NOW(),
      ${sqlLiteral(AUDITORIA_FIXTURE)},
      false
    );
  `);

  return Number(
    consultarValor(
      `SELECT id FROM public.membros WHERE user_id = ${sqlLiteral(userId)}::uuid AND deletado = false;`,
    ),
  );
}

function inserirCelula(celula) {
  executarSql(`
    INSERT INTO public.celulas (
      nome, dia_semana, horario, local, ativa, status, categoria,
      criado_em, criado_por, deletado
    ) VALUES (
      ${sqlLiteral(celula.nome)},
      ${sqlLiteral(celula.diaSemana)},
      ${sqlLiteral(celula.horario)},
      ${sqlLiteral(celula.local)},
      ${celula.ativa ? "true" : "false"},
      ${sqlLiteral(celula.status)},
      ${sqlLiteral(celula.categoria)},
      NOW(),
      ${sqlLiteral(AUDITORIA_FIXTURE)},
      false
    );
  `);

  return Number(
    consultarValor(
      `SELECT id FROM public.celulas WHERE nome = ${sqlLiteral(celula.nome)} AND deletado = false;`,
    ),
  );
}

function inserirVinculo(celulaId, membroId, papel) {
  executarSql(`
    INSERT INTO public.membros_celula (
      celula_id, membro_id, papel_celula, data_entrada, data_saida,
      criado_em, criado_por, deletado
    ) VALUES (
      ${celulaId},
      ${membroId},
      ${sqlLiteral(papel)},
      CURRENT_DATE,
      NULL,
      NOW(),
      ${sqlLiteral(AUDITORIA_FIXTURE)},
      false
    );
  `);
}

function inserirTrajetoria() {
  executarSql(`
    INSERT INTO public.trajetoria (
      nome, descricao, ativa, criado_em, criado_por, deletado
    ) VALUES (
      ${sqlLiteral(TRAJETORIA.nome)},
      ${sqlLiteral(TRAJETORIA.descricao)},
      true,
      NOW(),
      ${sqlLiteral(AUDITORIA_FIXTURE)},
      false
    );
  `);

  const trajetoriaId = Number(
    consultarValor(
      `SELECT id FROM public.trajetoria WHERE nome = ${sqlLiteral(TRAJETORIA.nome)} AND deletado = false;`,
    ),
  );

  executarSql(`
    INSERT INTO public.grupos_trajetoria (
      trajetoria_id, nome, ordem, criado_em, criado_por, deletado
    ) VALUES (
      ${trajetoriaId},
      ${sqlLiteral(TRAJETORIA.fase.nome)},
      ${TRAJETORIA.fase.ordem},
      NOW(),
      ${sqlLiteral(AUDITORIA_FIXTURE)},
      false
    );
  `);

  const faseId = Number(
    consultarValor(
      `SELECT id FROM public.grupos_trajetoria WHERE trajetoria_id = ${trajetoriaId} AND deletado = false;`,
    ),
  );

  const passos = {};
  for (const passo of TRAJETORIA.passos) {
    executarSql(`
      INSERT INTO public.passos (
        grupo_id, trajetoria_id, nome, ordem, criado_em, criado_por, deletado
      ) VALUES (
        ${passo.naFase ? faseId : "NULL"},
        ${trajetoriaId},
        ${sqlLiteral(passo.nome)},
        ${passo.ordem},
        NOW(),
        ${sqlLiteral(AUDITORIA_FIXTURE)},
        false
      );
    `);

    passos[passo.nome] = Number(
      consultarValor(
        `SELECT id FROM public.passos WHERE trajetoria_id = ${trajetoriaId} AND nome = ${sqlLiteral(passo.nome)} AND deletado = false;`,
      ),
    );
  }

  return { trajetoriaId, faseId, passos };
}

export async function prepararFixtures({ url, serviceRoleKey }) {
  const existentes = await listarUsuarios(url, serviceRoleKey);
  const idsAuth = {};

  for (const conta of LISTA_CONTAS) {
    idsAuth[conta.chave] = await garantirContaAuth(
      url,
      serviceRoleKey,
      conta,
      existentes,
    );
  }

  limparDadosFixture();

  const contas = {};
  for (const conta of LISTA_CONTAS) {
    const userId = idsAuth[conta.chave];
    inserirPerfil(userId, conta.perfis);
    const membroId = inserirMembro(userId, conta);
    contas[conta.chave] = {
      userId,
      membroId,
      email: conta.email,
      perfis: conta.perfis,
    };
  }

  const celulas = {
    norte: inserirCelula(CELULAS.norte),
    sul: inserirCelula(CELULAS.sul),
  };

  inserirVinculo(
    celulas[VINCULOS.liderNorte.celula],
    contas[VINCULOS.liderNorte.conta].membroId,
    VINCULOS.liderNorte.papel,
  );
  inserirVinculo(
    celulas[VINCULOS.membroNorte.celula],
    contas[VINCULOS.membroNorte.conta].membroId,
    VINCULOS.membroNorte.papel,
  );

  const trajetoria = inserirTrajetoria();

  return { contas, celulas, trajetoria };
}
