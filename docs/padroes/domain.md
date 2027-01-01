# Exemplos de Domain

Consulte só ao criar entidade, enum ou helper de domínio.

## Entidade

```typescript
// src/modules/<feature>/domain/<entidade>.ts

export interface Membro {
    id: number;
    userId: string;
    dataNascimento: Date | null;
    ativo: boolean;
    criadoEm: Date;
    criadoPor: string;
    atualizadoEm: Date;
    atualizadoPor: string;
    deletado: boolean;
}
```

## Enum e helpers

```typescript
// src/modules/<feature>/domain/<enum>.ts

export enum PapelCelula {
    LIDER = "LIDER",
    COLIDER = "COLIDER",
    MEMBRO = "MEMBRO",
}

export const PAPEIS_CELULA = Object.values(PapelCelula);

export function isPapelCelula(value: unknown): value is PapelCelula {
    return typeof value === "string" && PAPEIS_CELULA.includes(value as PapelCelula);
}
```
