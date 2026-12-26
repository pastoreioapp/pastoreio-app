"use client";

import { IconCalendarCheck } from "@tabler/icons-react";
import { DashboardAtalhoButton } from "./DashboardAtalhoButton";
import type { ComponentProps } from "react";

type Props = Omit<ComponentProps<typeof DashboardAtalhoButton>, "icon" | "label"> & {
    label?: string;
};

export function LancarFrequenciaAtalhoButton({
    label = "Lançar frequência",
    size = "medium",
    fullWidth = true,
    ...rest
}: Props) {
    const iconSize = size === "large" ? 22 : size === "small" ? 16 : 20;

    return (
        <DashboardAtalhoButton
            {...rest}
            size={size}
            fullWidth={fullWidth}
            label={label}
            icon={<IconCalendarCheck size={iconSize} stroke={2.4} />}
        />
    );
}