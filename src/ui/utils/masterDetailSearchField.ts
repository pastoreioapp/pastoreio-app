import type { SxProps, Theme } from "@mui/material";
import { alpha } from "@mui/material/styles";
import { theme } from "@/ui/utils/theme";

/** Campo de busca da sidebar em telas que sobrepõem o banner — borda e fundo legíveis. */
export const MASTER_DETAIL_SEARCH_TEXT_FIELD_SX: SxProps<Theme> = {
    flex: 1,
    height: "40px",
    "& .MuiOutlinedInput-root": {
        height: "40px",
        backgroundColor: theme.palette.background.paper,
        borderRadius: 2,
        boxShadow: `0 1px 2px ${alpha(theme.palette.common.black, 0.04)}`,
        "& fieldset": {
            borderColor: theme.palette.border.main,
        },
        "&:hover fieldset": {
            borderColor: theme.palette.border.hover,
        },
        "&.Mui-focused fieldset": {
            borderColor: theme.palette.primary.main,
            borderWidth: "1px",
        },
        "& .MuiInputBase-input::placeholder": {
            color: theme.palette.text.placeholder,
            opacity: 1,
            fontSize: ".9rem",
        },
    },
};

/** Selects compactos alinhados ao campo de busca na mesma faixa do banner. */
export const MASTER_DETAIL_FILTER_SELECT_SX: SxProps<Theme> = {
    flex: 1,
    minWidth: 0,
    "& .MuiOutlinedInput-root": {
        height: 40,
        backgroundColor: theme.palette.background.paper,
        borderRadius: 2,
        "& fieldset": { borderColor: theme.palette.border.main },
        "&:hover fieldset": { borderColor: theme.palette.border.hover },
        "&.Mui-focused fieldset": { borderColor: theme.palette.primary.main },
        boxShadow: `0 1px 2px ${alpha(theme.palette.common.black, 0.04)}`,
    },
    "& .MuiInputLabel-root": { fontSize: "0.9rem" },
};