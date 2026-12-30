"use client";

import { useCallback, useEffect, useState } from "react";
import { listPessoasSemConta } from "@/app/actions/secretaria/usuarios";
import type { MembroListItemDto } from "@/modules/secretaria/application/dtos";

export function usePessoasSemConta(enabled: boolean) {
  const [pessoas, setPessoas] = useState<MembroListItemDto[]>([]);
  const [loading, setLoading] = useState(false);
  const [erro, setErro] = useState<string | null>(null);
  const [fetchTrigger, setFetchTrigger] = useState(0);

  const refetch = useCallback(() => {
    setFetchTrigger((prev) => prev + 1);
  }, []);

  useEffect(() => {
    if (!enabled) return;

    let isMounted = true;

    async function fetchData() {
      try {
        setLoading(true);
        setErro(null);
        const data = await listPessoasSemConta();
        if (!isMounted) return;
        setPessoas(data);
      } catch (error: unknown) {
        if (!isMounted) return;
        setErro(
          error instanceof Error
            ? error.message
            : "Erro ao carregar pessoas sem usuário",
        );
      } finally {
        if (isMounted) setLoading(false);
      }
    }

    void fetchData();

    return () => {
      isMounted = false;
    };
  }, [enabled, fetchTrigger]);

  return { pessoas, loading, erro, refetch };
}