import { LISTA_CONTAS } from "../../tests/support/contas.mjs";
import { consultarValor } from "./sql-local.mjs";

async function autenticar(url, anonKey, conta) {
  const resposta = await fetch(`${url}/auth/v1/token?grant_type=password`, {
    method: "POST",
    headers: {
      apikey: anonKey,
      Authorization: `Bearer ${anonKey}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      email: conta.email,
      password: conta.senha,
    }),
  });

  const corpo = await resposta.json().catch(() => ({}));
  if (!resposta.ok || !corpo.access_token || !corpo.user?.id) {
    throw new Error(
      `A conta fictícia ${conta.chave} não autenticou na API local.`,
    );
  }

  return { accessToken: corpo.access_token, userId: corpo.user.id };
}

async function consultarDataApi(url, chave, caminho, accessToken) {
  const resposta = await fetch(`${url}${caminho}`, {
    headers: {
      apikey: chave,
      Authorization: `Bearer ${accessToken ?? chave}`,
      Accept: "application/json",
    },
  });

  const texto = await resposta.text();
  let corpo = null;
  if (texto) {
    try {
      corpo = JSON.parse(texto);
    } catch {
      corpo = texto;
    }
  }

  return {
    status: resposta.status,
    ok: resposta.ok,
    codigo: corpo && typeof corpo === "object" ? corpo.code ?? null : null,
    mensagem:
      corpo && typeof corpo === "object"
        ? corpo.message ?? corpo.msg ?? null
        : null,
    quantidade: Array.isArray(corpo) ? corpo.length : null,
  };
}

function resumirFalha(papel, operacao, resultado) {
  const codigo = resultado.codigo ? ` código ${resultado.codigo}` : "";
  const mensagem = resultado.mensagem ? `: ${resultado.mensagem}` : "";
  return `${operacao} com papel ${papel} falhou (HTTP ${resultado.status}${codigo})${mensagem}`;
}

export function inspecionarPrivilegiosSql() {
  const grants = consultarValor(`
    SELECT COALESCE(string_agg(grantee || ':' || privilege_type, ',' ORDER BY grantee, privilege_type), '')
    FROM information_schema.role_table_grants
    WHERE table_schema = 'public'
      AND table_name = 'user_profiles'
      AND grantee IN ('anon', 'authenticated');
  `);

  const rls = consultarValor(`
    SELECT relrowsecurity::text
    FROM pg_class
    WHERE oid = 'public.user_profiles'::regclass;
  `);

  return {
    grantsUserProfiles: grants,
    rlsUserProfiles: rls === "true" || rls === "t",
  };
}

export async function verificarContasEPermissoes({ url, anonKey }) {
  const autenticacoes = {};
  for (const conta of LISTA_CONTAS) {
    autenticacoes[conta.chave] = await autenticar(url, anonKey, conta);
  }

  const privilegios = inspecionarPrivilegiosSql();
  const tokenMembro = autenticacoes.membro.accessToken;
  const userIdMembro = autenticacoes.membro.userId;

  const leituraPerfil = await consultarDataApi(
    url,
    anonKey,
    `/rest/v1/user_profiles?user_id=eq.${userIdMembro}&select=profile,ativo`,
    tokenMembro,
  );

  const leituraMembro = await consultarDataApi(
    url,
    anonKey,
    `/rest/v1/membros?user_id=eq.${userIdMembro}&select=id,user_id`,
    tokenMembro,
  );

  const leituraAnonima = await consultarDataApi(
    url,
    anonKey,
    "/rest/v1/user_profiles?select=user_id",
    anonKey,
  );

  if (!leituraPerfil.ok) {
    throw new Error(
      resumirFalha("authenticated", "SELECT user_profiles", leituraPerfil),
    );
  }

  if (!leituraMembro.ok) {
    throw new Error(resumirFalha("authenticated", "SELECT membros", leituraMembro));
  }

  if ((leituraPerfil.quantidade ?? 0) < 1 || (leituraMembro.quantidade ?? 0) < 1) {
    throw new Error(
      "A conta autenticada não leu o próprio perfil ou cadastro na Data API local.",
    );
  }

  return {
    contasAutenticadas: LISTA_CONTAS.map((conta) => conta.chave),
    dataApi: {
      authenticatedSelectUserProfiles: leituraPerfil.status,
      authenticatedSelectMembros: leituraMembro.status,
      anonSelectUserProfiles: {
        status: leituraAnonima.status,
        codigo: leituraAnonima.codigo,
        quantidade: leituraAnonima.quantidade,
      },
      privilegios,
    },
  };
}
