"use client";

import { useCallback, useEffect, useState } from "react";
import Box from "@mui/material/Box";
import Typography from "@mui/material/Typography";
import Stack from "@mui/material/Stack";
import Button from "@mui/material/Button";
import {
  autoinscreverCursoMembro,
  getCursosMembro,
  retirarInscricaoCursoMembro,
} from "@/app/actions/area-membro";
import type { CursosMembroDto } from "@/modules/celulas/application/area-membro.service";
import { LoadingBox } from "@/ui/components/feedback/LoadingBox";
import { ErrorBox } from "@/ui/components/feedback/ErrorBox";

export function CursosMembroScreen() {
  const [data, setData] = useState<CursosMembroDto | undefined>();
  const [erro, setErro] = useState<string | null>(null);
  const [salvando, setSalvando] = useState(false);

  const carregar = useCallback(async () => {
    setErro(null);
    const cursos = await getCursosMembro();
    setData(cursos);
  }, []);

  useEffect(() => {
    carregar().catch((error) => {
      setErro(
        error instanceof Error ? error.message : "Erro ao carregar cursos.",
      );
    });
  }, [carregar]);

  const inscrever = async (turmaId: number) => {
    setSalvando(true);
    try {
      await autoinscreverCursoMembro(turmaId);
      await carregar();
    } catch (error) {
      setErro(
        error instanceof Error ? error.message : "Não foi possível inscrever.",
      );
    } finally {
      setSalvando(false);
    }
  };

  const retirar = async (inscricaoId: number) => {
    setSalvando(true);
    try {
      await retirarInscricaoCursoMembro(inscricaoId);
      await carregar();
    } catch (error) {
      setErro(
        error instanceof Error ? error.message : "Não foi possível retirar.",
      );
    } finally {
      setSalvando(false);
    }
  };

  if (erro && !data) return <ErrorBox message={erro} />;
  if (!data) return <LoadingBox />;

  return (
    <Box sx={{ px: 2, py: 3, maxWidth: 560, mx: "auto" }}>
      {erro ? (
        <Typography color="error" sx={{ mb: 2 }}>
          {erro}
        </Typography>
      ) : null}

      <Typography variant="h6" fontWeight={600} gutterBottom>
        Minhas inscrições
      </Typography>
      <Stack spacing={1.5} sx={{ mb: 4 }}>
        {data.inscricoes.length === 0 ? (
          <Typography color="text.secondary">Nenhuma inscrição ativa.</Typography>
        ) : (
          data.inscricoes.map((c) => (
            <Box
              key={c.inscricaoId}
              sx={{
                border: "1px solid",
                borderColor: "divider",
                borderRadius: 2,
                p: 1.5,
              }}
            >
              <Typography fontWeight={600}>{c.cursoNome}</Typography>
              <Typography variant="body2" color="text.secondary">
                {c.turmaNome} · {c.statusLabel}
              </Typography>
              <Button
                size="small"
                color="inherit"
                disabled={salvando}
                onClick={() => retirar(c.inscricaoId)}
                sx={{ mt: 1 }}
              >
                Retirar inscrição
              </Button>
            </Box>
          ))
        )}
      </Stack>

      <Typography variant="h6" fontWeight={600} gutterBottom>
        Turmas disponíveis
      </Typography>
      <Stack spacing={1.5}>
        {data.catalogo.map((t) => (
          <Box
            key={t.turmaId}
            sx={{
              border: "1px solid",
              borderColor: "divider",
              borderRadius: 2,
              p: 1.5,
            }}
          >
            <Typography fontWeight={600}>{t.cursoNome}</Typography>
            <Typography variant="body2" color="text.secondary">
              {t.turmaNome}
            </Typography>
            <Button
              size="small"
              disabled={salvando}
              onClick={() => inscrever(t.turmaId)}
              sx={{ mt: 1 }}
            >
              Inscrever-se
            </Button>
          </Box>
        ))}
      </Stack>
    </Box>
  );
}