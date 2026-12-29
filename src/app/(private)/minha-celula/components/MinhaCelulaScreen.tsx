"use client";

import { useEffect, useState } from "react";
import Box from "@mui/material/Box";
import Typography from "@mui/material/Typography";
import Stack from "@mui/material/Stack";
import Paper from "@mui/material/Paper";
import { getMinhaCelulaMembro } from "@/app/actions/area-membro";
import type { CelulaMinhaCelulaDto } from "@/modules/celulas/application/area-membro.service";
import { LoadingBox } from "@/ui/components/feedback/LoadingBox";
import { ErrorBox } from "@/ui/components/feedback/ErrorBox";

export function MinhaCelulaScreen() {
  const [celulas, setCelulas] = useState<CelulaMinhaCelulaDto[] | undefined>();
  const [erro, setErro] = useState<string | null>(null);

  useEffect(() => {
    let ativo = true;
    (async () => {
      try {
        const lista = await getMinhaCelulaMembro();
        if (ativo) setCelulas(lista);
      } catch (error) {
        if (ativo) {
          setErro(
            error instanceof Error ? error.message : "Erro ao carregar células.",
          );
        }
      }
    })();
    return () => {
      ativo = false;
    };
  }, []);

  if (erro) return <ErrorBox message={erro} />;
  if (celulas === undefined) return <LoadingBox />;

  if (celulas.length === 0) {
    return (
      <Box sx={{ px: 2, py: 3 }}>
        <Typography color="text.secondary">
          Você ainda não possui vínculo elegível com uma célula.
        </Typography>
      </Box>
    );
  }

  return (
    <Box sx={{ px: 2, py: 3, maxWidth: 560, mx: "auto" }}>
      <Stack spacing={2}>
        {celulas.map((c) => (
          <Paper key={c.celulaId} variant="outlined" sx={{ p: 2.5, borderRadius: 3 }}>
            <Typography fontWeight={700}>{c.nome}</Typography>
            <Typography variant="body2" color="text.secondary">
              {c.categoria ?? "—"}
            </Typography>
            <Typography variant="body2" sx={{ mt: 1 }}>
              {c.dia ?? "—"} · {c.horario ?? "—"}
            </Typography>
            <Typography variant="body2">{c.local ?? "—"}</Typography>
            <Typography variant="body2" sx={{ mt: 1 }}>
              Líderes:{" "}
              {c.lideres.length > 0 ? c.lideres.join(", ") : "—"}
            </Typography>
          </Paper>
        ))}
      </Stack>
    </Box>
  );
}