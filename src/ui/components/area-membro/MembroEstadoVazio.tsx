"use client";

import type { ReactNode } from "react";
import { Box, Typography } from "@mui/material";
import type { SxProps, Theme } from "@mui/material/styles";
import { theme } from "@/ui/utils/theme";

type Props = {
  icone: ReactNode;
  titulo: string;
  descricao: string;
  acao?: ReactNode;
  sx?: SxProps<Theme>;
};

/** Estado vazio padrão das telas da área do membro. */
export function MembroEstadoVazio({ icone, titulo, descricao, acao, sx }: Props) {
  const { border, primary, surface, text } = theme.palette;

  return (
    <Box
      sx={[
        {
          px: { xs: 2.5, md: 4 },
          py: { xs: 4, md: 5 },
          borderRadius: "20px",
          border: `2px dashed ${border.dashed}`,
          bgcolor: surface.subtle,
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          textAlign: "center",
          gap: 1.25,
        },
        ...(Array.isArray(sx) ? sx : sx ? [sx] : []),
      ]}
    >
      <Box
        aria-hidden="true"
        sx={{
          width: 56,
          height: 56,
          borderRadius: "50%",
          bgcolor: surface.brandSoft,
          color: primary.dark,
          display: "grid",
          placeItems: "center",
          mb: 0.5,
        }}
      >
        {icone}
      </Box>
      <Typography
        component="h2"
        sx={{
          m: 0,
          fontSize: "1.0625rem",
          fontWeight: 700,
          letterSpacing: "-0.02em",
          color: text.primary,
        }}
      >
        {titulo}
      </Typography>
      <Typography
        sx={{
          m: 0,
          maxWidth: 420,
          fontSize: "0.9375rem",
          lineHeight: 1.5,
          color: text.secondary,
        }}
      >
        {descricao}
      </Typography>
      {acao ? <Box sx={{ mt: 1 }}>{acao}</Box> : null}
    </Box>
  );
}
