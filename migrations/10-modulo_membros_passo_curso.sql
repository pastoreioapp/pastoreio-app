BEGIN;

ALTER TABLE public.passos
  ADD COLUMN IF NOT EXISTS curso_id bigint REFERENCES public.cursos (id);

COMMIT;