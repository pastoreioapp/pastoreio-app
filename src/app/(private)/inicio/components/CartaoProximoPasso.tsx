"use client";

import Link from "next/link";
import { Box, Button, Typography } from "@mui/material";
import { IconArrowRight, IconSeeding } from "@tabler/icons-react";
import type { PassoDoMembroDto } from "@/modules/trajetoria/application/dtos";
import { IconeLivroPasso } from "@/ui/components/area-membro/IconeLivroPasso";
import { theme } from "@/ui/utils/theme";

type Props = {
  passo: PassoDoMembroDto;
};

/** Destaque do próximo passo do membro. Passos ligados a curso ganham o atalho para os cursos. */
export function CartaoProximoPasso({ passo }: Props) {
  const { accent, common, jardim, primary, surface, text } = theme.palette;
  const temCurso = passo.cursoId != null;

  return (
    <Box
      sx={{
        display: "grid",
        gridTemplateColumns: {
          xs: "54px minmax(0, 1fr)",
          md: temCurso ? "54px minmax(0, 1fr) auto" : "54px minmax(0, 1fr)",
        },
        alignItems: "center",
        gap: "12px",
        pt: 1.5,
        px: 1.75,
        pb: 1.75,
        "@container (max-width: 330px)": {
          gridTemplateColumns: "46px minmax(0, 1fr)",
          gap: "10px",
          px: 1.5,
        },
      }}
    >
      {temCurso ? (
        <IconeLivroPasso />
      ) : (
        <Box
          aria-hidden="true"
          sx={{
            display: "grid",
            placeItems: "center",
            width: "100%",
            aspectRatio: "1",
            borderRadius: "50%",
            bgcolor: surface.mint,
            color: jardim.folhaMuda,
          }}
        >
          <IconSeeding size={30} stroke={1.75} />
        </Box>
      )}
      <Box sx={{ minWidth: 0 }}>
        <Typography
          sx={{
            m: 0,
            color: primary.dark,
            fontSize: "0.9375rem",
            fontWeight: 600,
          }}
        >
          Seu próximo passo
        </Typography>
        <Typography
          component="h4"
          sx={{
            m: 0,
            mt: 0.25,
            fontSize: "1.1875rem",
            fontWeight: 700,
            lineHeight: 1.25,
            letterSpacing: "-0.03em",
            color: text.primary,
            "@container (max-width: 330px)": {
              fontSize: "1.125rem",
            },
          }}
        >
          {passo.nome}
        </Typography>
        {!temCurso ? (
          <Typography
            sx={{
              m: 0,
              mt: 0.5,
              color: text.secondary,
              fontSize: "0.875rem",
              lineHeight: 1.4,
            }}
          >
            Fale com a liderança da sua igreja para dar este passo.
          </Typography>
        ) : null}
      </Box>
      {temCurso ? (
        <Button
          component={Link}
          href="/cursos"
          sx={{
            gridColumn: { xs: "1 / -1", md: "auto" },
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            gap: 1.25,
            minHeight: 52,
            px: { xs: 2, md: 3 },
            borderRadius: "15px",
            fontSize: "1.125rem",
            fontWeight: 700,
            textTransform: "none",
            color: common.white,
            bgcolor: primary.dark,
            boxShadow: "none",
            whiteSpace: "nowrap",
            "&:hover": {
              bgcolor: accent.blueDeep,
              boxShadow: "none",
            },
            "&.Mui-focusVisible": {
              outline: `2px solid ${primary.main}`,
              outlineOffset: 2,
            },
          }}
        >
          Ver o curso
          <IconArrowRight size={22} stroke={2} aria-hidden="true" />
        </Button>
      ) : null}
    </Box>
  );
}
