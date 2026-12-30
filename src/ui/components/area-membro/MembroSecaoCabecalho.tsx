"use client";

import type { ReactNode } from "react";
import { Box, Typography } from "@mui/material";
import type { SxProps, Theme } from "@mui/material/styles";
import { theme } from "@/ui/utils/theme";

type Props = {
  titulo: string;
  meta?: ReactNode;
  acao?: ReactNode;
  sx?: SxProps<Theme>;
};

/** Cabeçalho de seção padrão da área do membro (tipografia do modelo J). */
export function MembroSecaoCabecalho({ titulo, meta, acao, sx }: Props) {
  const { text } = theme.palette;

  return (
    <Box
      component="header"
      sx={[
        {
          display: "flex",
          alignItems: "baseline",
          justifyContent: "space-between",
          flexWrap: "wrap",
          gap: 1,
          mb: 1.75,
          px: { xs: 0.5, md: 0 },
        },
        ...(Array.isArray(sx) ? sx : sx ? [sx] : []),
      ]}
    >
      <Typography
        component="h2"
        sx={{
          m: 0,
          fontSize: "1.25rem",
          fontWeight: 700,
          lineHeight: 1.25,
          letterSpacing: "-0.035em",
          color: text.primary,
        }}
      >
        {titulo}
      </Typography>
      {(meta || acao) ? (
        <Box sx={{ display: "flex", alignItems: "center", gap: 1.5 }}>
          {meta ? (
            <Typography
              component="span"
              sx={{
                color: text.secondary,
                fontSize: "0.9375rem",
                fontWeight: 600,
                whiteSpace: "nowrap",
              }}
            >
              {meta}
            </Typography>
          ) : null}
          {acao}
        </Box>
      ) : null}
    </Box>
  );
}
