"use client";

import { useId } from "react";
import { Box } from "@mui/material";
import { theme } from "@/ui/utils/theme";
import { FolhaJardimDef } from "./SimbolosJardimMembro";

/** Ilustração de livro aberto usada nos atalhos e cartões de curso da área do membro. */
export function IconeLivroPasso() {
  const folhaId = `livro-folha-${useId().replace(/:/g, "")}`;
  const { accent, border, common, jardim, primary, surface, visitor } = theme.palette;

  return (
    <Box
      component="svg"
      viewBox="0 0 88 80"
      aria-hidden="true"
      sx={{
        width: "100%",
        height: "auto",
        display: "block",
      }}
    >
      <defs>
        <FolhaJardimDef id={folhaId} />
      </defs>
      <circle cx="44" cy="40" r="39" fill={surface.brandSoft} />
      <use
        href={`#${folhaId}`}
        transform="translate(31 44) scale(-.9 1) rotate(-12)"
        fill={jardim.folhaLivro1}
      />
      <use
        href={`#${folhaId}`}
        transform="translate(55 45) scale(1.05) rotate(-21)"
        fill={jardim.folhaLivro2}
      />
      <path
        d="M8 37Q32 32 44 44Q56 32 80 37L77 66Q56 63 44 70Q32 63 11 66Z"
        fill={accent.navy}
      />
      <path
        d="M12 32Q28 31 44 41Q60 31 76 32L74 61Q57 59 44 67Q31 59 14 61Z"
        fill={primary.main}
      />
      <path d="M17 27Q32 26 44 38V64Q34 55 18 56Z" fill={common.white} />
      <path d="M71 27Q56 26 44 38V64Q54 55 70 56Z" fill={surface.brandSoftEnd} />
      <path
        d="M23 35q10 1 15 6m-15 1q8 0 15 5m12-6q5-5 15-6m-15 12q7-5 15-5"
        fill="none"
        stroke={border.slate}
        strokeLinecap="round"
        strokeWidth="2"
      />
      <path d="M55 51l6-2v18l-3-2-3 4z" fill={primary.main} />
      <path d="M44 12l2 6 5 2-5 2-2 6-2-6-5-2 5-2z" fill={visitor.main} />
    </Box>
  );
}
