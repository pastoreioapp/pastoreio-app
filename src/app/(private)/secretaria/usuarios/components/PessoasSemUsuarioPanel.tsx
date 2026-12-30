"use client";

import { useMemo, useState } from "react";
import {
  Box,
  IconButton,
  InputAdornment,
  Pagination,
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
import { Search } from "@mui/icons-material";
import { IconUserPlus } from "@tabler/icons-react";
import { LoadingBox } from "@/ui/components/feedback/LoadingBox";
import { ErrorBox } from "@/ui/components/feedback/ErrorBox";
import type { MembroListItemDto } from "@/modules/secretaria/application/dtos";
import { theme } from "@/ui/utils/theme";
import type { CadastroUsuarioValoresIniciais } from "./ModalCadastroUsuario";

const PAGE_SIZE = 10;

const SEARCH_FIELD_SX = {
  flex: 1,
  minWidth: { xs: "100%", md: 320 },
  "& .MuiOutlinedInput-root": {
    height: 40,
    backgroundColor: theme.palette.surface.input,
    borderRadius: 2,
    "& fieldset": { borderColor: theme.palette.border.input },
    "&:hover fieldset": { borderColor: theme.palette.border.hover },
    "&.Mui-focused fieldset": { borderColor: theme.palette.primary.main },
    "& .MuiInputBase-input::placeholder": {
      color: theme.palette.text.placeholder,
      opacity: 1,
      fontSize: ".9rem",
    },
  },
} as const;

function rotuloPessoa(pessoa: MembroListItemDto): string {
  const nome = pessoa.nome?.trim();
  if (nome) return nome;
  if (pessoa.email?.trim()) return pessoa.email;
  if (pessoa.telefone?.trim()) return pessoa.telefone;
  return "Pessoa sem identificação";
}

function textoBusca(pessoa: MembroListItemDto): string {
  return [pessoa.nome, pessoa.email, pessoa.telefone]
    .filter(Boolean)
    .join(" ")
    .toLowerCase();
}

function filterPessoas(
  pessoas: MembroListItemDto[],
  search: string,
): MembroListItemDto[] {
  const termo = search.trim().toLowerCase();
  if (!termo) return pessoas;
  return pessoas.filter((p) => textoBusca(p).includes(termo));
}

type Props = {
  pessoas: MembroListItemDto[];
  loading: boolean;
  erro: string | null;
  onCriarUsuario: (iniciais: CadastroUsuarioValoresIniciais) => void;
};

export function PessoasSemUsuarioPanel({
  pessoas,
  loading,
  erro,
  onCriarUsuario,
}: Props) {
  const [search, setSearch] = useState("");
  const [page, setPage] = useState(1);

  const filtradas = useMemo(
    () => filterPessoas(pessoas, search),
    [pessoas, search],
  );

  const totalPages = Math.max(1, Math.ceil(filtradas.length / PAGE_SIZE));
  const paginaAtual = Math.min(page, totalPages);
  const inicio = (paginaAtual - 1) * PAGE_SIZE;
  const paginaItens = filtradas.slice(inicio, inicio + PAGE_SIZE);

  if (loading) {
    return (
      <Box
        sx={{
          flex: 1,
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          minHeight: 240,
        }}
      >
        <LoadingBox />
      </Box>
    );
  }

  if (erro) {
    return <ErrorBox message={erro} />;
  }

  return (
    <Box
      sx={{
        display: "flex",
        flexDirection: "column",
        flex: 1,
        minHeight: 0,
      }}
    >
      <Typography
        sx={{
          fontSize: "0.9rem",
          color: "text.secondary",
          mb: 2,
          flexShrink: 0,
        }}
      >
        Cadastros ativos de pessoas que ainda não possuem conta de acesso no
        sistema. Ao cadastrar o usuário com o mesmo e-mail ou telefone, o cadastro
        será vinculado automaticamente.
      </Typography>

      <TextField
        variant="outlined"
        placeholder="Pesquisar pessoas"
        value={search}
        onChange={(e) => {
          setSearch(e.target.value);
          setPage(1);
        }}
        sx={{ ...SEARCH_FIELD_SX, mb: 2, flexShrink: 0 }}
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

      <TableContainer sx={{ flex: 1, minHeight: 0, overflow: "auto" }}>
        <Table sx={{ width: "100%", minWidth: 640, tableLayout: "fixed" }}>
          <TableHead>
            <TableRow>
              {[
                { label: "Nome", width: "28%" },
                { label: "E-mail", width: "28%" },
                { label: "Telefone", width: "24%" },
                { label: "Ações", width: "20%" },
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
                <TableCell colSpan={4} align="center" sx={{ py: 6 }}>
                  <Typography color="text.secondary">
                    {pessoas.length === 0
                      ? "Todas as pessoas cadastradas já possuem usuário."
                      : "Nenhuma pessoa encontrada com essa busca."}
                  </Typography>
                </TableCell>
              </TableRow>
            ) : (
              paginaItens.map((pessoa) => (
                <TableRow
                  key={pessoa.id}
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
                    {rotuloPessoa(pessoa)}
                  </TableCell>
                  <TableCell sx={{ color: theme.palette.text.primary }}>
                    {pessoa.email?.trim() || "—"}
                  </TableCell>
                  <TableCell sx={{ color: theme.palette.text.primary }}>
                    {pessoa.telefone?.trim() || "—"}
                  </TableCell>
                  <TableCell>
                    <Stack direction="row" spacing={0.5} alignItems="center">
                      <IconButton
                        size="small"
                        onClick={() =>
                          onCriarUsuario({
                            nome: pessoa.nome?.trim() || undefined,
                            email: pessoa.email?.trim() || undefined,
                            telefone: pessoa.telefone?.trim() || undefined,
                          })
                        }
                        sx={{
                          borderRadius: 1.5,
                          color: theme.palette.primary.main,
                          fontSize: "0.8rem",
                          gap: 0.5,
                          px: 1,
                        }}
                      >
                        <IconUserPlus size={16} />
                        <Typography
                          component="span"
                          sx={{
                            fontSize: "0.8rem",
                            display: { xs: "none", sm: "inline" },
                          }}
                        >
                          Criar usuário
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
            "& .MuiPaginationItem-root": { borderRadius: 1.5 },
            "& .Mui-selected": {
              bgcolor: `${theme.palette.primary.main} !important`,
              color: theme.palette.common.white,
            },
          }}
        />
      </Box>
    </Box>
  );
}