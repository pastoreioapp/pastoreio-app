import path from "node:path";
import { ESLint } from "eslint";
import { describe, expect, it } from "vitest";

const raiz = path.resolve(__dirname, "../../..");

async function mensagens(codigo: string, filePath: string) {
  const eslint = new ESLint({
    cwd: raiz,
    useEslintrc: true,
  });
  const [resultado] = await eslint.lintText(codigo, {
    filePath: path.join(raiz, filePath),
  });
  return (resultado?.messages ?? []).filter(
    (mensagem) => mensagem.ruleId === "limites-camada/limites-camada",
  );
}

describe("limites de camada", () => {
  it("aceita domain puro e application com repositório da própria feature", async () => {
    expect(
      await mensagens(
        'import { normalizarEmailCadastro } from "./contato-cadastro";\n',
        "src/modules/secretaria/domain/associacao-conta-cadastro.ts",
      ),
    ).toHaveLength(0);

    expect(
      await mensagens(
        'import type { MembroRepository } from "../infra/membro.repository";\n',
        "src/modules/secretaria/application/membro.service.ts",
      ),
    ).toHaveLength(0);
  });

  it("aceita DTO só como tipo na UI", async () => {
    expect(
      await mensagens(
        'import type { MembroListItemDto } from "@/modules/secretaria/application/dtos";\n',
        "src/ui/components/exemplo.tsx",
      ),
    ).toHaveLength(0);
  });

  it("recusa domain com framework, infra relativa e alias", async () => {
    const react = await mensagens(
      'import { useState } from "react";\n',
      "src/modules/secretaria/domain/contato-cadastro.ts",
    );
    const infraRelativa = await mensagens(
      'import { rowToMembro } from "../infra/mapper";\n',
      "src/modules/secretaria/domain/membro.ts",
    );
    const infraAlias = await mensagens(
      'import { MembroRepository } from "@/modules/secretaria/infra/membro.repository";\n',
      "src/modules/secretaria/domain/membro.ts",
    );

    expect(react.length).toBeGreaterThan(0);
    expect(infraRelativa.length).toBeGreaterThan(0);
    expect(infraAlias.length).toBeGreaterThan(0);
  });

  it("recusa application com React, Next e SDK, inclusive por alias", async () => {
    expect(
      (
        await mensagens(
          'import { useMemo } from "react";\n',
          "src/modules/secretaria/application/membro.service.ts",
        )
      ).length,
    ).toBeGreaterThan(0);
    expect(
      (
        await mensagens(
          'import { cookies } from "next/headers";\n',
          "src/modules/secretaria/application/membro.service.ts",
        )
      ).length,
    ).toBeGreaterThan(0);
    expect(
      (
        await mensagens(
          'import type { SupabaseClient } from "@supabase/supabase-js";\n',
          "src/modules/secretaria/application/membro.service.ts",
        )
      ).length,
    ).toBeGreaterThan(0);
  });

  it("isola a dívida de tipos em auth.service e recusa uso novo", async () => {
    expect(
      await mensagens(
        'import type { SupabaseClient } from "@supabase/supabase-js";\nimport type { User } from "@supabase/supabase-js";\n',
        "src/modules/controleacesso/application/auth.service.ts",
      ),
    ).toHaveLength(0);

    expect(
      (
        await mensagens(
          'import { createClient } from "@supabase/supabase-js";\n',
          "src/modules/controleacesso/application/auth.service.ts",
        )
      ).length,
    ).toBeGreaterThan(0);

    expect(
      (
        await mensagens(
          'import type { Session } from "@supabase/supabase-js";\n',
          "src/modules/controleacesso/application/auth.service.ts",
        )
      ).length,
    ).toBeGreaterThan(0);
  });

  it("recusa UI com service ou repository executável, inclusive relativo", async () => {
    expect(
      (
        await mensagens(
          'import { MembroService } from "@/modules/secretaria/application/membro.service";\n',
          "src/app/(private)/membros/page.tsx",
        )
      ).length,
    ).toBeGreaterThan(0);

    expect(
      (
        await mensagens(
          'import { MembroRepository } from "@/modules/secretaria/infra/membro.repository";\n',
          "src/ui/hooks/useExemplo.ts",
        )
      ).length,
    ).toBeGreaterThan(0);
  });
});
