import type { LabelHTMLAttributes } from "react";
import { cn } from "../lib/utils";

export function Label({ className, ...props }: LabelHTMLAttributes<HTMLLabelElement>) {
    return (
        // biome-ignore lint/a11y/noLabelWithoutControl: generic primitive — call sites pass htmlFor
        <label
            className={cn(
                "text-sm font-medium text-foreground leading-none peer-disabled:cursor-not-allowed peer-disabled:opacity-70",
                className,
            )}
            {...props}
        />
    );
}
