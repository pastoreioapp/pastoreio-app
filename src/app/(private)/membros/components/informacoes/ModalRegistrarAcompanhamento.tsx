"use client";

import { useEffect, useState } from "react";
import {
    Box,
    Button,
    Dialog,
    FormControl,
    FormHelperText,
    MenuItem,
    Select,
    TextField,
    Typography,
} from "@mui/material";
import { DatePicker } from "@mui/x-date-pickers/DatePicker";
import dayjs, { type Dayjs } from "dayjs";
import "dayjs/locale/pt-br";
import { enqueueSnackbar } from "notistack";
import { createAcompanhamentoDoMembro } from "@/app/actions/acompanhamentos";
import {
    OBSERVACOES_ACOMPANHAMENTO_MAX,
    TIPOS_ACOMPANHAMENTO_PASTORAL,
    type TipoAcompanhamentoPastoral,
} from "@/modules/celulas/domain/acompanhamento-pastoral";
import { ModalHeader } from "@/ui/components/modal/ModalHeader";
import { theme } from "@/ui/utils/theme";

type Props = {
    open: boolean;
    membroId: number;
    celulaId: number;
    nomeDoMembro: string;
    onClose: () => void;
    onSuccess: () => void;
};

const TITULO_ID = "modal-registrar-acompanhamento-titulo";

export function ModalRegistrarAcompanhamento({
    open,
    membroId,
    celulaId,
    nomeDoMembro,
    onClose,
    onSuccess,
}: Props) {
    const [data, setData] = useState<Dayjs | null>(dayjs());
    const [tipo, setTipo] = useState<TipoAcompanhamentoPastoral | "">("");
    const [observacoes, setObservacoes] = useState("");
    const [salvando, setSalvando] = useState(false);
    const [erros, setErros] = useState<{ data?: string; tipo?: string }>({});

    useEffect(() => {
        if (!open) return;
        setData(dayjs());
        setTipo("");
        setObservacoes("");
        setErros({});
        setSalvando(false);
    }, [open]);

    function validar(): boolean {
        const proximos: { data?: string; tipo?: string } = {};
        if (!data || !data.isValid()) {
            proximos.data = "Informe a data do acompanhamento.";
        } else if (data.isAfter(dayjs(), "day")) {
            proximos.data = "A data do acompanhamento não pode ser futura.";
        }
        if (!tipo) {
            proximos.tipo = "Informe o tipo do acompanhamento.";
        }
        setErros(proximos);
        return Object.keys(proximos).length === 0;
    }

    async function handleSalvar() {
        if (!validar() || !data || !tipo) return;

        try {
            setSalvando(true);
            await createAcompanhamentoDoMembro(
                {
                    membroId,
                    data: data.format("YYYY-MM-DD"),
                    tipo,
                    observacoes,
                },
                celulaId,
            );
            enqueueSnackbar("Acompanhamento registrado com sucesso!", {
                variant: "success",
                autoHideDuration: 2000,
            });
            onSuccess();
            onClose();
        } catch (error: unknown) {
            enqueueSnackbar(
                error instanceof Error
                    ? error.message
                    : "Erro ao registrar o acompanhamento",
                { variant: "error", autoHideDuration: 3000 },
            );
        } finally {
            setSalvando(false);
        }
    }

    return (
        <Dialog
            open={open}
            onClose={salvando ? undefined : onClose}
            maxWidth="sm"
            fullWidth
            aria-labelledby={TITULO_ID}
        >
            <ModalHeader
                titulo="Registrar acompanhamento"
                subtitulo={nomeDoMembro}
                onClose={onClose}
                fecharDesabilitado={salvando}
                tituloId={TITULO_ID}
            />
            <Box sx={{ px: { xs: 2, md: 3 }, py: 3, display: "flex", flexDirection: "column", gap: 2.5 }}>
                <Box>
                    <Typography
                        sx={{
                            fontSize: "0.75rem",
                            fontWeight: 700,
                            color: erros.data
                                ? theme.palette.status.danger
                                : theme.palette.text.body,
                            mb: 1,
                            textTransform: "uppercase",
                        }}
                    >
                        Data
                    </Typography>
                    <DatePicker
                        format="DD/MM/YYYY"
                        value={data}
                        disableFuture
                        onChange={(valor) => {
                            setData(valor);
                            setErros((atual) => ({ ...atual, data: undefined }));
                        }}
                        slotProps={{
                            textField: {
                                size: "small",
                                fullWidth: true,
                                placeholder: "DD/MM/AAAA",
                                error: Boolean(erros.data),
                                helperText: erros.data,
                            },
                        }}
                    />
                </Box>

                <Box>
                    <Typography
                        sx={{
                            fontSize: "0.75rem",
                            fontWeight: 700,
                            color: erros.tipo
                                ? theme.palette.status.danger
                                : theme.palette.text.body,
                            mb: 1,
                            textTransform: "uppercase",
                        }}
                    >
                        Tipo
                    </Typography>
                    <FormControl fullWidth size="small" error={Boolean(erros.tipo)}>
                        <Select
                            value={tipo}
                            displayEmpty
                            onChange={(event) => {
                                setTipo(
                                    event.target.value as TipoAcompanhamentoPastoral,
                                );
                                setErros((atual) => ({ ...atual, tipo: undefined }));
                            }}
                            sx={{
                                backgroundColor: theme.palette.surface.hover,
                                borderRadius: 2,
                            }}
                        >
                            <MenuItem value="" disabled>
                                Selecione o tipo
                            </MenuItem>
                            {TIPOS_ACOMPANHAMENTO_PASTORAL.map((opcao) => (
                                <MenuItem key={opcao} value={opcao}>
                                    {opcao}
                                </MenuItem>
                            ))}
                        </Select>
                        {erros.tipo ? (
                            <FormHelperText>{erros.tipo}</FormHelperText>
                        ) : null}
                    </FormControl>
                </Box>

                <Box>
                    <Typography
                        sx={{
                            fontSize: "0.75rem",
                            fontWeight: 700,
                            color: theme.palette.text.body,
                            mb: 1,
                            textTransform: "uppercase",
                        }}
                    >
                        Observações
                    </Typography>
                    <TextField
                        value={observacoes}
                        onChange={(event) =>
                            setObservacoes(
                                event.target.value.slice(
                                    0,
                                    OBSERVACOES_ACOMPANHAMENTO_MAX,
                                ),
                            )
                        }
                        placeholder="Opcional"
                        multiline
                        minRows={3}
                        fullWidth
                        inputProps={{ maxLength: OBSERVACOES_ACOMPANHAMENTO_MAX }}
                        helperText={`${observacoes.length}/${OBSERVACOES_ACOMPANHAMENTO_MAX}`}
                    />
                </Box>
            </Box>
            <Box
                sx={{
                    px: { xs: 2, md: 3 },
                    py: 2,
                    display: "flex",
                    justifyContent: "flex-end",
                    gap: 1.5,
                    borderTop: `1px solid ${theme.palette.border.neutral}`,
                }}
            >
                <Button
                    onClick={onClose}
                    disabled={salvando}
                    sx={{ textTransform: "none" }}
                >
                    Cancelar
                </Button>
                <Button
                    variant="contained"
                    onClick={() => void handleSalvar()}
                    disabled={salvando}
                    sx={{ textTransform: "none", fontWeight: 600, borderRadius: 2 }}
                >
                    {salvando ? "Salvando..." : "Registrar"}
                </Button>
            </Box>
        </Dialog>
    );
}
