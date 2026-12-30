import { Box, Chip, Paper, Typography } from "@mui/material";
import { IconNotebook } from "@tabler/icons-react";
import { formatarDataCompleta } from "@/ui/utils/datas";
import { theme } from "@/ui/utils/theme";

type Props = {
    data: string;
    tipoLabel: string;
    observacoes: string | null;
};

export function AcompanhamentoCard({ data, tipoLabel, observacoes }: Props) {
    return (
        <Paper
            elevation={0}
            sx={{
                width: { xs: "100%", sm: "280px" },
                minHeight: 150,
                borderRadius: "12px",
                backgroundColor: theme.palette.surface.tag,
                display: "flex",
                flexDirection: "column",
                gap: 1.35,
                p: 2,
                transition: "0.2s",
                "&:hover": {
                    backgroundColor: theme.palette.surface.track,
                },
            }}
        >
            <Box
                sx={{
                    display: "flex",
                    alignItems: "flex-start",
                    gap: 1,
                }}
            >
                <Box
                    sx={{
                        pt: "1px",
                        display: "flex",
                        alignItems: "center",
                        flexShrink: 0,
                    }}
                >
                    <IconNotebook size={18} color={theme.palette.text.secondary} />
                </Box>
                <Typography
                    title={tipoLabel}
                    sx={{
                        fontSize: "14px",
                        fontWeight: 700,
                        color: theme.palette.text.emphasis,
                        lineHeight: 1.35,
                        wordBreak: "break-word",
                    }}
                >
                    {tipoLabel}
                </Typography>
            </Box>

            <Typography
                sx={{
                    fontSize: "12px",
                    color: theme.palette.text.label,
                    lineHeight: 1.45,
                }}
            >
                <Typography
                    component="span"
                    sx={{
                        fontSize: "12px",
                        fontWeight: 900,
                        color: theme.palette.text.label,
                    }}
                >
                    Data:
                </Typography>{" "}
                {formatarDataCompleta(data)}
            </Typography>

            <Typography
                sx={{
                    fontSize: "12px",
                    color: observacoes
                        ? theme.palette.text.label
                        : "text.disabled",
                    lineHeight: 1.45,
                    wordBreak: "break-word",
                    display: "-webkit-box",
                    WebkitLineClamp: 3,
                    WebkitBoxOrient: "vertical",
                    overflow: "hidden",
                }}
            >
                {observacoes?.trim() || "Sem observações"}
            </Typography>

            <Box sx={{ mt: "auto", pt: 0.5 }}>
                <Chip
                    label="Presença pastoral"
                    size="small"
                    sx={{
                        height: 24,
                        borderRadius: "8px",
                        fontSize: "12px",
                        fontWeight: 700,
                        px: 0.5,
                        color: theme.palette.common.white,
                        backgroundColor: theme.palette.primary.main,
                        "& .MuiChip-label": {
                            px: 1,
                        },
                    }}
                />
            </Box>
        </Paper>
    );
}
