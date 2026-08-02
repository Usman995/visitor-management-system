"use client";

import { type ButtonHTMLAttributes, useState } from "react";
import { cn } from "../lib/utils";

export interface SwitchProps extends Omit<ButtonHTMLAttributes<HTMLButtonElement>, "onChange"> {
    /** Controlled value. When omitted, the switch manages its own state. */
    checked?: boolean;
    /** Initial value for uncontrolled mode. */
    defaultChecked?: boolean;
    /** Called whenever the switch toggles. */
    onCheckedChange?: (next: boolean) => void;
}

/**
 * Minimal accessible toggle switch. No Radix dep — we just want the visual.
 * Use it inside <FormField> if you need a label and description.
 */
export function Switch({
    checked,
    defaultChecked = false,
    onCheckedChange,
    disabled,
    className,
    ...props
}: SwitchProps) {
    const [internal, setInternal] = useState(defaultChecked);
    const isControlled = checked !== undefined;
    const value = isControlled ? checked : internal;

    function toggle() {
        if (disabled) return;
        const next = !value;
        if (!isControlled) setInternal(next);
        onCheckedChange?.(next);
    }

    return (
        <button
            type="button"
            role="switch"
            aria-checked={value}
            disabled={disabled}
            onClick={toggle}
            className={cn(
                "relative inline-flex h-6 w-11 shrink-0 cursor-pointer items-center rounded-full transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-500 focus-visible:ring-offset-2 focus-visible:ring-offset-surface disabled:cursor-not-allowed disabled:opacity-50",
                value ? "bg-brand-600" : "bg-border-strong",
                className,
            )}
            {...props}
        >
            <span
                aria-hidden
                className={cn(
                    "pointer-events-none inline-block size-5 transform rounded-full bg-white shadow ring-0 transition-transform",
                    value ? "translate-x-5" : "translate-x-0.5",
                )}
            />
        </button>
    );
}
