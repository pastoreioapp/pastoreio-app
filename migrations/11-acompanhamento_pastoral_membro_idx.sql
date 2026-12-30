BEGIN;

CREATE INDEX IF NOT EXISTS idx_acompanhamento_pastoral_membros_membro_id
  ON public.acompanhamento_pastoral_membros (membro_id);

COMMENT ON INDEX public.idx_acompanhamento_pastoral_membros_membro_id IS
  'Acelera a listagem dos acompanhamentos pastorais de uma pessoa.';

COMMIT;
