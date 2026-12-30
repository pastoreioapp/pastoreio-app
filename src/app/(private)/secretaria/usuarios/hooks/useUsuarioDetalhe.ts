"use client";

import { useCallback, useEffect, useState } from "react";
import { getUsuario } from "@/app/actions/secretaria/usuarios";
import type { ContaUsuarioDto } from "@/modules/controleacesso/application/dtos";

export function useUsuarioDetalhe(contaId: string | null) {
  const [conta, setConta] = useState<ContaUsuarioDto | null>(null);
  const [loading, setLoading] = useState(true);
  const [erro, setErro] = useState<string | null>(null);
  const [fetchTrigger, setFetchTrigger] = useState(0);

  const refetch = useCallback(() => {
    setFetchTrigger((prev) => prev + 1);
  }, []);

  const aplicarConta = useCallback((atualizada: ContaUsuarioDto) => {
    setConta(atualizada);
  }, []);

  useEffect(() => {
    if (!contaId?.trim()) {
      setConta(null);
      setErro("Identificador da conta inválido");
      setLoading(false);
      return;
    }

    const resolvedId = contaId;
    let isMounted = true;

    async function fetchData() {
      try {
        if (fetchTrigger === 0) setLoading(true);
        setErro(null);
        const data = await getUsuario(resolvedId);
        if (!isMounted) return;
        setConta(data);
      } catch (error: unknown) {
        if (!isMounted) return;
        setErro(
          error instanceof Error
            ? error.message
            : "Erro ao carregar detalhes do usuário",
        );
      } finally {
        if (isMounted) setLoading(false);
      }
    }

    void fetchData();

    return () => {
      isMounted = false;
    };
  }, [contaId, fetchTrigger]);

  return { conta, loading, erro, refetch, aplicarConta };
}