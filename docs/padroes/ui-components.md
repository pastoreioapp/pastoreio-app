# Exemplos de componentes

Consulte só ao criar ou alterar componente visual.

## Props e export

```typescript
type Props = {
    title: string;
    children?: React.ReactNode;
};

export function NomeComponente({ title, children }: Props) {
    return (
        <section>
            <h1>{title}</h1>
            {children}
        </section>
    );
}
```

Feedback de loading e erro: `LoadingBox` e `ErrorBox` em `@/ui/components/feedback/`.
