BEGIN;

CREATE INDEX IF NOT EXISTS idx_membros_celula_membro_id
  ON public.membros_celula (membro_id);

COMMENT ON INDEX public.idx_membros_celula_membro_id IS
  'Acelera a listagem do histórico de vínculos de uma pessoa.';

COMMIT;
