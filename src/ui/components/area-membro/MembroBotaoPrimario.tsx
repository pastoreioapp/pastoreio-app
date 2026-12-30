"use client";

import type { ReactNode } from "react";
import Link from "next/link";
import { Button, CircularProgress } from "@mui/material";
import type { SxProps, Theme } from "@mui/material/styles";
import { theme } from "@/ui/utils/theme";

type Props = {
  children: ReactNode;
  onClick?: () => void;
  href?: string;
  disabled?: boolean;
  loading?: boolean;
  fullWidth?: boolean;
  size?: "medium" | "large";
  startIcon?: ReactNode;
  endIcon?: ReactNode;
  type?: "button" | "submit" | "reset";
  sx?: SxProps<Theme>;
};

/** Botão de ação primária arredondado da área do membro (padrão modelo J). */
export function MembroBotaoPrimario({
  children,
  onClick,
  href,
  disabled = false,
  loading = false,
  fullWidth = false,
  size = "medium",
  startIcon,
  endIcon,
  type = "button",
  sx,
}: Props) {
  const { accent, action, common, primary, text } = theme.palette;
  const isLarge = size === "large";

  const baseSx: SxProps<Theme> = {
    display: "inline-flex",
    alignItems: "center",
    justifyContent: "center",
    gap: 1,
    minHeight: isLarge ? 52 : 44,
    px: isLarge ? 3 : 2.25,
    borderRadius: isLarge ? "15px" : "13px",
    fontSize: isLarge ? "1.0625rem" : "0.9375rem",
    fontWeight: 700,
    textTransform: "none",
    color: common.white,
    bgcolor: primary.dark,
    boxShadow: "none",
    "&:hover": {
      bgcolor: accent.blueDeep,
      boxShadow: "none",
    },
    "&.Mui-focusVisible": {
      outline: `2px solid ${primary.main}`,
      outlineOffset: 2,
    },
    "&.Mui-disabled": {
      bgcolor: action.disabledBackground,
      color: text.disabled,
    },
  };

  const mergedSx: SxProps<Theme> = [
    baseSx,
    ...(Array.isArray(sx) ? sx : sx ? [sx] : []),
  ];

  const resolvedStartIcon = loading ? (
    <CircularProgress size={16} color="inherit" />
  ) : (
    startIcon
  );

  if (href) {
    return (
      <Button
        component={Link}
        href={href}
        fullWidth={fullWidth}
        disabled={disabled || loading}
        startIcon={resolvedStartIcon}
        endIcon={loading ? undefined : endIcon}
        sx={mergedSx}
      >
        {children}
      </Button>
    );
  }

  return (
    <Button
      type={type}
      onClick={onClick}
      fullWidth={fullWidth}
      disabled={disabled || loading}
      startIcon={resolvedStartIcon}
      endIcon={loading ? undefined : endIcon}
      sx={mergedSx}
    >
      {children}
    </Button>
  );
}
