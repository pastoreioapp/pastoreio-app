"use client";

import { useId } from "react";
import { Box } from "@mui/material";
import { theme } from "@/ui/utils/theme";
import { FolhaJardimDef, RamoJardimGrupo } from "./SimbolosJardimMembro";

/**
 * Paisagem do jardim (modelo J) usada no banner da área do membro.
 * No mobile ocupa toda a largura; no desktop ancora à direita com máscara suave como o PageBanner.
 */
export function PaisagemJardimMembro() {
  const prefixo = `jardim-${useId().replace(/:/g, "")}`;
  const solId = `${prefixo}-sol`;
  const gramaId = `${prefixo}-grama`;
  const folhaId = `${prefixo}-folha`;
  const brotoId = `${prefixo}-broto`;
  const ramoId = `${prefixo}-ramo`;
  const florId = `${prefixo}-flor`;
  const floresId = `${prefixo}-flores`;
  const matoId = `${prefixo}-mato`;
  const plantasId = `${prefixo}-plantas`;

  const { accent, common, jardim, visitor } = theme.palette;
  const mascaraDesktop = `linear-gradient(90deg, transparent 0%, ${common.black} 38%)`;

  return (
    <Box
      component="svg"
      viewBox="0 0 400 150"
      aria-hidden="true"
      sx={{
        position: "absolute",
        zIndex: 0,
        left: { xs: 0, md: "auto" },
        right: { xs: "auto", md: 0 },
        bottom: {
          xs: "calc(24px - 6.5cqi)",
          sm: "-16px",
          md: 0,
        },
        width: { xs: "100%", md: "auto" },
        height: { xs: "auto", md: "100%" },
        aspectRatio: { md: "400 / 150" },
        display: "block",
        overflow: { xs: "visible", md: "hidden" },
        pointerEvents: "none",
        // Dissolve a borda esquerda da paisagem antes do texto no desktop (padrão PageBanner).
        maskImage: { xs: "none", md: mascaraDesktop },
        WebkitMaskImage: { xs: "none", md: mascaraDesktop },
      }}
    >
      <defs>
        <radialGradient id={solId}>
          <stop stopColor={visitor.chip} />
          <stop offset="1" stopColor={visitor.bg} stopOpacity="0" />
        </radialGradient>
        <linearGradient id={gramaId} x2="0" y2="1">
          <stop stopColor={jardim.gramaInicio} />
          <stop offset="1" stopColor={jardim.gramaFim} />
        </linearGradient>
        <FolhaJardimDef id={folhaId} />
        <g id={brotoId}>
          <path
            d="M0 0Q1-15-4-23M0-12Q1-19 7-23"
            fill="none"
            stroke={jardim.cauleBroto}
            strokeWidth="3"
            strokeLinecap="round"
          />
          <use
            href={`#${folhaId}`}
            transform="translate(-1 -15) scale(-.88 .88) rotate(-6)"
            fill={jardim.folhaBrotoEscura}
          />
          <use
            href={`#${folhaId}`}
            transform="translate(1 -17) rotate(-7)"
            fill={jardim.folhaBrotoClara}
          />
        </g>
        <RamoJardimGrupo id={ramoId} folhaId={folhaId} />
        <g id={florId}>
          <path d="M0-4C-14-15-16 4-6 2C-16 13 2 15 1 6C6 18 18 2 7 1C19-5 3-16 3-6C6-15-10-15 0-4Z" />
          <circle r="3" fill={jardim.mioloFlor} />
        </g>
        <g id={floresId}>
          <path
            d="M-24 10Q-42 4-26-11Q-22-29-5-19Q7-34 18-16Q42-16 30 4Q34 20 12 16Q-6 32-24 10"
            fill={jardim.buqueBase}
          />
          <use href={`#${florId}`} transform="translate(-24 -9) scale(1.1)" fill={jardim.flor1} />
          <use href={`#${florId}`} transform="translate(6 -18) scale(1.35)" fill={jardim.flor2} />
          <use href={`#${florId}`} transform="translate(21 -4)" fill={jardim.flor3} />
          <use href={`#${florId}`} transform="translate(-7 2) scale(.85)" fill={jardim.flor4} />
          <use href={`#${florId}`} transform="translate(10 10) scale(.6)" fill={jardim.flor5} />
          <path
            d="M-25 9q4-7 11-4-3 8-11 4m33-9q-4-8-10-7 2 7 10 7"
            fill={jardim.buqueSombra}
            opacity=".55"
          />
        </g>
        <g id={matoId}>
          <path
            d="M-12 0Q-23-8-21-16Q-8-12-6-5Q-15-24-7-30Q0-23 0-7Q3-23 16-21Q14-9 8-7Q18-14 22-10L11 0"
            fill={jardim.mato}
          />
          <use
            href={`#${florId}`}
            transform="translate(-6 -24) scale(.37)"
            fill={jardim.florMatoClara}
          />
          <use
            href={`#${florId}`}
            transform="translate(15 -15) scale(.29)"
            fill={jardim.florMatoPessego}
          />
        </g>
        <g id={plantasId}>
          <g fill={jardim.sombraPlanta} opacity=".35">
            <ellipse cx="50" cy="262" rx="16" ry="3" />
            <ellipse cx="150" cy="260" rx="26" ry="4" />
            <ellipse cx="250" cy="259" rx="31" ry="5" />
            <ellipse cx="350" cy="257" rx="42" ry="6" />
          </g>
          <use href={`#${brotoId}`} transform="translate(50 262) scale(.88)" />
          <use href={`#${ramoId}`} transform="translate(150 260)" />
          <g transform="translate(250 259)">
            <path
              d="M-5 0Q2-22-5-45L-22-62Q-8-55-3-49L-4-85Q-1-65 2-38L23-61Q19-49 3-32L5 0Z"
              fill={jardim.troncoMuda}
            />
            <use href={`#${ramoId}`} transform="translate(-5 -43) rotate(-27) scale(.75)" />
            <use href={`#${ramoId}`} transform="translate(4 -35) rotate(27) scale(.73)" />
            <use href={`#${ramoId}`} transform="translate(-4 -63) rotate(4) scale(.76)" />
            <use
              href={`#${folhaId}`}
              transform="translate(-1 -29) scale(-1 1) rotate(14)"
              fill={jardim.folhaMuda}
            />
            <use
              href={`#${florId}`}
              transform="translate(-18 -85) scale(.62)"
              fill={jardim.florMuda1}
            />
            <use
              href={`#${florId}`}
              transform="translate(23 -63) scale(.52)"
              fill={jardim.florMuda2}
            />
          </g>
          <path
            d="M290 159Q261 145 280 118Q273 94 304 93Q304 54 355 71Q381 62 400 88V168Q378 190 359 173Q343 198 323 173Q292 185 290 159"
            fill={jardim.copaArvore}
          />
          <path
            d="M332 257C353 226 346 203 340 178Q326 158 304 155L285 129Q311 154 326 151L313 114Q327 145 340 155Q329 113 352 90Q338 130 354 173Q376 157 391 124Q388 152 373 166L399 154Q373 175 356 188Q359 239 368 257Q350 252 332 257Z"
            fill={jardim.troncoArvore}
          />
          <path
            d="M336 253Q357 210 342 173L312 148Q327 153 345 170Q357 214 347 251"
            fill={jardim.troncoLuz}
          />
          <use href={`#${floresId}`} transform="translate(297 124) scale(.92)" />
          <use href={`#${floresId}`} transform="translate(335 137) rotate(17) scale(.86)" />
          <use href={`#${floresId}`} transform="translate(384 119) scale(1.24)" />
          <use href={`#${floresId}`} transform="translate(308 92) rotate(-22) scale(1.2)" />
          <use href={`#${floresId}`} transform="translate(353 80) scale(1.35)" />
          <use href={`#${floresId}`} transform="translate(398 79) scale(.92)" />
          <use href={`#${floresId}`} transform="translate(403 147) scale(.75)" />
          <g fill={jardim.petala}>
            <path d="M256 144q4-9 11-7-3 9-11 7m53 52q-6-7-12-4 6 9 12 4m75 10q6-7 11-3-4 6-11 3" />
            <circle cx="281" cy="165" r="3" />
            <circle cx="319" cy="180" r="2" />
          </g>
        </g>
      </defs>

      <circle cx="312" cy="52" r="120" fill={`url(#${solId})`} />
      <circle cx="312" cy="52" r="20" fill={common.white} />
      <path d="M252 62q22-2 29-7t18 1q14 0 18 4z" fill={common.white} opacity=".7" />
      <path
        d="M239 35q8-1 13 5 2-7 10-9m9-16q6 0 10 4 3-5 8-6m-9 32q4-1 8 3 2-5 7-6"
        transform="translate(41 12) scale(.7)"
        fill="none"
        stroke={accent.blue}
        strokeWidth="2"
        strokeLinecap="round"
      />
      <path
        d="M0 108Q60 98 130 104C220 112 250 78 320 84L400 62V150H0Z"
        fill={jardim.colinaClara}
      />
      <path
        d="M0 114Q70 100 160 108T310 94Q360 76 400 80V150H0Z"
        fill={jardim.colinaSuave}
      />
      <path
        d="M0 118Q90 106 180 111T320 104Q360 98 400 97V150H0Z"
        fill={jardim.colinaMedia}
      />
      <path d="M0 118Q90 112 200 114T400 108V150H0Z" fill={`url(#${gramaId})`} />
      <path
        d="M0 122C90 116 130 124 220 117S340 118 400 113V150H0Z"
        fill={jardim.colinaViva}
      />
      <use href={`#${plantasId}`} transform="translate(216 -1.6) scale(.46)" />
      <path d="M0 123Q100 130 210 124T400 117V150H0Z" fill={jardim.colinaFunda} />
      <use href={`#${matoId}`} transform="translate(8 127) scale(.7)" />
      <use href={`#${matoId}`} transform="translate(96 129) scale(.42)" />
      <use href={`#${matoId}`} transform="translate(186 128) scale(.5)" />
      <use href={`#${matoId}`} transform="translate(308 126) scale(.42)" />
      <use href={`#${matoId}`} transform="translate(394 122) scale(.62)" />
      <path d="M0 128Q100 132 205 129T400 123V150H0Z" fill={jardim.colinaEscura} />
    </Box>
  );
}
