"use client";

import { IconUserPlus } from "@tabler/icons-react";
import { DashboardAtalhoButton } from "./DashboardAtalhoButton";
import type { ComponentProps } from "react";

type Props = Omit<ComponentProps<typeof DashboardAtalhoButton>, "icon" | "label"> & {
    label?: string;
};

export function NovoMembroAtalhoButton({
    label = "Cadastrar membro",
    size = "medium",
    ...rest
}: Props) {
    const iconSize = size === "large" ? 22 : size === "small" ? 16 : 20;

    return (
        <DashboardAtalhoButton
            {...rest}
            size={size}
            label={label}
            icon={<IconUserPlus size={iconSize} stroke={2.4} />}
        />
    );
}