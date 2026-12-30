"use client";

import type { ReactNode } from "react";
import { Box } from "@mui/material";
import { usePathname } from "next/navigation";
import { getCurrentPage } from "@/ui/components/sidebar/MenuItems";
import { useAppAuthentication } from "@/ui/hooks/useAppAuthentication";
import { theme } from "@/ui/utils/theme";
import { JardimMembroBanner } from "./JardimMembroBanner";

type Props = {
  variant?: "saudacao" | "pagina";
  titulo?: string;
  descricao?: string;
  nome?: string;
  children: ReactNode;
};

/**
 * Moldura padrão das rotas da área do membro.
 * Mobile: banner jardim full-bleed + folha branca arredondada sobreposta (modelo J).
 * Desktop: painel full-width com banner jardim estilo PageBanner + conteúdo subindo em mt -9.
 */
export function MembroAreaLayout({
  variant = "pagina",
  titulo,
  descricao,
  nome,
  children,
}: Props) {
  const pathname = usePathname();
  const { loggedUser } = useAppAuthentication();
  const currentPage = getCurrentPage(pathname, loggedUser?.perfis);

  const tituloResolvido = titulo ?? currentPage?.title ?? "";
  const descricaoResolvida = descricao ?? currentPage?.description ?? "";

  return (
    <Box
      sx={{
        flex: 1,
        display: "flex",
        flexDirection: "column",
        width: "100%",
        minWidth: 0,
        minHeight: 0,
        containerType: "inline-size",
      }}
    >
      {variant === "saudacao" ? (
        <JardimMembroBanner variant="saudacao" nome={nome ?? loggedUser?.nome} />
      ) : (
        <JardimMembroBanner
          variant="pagina"
          titulo={tituloResolvido}
          descricao={descricaoResolvida}
        />
      )}

      <Box
        sx={{
          position: "relative",
          zIndex: 2,
          flex: "1 0 auto",
          display: "flex",
          flexDirection: "column",
          minWidth: 0,
          // Mobile: folha branca sobe 24px sobre o jardim.
          // Desktop: sobe -72px sobre o fade inferior do banner (igual ao PrivateShell + PageBanner).
          mt: { xs: -3, md: -9 },
          borderRadius: { xs: "24px 24px 0 0", md: 0 },
          bgcolor: { xs: theme.palette.background.paper, md: "transparent" },
          px: { xs: 1.5, sm: 2, md: 3 },
          pt: { xs: 2.25, md: 0 },
          pb: { xs: 3, sm: 3.5, md: 4 },
        }}
      >
        {children}
      </Box>
    </Box>
  );
}
