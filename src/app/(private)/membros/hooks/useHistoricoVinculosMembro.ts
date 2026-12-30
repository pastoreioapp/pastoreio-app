"use client";

import { useEffect, useState } from "react";
import { listHistoricoVinculosDoMembro } from "@/app/actions/celulas";
import type { HistoricoVinculoDto } from "@/modules/celulas/application/dtos";

export function useHistoricoVinculosMembro(
    membroId: number,
    celulaId: number,
    enabled: boolean,
) {
    const [vinculos, setVinculos] = useState<HistoricoVinculoDto[]>([]);
    const [loading, setLoading] = useState(false);
    const [erro, setErro] = useState<string | null>(null);

    useEffect(() => {
        if (!enabled) return;

        let isMounted = true;

        async function fetchData() {
            try {
                setLoading(true);
                setErro(null);
                const data = await listHistoricoVinculosDoMembro(
                    membroId,
                    celulaId,
                );
                if (!isMounted) return;
                setVinculos(data);
            } catch (error: unknown) {
                if (!isMounted) return;
                setVinculos([]);
                setErro(
                    error instanceof Error
                        ? error.message
                        : "Erro ao carregar o histórico de células",
                );
            } finally {
                if (isMounted) setLoading(false);
            }
        }

        fetchData();

        return () => {
            isMounted = false;
        };
    }, [membroId, celulaId, enabled]);

    return { vinculos, loading, erro };
}
