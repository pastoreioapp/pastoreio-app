"use client";

import { Box, Typography } from "@mui/material";
import type { ReactElement, ReactNode } from "react";
import { alpha } from "@mui/material/styles";
import { theme } from "@/ui/utils/theme";

type Props = {
    icon: ReactElement;
    children: ReactNode;
    minHeight?: number;
};

/** Painel vazio da coluna de detalhe em telas lista + detalhe. */
export function MasterDetailEmptyState({ icon, children, minHeight = 280 }: Props) {
    return (
        <Box
            sx={{
                border: `2px dashed ${theme.palette.border.dashed}`,
                width: "100%",
                height: "100%",
                minHeight,
                borderRadius: 3,
                bgcolor: theme.palette.background.paper,
                boxShadow: `0 1px 3px ${alpha(theme.palette.common.black, 0.04)}, 0 8px 24px ${alpha(theme.palette.common.black, 0.03)}`,
                display: "flex",
                flexDirection: "column",
                justifyContent: "center",
                alignItems: "center",
                gap: 2,
                px: 2,
                textAlign: "center",
            }}
        >
            {icon}
            <Typography sx={{ color: "text.secondary", fontSize: "16px" }}>
                {children}
            </Typography>
        </Box>
    );
}