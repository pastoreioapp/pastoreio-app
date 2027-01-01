# Exemplos de Application

Consulte só ao criar service, DTO ou mapper de aplicação.

## Service

```typescript
// src/modules/<feature>/application/<entidade>.service.ts

import type { XRepository } from "../infra/<entidade>.repository";
import type { Entidade } from "../domain/entidade";
import type { CreateEntidadeDto, EntidadeListItemDto } from "./dtos";
import { toListItemDto } from "./mapper";

export class EntidadeService {
    constructor(private readonly repo: XRepository) {}

    async list(): Promise<EntidadeListItemDto[]> {
        const items = await this.repo.findAll();
        return items.map(toListItemDto);
    }

    async get(id: number): Promise<Entidade> {
        return this.repo.findById(id);
    }

    async create(dto: CreateEntidadeDto, userId: string): Promise<Entidade> {
        return this.repo.save({ ...dto, criadoPor: userId });
    }

    async delete(id: number): Promise<void> {
        await this.repo.delete(id);
    }
}
```

## DTOs

```typescript
// src/modules/<feature>/application/dtos.ts

export interface EntidadeListItemDto {
    id: number;
    nome: string;
    ativo: boolean;
}

export interface CreateEntidadeDto {
    nome: string;
    dataNascimento?: Date | null;
}

export interface UpdateEntidadeDto {
    nome?: string;
    ativo?: boolean;
}
```
