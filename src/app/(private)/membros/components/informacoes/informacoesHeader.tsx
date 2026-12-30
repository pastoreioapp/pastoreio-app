"use client";

import type { PapelCelula } from "@/modules/celulas/domain/papel-celula";
import { getFuncaoCores, getFuncaoLabel } from "../../lib/getFuncaoLabel";
import { Avatar, Box, Button, Typography } from "@mui/material";
import { IconHistory } from "@tabler/icons-react";
import { alpha } from "@mui/material/styles";
import { theme } from "@/ui/utils/theme";

export function InformacaoHeader({
    nome,
    funcao,
    avatarUrl,
    onVerHistorico,
}: {
    nome: string | null;
    funcao: PapelCelula | null;
    avatarUrl?: string | null;
    onVerHistorico: () => void;
}) {
    const displayNome = nome ?? "";
    const displayFuncao = getFuncaoLabel(funcao);
    return (
        <Box
            sx={{
                display: "flex",
                flexDirection: "column",
                alignItems: { xs: "center", md: "flex-start" },
                flexShrink: 0,
                width: "100%",
                mt: { xs: -5, md: -6 },
            }}
        >
            <Avatar
                src={avatarUrl || undefined}
                sx={{
                    width: 96,
                    height: 96,
                    fontSize: 32,
                    fontWeight: 700,
                    bgcolor: theme.palette.primary.main,
                    color: theme.palette.common.white,
                    border: `4px solid ${theme.palette.common.white}`,
                    boxShadow: `0 4px 12px ${alpha(theme.palette.common.black, 0.12)}`,
                }}
            >
                {displayNome.charAt(0) || "?"}
            </Avatar>
            <Typography
                sx={{
                    mt: 1.5,
                    fontSize: "1.125rem",
                    fontWeight: 700,
                    color: theme.palette.text.primary,
                    textAlign: { xs: "center", md: "left" },
                }}
            >
                {displayNome}
            </Typography>
            <Box
                sx={{
                    mt: 1,
                    width: "100%",
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "space-between",
                    gap: 1,
                    flexWrap: "wrap",
                }}
            >
                <Box
                    sx={{
                        ...getFuncaoCores(funcao),
                        py: 0.5,
                        px: 2,
                        borderRadius: 1,
                    }}
                >
                    <Typography sx={{ fontSize: "0.8rem", fontWeight: 600 }}>
                        {displayFuncao}
                    </Typography>
                </Box>
                <Button
                    onClick={onVerHistorico}
                    startIcon={<IconHistory size={16} />}
                    sx={{
                        ml: "auto",
                        textTransform: "none",
                        fontWeight: 600,
                        fontSize: "0.8rem",
                        color: theme.palette.primary.main,
                        px: 1,
                        minWidth: 0,
                        "&:hover": {
                            bgcolor: alpha(theme.palette.primary.main, 0.06),
                        },
                    }}
                >
                    Histórico de células
                </Button>
            </Box>
        </Box>
    );
}
