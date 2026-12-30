"use client";

import type { ElementType, ReactNode } from "react";
import { Box } from "@mui/material";
import { alpha, type SxProps, type Theme } from "@mui/material/styles";
import { theme } from "@/ui/utils/theme";

export type MembroCartaoVariant = "destaque" | "elevado" | "lista";

type Props = {
  variant?: MembroCartaoVariant;
  semPadding?: boolean;
  component?: ElementType;
  children: ReactNode;
  sx?: SxProps<Theme>;
};

/** Cartão padrão da área do membro nas variações destaque (menta), elevado e lista. */
export function MembroCartao({
  variant = "elevado",
  semPadding = false,
  component = "div",
  children,
  sx,
}: Props) {
  const { accent, background, border, shadow } = theme.palette;

  const variantStyles: Record<MembroCartaoVariant, SxProps<Theme>> = {
    destaque: {
      borderRadius: "22px",
      bgcolor: background.paper,
      overflow: "hidden",
      boxShadow: `0 0 0 1.5px ${border.mint}, 0 14px 28px -8px ${alpha(accent.navy, 0.18)}`,
      ...(semPadding ? {} : { p: { xs: 2, md: 2.5 } }),
    },
    elevado: {
      borderRadius: "20px",
      bgcolor: background.paper,
      border: `1px solid ${border.brandSoft}`,
      boxShadow: `0 1px 3px ${alpha(shadow, 0.05)}, 0 10px 24px -10px ${alpha(accent.navy, 0.12)}`,
      overflow: "hidden",
      ...(semPadding ? {} : { p: { xs: 2, md: 2.5 } }),
    },
    lista: {
      borderRadius: "16px",
      bgcolor: background.paper,
      border: `1px solid ${border.brandSoft}`,
      boxShadow: `0 1px 2px ${alpha(shadow, 0.04)}`,
      ...(semPadding ? {} : { px: { xs: 1.75, md: 2 }, py: { xs: 1.5, md: 1.75 } }),
    },
  };

  return (
    <Box
      component={component}
      sx={[
        variantStyles[variant],
        ...(Array.isArray(sx) ? sx : sx ? [sx] : []),
      ]}
    >
      {children}
    </Box>
  );
}
