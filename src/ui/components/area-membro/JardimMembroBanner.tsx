"use client";

import { Box, Typography } from "@mui/material";
import { theme } from "@/ui/utils/theme";
import { PaisagemJardimMembro } from "./PaisagemJardimMembro";

export type JardimMembroBannerProps =
  | {
      variant: "saudacao";
      nome?: string;
    }
  | {
      variant: "pagina";
      titulo: string;
      descricao: string;
    };

/**
 * Banner com paisagem do jardim para todas as rotas da área do membro.
 * Mobile: modelo J compacto sobreposto pela folha branca.
 * Desktop: acompanha o PageBanner (204px, fade inferior para paper, paisagem com máscara à direita).
 */
export function JardimMembroBanner(props: JardimMembroBannerProps) {
  const { background, jardim, surface, text, visitor } = theme.palette;
  const paper = background.paper;

  const primeiroNome =
    props.variant === "saudacao" ? props.nome?.trim().split(/\s+/)[0] : undefined;
  const saudacao = primeiroNome ? `Olá, ${primeiroNome}!` : "Olá!";

  return (
    <Box
      sx={{
        position: "relative",
        flexShrink: 0,
        isolation: "isolate",
        overflow: "hidden",
        height: {
          xs: "max(212px, 94px + 32cqi)",
          sm: 276,
          md: 204,
        },
        pt: { xs: 11.5, sm: 14.5, md: 3.5 },
        px: { xs: 2.5, sm: 3, md: 5 },
        pb: 0,
        borderRadius: { xs: 0, md: "23px 23px 0 0" },
        background: {
          xs: `linear-gradient(${jardim.colinaEscura} 0 0) bottom / 100% 5cqi no-repeat, linear-gradient(165deg, ${surface.brandSoftBlue}, ${surface.brandSoftStart} 48%, ${visitor.bg} 78%, ${visitor.chip})`,
          md: `linear-gradient(90deg, ${surface.brandSoftStart} 45%, ${visitor.bg} 75%, ${visitor.chip})`,
        },
      }}
    >
      <PaisagemJardimMembro />

      {/* Fade inferior para o paper no desktop, alinhado ao padrão do PageBanner. */}
      <Box
        aria-hidden="true"
        sx={{
          display: { xs: "none", md: "block" },
          position: "absolute",
          left: 0,
          right: 0,
          bottom: 0,
          height: 100,
          pointerEvents: "none",
          zIndex: 1,
          background: `linear-gradient(180deg, transparent 0%, ${paper} 50%, ${paper} 100%)`,
        }}
      />

      <Box sx={{ position: "relative", zIndex: 2 }}>
        {props.variant === "saudacao" ? (
          <>
            <Typography
              component="h1"
              sx={{
                m: 0,
                mb: 0.5,
                fontSize: { xs: "clamp(25px, 7.4cqi, 28px)", md: "1.75rem" },
                fontWeight: 700,
                lineHeight: { xs: 1.1, md: 1.25 },
                letterSpacing: { xs: "-0.045em", md: "-0.035em" },
                color: text.strong,
              }}
            >
              {saudacao}
            </Typography>
            <Typography
              sx={{
                m: 0,
                fontSize: { xs: "1.0625rem", md: "0.875rem" },
                lineHeight: { xs: 1.35, md: 1.4 },
                color: { xs: text.strong, md: "text.secondary" },
              }}
            >
              Que bom caminhar
              <Box component="br" sx={{ display: { xs: "inline", md: "none" } }} />{" "}
              com você.
            </Typography>
          </>
        ) : (
          <>
            <Typography
              component="h1"
              sx={{
                m: 0,
                mb: 0.5,
                fontSize: { xs: "clamp(24px, 7cqi, 28px)", md: "1.75rem" },
                fontWeight: 700,
                lineHeight: { xs: 1.15, md: 1.25 },
                letterSpacing: { xs: "-0.04em", md: "-0.035em" },
                color: text.strong,
              }}
            >
              {props.titulo}
            </Typography>
            <Typography
              sx={{
                m: 0,
                maxWidth: { xs: "62%", sm: 360, md: 520 },
                fontSize: { xs: "0.9375rem", md: "0.875rem" },
                lineHeight: 1.4,
                color: { xs: text.strong, md: "text.secondary" },
              }}
            >
              {props.descricao}
            </Typography>
          </>
        )}
      </Box>
    </Box>
  );
}
