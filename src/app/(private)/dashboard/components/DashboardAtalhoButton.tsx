"use client";

import { Box, Button, Typography, type ButtonProps } from "@mui/material";
import type { ReactElement } from "react";
import { FOCUS_OUTLINE } from "../lib/tokens";
import { alpha } from "@mui/material/styles";
import { theme } from "@/ui/utils/theme";

type Props = {
    onClick?: () => void;
    label: string;
    icon: ReactElement;
    fullWidth?: boolean;
    size?: ButtonProps["size"];
    showAtalhoLabel?: boolean;
};

const GRADIENT = `linear-gradient(135deg, ${theme.palette.primary.dark} 0%, ${theme.palette.primary.main} 42%, ${theme.palette.primary.light} 100%)`;

const ICON_SIZE: Record<NonNullable<Props["size"]>, number> = {
    small: 16,
    medium: 20,
    large: 22,
};

export function DashboardAtalhoButton({
    onClick,
    label,
    icon,
    fullWidth = false,
    size = "medium",
    showAtalhoLabel = false,
}: Props) {
    const iconSize = ICON_SIZE[size ?? "medium"];

    return (
        <Box
            sx={{
                position: "relative",
                width: fullWidth ? "100%" : { xs: "100%", sm: "auto" },
                flexShrink: 0,
            }}
        >
            {showAtalhoLabel && (
                <Typography
                    component="span"
                    sx={{
                        display: "block",
                        mb: 0.75,
                        textAlign: { xs: "center", sm: "right" },
                        fontSize: "0.65rem",
                        fontWeight: 800,
                        letterSpacing: "0.12em",
                        textTransform: "uppercase",
                        color: theme.palette.primary.main,
                    }}
                >
                    Atalho rápido
                </Typography>
            )}

            <Button
                variant="contained"
                onClick={onClick}
                size={size}
                startIcon={
                    <Box component="span" sx={{ display: "flex", "& svg": { width: iconSize, height: iconSize } }}>
                        {icon}
                    </Box>
                }
                sx={{
                    position: "relative",
                    zIndex: 1,
                    width: "100%",
                    textTransform: "none",
                    fontWeight: 800,
                    fontSize:
                        size === "large"
                            ? "1rem"
                            : size === "small"
                              ? "0.8rem"
                              : "0.9rem",
                    letterSpacing: "-0.02em",
                    px: size === "large" ? 3.25 : size === "small" ? 2 : 2.75,
                    py: size === "large" ? 1.5 : size === "small" ? 0.9 : 1.35,
                    borderRadius: 2.5,
                    color: theme.palette.common.white,
                    background: GRADIENT,
                    border: `1px solid ${alpha(theme.palette.common.white, 0.35)}`,
                    boxShadow: `
                        0 2px 4px ${alpha(theme.palette.common.black, 0.12)},
                        0 2px 4px ${alpha(theme.palette.primary.main, 0.48)},
                        inset 0 1px 0 ${alpha(theme.palette.common.white, 0.25)}
                    `,
                    transition: "transform 0.2s ease, box-shadow 0.2s ease, filter 0.2s ease",
                    "&:hover": {
                        background: GRADIENT,
                        filter: "brightness(1.06)",
                        transform: "translateY(-2px)",
                        boxShadow: `
                            0 4px 8px ${alpha(theme.palette.common.black, 0.14)},
                            0 4px 8px ${alpha(theme.palette.primary.main, 0.55)},
                            inset 0 1px 0 ${alpha(theme.palette.common.white, 0.3)}
                        `,
                    },
                    "&:active": {
                        transform: "translateY(0)",
                        filter: "brightness(0.97)",
                    },
                    "& .MuiButton-startIcon": {
                        marginRight: 1,
                        "& svg": {
                            filter: `drop-shadow(0 1px 2px ${alpha(theme.palette.common.black, 0.2)})`,
                        },
                    },
                    ...FOCUS_OUTLINE,
                }}
            >
                {label}
            </Button>
        </Box>
    );
}