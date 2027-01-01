# Exemplos visuais

Consulte só ao montar tela, lista, detalhe, tabs ou estado vazio. As regras obrigatórias estão em `.cursor/rules/design-system.mdc`. Cores vêm de `src/ui/utils/theme.ts`.

Referências de implementação: telas de Membros e Encontros.

## Gradient do banner

```typescript
background: "linear-gradient(135deg, #4A6499 0%, #5B73A8 40%, #7B95CC 100%)"
```

Use os tokens do tema equivalentes a esses valores. Altura:
- Com avatar sobreposto (ficha de pessoa): `height: { xs: 80, md: 100 }`
- Sem avatar (detalhe de evento): `height: { xs: 50, md: 60 }`

## Layout master-detail

```typescript
<Box sx={{
    display: "flex",
    pt: 2,
    gap: { xs: 3, md: 5 },
    flexDirection: { xs: "column", md: "row" },
}}>
```

Lista: `<Box sx={{ width: { xs: "100%", md: 348 }, flexShrink: 0 }}>`
Detalhe: `<Box sx={{ flex: 1, minWidth: 0 }}>`

## Busca + ação

```typescript
<Box sx={{ display: "flex", gap: 1, alignItems: "center" }}>
    <TextField
        variant="outlined"
        placeholder="Pesquisar ..."
        sx={{
            flex: 1,
            height: "40px",
            "& .MuiOutlinedInput-root": {
                height: "40px",
                backgroundColor: "surface.input",
                borderRadius: 2,
            },
        }}
        InputProps={{
            startAdornment: (
                <InputAdornment position="start">
                    <Search sx={{ width: 24, height: 24 }} />
                </InputAdornment>
            ),
        }}
    />
    <IconButton onClick={onRegistrar} sx={{ width: 40, height: 40, borderRadius: 2 }}>
        <IconPlus size={20} />
    </IconButton>
</Box>
```

Ajuste as cores para tokens do tema; o snippet acima mostra estrutura e medidas.

## Contador

```typescript
<Typography sx={{ fontSize: "0.8rem", color: "text.secondary", mt: 1, mb: 0.5 }}>
    {hasFilter ? `${filtered.length} de ${total} itens` : `${total} itens`}
</Typography>
```

## Lista scrollável

```typescript
<List sx={{
    paddingTop: 1,
    maxHeight: "calc(100vh - 240px)",
    paddingRight: 2,
    overflowY: "auto",
    overflowX: "hidden",
    "&::-webkit-scrollbar": { width: "6px" },
    "&::-webkit-scrollbar-thumb": { borderRadius: "10px" },
}}>
```

## Item de lista

```typescript
<ListItemButton
    selected={selected}
    sx={{
        border: "1px solid",
        borderRadius: "7px",
        mb: 1.5,
        py: 1.5,
        px: 2,
        width: "100%",
        maxWidth: { xs: "100%", md: "330px" },
        transition: "background-color 0.2s ease-in-out",
    }}
>
```

## Card de detalhe

```typescript
borderRadius: 3,
overflow: "hidden",
boxShadow: "0 1px 3px rgba(0,0,0,0.07), 0 8px 24px rgba(0,0,0,0.04)",
width: "100%",
height: "100%",
```

Conteúdo: `<Box sx={{ px: { xs: 3, md: 5 }, pb: { xs: 3, md: 5 } }}>`

Botões no banner:
- Voltar (mobile): `position: absolute, top: 12, left: 12`
- Editar: `position: absolute, top: 12, right: 12`

## Grupo de informação

```typescript
<Paper variant="outlined" sx={{ borderRadius: 3, p: 2.5, width: "100%" }}>
```

Título: `fontSize: "0.8rem"`, `fontWeight: 700`, `textTransform: "uppercase"`, `letterSpacing: "0.05em"`, `color: "text.secondary"`, `mb: 2`.
Labels: `variant="body2"`, `color: "text.secondary"`, `fontWeight: 600`.
Valores: `fontSize: ".9rem"`; vazio exibe "—".

## Estado vazio

```typescript
<Box sx={{
    border: "2px dashed",
    width: "100%",
    height: "100%",
    borderRadius: 3,
    display: "flex",
    flexDirection: "column",
    justifyContent: "center",
    alignItems: "center",
    gap: 2,
}}>
    <IconContextual size={48} stroke={1.5} />
    <Typography sx={{ color: "text.secondary", fontSize: "16px" }}>
        Mensagem descritiva
    </Typography>
</Box>
```

## Tabs

```typescript
const STYLE_TAB = {
    fontSize: { xs: "14px", md: "16px" },
    fontWeight: "500",
    width: { xs: "auto", md: "180px" },
    minWidth: "unset",
    padding: { xs: 1.5, md: 2.5 },
    color: "text.secondary",
};

TabIndicatorProps={{
    sx: { borderRadius: "1.5px" },
}}
```

`paddingTop` acima das tabs: `"10px"`. Painel placeholder: `py: 6`, sem `mx` fixo.
