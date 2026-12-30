import type { AppRoutePath } from "@/modules/controleacesso/domain/navigation";

export const ROTAS_AREA_MEMBRO: readonly AppRoutePath[] = [
  "/inicio",
  "/minha-celula",
  "/cursos",
  "/agenda",
] as const;

/** Identifica se o caminho pertence às telas da área do membro (layout jardim / modelo J). */
export function isRotaAreaMembro(href: string | null | undefined): boolean {
  if (!href) return false;
  return ROTAS_AREA_MEMBRO.some(
    (rota) => href === rota || href.startsWith(`${rota}/`),
  );
}
