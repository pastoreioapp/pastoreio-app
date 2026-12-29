"use client";

import { useEffect, useState, type ReactNode } from "react";
import { Box, Typography } from "@mui/material";
import {
  IconClock,
  IconMapPin,
  IconUserCheck,
  IconUsersGroup,
} from "@tabler/icons-react";
import { getMinhaCelulaMembro } from "@/app/actions/area-membro";
import type { CelulaMinhaCelulaDto } from "@/modules/celulas/application/area-membro.service";
import { MembroAreaLayout } from "@/ui/components/area-membro/MembroAreaLayout";
import { MembroCartao } from "@/ui/components/area-membro/MembroCartao";
import { MembroEstadoVazio } from "@/ui/components/area-membro/MembroEstadoVazio";
import { MembroSecaoCabecalho } from "@/ui/components/area-membro/MembroSecaoCabecalho";
import { ErrorBox } from "@/ui/components/feedback/ErrorBox";
import { LoadingBox } from "@/ui/components/feedback/LoadingBox";
import { theme } from "@/ui/utils/theme";

type DetalheTileProps = {
  icone: ReactNode;
  rotulo: string;
  children: ReactNode;
};

function DetalheCelulaTile({ icone, rotulo, children }: DetalheTileProps) {
  const { border, primary, surface, text } = theme.palette;

  return (
    <Box
      sx={{
        display: "flex",
        alignItems: "flex-start",
        gap: 1.5,
        p: 2,
        borderRadius: "16px",
        bgcolor: surface.subtle,
        border: `1px solid ${border.brandSoft}`,
      }}
    >
      <Box
        aria-hidden="true"
        sx={{
          width: 38,
          height: 38,
          flexShrink: 0,
          borderRadius: "12px",
          bgcolor: surface.brandSoft,
          color: primary.dark,
          display: "grid",
          placeItems: "center",
        }}
      >
        {icone}
      </Box>
      <Box sx={{ minWidth: 0, flex: 1 }}>
        <Typography
          sx={{
            m: 0,
            fontSize: "0.75rem",
            fontWeight: 700,
            letterSpacing: "0.03em",
            textTransform: "uppercase",
            color: text.secondary,
          }}
        >
          {rotulo}
        </Typography>
        <Box sx={{ mt: 0.5 }}>{children}</Box>
      </Box>
    </Box>
  );
}

export function MinhaCelulaScreen() {
  const [celulas, setCelulas] = useState<CelulaMinhaCelulaDto[] | undefined>();
  const [erro, setErro] = useState<string | null>(null);
  const { background, border, common, primary, surface, text } = theme.palette;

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

  const renderConteudo = () => {
    if (erro) {
      return <ErrorBox message={erro} />;
    }

    if (celulas === undefined) {
      return <LoadingBox />;
    }

    if (celulas.length === 0) {
      return (
        <MembroEstadoVazio
          icone={<IconUsersGroup size={28} stroke={1.75} />}
          titulo="Sem célula vinculada"
          descricao="Você ainda não possui vínculo elegível com uma célula."
        />
      );
    }

    const multiplas = celulas.length > 1;

    return (
      <Box component="section" aria-label="Informações da sua célula">
        <MembroSecaoCabecalho
          titulo={multiplas ? "Suas células" : "Sua célula"}
          meta={multiplas ? `${celulas.length} vínculos ativos` : "Vínculo ativo"}
        />

        <Box
          sx={{
            display: "grid",
            gridTemplateColumns: multiplas
              ? { xs: "1fr", lg: "repeat(2, minmax(0, 1fr))" }
              : "1fr",
            gap: 2.5,
          }}
        >
          {celulas.map((celula) => {
            const horarioFormatado = [celula.dia, celula.horario]
              .filter(Boolean)
              .join(" · ");

            return (
              <MembroCartao
                key={celula.celulaId}
                variant="destaque"
                semPadding
                component="article"
              >
                <Box
                  sx={{
                    display: "flex",
                    alignItems: "center",
                    gap: 1.75,
                    px: { xs: 2, md: 3 },
                    py: { xs: 2, md: 2.5 },
                    bgcolor: surface.mint,
                  }}
                >
                  <Box
                    aria-hidden="true"
                    sx={{
                      width: 44,
                      height: 44,
                      flexShrink: 0,
                      borderRadius: "50%",
                      display: "grid",
                      placeItems: "center",
                      bgcolor: primary.dark,
                      color: common.white,
                      boxShadow: `0 0 0 4px ${common.white}`,
                    }}
                  >
                    <IconUsersGroup size={22} stroke={2} />
                  </Box>
                  <Box sx={{ minWidth: 0, flex: 1 }}>
                    <Box
                      component="span"
                      sx={{
                        display: "inline-block",
                        mb: 0.5,
                        px: 1.25,
                        py: 0.25,
                        borderRadius: "999px",
                        bgcolor: background.paper,
                        border: `1px solid ${border.mintStrong}`,
                        color: primary.dark,
                        fontSize: "0.75rem",
                        fontWeight: 700,
                        lineHeight: 1.3,
                      }}
                    >
                      {celula.categoria ?? "Célula"}
                    </Box>
                    <Typography
                      component="h3"
                      sx={{
                        m: 0,
                        fontSize: { xs: "1.3125rem", md: "1.5rem" },
                        fontWeight: 700,
                        lineHeight: 1.2,
                        letterSpacing: "-0.03em",
                        color: text.primary,
                      }}
                    >
                      {celula.nome}
                    </Typography>
                  </Box>
                </Box>

                <Box
                  sx={{
                    p: { xs: 2, md: 3 },
                    display: "grid",
                    gridTemplateColumns: multiplas
                      ? { xs: "1fr", sm: "repeat(2, minmax(0, 1fr))" }
                      : { xs: "1fr", sm: "repeat(2, minmax(0, 1fr))", md: "repeat(3, minmax(0, 1fr))" },
                    gap: 1.75,
                  }}
                >
                  <DetalheCelulaTile
                    icone={<IconClock size={20} stroke={1.8} />}
                    rotulo="Dia e horário"
                  >
                    <Typography
                      sx={{
                        m: 0,
                        fontSize: "0.95rem",
                        fontWeight: 600,
                        lineHeight: 1.4,
                        color: horarioFormatado ? text.primary : text.disabled,
                      }}
                    >
                      {horarioFormatado || "Não informado"}
                    </Typography>
                  </DetalheCelulaTile>

                  <DetalheCelulaTile
                    icone={<IconMapPin size={20} stroke={1.8} />}
                    rotulo="Local"
                  >
                    <Typography
                      sx={{
                        m: 0,
                        fontSize: "0.95rem",
                        fontWeight: 600,
                        lineHeight: 1.4,
                        color: celula.local ? text.primary : text.disabled,
                      }}
                    >
                      {celula.local ?? "Não informado"}
                    </Typography>
                  </DetalheCelulaTile>

                  <DetalheCelulaTile
                    icone={<IconUserCheck size={20} stroke={1.8} />}
                    rotulo={celula.lideres.length > 1 ? "Líderes" : "Liderança"}
                  >
                    {celula.lideres.length > 0 ? (
                      <Box sx={{ display: "flex", flexWrap: "wrap", gap: 0.75 }}>
                        {celula.lideres.map((lider) => (
                          <Box
                            key={lider}
                            component="span"
                            sx={{
                              display: "inline-flex",
                              alignItems: "center",
                              px: 1.25,
                              py: 0.375,
                              borderRadius: "999px",
                              bgcolor: background.paper,
                              border: `1px solid ${border.brandSoft}`,
                              color: text.primary,
                              fontSize: "0.85rem",
                              fontWeight: 600,
                              lineHeight: 1.3,
                            }}
                          >
                            {lider}
                          </Box>
                        ))}
                      </Box>
                    ) : (
                      <Typography
                        sx={{
                          m: 0,
                          fontSize: "0.95rem",
                          fontWeight: 500,
                          color: text.disabled,
                        }}
                      >
                        Não informado
                      </Typography>
                    )}
                  </DetalheCelulaTile>
                </Box>
              </MembroCartao>
            );
          })}
        </Box>
      </Box>
    );
  };

  return (
    <MembroAreaLayout variant="pagina">
      {renderConteudo()}
    </MembroAreaLayout>
  );
}
