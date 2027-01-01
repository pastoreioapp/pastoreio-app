# Exemplos de hooks

Consulte só ao criar ou alterar hook, store ou context.

## Erro ao chamar Server Action

```typescript
try {
    const data = await listMembros();
    setMembros(data);
} catch (error) {
    setErro(error instanceof Error ? error.message : "Erro ao carregar membros");
}
```

## Client browser-side

```typescript
import { createClient } from "@/shared/supabase/client";
const supabase = createClient(); // sync — singleton interno
```
