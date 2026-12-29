"use client";

import { useEffect, useState } from "react";
import Box from "@mui/material/Box";
import Typography from "@mui/material/Typography";
import Stack from "@mui/material/Stack";
import { getAgendaMembro } from "@/app/actions/area-membro";
import type { FrequenciaDoMembroDto } from "@/modules/frequencias/application/dtos";
import { LoadingBox } from "@/ui/components/feedback/LoadingBox";
import { ErrorBox } from "@/ui/components/feedback/ErrorBox";

export function AgendaMembroScreen() {
  const [itens, setItens] = useState<FrequenciaDoMembroDto[] | undefined>();
  const [erro, setErro] = useState<string | null>(null);

  useEffect(() => {
    let ativo = true;
    (async () => {
      try {
        const agenda = await getAgendaMembro();
        if (ativo) setItens(agenda);
      } catch (error) {
        if (ativo) {
          setErro(
            error instanceof Error ? error.message : "Erro ao carregar agenda.",
          );
        }
      }
    })();
    return () => {
      ativo = false;
    };
  }, []);

  if (erro) return <ErrorBox message={erro} />;
  if (itens === undefined) return <LoadingBox />;

  return (
    <Box sx={{ px: 2, py: 3, maxWidth: 560, mx: "auto" }}>
      <Stack spacing={1.5}>
        {itens.length === 0 ? (
          <Typography color="text.secondary">
            Nenhum evento na sua agenda.
          </Typography>
        ) : (
          itens.map((item) => (
            <Box
              key={item.id}
              sx={{
                border: "1px solid",
                borderColor: "divider",
                borderRadius: 2,
                p: 1.5,
              }}
            >
              <Typography fontWeight={600}>{item.titulo}</Typography>
              <Typography variant="body2" color="text.secondary">
                {item.data} ·{" "}
                {item.tipoLabel} · {item.presente ? "Presente" : "Ausente"}
              </Typography>
              {item.descricao ? (
                <Typography variant="body2" sx={{ mt: 0.5 }}>
                  {item.descricao}
                </Typography>
              ) : null}
            </Box>
          ))
        )}
      </Stack>
    </Box>
  );
}