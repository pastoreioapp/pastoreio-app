"use client";

import {
    Box,
    Chip,
    Dialog,
    Typography,
} from "@mui/material";
import { IconHome } from "@tabler/icons-react";
import { getFuncaoLabel } from "../../lib/getFuncaoLabel";
import { useHistoricoVinculosMembro } from "../../hooks/useHistoricoVinculosMembro";
import { ModalHeader } from "@/ui/components/modal/ModalHeader";
import { LoadingBox } from "@/ui/components/feedback/LoadingBox";
import { ErrorBox } from "@/ui/components/feedback/ErrorBox";
import { formatarDataCompleta } from "@/ui/utils/datas";
import { alpha } from "@mui/material/styles";
import { theme } from "@/ui/utils/theme";

type Props = {
    open: boolean;
    membroId: number;
    celulaId: number;
    nomeDoMembro: string;
    onClose: () => void;
};

const TITULO_ID = "modal-historico-vinculos-titulo";

function descreverPeriodo(
    dataEntrada: string | null,
    dataSaida: string | null,
): string {
    const entrada = dataEntrada
        ? formatarDataCompleta(dataEntrada)
        : "data não informada";
    if (!dataSaida) {
        return `Desde ${entrada}`;
    }
    return `${entrada} a ${formatarDataCompleta(dataSaida)}`;
}

export function ModalHistoricoVinculos({
    open,
    membroId,
    celulaId,
    nomeDoMembro,
    onClose,
}: Props) {
    const { vinculos, loading, erro } = useHistoricoVinculosMembro(
        membroId,
        celulaId,
        open,
    );

    return (
        <Dialog
            open={open}
            onClose={onClose}
            maxWidth="sm"
            fullWidth
            aria-labelledby={TITULO_ID}
        >
            <ModalHeader
                titulo="Histórico de células"
                subtitulo={nomeDoMembro}
                onClose={onClose}
                tituloId={TITULO_ID}
            />
            <Box sx={{ px: { xs: 2, md: 3 }, py: 3 }}>
                {loading ? <LoadingBox /> : null}
                {erro ? <ErrorBox message={erro} /> : null}
                {!loading && !erro && vinculos.length === 0 ? (
                    <Box
                        sx={{
                            border: `2px dashed ${theme.palette.border.dashed}`,
                            borderRadius: 3,
                            display: "flex",
                            flexDirection: "column",
                            justifyContent: "center",
                            alignItems: "center",
                            gap: 1.5,
                            py: 5,
                            px: 2,
                        }}
                    >
                        <IconHome
                            size={40}
                            stroke={1.5}
                            color={theme.palette.text.secondary}
                        />
                        <Typography
                            sx={{
                                color: "text.secondary",
                                fontSize: "0.95rem",
                                textAlign: "center",
                            }}
                        >
                            Nenhum vínculo com célula foi encontrado para esta
                            pessoa.
                        </Typography>
                    </Box>
                ) : null}
                {!loading && !erro && vinculos.length > 0 ? (
                    <Box
                        sx={{
                            display: "flex",
                            flexDirection: "column",
                            gap: 1.5,
                            maxHeight: "min(60vh, 480px)",
                            overflowY: "auto",
                            pr: 0.5,
                            "&::-webkit-scrollbar": { width: "6px" },
                            "&::-webkit-scrollbar-thumb": {
                                backgroundColor: theme.palette.surface.scrollbar,
                                borderRadius: "10px",
                            },
                        }}
                    >
                        {vinculos.map((vinculo) => (
                            <Box
                                key={vinculo.id}
                                sx={{
                                    border: `1px solid ${theme.palette.border.main}`,
                                    borderRadius: "7px",
                                    py: 1.5,
                                    px: 2,
                                    bgcolor: vinculo.ativo
                                        ? alpha(theme.palette.primary.main, 0.1)
                                        : theme.palette.background.paper,
                                }}
                            >
                                <Box
                                    sx={{
                                        display: "flex",
                                        alignItems: "flex-start",
                                        justifyContent: "space-between",
                                        gap: 1.5,
                                    }}
                                >
                                    <Typography
                                        sx={{
                                            fontWeight: 700,
                                            fontSize: "0.95rem",
                                            color: theme.palette.text.primary,
                                        }}
                                    >
                                        {vinculo.celulaNome}
                                    </Typography>
                                    <Chip
                                        label={vinculo.ativo ? "Atual" : "Encerrado"}
                                        size="small"
                                        sx={{
                                            height: 24,
                                            borderRadius: "8px",
                                            fontSize: "12px",
                                            fontWeight: 700,
                                            color: vinculo.ativo
                                                ? theme.palette.common.white
                                                : theme.palette.text.secondary,
                                            backgroundColor: vinculo.ativo
                                                ? theme.palette.primary.main
                                                : theme.palette.surface.chip,
                                        }}
                                    />
                                </Box>
                                <Typography
                                    sx={{
                                        mt: 0.5,
                                        fontSize: "0.8rem",
                                        color: "text.secondary",
                                    }}
                                >
                                    {getFuncaoLabel(vinculo.papel)}
                                </Typography>
                                <Typography
                                    sx={{
                                        mt: 0.25,
                                        fontSize: "0.8rem",
                                        color: theme.palette.text.body,
                                    }}
                                >
                                    {descreverPeriodo(
                                        vinculo.dataEntrada,
                                        vinculo.dataSaida,
                                    )}
                                </Typography>
                            </Box>
                        ))}
                    </Box>
                ) : null}
            </Box>
        </Dialog>
    );
}
