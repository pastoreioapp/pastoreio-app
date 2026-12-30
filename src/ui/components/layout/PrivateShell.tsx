"use client";

import { useEffect, useState, type ReactNode } from "react";
import { Box, useMediaQuery } from "@mui/material";
import { usePathname } from "next/navigation";
import { Sidebar } from "@/ui/components/sidebar/Sidebar";
import { getCurrentPage } from "@/ui/components/sidebar/MenuItems";
import { Header } from "@/ui/components/header/Header";
import { useAppAuthentication } from "@/ui/hooks/useAppAuthentication";
import { PageBanner } from "./PageBanner";
import { getBannerContent } from "./getBannerContent";
import { isRotaAreaMembro } from "@/ui/components/area-membro/membro-routes";
import { alpha } from "@mui/material/styles";
import { theme } from "@/ui/utils/theme";

export function PrivateShell({ children }: { children: ReactNode }) {
  const isMobile = useMediaQuery(theme.breakpoints.down("md"));
  const [mobileOpen, setMobileOpen] = useState(false);
  const pathname = usePathname();
  const { loggedUser } = useAppAuthentication();
  const currentPage = getCurrentPage(pathname, loggedUser?.perfis);
  const isAreaMembro = isRotaAreaMembro(currentPage?.href);

  useEffect(() => {
    if (!isMobile) setMobileOpen(false);
  }, [isMobile]);

  return (
    <Box
      sx={{
        "--shell-gap": theme.spacing(3),
        display: "flex",
        minHeight: "100dvh",
        backgroundColor: { xs: theme.palette.background.paper, md: theme.palette.surface.page },
        px: { xs: 0, md: 3, lg: 6 },
        py: { xs: 0, md: "var(--shell-gap)" },
        gap: { xs: 0, md: "var(--shell-gap)" },
      }}
    >
      <Sidebar
        isMobile={isMobile}
        mobileOpen={mobileOpen}
        onClose={() => setMobileOpen(false)}
      />
      <Box
        sx={{
          display: "flex",
          flexDirection: "column",
          flex: 1,
          minWidth: 0,
          gap: { xs: 0, md: "var(--shell-gap)" },
        }}
      >
        <Header
          isMobile={isMobile}
          mobileOpen={mobileOpen}
          onMenuClick={() => setMobileOpen(true)}
        />
        <Box
          sx={{
            flex: 1,
            display: "flex",
            flexDirection: "column",
            minHeight: 0,
            backgroundColor: theme.palette.background.paper,
            border: { xs: "none", md: `1px solid ${theme.palette.border.header}` },
            borderRadius: { xs: 0, md: "24px" },
            boxShadow: {
              xs: "none",
              md: `0 1px 2px ${alpha(theme.palette.shadow, 0.04)}, 0 8px 24px ${alpha(theme.palette.primary.main, 0.08)}`,
            },
            // Sobe o banner por baixo do header flutuante no mobile.
            // 62px/82px = altura do header em xs/sm (toolbar + padding + borda).
            mt: currentPage
              ? {
                  xs: `calc(-1 * (${theme.spacing(2)} + 62px))`,
                  sm: `calc(-1 * (${theme.spacing(2.5)} + 82px))`,
                  md: 0,
                }
              : 0,
          }}
        >
          {currentPage && !isAreaMembro && (
            <PageBanner {...getBannerContent(currentPage, loggedUser?.nome)} />
          )}
          <Box
            sx={{
              position: "relative",
              flex: 1,
              display: "flex",
              flexDirection: "column",
              minWidth: 0,
              minHeight: 0,
              // Sobe sobre o banner padrão; nas rotas da área do membro o layout próprio controla o jardim e a folha.
              mt: currentPage && !isAreaMembro ? -9 : 0,
              mx: isAreaMembro ? 0 : { xs: 1.5, sm: 2, md: 3 },
              pb: isAreaMembro ? 0 : { xs: 2.5, sm: 3, md: 4 },
            }}
          >
            {children}
          </Box>
        </Box>
      </Box>
    </Box>
  );
}
