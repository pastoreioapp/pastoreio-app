-- Diagnóstico do módulo membros (somente leitura).
-- Verifica coluna passos.curso_id e cadastros ativos com e-mail ou telefone repetido.

-- 1) A coluna curso_id já existe em passos?
SELECT
  EXISTS (
    SELECT 1
    FROM information_schema.columns
    WHERE table_schema = 'public'
      AND table_name = 'passos'
      AND column_name = 'curso_id'
  ) AS passos_curso_id_existe;

-- 2) E-mails repetidos em cadastros ativos, não excluídos (case-insensitive)
SELECT
  lower(trim(email)) AS email_normalizado,
  count(*) AS quantidade
FROM public.membros
WHERE deletado = false
  AND ativo = true
  AND email IS NOT NULL
  AND trim(email) <> ''
GROUP BY lower(trim(email))
HAVING count(*) > 1
ORDER BY quantidade DESC, email_normalizado;

-- 3) Telefones repetidos (somente dígitos) em cadastros ativos, não excluídos
SELECT
  regexp_replace(telefone, '\D', '', 'g') AS telefone_digitos,
  count(*) AS quantidade
FROM public.membros
WHERE deletado = false
  AND ativo = true
  AND telefone IS NOT NULL
  AND regexp_replace(telefone, '\D', '', 'g') <> ''
GROUP BY regexp_replace(telefone, '\D', '', 'g')
HAVING count(*) > 1
ORDER BY quantidade DESC, telefone_digitos;