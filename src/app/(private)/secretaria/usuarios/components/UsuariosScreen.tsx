"use client";

import { useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import {
  Box,
  Button,
  Chip,
  FormControl,
  IconButton,
  InputAdornment,
  InputLabel,
  MenuItem,
  Pagination,
  Select,
  Stack,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  TextField,
  Typography,
} from "@mui/material";
import Tab from "@mui/material/Tab";
import { TabContext, TabList, TabPanel } from "@mui/lab";
import { Search } from "@mui/icons-material";
import { IconAlertTriangle, IconEye, IconPlus } from "@tabler/icons-react";
import { LoadingBox } from "@/ui/components/feedback/LoadingBox";
import { ErrorBox } from "@/ui/components/feedback/ErrorBox";
import type { ContaUsuarioDto } from "@/modules/controleacesso/application/dtos";
import { Perfil } from "@/modules/controleacesso/domain/types";
import { alpha } from "@mui/material/styles";
import { theme } from "@/ui/utils/theme";
import { usePessoasSemConta } from "../hooks/usePessoasSemConta";
import { useUsuarios } from "../hooks/useUsuarios";
import { rotuloPerfil } from "../lib/perfilLabels";
import {
  ModalCadastroUsuario,
  type CadastroUsuarioValoresIniciais,
} from "./ModalCadastroUsuario";
import { PessoasSemUsuarioPanel } from "./PessoasSemUsuarioPanel";

const STYLE_TAB = {
  fontSize: { xs: "14px", md: "16px" },
  fontWeight: "500",
  minWidth: "unset",
  padding: { xs: 1.5, md: 2.5 },
  color: "text.secondary",
  "&.Mui-selected": { color: theme.palette.text.primary },
} as const;

type AbaUsuarios = "contas" | "sem-usuario";

function TabLabelPessoasSemUsuario({ total }: { total: number }) {
  const comPendencia = total > 0;
  return (
    <Box
      component="span"
      sx={{ display: "inline-flex", alignItems: "center", gap: 0.75 }}
    >
      <Box
        component="span"
        aria-hidden
        sx={{
          display: "inline-flex",
          color: comPendencia
            ? theme.palette.status.warningMuted
            : "text.secondary",
        }}
      >
        <IconAlertTriangle size={17} stroke={2.2} />
      </Box>
      Pessoas sem usuário
      {comPendencia ? (
        <Box
          component="span"
          aria-hidden
          sx={{
            display: "inline-flex",
            alignItems: "center",
            px: 0.75,
            py: 0.125,
            borderRadius: 1.5,
            bgcolor: alpha(theme.palette.status.warningMuted, 0.12),
            color: theme.palette.status.warningMuted,
            fontWeight: 700,
            fontSize: "0.75rem",
            lineHeight: 1.2,
          }}
        >
          {total > 99 ? "99+" : total}
        </Box>
      ) : null}
    </Box>
  );
}

const PAGE_SIZE = 10;
const TODOS = "Todos";

type StatusFiltro = typeof TODOS | "ativa" | "inativa";
type PapelFiltro = typeof TODOS | Perfil;

const PAPEIS_FILTRO: Perfil[] = [
  Perfil.SECRETARIA,
  Perfil.LIDER_CELULA,
  Perfil.AUXILIAR_CELULA,
  Perfil.MEMBRO,
  Perfil.ADMINISTRADOR_IGREJA,
  Perfil.ADMINISTRADOR_SISTEMA,
];

const FILTER_SELECT_SX = {
  minWidth: { xs: "100%", sm: 160 },
  "& .MuiOutlinedInput-root": {
    height: 40,
    backgroundColor: theme.palette.surface.input,
    borderRadius: 2,
    "& fieldset": { borderColor: theme.palette.border.input },
    "&:hover fieldset": { borderColor: theme.palette.border.hover },
    "&.Mui-focused fieldset": { borderColor: theme.palette.primary.main },
  },
  "& .MuiInputLabel-root": {
    fontSize: "0.9rem",
  },
};

function rotuloConta(conta: ContaUsuarioDto): string {
  const nome = conta.nome?.trim();
  if (nome) return nome;
  if (conta.email?.trim()) return conta.email;
  if (conta.telefone?.trim()) return conta.telefone;
  return "Conta sem identificação";
}

function textoBusca(conta: ContaUsuarioDto): string {
  return [conta.nome, conta.email, conta.telefone, ...conta.perfis.map(rotuloPerfil)]
    .filter(Boolean)
    .join(" ")
    .toLowerCase();
}

function StatusBadge({ ativo }: { ativo: boolean }) {
  return (
    <Chip
      label={ativo ? "Ativa" : "Inativa"}
      size="small"
      sx={{
        fontWeight: 600,
        fontSize: "0.75rem",
        borderRadius: 2,
        bgcolor: ativo
          ? alpha(theme.palette.status.successDark, 0.12)
          : alpha(theme.palette.text.secondary, 0.12),
        color: ativo
          ? theme.palette.status.successDark
          : theme.palette.text.secondary,
      }}
    />
  );
}

function filterUsuarios(
  usuarios: ContaUsuarioDto[],
  search: string,
  statusFiltro: StatusFiltro,
  papelFiltro: PapelFiltro,
): ContaUsuarioDto[] {
  const termo = search.trim().toLowerCase();

  return usuarios.filter((conta) => {
    const matchSearch = !termo || textoBusca(conta).includes(termo);
    const matchStatus =
      statusFiltro === TODOS ||
      (statusFiltro === "ativa" && conta.ativo) ||
      (statusFiltro === "inativa" && !conta.ativo);
    const matchPapel =
      papelFiltro === TODOS || conta.perfis.includes(papelFiltro);
    return matchSearch && matchStatus && matchPapel;
  });
}

export function UsuariosScreen() {
  const router = useRouter();
  const [aba, setAba] = useState<AbaUsuarios>("contas");
  const { usuarios, loading, erro, refetch } = useUsuarios();
  const {
    pessoas: pessoasSemConta,
    loading: loadingPessoasSemConta,
    erro: erroPessoasSemConta,
    refetch: refetchPessoasSemConta,
  } = usePessoasSemConta(true);
  const [search, setSearch] = useState("");
  const [statusFiltro, setStatusFiltro] = useState<StatusFiltro>(TODOS);
  const [papelFiltro, setPapelFiltro] = useState<PapelFiltro>(TODOS);
  const [page, setPage] = useState(1);
  const [modalAberto, setModalAberto] = useState(false);
  const [cadastroInicial, setCadastroInicial] =
    useState<CadastroUsuarioValoresIniciais | null>(null);

  const filtrados = useMemo(
    () => filterUsuarios(usuarios, search, statusFiltro, papelFiltro),
    [usuarios, search, statusFiltro, papelFiltro],
  );

  const totalPages = Math.max(1, Math.ceil(filtrados.length / PAGE_SIZE));
  const paginaAtual = Math.min(page, totalPages);
  const inicio = (paginaAtual - 1) * PAGE_SIZE;
  const paginaItens = filtrados.slice(inicio, inicio + PAGE_SIZE);

  const handleSearchChange = (value: string) => {
    setSearch(value);
    setPage(1);
  };

  function abrirCadastro(iniciais?: CadastroUsuarioValoresIniciais) {
    setCadastroInicial(iniciais ?? null);
    setModalAberto(true);
  }

  function fecharCadastro() {
    setModalAberto(false);
    setCadastroInicial(null);
  }

  function handleCadastroSuccess(conta: ContaUsuarioDto) {
    refetch();
    refetchPessoasSemConta();
    fecharCadastro();
    router.push(`/secretaria/usuarios/${conta.id}`);
  }

  if (loading) {
    return (
      <Box
        sx={{
          flex: 1,
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
        }}
      >
        <LoadingBox />
      </Box>
    );
  }

  if (erro) {
    return (
      <Box sx={{ flex: 1 }}>
        <ErrorBox message={erro} />
      </Box>
    );
  }

  return (
    <Box
      sx={{
        width: "100%",
        flex: 1,
        minHeight: 0,
        display: "flex",
        flexDirection: "column",
        position: "relative",
        zIndex: 1,
        bgcolor: theme.palette.background.paper,
        borderRadius: 3,
        px: { xs: 2, md: 2.5 },
        py: { xs: 2, md: 3 },
      }}
    >
      <TabContext value={aba}>
        <Box sx={{ flexShrink: 0, mb: 1 }}>
          <TabList
            onChange={(_, valor: AbaUsuarios) => setAba(valor)}
            TabIndicatorProps={{
              sx: {
                backgroundColor: theme.palette.primary.main,
                borderRadius: "1.5px",
              },
            }}
          >
            <Tab label="Contas de usuário" value="contas" sx={STYLE_TAB} />
            <Tab
              value="sem-usuario"
              sx={STYLE_TAB}
              label={
                <TabLabelPessoasSemUsuario total={pessoasSemConta.length} />
              }
              aria-label={
                pessoasSemConta.length > 0
                  ? `Pessoas sem usuário, ${pessoasSemConta.length} cadastros exigem atenção`
                  : "Pessoas sem usuário, cadastros que podem exigir atenção"
              }
            />
          </TabList>
        </Box>

        <TabPanel value="sem-usuario" sx={{ px: 0, pt: 2, flex: 1, minHeight: 0 }}>
          <PessoasSemUsuarioPanel
            pessoas={pessoasSemConta}
            loading={loadingPessoasSemConta}
            erro={erroPessoasSemConta}
            onCriarUsuario={(iniciais) => abrirCadastro(iniciais)}
          />
        </TabPanel>

        <TabPanel value="contas" sx={{ px: 0, pt: 2, flex: 1, minHeight: 0 }}>
      <Stack
        direction={{ xs: "column", md: "row" }}
        spacing={1.5}
        alignItems={{ xs: "stretch", md: "center" }}
        sx={{ mb: 3, flexShrink: 0 }}
      >
        <TextField
          variant="outlined"
          placeholder="Pesquisar usuários"
          value={search}
          onChange={(e) => handleSearchChange(e.target.value)}
          sx={{
            flex: 1,
            minWidth: { xs: "100%", md: 240 },
            "& .MuiOutlinedInput-root": {
              height: 40,
              backgroundColor: theme.palette.surface.input,
              borderRadius: 2,
              "& fieldset": { borderColor: theme.palette.border.input },
              "&:hover fieldset": { borderColor: theme.palette.border.hover },
              "&.Mui-focused fieldset": {
                borderColor: theme.palette.primary.main,
              },
              "& .MuiInputBase-input::placeholder": {
                color: theme.palette.text.placeholder,
                opacity: 1,
                fontSize: ".9rem",
              },
            },
          }}
          InputProps={{
            startAdornment: (
              <InputAdornment position="start">
                <Search
                  sx={{
                    width: 24,
                    height: 24,
                    color: theme.palette.text.placeholder,
                  }}
                />
              </InputAdornment>
            ),
          }}
        />

        <FormControl size="small" sx={FILTER_SELECT_SX}>
          <InputLabel id="filtro-status-usuarios">Status</InputLabel>
          <Select
            labelId="filtro-status-usuarios"
            label="Status"
            value={statusFiltro}
            onChange={(e) => {
              setStatusFiltro(e.target.value as StatusFiltro);
              setPage(1);
            }}
          >
            <MenuItem value={TODOS}>{TODOS}</MenuItem>
            <MenuItem value="ativa">Ativas</MenuItem>
            <MenuItem value="inativa">Inativas</MenuItem>
          </Select>
        </FormControl>

        <FormControl size="small" sx={FILTER_SELECT_SX}>
          <InputLabel id="filtro-papel-usuarios">Papel</InputLabel>
          <Select
            labelId="filtro-papel-usuarios"
            label="Papel"
            value={papelFiltro}
            onChange={(e) => {
              setPapelFiltro(e.target.value as PapelFiltro);
              setPage(1);
            }}
          >
            <MenuItem value={TODOS}>{TODOS}</MenuItem>
            {PAPEIS_FILTRO.map((papel) => (
              <MenuItem key={papel} value={papel}>
                {rotuloPerfil(papel)}
              </MenuItem>
            ))}
          </Select>
        </FormControl>

        <Button
          variant="contained"
          startIcon={<IconPlus size={18} />}
          onClick={() => abrirCadastro()}
          sx={{
            height: 40,
            px: 2.5,
            borderRadius: 2,
            bgcolor: theme.palette.primary.main,
            textTransform: "none",
            fontWeight: 600,
            whiteSpace: "nowrap",
            "&:hover": { bgcolor: theme.palette.primary.dark },
          }}
        >
          Novo usuário
        </Button>
      </Stack>

      <TableContainer sx={{ flex: 1, minHeight: 0, overflow: "auto" }}>
        <Table sx={{ width: "100%", minWidth: 720, tableLayout: "fixed" }}>
          <TableHead>
            <TableRow>
              {[
                { label: "Nome", width: "22%" },
                { label: "E-mail", width: "22%" },
                { label: "Telefone", width: "14%" },
                { label: "Papéis", width: "22%" },
                { label: "Status", width: "10%" },
                { label: "Ações", width: "10%" },
              ].map((header) => (
                <TableCell
                  key={header.label}
                  sx={{
                    width: header.width,
                    fontWeight: 700,
                    fontSize: "0.8rem",
                    color: "text.secondary",
                    borderBottom: `1px solid ${theme.palette.border.main}`,
                    whiteSpace: "nowrap",
                  }}
                >
                  {header.label}
                </TableCell>
              ))}
            </TableRow>
          </TableHead>
          <TableBody>
            {paginaItens.length === 0 ? (
              <TableRow>
                <TableCell colSpan={6} align="center" sx={{ py: 6 }}>
                  <Typography color="text.secondary">
                    Nenhum usuário encontrado.
                  </Typography>
                </TableCell>
              </TableRow>
            ) : (
              paginaItens.map((conta) => (
                <TableRow
                  key={conta.id}
                  hover
                  sx={{
                    "& td": {
                      borderBottom: `1px solid ${theme.palette.border.main}`,
                    },
                  }}
                >
                  <TableCell
                    sx={{ fontWeight: 600, color: theme.palette.text.primary }}
                  >
                    {rotuloConta(conta)}
                  </TableCell>
                  <TableCell sx={{ color: theme.palette.text.primary }}>
                    {conta.email?.trim() || "—"}
                  </TableCell>
                  <TableCell sx={{ color: theme.palette.text.primary }}>
                    {conta.telefone?.trim() || "—"}
                  </TableCell>
                  <TableCell>
                    <Typography
                      sx={{
                        fontSize: "0.85rem",
                        color: theme.palette.text.primary,
                        overflow: "hidden",
                        textOverflow: "ellipsis",
                        whiteSpace: "nowrap",
                      }}
                    >
                      {conta.perfis.length > 0
                        ? conta.perfis.map(rotuloPerfil).join(", ")
                        : "—"}
                    </Typography>
                  </TableCell>
                  <TableCell>
                    <StatusBadge ativo={conta.ativo} />
                  </TableCell>
                  <TableCell>
                    <Stack direction="row" spacing={0.5} alignItems="center">
                      <IconButton
                        size="small"
                        onClick={() =>
                          router.push(`/secretaria/usuarios/${conta.id}`)
                        }
                        sx={{
                          borderRadius: 1.5,
                          color: theme.palette.primary.main,
                          fontSize: "0.8rem",
                          gap: 0.5,
                          px: 1,
                        }}
                      >
                        <IconEye size={16} />
                        <Typography
                          component="span"
                          sx={{
                            fontSize: "0.8rem",
                            display: { xs: "none", sm: "inline" },
                          }}
                        >
                          Ver detalhes
                        </Typography>
                      </IconButton>
                    </Stack>
                  </TableCell>
                </TableRow>
              ))
            )}
          </TableBody>
        </Table>
      </TableContainer>

      <Box
        sx={{
          display: "flex",
          justifyContent: "center",
          mt: "auto",
          pt: 3,
          flexShrink: 0,
        }}
      >
        <Pagination
          count={totalPages}
          page={paginaAtual}
          onChange={(_, value) => setPage(value)}
          showFirstButton
          showLastButton
          color="primary"
          sx={{
            "& .MuiPaginationItem-root": {
              borderRadius: 1.5,
            },
            "& .Mui-selected": {
              bgcolor: `${theme.palette.primary.main} !important`,
              color: theme.palette.common.white,
            },
          }}
        />
      </Box>
        </TabPanel>
      </TabContext>

      <ModalCadastroUsuario
        open={modalAberto}
        onClose={fecharCadastro}
        onSuccess={handleCadastroSuccess}
        valoresIniciais={cadastroInicial}
      />
    </Box>
  );
}