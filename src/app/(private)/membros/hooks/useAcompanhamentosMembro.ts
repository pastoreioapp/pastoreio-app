"use client";

import { useCallback, useEffect, useState } from "react";
import { listAcompanhamentosDoMembro } from "@/app/actions/acompanhamentos";
import type { AcompanhamentoPastoralDto } from "@/modules/celulas/application/dtos";

export function useAcompanhamentosMembro(
    membroId: number,
    celulaId: number,
) {
    const [acompanhamentos, setAcompanhamentos] = useState<
        AcompanhamentoPastoralDto[]
    >([]);
    const [loading, setLoading] = useState(true);
    const [erro, setErro] = useState<string | null>(null);
    const [fetchTrigger, setFetchTrigger] = useState(0);

    const refetch = useCallback(() => {
        setFetchTrigger((prev) => prev + 1);
    }, []);

    useEffect(() => {
        let isMounted = true;

        async function fetchData() {
            try {
                setLoading(true);
                setErro(null);
                const data = await listAcompanhamentosDoMembro(
                    membroId,
                    celulaId,
                );
                if (!isMounted) return;
                setAcompanhamentos(data);
            } catch (error: unknown) {
                if (!isMounted) return;
                setErro(
                    error instanceof Error
                        ? error.message
                        : "Erro ao carregar acompanhamentos",
                );
            } finally {
                if (isMounted) setLoading(false);
            }
        }

        fetchData();

        return () => {
            isMounted = false;
        };
    }, [membroId, celulaId, fetchTrigger]);

    return { acompanhamentos, loading, erro, refetch };
}
