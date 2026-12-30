"use client";

import { useRouter } from "next/navigation";
import { Box, Button } from "@mui/material";
import { IconArrowLeft } from "@tabler/icons-react";
import { LoadingBox } from "@/ui/components/feedback/LoadingBox";
import { ErrorBox } from "@/ui/components/feedback/ErrorBox";
import { theme } from "@/ui/utils/theme";
import { useUsuarioDetalhe } from "../../hooks/useUsuarioDetalhe";
import { UsuarioDetalhe } from "../../components/UsuarioDetalhe";

type Props = {
  contaId: string;
};

export function UsuarioDetalheScreen({ contaId }: Props) {
  const router = useRouter();
  const { conta, loading, erro, aplicarConta, refetch } = useUsuarioDetalhe(contaId);

  const voltar = () => router.push("/secretaria/usuarios");

  if (loading) {
    return (
      <Box
        sx={{
          flex: 1,
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
        }}
      >
        <LoadingBox />
      </Box>
    );
  }

  if (erro || !conta) {
    return (
      <Box sx={{ flex: 1 }}>
        <Button
          startIcon={<IconArrowLeft size={18} />}
          onClick={voltar}
          sx={{
            mb: 2,
            textTransform: "none",
            color: theme.palette.primary.main,
          }}
        >
          Voltar
        </Button>
        <ErrorBox message={erro ?? "Conta não encontrada"} />
      </Box>
    );
  }

  function handleContaAtualizada(atualizada: Parameters<typeof aplicarConta>[0]) {
    aplicarConta(atualizada);
    refetch();
  }

  return (
    <Box
      sx={{
        width: "100%",
        flex: 1,
        minHeight: 0,
        display: "flex",
        flexDirection: "column",
      }}
    >
      <Button
        startIcon={<IconArrowLeft size={18} />}
        onClick={voltar}
        sx={{
          alignSelf: "flex-start",
          mb: 2,
          textTransform: "none",
          color: theme.palette.primary.main,
          fontWeight: 600,
          flexShrink: 0,
        }}
      >
        Voltar para listagem
      </Button>

      <UsuarioDetalhe conta={conta} onContaAtualizada={handleContaAtualizada} />
    </Box>
  );
}