# Exemplos de Server Actions

Consulte só ao criar ou alterar actions. O inventário das actions existentes está em `src/app/actions/README.md`.

## Template

```typescript
// src/app/actions/<feature>/index.ts
"use server";

import type { Entidade } from "@/modules/<feature>/domain/entidade";
import { EntidadeService } from "@/modules/<feature>/application/entidade.service";
import { EntidadeRepository } from "@/modules/<feature>/infra/entidade.repository";
import { createClient } from "@/shared/supabase/server";

async function getService(): Promise<EntidadeService> {
    const supabase = await createClient();
    const repo = new EntidadeRepository(supabase);
    return new EntidadeService(repo);
}

async function getAuditUserId(): Promise<string> {
    const supabase = await createClient();
    const { data } = await supabase.auth.getUser();
    return data.user?.id ?? "";
}

export async function listEntidades(): Promise<Entidade[]> {
    const service = await getService();
    return service.list();
}

export async function createEntidade(dto: CreateEntidadeDto): Promise<Entidade> {
    const [service, userId] = await Promise.all([getService(), getAuditUserId()]);
    return service.create(dto, userId);
}

export async function deleteEntidade(id: number): Promise<void> {
    const service = await getService();
    return service.delete(id);
}
```

## Client server-side

```typescript
import { createClient } from "@/shared/supabase/server";
const supabase = await createClient(); // async — usa cookies()
```
