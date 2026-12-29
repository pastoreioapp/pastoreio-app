"use client";

import { useId } from "react";
import { Box } from "@mui/material";
import { theme } from "@/ui/utils/theme";

type FolhaProps = {
  id: string;
};

/** Definição reutilizável de folha usada no jardim, ramo da etapa atual e ícone de livro. */
export function FolhaJardimDef({ id }: FolhaProps) {
  const { jardim } = theme.palette;

  return (
    <g id={id}>
      <path d="M0 0Q-1-19 27-20Q23 2 0 0Z" />
      <path d="M0 0Q9-10 27-20Q23 2 0 0Z" fill={jardim.folhaSombra} opacity=".22" />
      <path
        d="M0 0Q8-9 19-15"
        stroke={jardim.folhaNervura}
        strokeWidth="1.1"
        fill="none"
        opacity=".65"
      />
    </g>
  );
}

type RamoProps = {
  id?: string;
  folhaId: string;
};

/** Ramo botânico compartilhado entre a paisagem do jardim e o cartão da etapa atual. */
export function RamoJardimGrupo({ id, folhaId }: RamoProps) {
  const { jardim } = theme.palette;
  const folhaHref = `#${folhaId}`;

  return (
    <g id={id}>
      <path
        d="M0 0Q-7-27 5-53"
        stroke={jardim.cauleRamo}
        fill="none"
        strokeWidth="4"
        strokeLinecap="round"
      />
      <use href={folhaHref} transform="translate(-1 -12) rotate(13)" fill={jardim.folhaRamo1} />
      <use
        href={folhaHref}
        transform="translate(-3 -22) scale(-1.1 1.1) rotate(10)"
        fill={jardim.folhaRamo2}
      />
      <use
        href={folhaHref}
        transform="translate(-2 -31) scale(1.3) rotate(1)"
        fill={jardim.folhaRamo3}
      />
      <use
        href={folhaHref}
        transform="translate(1 -43) scale(-.9 1) rotate(-6)"
        fill={jardim.folhaRamo4}
      />
      <use href={folhaHref} transform="translate(3 -49) rotate(-24)" fill={jardim.folhaRamo5} />
    </g>
  );
}

/** Ilustração da planta ancorada no canto inferior direito do cartão da etapa atual. */
export function PlantaEtapaAtual() {
  const rawId = useId().replace(/:/g, "");
  const folhaId = `planta-folha-${rawId}`;
  const { jardim } = theme.palette;

  return (
    <Box
      component="svg"
      viewBox="-40 -84 84 90"
      aria-hidden="true"
      sx={{
        position: "absolute",
        right: 10,
        bottom: 0,
        width: "clamp(64px, 20cqi, 108px)",
        display: "block",
        pointerEvents: "none",
        "@container (max-width: 330px)": {
          right: 6,
          width: "clamp(56px, 20cqi, 72px)",
        },
      }}
    >
      <defs>
        <FolhaJardimDef id={folhaId} />
      </defs>
      <path d="M-40 6Q0-10 44 6Z" fill={jardim.soloPlanta} />
      <RamoJardimGrupo folhaId={folhaId} />
    </Box>
  );
}
