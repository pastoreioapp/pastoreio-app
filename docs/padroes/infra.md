# Exemplos de Infra

Consulte só ao criar repository, mapper de persistência ou tipos de row/payload.

## Repository

```typescript
// src/modules/<feature>/infra/<entidade>.repository.ts

import type { SupabaseClient } from "@supabase/supabase-js";
import type { Entidade } from "../domain/entidade";

const TABLE = "entidades";

export class EntidadeRepository {
    constructor(private readonly supabase: SupabaseClient) {}

    async findAll(): Promise<Entidade[]> {
        const { data, error } = await this.supabase
            .from(TABLE)
            .select("*")
            .eq("deletado", false)
            .order("criado_em", { ascending: false });

        if (error) throw new Error(error.message);
        return (data ?? []).map(rowToEntidade);
    }

    async findById(id: number): Promise<Entidade> {
        const { data, error } = await this.supabase
            .from(TABLE)
            .select("*")
            .eq("id", id)
            .maybeSingle();

        if (error) throw new Error(error.message);
        if (!data) throw new Error(`Entidade com id ${id} não encontrada`);
        return rowToEntidade(data);
    }

    async save(payload: Record<string, unknown>): Promise<Entidade> {
        const { data, error } = await this.supabase
            .from(TABLE)
            .insert(payload)
            .select()
            .single();

        if (error) throw new Error(error.message);
        return rowToEntidade(data);
    }

    async delete(id: number): Promise<void> {
        const { error } = await this.supabase
            .from(TABLE)
            .update({ deletado: true })
            .eq("id", id);

        if (error) throw new Error(error.message);
    }
}

function rowToEntidade(row: Record<string, unknown>): Entidade {
    return {
        id: Number(row.id),
        nome: String(row.nome),
        ativo: Boolean(row.ativo),
        criadoEm: new Date(row.criado_em as string),
        // demais campos: snake_case → camelCase
    };
}
```

## Query

```typescript
const { data, error } = await this.supabase.from(TABLE).select("*");
if (error) throw new Error(error.message);
```
