"use client";

import { useCallback, useEffect, useState } from "react";
import { Alert, Box, Button, Typography } from "@mui/material";
import { alpha } from "@mui/material/styles";
import {
  IconArrowRight,
  IconBook2,
  IconCalendar,
  IconCheck,
  IconSchool,
} from "@tabler/icons-react";
import {
  autoinscreverCursoMembro,
  getCursosMembro,
  retirarInscricaoCursoMembro,
} from "@/app/actions/area-membro";
import type { CursosMembroDto } from "@/modules/celulas/application/area-membro.service";
import { IconeLivroPasso } from "@/ui/components/area-membro/IconeLivroPasso";
import { MembroAreaLayout } from "@/ui/components/area-membro/MembroAreaLayout";
import { MembroBotaoPrimario } from "@/ui/components/area-membro/MembroBotaoPrimario";
import { MembroCartao } from "@/ui/components/area-membro/MembroCartao";
import { MembroEstadoVazio } from "@/ui/components/area-membro/MembroEstadoVazio";
import { MembroSecaoCabecalho } from "@/ui/components/area-membro/MembroSecaoCabecalho";
import { ErrorBox } from "@/ui/components/feedback/ErrorBox";
import { LoadingBox } from "@/ui/components/feedback/LoadingBox";
import { formatarDataCompleta } from "@/ui/utils/datas";
import { theme } from "@/ui/utils/theme";

function formatarPeriodoTurma(
  dataInicio: string | null,
  dataFim: string | null,
): string | null {
  if (dataInicio && dataFim) {
    return `${formatarDataCompleta(dataInicio)} a ${formatarDataCompleta(dataFim)}`;
  }
  if (dataInicio) {
    return `Início em ${formatarDataCompleta(dataInicio)}`;
  }
  if (dataFim) {
    return `Término em ${formatarDataCompleta(dataFim)}`;
  }
  return null;
}

export function CursosMembroScreen() {
  const [data, setData] = useState<CursosMembroDto | undefined>();
  const [erro, setErro] = useState<string | null>(null);
  const [acaoEmAndamento, setAcaoEmAndamento] = useState<string | null>(null);
  const { background, border, error: errorPalette, primary, status, surface, text } =
    theme.palette;

  const salvando = acaoEmAndamento !== null;

  const carregar = useCallback(async () => {
    setErro(null);
    const cursos = await getCursosMembro();
    setData(cursos);
  }, []);

  useEffect(() => {
    carregar().catch((error) => {
      setErro(
        error instanceof Error ? error.message : "Erro ao carregar cursos.",
      );
    });
  }, [carregar]);

  const inscrever = async (turmaId: number) => {
    setAcaoEmAndamento(`inscrever-${turmaId}`);
    try {
      await autoinscreverCursoMembro(turmaId);
      await carregar();
    } catch (error) {
      setErro(
        error instanceof Error ? error.message : "Não foi possível inscrever.",
      );
    } finally {
      setAcaoEmAndamento(null);
    }
  };

  const retirar = async (inscricaoId: number) => {
    setAcaoEmAndamento(`retirar-${inscricaoId}`);
    try {
      await retirarInscricaoCursoMembro(inscricaoId);
      await carregar();
    } catch (error) {
      setErro(
        error instanceof Error ? error.message : "Não foi possível retirar.",
      );
    } finally {
      setAcaoEmAndamento(null);
    }
  };

  const renderBadgeStatus = (statusCodigo: string, statusLabel: string) => {
    if (statusCodigo === "CONCLUIDO") {
      return (
        <Box
          component="span"
          sx={{
            display: "inline-flex",
            alignItems: "center",
            gap: 0.5,
            px: 1.25,
            py: 0.375,
            borderRadius: "999px",
            bgcolor: status.completedBg,
            color: status.completedText,
            fontSize: "0.75rem",
            fontWeight: 700,
            lineHeight: 1.2,
          }}
        >
          <IconCheck size={13} stroke={2.5} aria-hidden="true" />
          {statusLabel}
        </Box>
      );
    }

    if (statusCodigo === "EM_ANDAMENTO") {
      return (
        <Box
          component="span"
          sx={{
            display: "inline-flex",
            alignItems: "center",
            px: 1.25,
            py: 0.375,
            borderRadius: "999px",
            bgcolor: background.paper,
            border: `1px solid ${border.mintStrong}`,
            color: status.successDeep,
            fontSize: "0.75rem",
            fontWeight: 700,
            lineHeight: 1.2,
          }}
        >
          {statusLabel}
        </Box>
      );
    }

    return (
      <Box
        component="span"
        sx={{
          display: "inline-flex",
          alignItems: "center",
          px: 1.25,
          py: 0.375,
          borderRadius: "999px",
          bgcolor: background.paper,
          border: `1px solid ${border.brandSoft}`,
          color: primary.dark,
          fontSize: "0.75rem",
          fontWeight: 700,
          lineHeight: 1.2,
        }}
      >
        {statusLabel}
      </Box>
    );
  };

  const renderConteudo = () => {
    if (erro && !data) {
      return <ErrorBox message={erro} />;
    }

    if (!data) {
      return <LoadingBox />;
    }

    return (
      <Box sx={{ display: "flex", flexDirection: "column", gap: 4 }}>
        {erro ? (
          <Alert
            severity="error"
            onClose={() => setErro(null)}
            sx={{ borderRadius: "14px" }}
          >
            {erro}
          </Alert>
        ) : null}

        <Box component="section" aria-label="Minhas inscrições">
          <MembroSecaoCabecalho
            titulo="Minhas inscrições"
            meta={
              data.inscricoes.length > 0
                ? `${data.inscricoes.length} ${data.inscricoes.length === 1 ? "inscrição" : "inscrições"}`
                : undefined
            }
          />

          {data.inscricoes.length === 0 ? (
            <MembroEstadoVazio
              icone={<IconSchool size={28} stroke={1.75} />}
              titulo="Nenhuma inscrição ativa"
              descricao="Você ainda não possui inscrições ativas. Escolha uma turma disponível abaixo para iniciar um curso."
            />
          ) : (
            <Box
              sx={{
                display: "grid",
                gridTemplateColumns: {
                  xs: "1fr",
                  md: "repeat(2, minmax(0, 1fr))",
                },
                gap: 2,
              }}
            >
              {data.inscricoes.map((inscricao) => {
                const periodo = formatarPeriodoTurma(
                  inscricao.dataInicio,
                  inscricao.dataFim,
                );
                const concluidoEm = inscricao.dataConclusao
                  ? `Concluído em ${formatarDataCompleta(inscricao.dataConclusao)}`
                  : null;
                const destaqueMint =
                  inscricao.status === "EM_ANDAMENTO" ||
                  inscricao.status === "CONCLUIDO";
                const retirandoEste =
                  acaoEmAndamento === `retirar-${inscricao.inscricaoId}`;

                return (
                  <MembroCartao
                    key={inscricao.inscricaoId}
                    variant="destaque"
                    semPadding
                    component="article"
                    sx={{ display: "flex", flexDirection: "column" }}
                  >
                    <Box
                      sx={{
                        px: { xs: 2, md: 2.5 },
                        py: 2,
                        bgcolor: destaqueMint
                          ? surface.mint
                          : surface.brandSoftStart,
                      }}
                    >
                      <Box sx={{ mb: 1.25 }}>
                        {renderBadgeStatus(inscricao.status, inscricao.statusLabel)}
                      </Box>
                      <Box
                        sx={{
                          display: "grid",
                          gridTemplateColumns: "48px minmax(0, 1fr)",
                          alignItems: "center",
                          gap: 1.5,
                        }}
                      >
                        <IconeLivroPasso />
                        <Box sx={{ minWidth: 0 }}>
                          <Typography
                            component="h3"
                            sx={{
                              m: 0,
                              fontSize: "1.125rem",
                              fontWeight: 700,
                              lineHeight: 1.25,
                              letterSpacing: "-0.025em",
                              color: text.primary,
                            }}
                          >
                            {inscricao.cursoNome}
                          </Typography>
                          <Typography
                            sx={{
                              m: 0,
                              mt: 0.375,
                              fontSize: "0.875rem",
                              fontWeight: 500,
                              color: text.secondary,
                            }}
                          >
                            {inscricao.turmaNome}
                          </Typography>
                        </Box>
                      </Box>
                    </Box>

                    <Box
                      sx={{
                        flex: 1,
                        display: "flex",
                        flexDirection: "column",
                        justifyContent: "space-between",
                        gap: 2,
                        px: { xs: 2, md: 2.5 },
                        py: 2,
                      }}
                    >
                      <Box
                        sx={{
                          display: "flex",
                          alignItems: "center",
                          gap: 1,
                          color: text.secondary,
                        }}
                      >
                        <IconCalendar size={16} stroke={1.8} aria-hidden="true" />
                        <Typography
                          sx={{
                            m: 0,
                            fontSize: "0.85rem",
                            color: text.secondary,
                          }}
                        >
                          {concluidoEm ?? periodo ?? "Datas a confirmar"}
                        </Typography>
                      </Box>

                      <Box sx={{ display: "flex", justifyContent: "flex-end" }}>
                        <Button
                          type="button"
                          variant="outlined"
                          size="small"
                          disabled={salvando}
                          onClick={() => retirar(inscricao.inscricaoId)}
                          sx={{
                            minHeight: 38,
                            px: 1.75,
                            borderRadius: "11px",
                            textTransform: "none",
                            fontSize: "0.85rem",
                            fontWeight: 600,
                            color: text.secondary,
                            borderColor: border.neutral,
                            "&:hover": {
                              borderColor: errorPalette.main,
                              bgcolor: alpha(errorPalette.main, 0.06),
                              color: status.dangerText,
                            },
                            "&.Mui-focusVisible": {
                              outline: `2px solid ${primary.main}`,
                              outlineOffset: 2,
                            },
                          }}
                        >
                          {retirandoEste ? "Retirando..." : "Retirar inscrição"}
                        </Button>
                      </Box>
                    </Box>
                  </MembroCartao>
                );
              })}
            </Box>
          )}
        </Box>

        <Box component="section" aria-label="Turmas disponíveis">
          <MembroSecaoCabecalho
            titulo="Turmas disponíveis"
            meta={
              data.catalogo.length > 0
                ? `${data.catalogo.length} ${data.catalogo.length === 1 ? "turma" : "turmas"}`
                : undefined
            }
          />

          {data.catalogo.length === 0 ? (
            <MembroEstadoVazio
              icone={<IconBook2 size={28} stroke={1.75} />}
              titulo="Nenhuma turma disponível"
              descricao="Não há turmas abertas para inscrição no momento."
            />
          ) : (
            <Box
              sx={{
                display: "grid",
                gridTemplateColumns: {
                  xs: "1fr",
                  md: "repeat(2, minmax(0, 1fr))",
                  xl: "repeat(3, minmax(0, 1fr))",
                },
                gap: 2,
              }}
            >
              {data.catalogo.map((turma) => {
                const periodo = formatarPeriodoTurma(
                  turma.dataInicio,
                  turma.dataFim,
                );
                const inscrevendoEsta =
                  acaoEmAndamento === `inscrever-${turma.turmaId}`;

                return (
                  <MembroCartao
                    key={turma.turmaId}
                    variant="elevado"
                    component="article"
                    sx={{
                      display: "flex",
                      flexDirection: "column",
                      justifyContent: "space-between",
                      gap: 2.25,
                    }}
                  >
                    <Box sx={{ display: "flex", flexDirection: "column", gap: 1.5 }}>
                      <Box sx={{ display: "flex", alignItems: "flex-start", gap: 1.5 }}>
                        <Box
                          aria-hidden="true"
                          sx={{
                            width: 42,
                            height: 42,
                            flexShrink: 0,
                            borderRadius: "13px",
                            bgcolor: surface.brandSoft,
                            color: primary.dark,
                            display: "grid",
                            placeItems: "center",
                          }}
                        >
                          <IconBook2 size={21} stroke={1.8} />
                        </Box>
                        <Box sx={{ minWidth: 0, flex: 1 }}>
                          <Typography
                            component="h3"
                            sx={{
                              m: 0,
                              fontSize: "1.0625rem",
                              fontWeight: 700,
                              lineHeight: 1.25,
                              letterSpacing: "-0.02em",
                              color: text.primary,
                            }}
                          >
                            {turma.cursoNome}
                          </Typography>
                          <Typography
                            sx={{
                              m: 0,
                              mt: 0.375,
                              fontSize: "0.875rem",
                              color: text.secondary,
                            }}
                          >
                            {turma.turmaNome}
                          </Typography>
                        </Box>
                      </Box>

                      {periodo ? (
                        <Box
                          sx={{
                            display: "inline-flex",
                            alignItems: "center",
                            gap: 0.75,
                            px: 1.25,
                            py: 0.625,
                            borderRadius: "10px",
                            bgcolor: surface.subtle,
                            border: `1px solid ${border.brandSoft}`,
                            color: text.secondary,
                            alignSelf: "flex-start",
                          }}
                        >
                          <IconCalendar size={15} stroke={1.8} aria-hidden="true" />
                          <Typography
                            sx={{
                              m: 0,
                              fontSize: "0.8rem",
                              fontWeight: 600,
                              color: text.secondary,
                            }}
                          >
                            {periodo}
                          </Typography>
                        </Box>
                      ) : null}
                    </Box>

                    <MembroBotaoPrimario
                      fullWidth
                      disabled={salvando}
                      loading={inscrevendoEsta}
                      endIcon={<IconArrowRight size={18} stroke={2} aria-hidden="true" />}
                      onClick={() => inscrever(turma.turmaId)}
                    >
                      {inscrevendoEsta ? "Inscrevendo..." : "Inscrever-se"}
                    </MembroBotaoPrimario>
                  </MembroCartao>
                );
              })}
            </Box>
          )}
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
