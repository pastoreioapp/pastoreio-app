# Exemplos de páginas

Consulte só ao criar página ou layout.

## Metadata

```typescript
import type { Metadata } from "next";

export const metadata: Metadata = {
    title: "Membros | Pastoreio",
    description: "Gestão de membros da célula",
};
```

## Página que delega a uma Screen

```typescript
import type { Metadata } from "next";
import { MinhaFeatureScreen } from "./components/MinhaFeatureScreen";

export const metadata: Metadata = {
    title: "Minha Feature | Pastoreio",
    description: "Descrição da minha feature",
};

export default function MinhaFeaturePage() {
    return (
        <MinhaFeatureScreen />
    );
}
```

Quando a tela precisa de hooks, estado ou event handlers, extraia uma `Screen` client em `components/` e mantenha `page.tsx` como Server Component.
