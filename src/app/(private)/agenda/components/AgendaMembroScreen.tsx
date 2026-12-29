"use client";

import { useEffect, useState } from "react";
import { Box, Typography } from "@mui/material";
import { alpha } from "@mui/material/styles";
import {
  IconCalendarEvent,
  IconCheck,
  IconHeartHandshake,
  IconSchool,
  IconUsersGroup,
  IconX,
} from "@tabler/icons-react";
import { getAgendaMembro } from "@/app/actions/area-membro";
import type { FrequenciaDoMembroDto } from "@/modules/frequencias/application/dtos";
import { MembroAreaLayout } from "@/ui/components/area-membro/MembroAreaLayout";
import { MembroCartao } from "@/ui/components/area-membro/MembroCartao";
import { MembroEstadoVazio } from "@/ui/components/area-membro/MembroEstadoVazio";
import { MembroSecaoCabecalho } from "@/ui/components/area-membro/MembroSecaoCabecalho";
import { ErrorBox } from "@/ui/components/feedback/ErrorBox";
import { LoadingBox } from "@/ui/components/feedback/LoadingBox";
import { formatarDataCompleta } from "@/ui/utils/datas";
import { theme } from "@/ui/utils/theme";

const MESES_CURTOS = [
  "JAN",
  "FEV",
  "MAR",
  "ABR",
  "MAI",
  "JUN",
  "JUL",
  "AGO",
  "SET",
  "OUT",
  "NOV",
  "DEZ",
] as const;

function extrairDiaMes(data: string): { dia: string; mes: string } | null {
  const partes = data.slice(0, 10).split("-");
  if (partes.length !== 3) return null;
  const indiceMes = Number(partes[1]) - 1;
  const mes = MESES_CURTOS[indiceMes];
  if (!mes) return null;
  return { dia: partes[2], mes };
}

export function AgendaMembroScreen() {
  const [itens, setItens] = useState<FrequenciaDoMembroDto[] | undefined>();
  const [erro, setErro] = useState<string | null>(null);
  const [filtroTipo, setFiltroTipo] = useState<string>("TODOS");

  const {
    background,
    border,
    common,
    error: errorPalette,
    primary,
    status,
    surface,
    text,
    visitor,
  } = theme.palette;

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

  const renderBadgeTipo = (tipo: string, tipoLabel: string) => {
    if (tipo === "CELULA") {
      return (
        <Box
          component="span"
          sx={{
            display: "inline-flex",
            alignItems: "center",
            gap: 0.5,
            px: 1.125,
            py: 0.3,
            borderRadius: "999px",
            bgcolor: surface.mint,
            color: status.successDeep,
            fontSize: "0.75rem",
            fontWeight: 700,
            lineHeight: 1.2,
          }}
        >
          <IconUsersGroup size={13} stroke={2} aria-hidden="true" />
          {tipoLabel}
        </Box>
      );
    }

    if (tipo === "CURSO") {
      return (
        <Box
          component="span"
          sx={{
            display: "inline-flex",
            alignItems: "center",
            gap: 0.5,
            px: 1.125,
            py: 0.3,
            borderRadius: "999px",
            bgcolor: visitor.bg,
            color: visitor.text,
            fontSize: "0.75rem",
            fontWeight: 700,
            lineHeight: 1.2,
          }}
        >
          <IconSchool size={13} stroke={2} aria-hidden="true" />
          {tipoLabel}
        </Box>
      );
    }

    if (tipo === "ACOMPANHAMENTO_PASTORAL") {
      return (
        <Box
          component="span"
          sx={{
            display: "inline-flex",
            alignItems: "center",
            gap: 0.5,
            px: 1.125,
            py: 0.3,
            borderRadius: "999px",
            bgcolor: surface.brandSoft,
            color: primary.dark,
            fontSize: "0.75rem",
            fontWeight: 700,
            lineHeight: 1.2,
          }}
        >
          <IconHeartHandshake size={13} stroke={2} aria-hidden="true" />
          {tipoLabel}
        </Box>
      );
    }

    return (
      <Box
        component="span"
        sx={{
          display: "inline-flex",
          alignItems: "center",
          gap: 0.5,
          px: 1.125,
          py: 0.3,
          borderRadius: "999px",
          bgcolor: surface.tag,
          color: text.secondary,
          fontSize: "0.75rem",
          fontWeight: 700,
          lineHeight: 1.2,
        }}
      >
        <IconCalendarEvent size={13} stroke={2} aria-hidden="true" />
        {tipoLabel}
      </Box>
    );
  };

  const renderConteudo = () => {
    if (erro) {
      return <ErrorBox message={erro} />;
    }

    if (itens === undefined) {
      return <LoadingBox />;
    }

    if (itens.length === 0) {
      return (
        <MembroEstadoVazio
          icone={<IconCalendarEvent size={28} stroke={1.75} />}
          titulo="Nenhum evento na sua agenda"
          descricao="Encontros de célula, aulas de cursos e acompanhamentos pastorais aparecerão aqui conforme forem registrados."
        />
      );
    }

    const tiposDisponiveis = Array.from(
      new Map(itens.map((item) => [item.tipo, item.tipoLabel])).entries(),
    );
    const filtroAtivo =
      filtroTipo !== "TODOS" &&
      tiposDisponiveis.some(([tipo]) => tipo === filtroTipo)
        ? filtroTipo
        : "TODOS";

    const itensFiltrados =
      filtroAtivo === "TODOS"
        ? itens
        : itens.filter((item) => item.tipo === filtroAtivo);

    return (
      <Box component="section" aria-label="Agenda do membro">
        <MembroSecaoCabecalho
          titulo="Sua programação"
          meta={`${itensFiltrados.length} ${itensFiltrados.length === 1 ? "registro" : "registros"}`}
        />

        {tiposDisponiveis.length > 1 ? (
          <Box
            role="group"
            aria-label="Filtrar agenda por tipo"
            sx={{
              display: "flex",
              flexWrap: "wrap",
              gap: 1,
              mb: 2.25,
            }}
          >
            {[
              ["TODOS", "Todos"] as const,
              ...tiposDisponiveis,
            ].map(([valor, rotulo]) => {
              const selecionado = filtroAtivo === valor;
              return (
                <Box
                  key={valor}
                  component="button"
                  type="button"
                  aria-pressed={selecionado}
                  onClick={() => setFiltroTipo(valor)}
                  sx={{
                    px: 1.75,
                    py: 0.75,
                    borderRadius: "999px",
                    border: `1px solid ${selecionado ? primary.dark : border.brandSoft}`,
                    bgcolor: selecionado ? primary.dark : background.paper,
                    color: selecionado ? common.white : text.secondary,
                    fontFamily: "inherit",
                    fontSize: "0.85rem",
                    fontWeight: 600,
                    lineHeight: 1.2,
                    cursor: "pointer",
                    transition: "background-color 0.15s ease, border-color 0.15s ease",
                    "&:hover": {
                      bgcolor: selecionado
                        ? primary.dark
                        : alpha(primary.main, 0.08),
                      borderColor: selecionado ? primary.dark : primary.main,
                    },
                    "&:focus-visible": {
                      outline: `2px solid ${primary.main}`,
                      outlineOffset: 2,
                    },
                  }}
                >
                  {rotulo}
                </Box>
              );
            })}
          </Box>
        ) : null}

        <Box
          sx={{
            display: "grid",
            gridTemplateColumns: {
              xs: "1fr",
              lg: "repeat(2, minmax(0, 1fr))",
            },
            gap: 1.75,
          }}
        >
          {itensFiltrados.map((item) => {
            const dataBadge = extrairDiaMes(item.data);

            return (
              <MembroCartao
                key={item.id}
                variant="lista"
                component="article"
                sx={{
                  display: "flex",
                  alignItems: "flex-start",
                  gap: 1.75,
                }}
              >
                <Box
                  aria-hidden="true"
                  sx={{
                    width: 56,
                    flexShrink: 0,
                    py: 1,
                    px: 0.5,
                    borderRadius: "14px",
                    bgcolor: surface.brandSoft,
                    border: `1px solid ${border.brandSoft}`,
                    textAlign: "center",
                    display: "flex",
                    flexDirection: "column",
                    alignItems: "center",
                    justifyContent: "center",
                  }}
                >
                  {dataBadge ? (
                    <>
                      <Typography
                        component="span"
                        sx={{
                          fontSize: "1.125rem",
                          fontWeight: 700,
                          lineHeight: 1.1,
                          color: primary.dark,
                        }}
                      >
                        {dataBadge.dia}
                      </Typography>
                      <Typography
                        component="span"
                        sx={{
                          mt: 0.25,
                          fontSize: "0.6875rem",
                          fontWeight: 700,
                          letterSpacing: "0.06em",
                          color: text.secondary,
                        }}
                      >
                        {dataBadge.mes}
                      </Typography>
                    </>
                  ) : (
                    <IconCalendarEvent size={20} stroke={1.8} color={primary.dark} />
                  )}
                </Box>

                <Box sx={{ minWidth: 0, flex: 1 }}>
                  <Box
                    sx={{
                      display: "flex",
                      flexWrap: "wrap",
                      alignItems: "center",
                      gap: 0.75,
                      mb: 0.75,
                    }}
                  >
                    {renderBadgeTipo(item.tipo, item.tipoLabel)}
                    <Box
                      component="span"
                      sx={{
                        display: "inline-flex",
                        alignItems: "center",
                        gap: 0.375,
                        px: 1.125,
                        py: 0.3,
                        borderRadius: "999px",
                        bgcolor: item.presente
                          ? status.completedBg
                          : errorPalette.light,
                        color: item.presente
                          ? status.completedText
                          : status.dangerText,
                        fontSize: "0.75rem",
                        fontWeight: 700,
                        lineHeight: 1.2,
                      }}
                    >
                      {item.presente ? (
                        <IconCheck size={13} stroke={2.5} aria-hidden="true" />
                      ) : (
                        <IconX size={13} stroke={2.5} aria-hidden="true" />
                      )}
                      {item.presente ? "Presente" : "Ausente"}
                    </Box>
                  </Box>

                  <Typography
                    component="h3"
                    sx={{
                      m: 0,
                      fontSize: "1rem",
                      fontWeight: 700,
                      lineHeight: 1.3,
                      letterSpacing: "-0.015em",
                      color: text.primary,
                    }}
                  >
                    {item.titulo}
                  </Typography>

                  <Typography
                    sx={{
                      m: 0,
                      mt: 0.375,
                      fontSize: "0.8rem",
                      fontWeight: 500,
                      color: text.secondary,
                    }}
                  >
                    {formatarDataCompleta(item.data)}
                  </Typography>

                  {item.descricao ? (
                    <Typography
                      sx={{
                        m: 0,
                        mt: 0.75,
                        fontSize: "0.875rem",
                        lineHeight: 1.45,
                        color: text.body,
                      }}
                    >
                      {item.descricao}
                    </Typography>
                  ) : null}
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
