import type { HTMLAttributes } from "react";
import { cn } from "../lib/utils";

export interface CurrencyDisplayProps extends HTMLAttributes<HTMLSpanElement> {
    /** Amount in *minor* units (kobo). Pass `null`/`undefined` to render an em dash. */
    amount: number | null | undefined;
    /** ISO 4217 code. Defaults to NGN. */
    currency?: string;
    /** BCP-47 locale. Defaults to en-NG. */
    locale?: string;
    /** When true, renders ₦1.2M / ₦450K instead of full digits — list-friendly. */
    compact?: boolean;
}

const MINOR_UNITS_PER_MAJOR = 100;

/**
 * Formats a money amount stored as minor units (kobo) for display.
 *
 * Compact mode uses Intl's "compact" notation but still respects the locale's
 * currency symbol — e.g. "₦1.2M". Non-compact returns the full grouped value.
 *
 * Returns "—" for nullish input so list rows don't break layout.
 */
export function CurrencyDisplay({
    amount,
    currency = "NGN",
    locale = "en-NG",
    compact = false,
    className,
    ...props
}: CurrencyDisplayProps) {
    if (amount == null) {
        return (
            <span className={cn("text-foreground-muted", className)} {...props}>
                —
            </span>
        );
    }
    const value = amount / MINOR_UNITS_PER_MAJOR;
    const formatted = new Intl.NumberFormat(locale, {
        style: "currency",
        currency,
        notation: compact ? "compact" : "standard",
        maximumFractionDigits: compact ? 1 : 2,
    }).format(value);
    return (
        <span className={cn("tabular-nums", className)} {...props}>
            {formatted}
        </span>
    );
}
