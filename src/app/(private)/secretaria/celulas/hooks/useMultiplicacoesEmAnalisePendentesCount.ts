"use client";

import { useEffect, useState } from "react";
import { listMultiplicacoesEmAnalise } from "@/app/actions/secretaria/multiplicacoes";

export function useMultiplicacoesEmAnalisePendentesCount() {
  const [pendentes, setPendentes] = useState(0);

  useEffect(() => {
    let isMounted = true;

    async function fetchCount() {
      try {
        const data = await listMultiplicacoesEmAnalise();
        if (!isMounted) return;
        setPendentes(data.length);
      } catch {
        if (!isMounted) return;
        setPendentes(0);
      }
    }

    void fetchCount();

    return () => {
      isMounted = false;
    };
  }, []);

  return { pendentes };
}