"use client";

import type { ComponentProps } from "react";
import { Toaster as SonnerToaster, toast } from "sonner";

export type ToasterProps = ComponentProps<typeof SonnerToaster>;

const defaultToastOptions: ToasterProps["toastOptions"] = {
    classNames: {
        toast: "rounded-md border border-border bg-surface text-foreground shadow-md",
        description: "text-foreground-muted",
        actionButton: "bg-brand-600 text-white",
        cancelButton: "bg-surface-muted text-foreground",
        success: "border-success/40",
        error: "border-danger/40",
        warning: "border-warning/40",
        info: "border-info/40",
    },
};

/**
 * Shared toast stack (Sonner) for all apps in the monorepo.
 * Mount once per app shell. Pass `toastOptions` / `classNames` to align with app design tokens.
 */
export function Toaster({ position = "top-right", toastOptions, ...props }: ToasterProps) {
    return (
        <SonnerToaster
            position={position}
            toastOptions={{
                ...defaultToastOptions,
                ...toastOptions,
                classNames: {
                    ...defaultToastOptions?.classNames,
                    ...toastOptions?.classNames,
                },
            }}
            {...props}
        />
    );
}

export { toast };
