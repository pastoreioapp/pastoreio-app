import { Perfil, SECRETARIA_ROLES, PAPEIS_LIDERANCA_CELULA } from "./types";

export type AppRoutePath =
  | "/dashboard"
  | "/inicio"
  | "/minha-celula"
  | "/cursos"
  | "/agenda"
  | "/membros"
  | "/organograma"
  | "/encontros"
  | "/multiplicacao"
  | "/secretaria/celulas"
  | "/secretaria/usuarios"
  | "/secretaria/grupos"
  | "/secretaria/trajetoria"
  | "/secretaria/multiplicacoes";

export interface RouteAccessConfig {
  title: string;
  href: AppRoutePath;
  allowedRoles: readonly string[];
}

export const LIDER_AUXILIAR_ROLES = [
  Perfil.LIDER_CELULA,
  Perfil.AUXILIAR_CELULA,
] as const;

export const APP_ROUTE_ACCESS: RouteAccessConfig[] = [
  {
    title: "Início",
    href: "/inicio",
    allowedRoles: [Perfil.MEMBRO],
  },
  {
    title: "Minha célula",
    href: "/minha-celula",
    allowedRoles: [Perfil.MEMBRO],
  },
  {
    title: "Cursos",
    href: "/cursos",
    allowedRoles: [Perfil.MEMBRO],
  },
  {
    title: "Agenda",
    href: "/agenda",
    allowedRoles: [Perfil.MEMBRO],
  },
  {
    title: "Central da célula",
    href: "/dashboard",
    allowedRoles: LIDER_AUXILIAR_ROLES,
  },
  {
    title: "Membros",
    href: "/membros",
    allowedRoles: LIDER_AUXILIAR_ROLES,
  },
  {
    title: "Organograma",
    href: "/organograma",
    allowedRoles: LIDER_AUXILIAR_ROLES,
  },
  {
    title: "Encontros",
    href: "/encontros",
    allowedRoles: LIDER_AUXILIAR_ROLES,
  },
  {
    title: "Multiplicação",
    href: "/multiplicacao",
    allowedRoles: LIDER_AUXILIAR_ROLES,
  },
  {
    title: "Células",
    href: "/secretaria/celulas",
    allowedRoles: SECRETARIA_ROLES,
  },
  {
    title: "Gerenciar usuários",
    href: "/secretaria/usuarios",
    allowedRoles: SECRETARIA_ROLES,
  },
  {
    title: "Gerenciar grupos",
    href: "/secretaria/grupos",
    allowedRoles: SECRETARIA_ROLES,
  },
  {
    title: "Gerenciar trajetória",
    href: "/secretaria/trajetoria",
    allowedRoles: SECRETARIA_ROLES,
  },
  {
    title: "Solicitações de Multiplicação",
    href: "/secretaria/multiplicacoes",
    allowedRoles: SECRETARIA_ROLES,
  },
];

export function hasRequiredRole(
  userRoles: readonly string[] | undefined,
  allowedRoles: readonly string[] | undefined,
): boolean {
  if (!allowedRoles || allowedRoles.length === 0) {
    return true;
  }

  if (!userRoles || userRoles.length === 0) {
    return false;
  }

  return allowedRoles.some((role) => userRoles.includes(role));
}

export function getAccessibleRouteConfigs(
  userRoles: readonly string[] | undefined,
): RouteAccessConfig[] {
  return APP_ROUTE_ACCESS.filter((route) =>
    hasRequiredRole(userRoles, route.allowedRoles),
  );
}

export function getRouteConfigByPath(
  pathname: string,
): RouteAccessConfig | undefined {
  return APP_ROUTE_ACCESS.find((route) => route.href === pathname);
}

export function resolvePostLoginPath(perfis: readonly string[]): AppRoutePath {
  const temLideranca = PAPEIS_LIDERANCA_CELULA.some((p) => perfis.includes(p));
  if (temLideranca) {
    return "/dashboard";
  }

  const temSecretaria = SECRETARIA_ROLES.some((p) => perfis.includes(p));
  if (temSecretaria) {
    return "/secretaria/celulas";
  }

  if (perfis.includes(Perfil.MEMBRO)) {
    return "/inicio";
  }

  return "/dashboard";
}
