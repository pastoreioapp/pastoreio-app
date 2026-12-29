"use client";

import { useEffect, useState } from "react";
import Box from "@mui/material/Box";
import Typography from "@mui/material/Typography";
import Button from "@mui/material/Button";
import Stack from "@mui/material/Stack";
import Link from "next/link";
import { getTrajetoriaMembro } from "@/app/actions/area-membro";
import type { TrajetoriaDoMembroDto } from "@/modules/trajetoria/application/dtos";
import { LoadingBox } from "@/ui/components/feedback/LoadingBox";
import { ErrorBox } from "@/ui/components/feedback/ErrorBox";

export function InicioMembroScreen() {
  const [data, setData] = useState<TrajetoriaDoMembroDto | null | undefined>(
    undefined,
  );
  const [erro, setErro] = useState<string | null>(null);

  useEffect(() => {
    let ativo = true;
    (async () => {
      try {
        const trajetoria = await getTrajetoriaMembro();
        if (ativo) setData(trajetoria);
      } catch (error) {
        if (ativo) {
          setErro(
            error instanceof Error
              ? error.message
              : "Erro ao carregar a trajetória.",
          );
        }
      }
    })();
    return () => {
      ativo = false;
    };
  }, []);

  if (erro) return <ErrorBox message={erro} />;
  if (data === undefined) return <LoadingBox />;

  if (data == null) {
    return (
      <Box sx={{ px: 2, py: 3 }}>
        <Typography color="text.secondary">
          Ainda não há cadastro de pessoa vinculado à sua conta. Complete seu
          perfil para ver sua trajetória.
        </Typography>
      </Box>
    );
  }

  const totalPassos = data.grupos.reduce((n, g) => n + g.passos.length, 0);
  const concluidos = data.grupos.reduce(
    (n, g) => n + g.passos.filter((p) => p.concluido).length,
    0,
  );

  return (
    <Box sx={{ px: 2, py: 3, maxWidth: 560, mx: "auto" }}>
      <Typography variant="h5" fontWeight={600} gutterBottom>
        Olá!
      </Typography>
      <Typography color="text.secondary" sx={{ mb: 3 }}>
        {data.nome} · {concluidos} de {totalPassos || "—"} passos
      </Typography>

      {totalPassos === 0 ? (
        <Typography color="text.secondary">
          Nenhum passo da trajetória está disponível no momento.
        </Typography>
      ) : (
        <Stack spacing={3}>
          {data.grupos.map((grupo) => (
            <Box key={grupo.id ?? grupo.nome}>
              <Typography
                variant="overline"
                color="text.secondary"
                fontWeight={700}
              >
                {grupo.nome}
              </Typography>
              <Stack spacing={1} sx={{ mt: 1 }}>
                {grupo.passos.map((passo) => (
                  <Box
                    key={passo.id}
                    sx={{
                      border: "1px solid",
                      borderColor: "divider",
                      borderRadius: 2,
                      p: 1.5,
                    }}
                  >
                    <Typography fontWeight={600}>{passo.nome}</Typography>
                    <Typography variant="body2" color="text.secondary">
                      {passo.concluido
                        ? `Concluído${passo.dataConclusao ? ` em ${passo.dataConclusao}` : ""}`
                        : "Pendente"}
                    </Typography>
                    {passo.cursoId != null && !passo.concluido ? (
                      <Button
                        component={Link}
                        href="/cursos"
                        size="small"
                        sx={{ mt: 1 }}
                      >
                        Ver curso
                      </Button>
                    ) : null}
                  </Box>
                ))}
              </Stack>
            </Box>
          ))}
        </Stack>
      )}
    </Box>
  );
}