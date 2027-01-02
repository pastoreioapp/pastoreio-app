export const PROJECT_ID = "pastoreio-teste";

export const PORTAS = {
  api: 55321,
  db: 55322,
  studio: 55323,
  smtp: 55324,
  shadow: 55320,
  analytics: 55327,
  pooler: 55329,
};

export const URL_API_LOCAL = `http://127.0.0.1:${PORTAS.api}`;

export const MIGRATIONS_ESPERADAS = [
  "01-estrutura_inicial.sql",
  "02-avatar_storage.sql",
  "04-multiplicacao_lider_nova_celula.sql",
  "05-add_rede_celulas.sql",
  "06-inscricoes_cursos.sql",
  "07-gerenciamento_celulas_secretaria.sql",
  "08-gerenciamento_usuarios_secretaria.sql",
  "09-gerenciamento_trajetoria_secretaria.sql",
  "10-modulo_membros_passo_curso.sql",
  "11-acompanhamento_pastoral_membro_idx.sql",
  "12-membros_celula_membro_idx.sql",
];

export const AUDITORIA_FIXTURE = "fixture-teste";
