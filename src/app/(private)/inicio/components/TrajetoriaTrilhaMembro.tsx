"use client";

import { useState } from "react";
import Link from "next/link";
import { Box, Button, Collapse, Stack, Typography } from "@mui/material";
import { alpha } from "@mui/material/styles";
import { IconCheck, IconChevronDown } from "@tabler/icons-react";
import type {
  GrupoComPassosDto,
  PassoDoMembroDto,
  TrajetoriaDoMembroDto,
} from "@/modules/trajetoria/application/dtos";
import { formatarDataCompleta } from "@/ui/utils/datas";
import { theme } from "@/ui/utils/theme";
import { PlantaEtapaAtual } from "@/ui/components/area-membro/SimbolosJardimMembro";
import { CartaoProximoPasso } from "./CartaoProximoPasso";

type Props = {
  trajetoria: TrajetoriaDoMembroDto;
};

const CLASSE_INDICADOR = "indicador-passos";

/** Realce do indicador quando o botão que o contém recebe hover. */
const HOVER_INDICADOR = {
  [`&:hover .${CLASSE_INDICADOR}`]: {
    bgcolor: theme.palette.surface.brandSoft,
    borderColor: theme.palette.primary.main,
  },
};

type IndicadorPassosProps = {
  expandido: boolean;
  texto: string;
};

/** Pílula que sinaliza que o botão ao redor abre a lista de passos. */
function IndicadorPassos({ expandido, texto }: IndicadorPassosProps) {
  const { border, common, primary } = theme.palette;

  return (
    <Box
      component="span"
      className={CLASSE_INDICADOR}
      sx={{
        display: "inline-flex",
        alignItems: "center",
        gap: 0.5,
        flexShrink: 0,
        py: 0.75,
        pl: 1.5,
        pr: 1,
        border: `1px solid ${border.track}`,
        borderRadius: "999px",
        bgcolor: common.white,
        color: primary.dark,
        fontSize: "0.8125rem",
        fontWeight: 700,
        lineHeight: 1.2,
        whiteSpace: "nowrap",
        transition: "background-color 0.2s ease, border-color 0.2s ease",
      }}
    >
      {expandido ? "Ocultar" : texto}
      <IconChevronDown
        size={16}
        stroke={2.25}
        aria-hidden="true"
        style={{
          flexShrink: 0,
          transition: "transform 0.2s ease",
          transform: expandido ? "rotate(180deg)" : "rotate(0deg)",
        }}
      />
    </Box>
  );
}

type ListaPassosFaseProps = {
  passos: PassoDoMembroDto[];
  proximoPassoId: number | null;
};

function ListaPassosFase({ passos, proximoPassoId }: ListaPassosFaseProps) {
  const { border, common, primary, surface, text } = theme.palette;

  return (
    <Stack component="ul" spacing={1} sx={{ listStyle: "none", m: 0, p: 0 }}>
      {passos.map((passo) => {
        const isProximo = passo.id === proximoPassoId;
        const statusPendente = isProximo ? "Seu próximo passo" : "Pendente";
        const statusTexto = passo.concluido
          ? `Concluído${passo.dataConclusao ? ` em ${formatarDataCompleta(passo.dataConclusao)}` : ""}`
          : statusPendente;
        const corFundoPendente = isProximo ? surface.mint : surface.soft;

        return (
          <Box
            component="li"
            key={passo.id}
            sx={{
              display: "flex",
              alignItems: "flex-start",
              justifyContent: "space-between",
              gap: 1.25,
              px: 1.5,
              py: 1,
              borderRadius: "12px",
              bgcolor: passo.concluido ? surface.subtle : corFundoPendente,
              border: `1px solid ${isProximo ? border.mintStrong : border.brandSoft}`,
            }}
          >
            <Box sx={{ display: "flex", alignItems: "flex-start", gap: 1.25, minWidth: 0 }}>
              <Box
                aria-hidden="true"
                sx={{
                  mt: "2px",
                  width: 20,
                  height: 20,
                  flexShrink: 0,
                  borderRadius: "50%",
                  display: "grid",
                  placeItems: "center",
                  bgcolor: passo.concluido ? primary.dark : common.white,
                  border: `1.5px solid ${passo.concluido || isProximo ? primary.dark : border.track}`,
                  color: common.white,
                }}
              >
                {passo.concluido ? <IconCheck size={13} stroke={3} /> : null}
              </Box>
              <Box sx={{ minWidth: 0 }}>
                <Typography
                  sx={{
                    fontSize: "0.9rem",
                    fontWeight: 600,
                    lineHeight: 1.3,
                    color: passo.concluido ? text.secondary : text.primary,
                  }}
                >
                  {passo.nome}
                </Typography>
                <Typography
                  sx={{
                    mt: 0.25,
                    fontSize: "0.78rem",
                    fontWeight: isProximo ? 700 : 400,
                    color: passo.concluido || isProximo ? primary.dark : text.secondary,
                  }}
                >
                  {statusTexto}
                </Typography>
              </Box>
            </Box>
            {!passo.concluido && passo.cursoId != null ? (
              <Button
                component={Link}
                href="/cursos"
                size="small"
                sx={{
                  flexShrink: 0,
                  textTransform: "none",
                  fontWeight: 600,
                  fontSize: "0.8rem",
                  color: primary.dark,
                  minWidth: "auto",
                  px: 1,
                  "&:hover": {
                    bgcolor: alpha(primary.main, 0.08),
                  },
                }}
              >
                Ver curso
              </Button>
            ) : null}
          </Box>
        );
      })}
    </Stack>
  );
}

/** Linha do tempo da trajetória do membro no padrão visual do modelo J. */
export function TrajetoriaTrilhaMembro({ trajetoria }: Props) {
  const [fasesAbertas, setFasesAbertas] = useState<Record<string, boolean>>({});
  const { accent, background, border, common, primary, surface, text } = theme.palette;
  const sombraCartao = `0 0 0 1.5px ${border.mint}, 0 14px 28px -8px ${alpha(accent.navy, 0.2)}`;

  const fases: GrupoComPassosDto[] = trajetoria.grupos.filter((grupo) => grupo.id !== null);
  const semFase = trajetoria.grupos.find((grupo) => grupo.id === null) ?? null;

  const indiceAtual = fases.findIndex((fase) => fase.passos.some((passo) => !passo.concluido));

  // Primeiro passo pendente da trajetória; os passos sem fase só entram depois de todas as fases.
  const grupoAtual = indiceAtual >= 0 ? fases[indiceAtual] : semFase;
  const proximoPasso = grupoAtual?.passos.find((passo) => !passo.concluido) ?? null;
  const proximoPassoId = proximoPasso?.id ?? null;

  const textoProgressoCabecalho = (() => {
    if (fases.length > 0) {
      if (indiceAtual >= 0) return `Etapa ${indiceAtual + 1} de ${fases.length}`;
      return proximoPasso ? "Etapas concluídas" : "Concluída";
    }
    if (semFase) {
      const concluidos = semFase.passos.filter((p) => p.concluido).length;
      return `${concluidos} de ${semFase.passos.length} ${semFase.passos.length === 1 ? "passo" : "passos"}`;
    }
    return "";
  })();

  const toggleFase = (chave: string) => {
    setFasesAbertas((anterior) => ({
      ...anterior,
      [chave]: !anterior[chave],
    }));
  };

  return (
    <Box component="section" aria-label="Minha trajetória">
      <Box
        component="header"
        sx={{
          display: "flex",
          alignItems: "baseline",
          justifyContent: "space-between",
          gap: 1,
          mb: 4,
          mt: 2,
          px: 1.75,
          "@container (max-width: 330px)": {
            px: 1.5,
          },
        }}
      >
        <Typography
          component="h2"
          sx={{
            m: 0,
            fontSize: "1.4rem",
            fontWeight: 700,
            letterSpacing: "-0.035em",
            color: text.primary,
          }}
        >
          Minha trajetória
        </Typography>
        {textoProgressoCabecalho ? (
          <Typography
            component="span"
            sx={{
              color: text.secondary,
              fontSize: "0.9375rem",
              fontWeight: 600,
              whiteSpace: "nowrap",
            }}
          >
            {textoProgressoCabecalho}
          </Typography>
        ) : null}
      </Box>

      {fases.length > 0 ? (
        <Box
          component="ol"
          sx={{
            display: "grid",
            gap: "18px",
            p: 0,
            m: 0,
            listStyle: "none",
          }}
        >
          {fases.map((fase, index) => {
            const chave = String(fase.id ?? `fase-${index}`);
            const concluidos = fase.passos.filter((p) => p.concluido).length;
            const total = fase.passos.length;
            const isConcluida = total > 0 && concluidos === total;
            const isAtual = index === indiceAtual;
            const isLast = index === fases.length - 1;
            const isNextAtual = index + 1 === indiceAtual;
            const isExpandido = Boolean(fasesAbertas[chave]);
            const numeroExibido = fase.numero ?? index + 1;

            if (isAtual) {
              return (
                <Box
                  component="li"
                  key={chave}
                  aria-current="step"
                  sx={{
                    position: "relative",
                    borderRadius: "22px",
                    bgcolor: background.paper,
                    boxShadow: sombraCartao,
                    ...(!isLast && {
                      "&::after": {
                        content: '""',
                        position: "absolute",
                        zIndex: 1,
                        top: "100%",
                        left: 30,
                        height: 24,
                        borderLeft: `2px dashed ${border.track}`,
                        "@container (max-width: 330px)": {
                          left: 28,
                        },
                      },
                    }),
                  }}
                >
                  <Box
                    sx={{
                      position: "relative",
                      pt: 1.75,
                      px: 1.75,
                      pb: 2,
                      borderRadius: "22px 22px 0 0",
                      bgcolor: surface.mint,
                      "@container (max-width: 330px)": {
                        px: 1.5,
                      },
                    }}
                  >
                    <Box
                      sx={{
                        display: "grid",
                        gridTemplateColumns: "34px minmax(0, 1fr)",
                        alignItems: "center",
                        gap: "12px",
                        "@container (max-width: 330px)": {
                          gap: "10px",
                        },
                      }}
                    >
                      <Box
                        component="span"
                        aria-hidden="true"
                        sx={{
                          position: "relative",
                          zIndex: 2,
                          display: "grid",
                          placeItems: "center",
                          width: 34,
                          height: 34,
                          border: `2px solid ${primary.dark}`,
                          borderRadius: "50%",
                          bgcolor: primary.dark,
                          color: common.white,
                          fontSize: "1rem",
                          fontWeight: 700,
                          boxShadow: `0 0 0 4px ${common.white}`,
                        }}
                      >
                        {numeroExibido}
                      </Box>
                      <Box sx={{ minWidth: 0 }}>
                        <Typography
                          sx={{
                            m: 0,
                            color: primary.dark,
                            fontSize: "0.9375rem",
                            fontWeight: 600,
                            lineHeight: 1.2,
                          }}
                        >
                          Você está aqui
                        </Typography>
                        <Typography
                          component="h3"
                          sx={{
                            m: 0,
                            color: text.primary,
                            fontSize: "1.5625rem",
                            fontWeight: 700,
                            lineHeight: 1.15,
                            letterSpacing: "-0.04em",
                            "@container (max-width: 330px)": {
                              fontSize: "1.4375rem",
                            },
                          }}
                        >
                          {fase.nome}
                        </Typography>
                      </Box>
                    </Box>

                    <Box
                      component="button"
                      type="button"
                      aria-expanded={isExpandido}
                      onClick={() => toggleFase(chave)}
                      sx={{
                        display: "block",
                        width: "calc(100% - clamp(78px, 23cqi, 128px))",
                        mt: 1.5,
                        p: 0,
                        border: 0,
                        background: "none",
                        cursor: "pointer",
                        fontFamily: "inherit",
                        fontSize: "1rem",
                        lineHeight: 1.3,
                        color: text.primary,
                        textAlign: "left",
                        borderRadius: "6px",
                        "&:focus-visible": {
                          outline: `2px solid ${primary.dark}`,
                          outlineOffset: 4,
                        },
                        ...HOVER_INDICADOR,
                      }}
                    >
                      <span>
                        <strong>
                          {concluidos} de {total}
                        </strong>{" "}
                        {total === 1 ? "passo concluído" : "passos concluídos"}
                      </span>
                      <Box
                        component="span"
                        aria-hidden="true"
                        sx={{
                          display: "flex",
                          gap: total > 8 ? "3px" : "5px",
                          mt: 1,
                          mb: 1.5,
                        }}
                      >
                        {fase.passos.map((passo, indiceBarra) => {
                          const preenchido = indiceBarra < concluidos;
                          return (
                            <Box
                              key={passo.id}
                              component="span"
                              sx={{
                                flex: 1,
                                height: 9,
                                borderRadius: "9px",
                                bgcolor: preenchido ? primary.dark : common.white,
                                boxShadow: preenchido
                                  ? "none"
                                  : `inset 0 0 0 1px ${border.mintStrong}`,
                              }}
                            />
                          );
                        })}
                      </Box>
                      <IndicadorPassos
                        expandido={isExpandido}
                        texto={'Expandir'}
                      />
                    </Box>

                    <PlantaEtapaAtual />
                  </Box>

                  <Collapse in={isExpandido} unmountOnExit>
                    <Box
                      sx={{
                        px: 1.75,
                        py: 1.5,
                        borderBottom: `1px solid ${border.brandSoft}`,
                        "@container (max-width: 330px)": {
                          px: 1.5,
                        },
                      }}
                    >
                      <ListaPassosFase passos={fase.passos} proximoPassoId={proximoPassoId} />
                    </Box>
                  </Collapse>

                  {proximoPasso ? <CartaoProximoPasso passo={proximoPasso} /> : null}
                </Box>
              );
            }

            const textoTotal = `${total} ${total === 1 ? "passo" : "passos"}`;
            const textoPendente = concluidos > 0 ? `${concluidos} de ${textoTotal}` : textoTotal;
            const textoSituacao = isConcluida ? "Concluída" : textoPendente;

            return (
              <Box
                component="li"
                key={chave}
                sx={{
                  position: "relative",
                  ...(!isLast && {
                    "&::after": {
                      content: '""',
                      position: "absolute",
                      zIndex: 1,
                      top: 34,
                      bottom: isNextAtual ? -34 : -24,
                      left: 30,
                      borderLeft: isConcluida
                        ? `3px solid ${primary.dark}`
                        : `2px dashed ${border.track}`,
                      "@container (max-width: 330px)": {
                        left: 28,
                      },
                    },
                  }),
                }}
              >
                <Box
                  component="button"
                  type="button"
                  aria-expanded={isExpandido}
                  onClick={() => toggleFase(chave)}
                  sx={{
                    width: "100%",
                    display: "grid",
                    gridTemplateColumns: "34px minmax(0, 1fr) auto",
                    alignItems: "center",
                    gap: "12px",
                    px: 1.75,
                    py: 0,
                    border: 0,
                    background: "none",
                    cursor: "pointer",
                    textAlign: "left",
                    fontFamily: "inherit",
                    borderRadius: "12px",
                    "&:focus-visible": {
                      outline: `2px solid ${primary.main}`,
                      outlineOffset: 2,
                    },
                    ...HOVER_INDICADOR,
                    "@container (max-width: 330px)": {
                      px: 1.5,
                      gap: "10px",
                    },
                  }}
                >
                  <Box
                    component="span"
                    aria-hidden="true"
                    sx={{
                      position: "relative",
                      zIndex: 2,
                      display: "grid",
                      placeItems: "center",
                      width: 34,
                      height: 34,
                      border: `2px solid ${isConcluida ? primary.dark : border.track}`,
                      borderRadius: "50%",
                      bgcolor: isConcluida ? primary.dark : background.paper,
                      color: isConcluida ? common.white : text.secondary,
                      fontSize: "1rem",
                      fontWeight: 700,
                      flexShrink: 0,
                    }}
                  >
                    {isConcluida ? <IconCheck size={20} stroke={3} /> : numeroExibido}
                  </Box>
                  <Box component="span" sx={{ display: "block", minWidth: 0 }}>
                    <Typography
                      component="h3"
                      sx={{
                        m: 0,
                        fontSize: "1.0625rem",
                        fontWeight: 600,
                        letterSpacing: "-0.02em",
                        color: text.secondary,
                        lineHeight: 1.3,
                      }}
                    >
                      {fase.nome}
                    </Typography>
                    <Typography
                      component="span"
                      sx={{
                        display: "block",
                        color: isConcluida ? primary.dark : text.secondary,
                        fontSize: "0.8125rem",
                        fontWeight: isConcluida ? 600 : 500,
                        lineHeight: 1.3,
                      }}
                    >
                      {textoSituacao}
                    </Typography>
                  </Box>
                  <IndicadorPassos expandido={isExpandido} texto="Expandir" />
                </Box>

                <Collapse in={isExpandido} unmountOnExit>
                  <Box
                    sx={{
                      pl: "60px",
                      pr: 1.75,
                      pt: 1.25,
                      pb: 0.5,
                      "@container (max-width: 330px)": {
                        pl: "56px",
                        pr: 1.5,
                      },
                    }}
                  >
                    <ListaPassosFase passos={fase.passos} proximoPassoId={proximoPassoId} />
                  </Box>
                </Collapse>
              </Box>
            );
          })}
        </Box>
      ) : null}

      {indiceAtual < 0 && proximoPasso ? (
        <Box
          sx={{
            mt: fases.length > 0 ? 3 : 0,
            mb: fases.length > 0 ? 0 : 2.5,
            borderRadius: "22px",
            bgcolor: background.paper,
            boxShadow: sombraCartao,
          }}
        >
          <CartaoProximoPasso passo={proximoPasso} />
        </Box>
      ) : null}

      {semFase && semFase.passos.length > 0 ? (
        <Box
          sx={{
            mt: fases.length > 0 ? 3 : 0,
            pt: fases.length > 0 ? 2.5 : 0,
            px: 1.75,
            borderTop: fases.length > 0 ? `1px solid ${border.brandSoft}` : "none",
            "@container (max-width: 330px)": {
              px: 1.5,
            },
          }}
        >
          {fases.length > 0 ? (
            <Box
              sx={{
                display: "flex",
                alignItems: "baseline",
                justifyContent: "space-between",
                gap: 1,
                mb: 1.5,
              }}
            >
              <Typography
                component="h3"
                sx={{
                  m: 0,
                  fontSize: "1rem",
                  fontWeight: 700,
                  letterSpacing: "-0.02em",
                  color: text.primary,
                }}
              >
                {semFase.nome}
              </Typography>
              <Typography
                component="span"
                sx={{
                  color: text.secondary,
                  fontSize: "0.875rem",
                  fontWeight: 600,
                }}
              >
                {semFase.passos.filter((p) => p.concluido).length} de {semFase.passos.length}
              </Typography>
            </Box>
          ) : null}
          <ListaPassosFase passos={semFase.passos} proximoPassoId={proximoPassoId} />
        </Box>
      ) : null}
    </Box>
  );
}
