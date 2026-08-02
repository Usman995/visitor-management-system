import type { HTMLAttributes } from "react";
import { cn } from "../lib/utils";

export interface DateDisplayProps extends HTMLAttributes<HTMLTimeElement> {
    /** ISO-8601 date string, Date, or nullish. */
    value: string | Date | null | undefined;
    /** Output style. `date` is short calendar; `datetime` includes time; `relative` is "3 days ago". */
    format?: "date" | "datetime" | "relative";
    /** BCP-47 locale. Defaults to en-NG. */
    locale?: string;
}

const RELATIVE_THRESHOLDS: Array<{ unit: Intl.RelativeTimeFormatUnit; ms: number }> = [
    { unit: "year", ms: 365 * 24 * 60 * 60 * 1000 },
    { unit: "month", ms: 30 * 24 * 60 * 60 * 1000 },
    { unit: "week", ms: 7 * 24 * 60 * 60 * 1000 },
    { unit: "day", ms: 24 * 60 * 60 * 1000 },
    { unit: "hour", ms: 60 * 60 * 1000 },
    { unit: "minute", ms: 60 * 1000 },
    { unit: "second", ms: 1000 },
];

function formatRelative(date: Date, locale: string): string {
    const diffMs = date.getTime() - Date.now();
    const absMs = Math.abs(diffMs);
    const formatter = new Intl.RelativeTimeFormat(locale, { numeric: "auto" });
    for (const { unit, ms } of RELATIVE_THRESHOLDS) {
        if (absMs >= ms || unit === "second") {
            return formatter.format(Math.round(diffMs / ms), unit);
        }
    }
    return formatter.format(0, "second");
}

/**
 * Renders a human-readable date inside <time>. The `dateTime` attr is always
 * the canonical ISO string — good for accessibility and machine parsing.
 *
 * Renders "—" for nullish input.
 */
export function DateDisplay({
    value,
    format = "date",
    locale = "en-NG",
    className,
    ...props
}: DateDisplayProps) {
    if (value == null) {
        return <span className={cn("text-foreground-muted", className)}>—</span>;
    }
    const date = typeof value === "string" ? new Date(value) : value;
    if (Number.isNaN(date.getTime())) {
        return <span className={cn("text-foreground-muted", className)}>—</span>;
    }
    const iso = date.toISOString();
    let text: string;
    if (format === "relative") {
        text = formatRelative(date, locale);
    } else if (format === "datetime") {
        text = new Intl.DateTimeFormat(locale, {
            dateStyle: "medium",
            timeStyle: "short",
        }).format(date);
    } else {
        text = new Intl.DateTimeFormat(locale, { dateStyle: "medium" }).format(date);
    }
    return (
        // Relative/live times are derived from the current clock, so the SSR
        // snapshot and the client's first render legitimately differ by the
        // request latency. Suppress the hydration diff on this leaf only.
        <time dateTime={iso} suppressHydrationWarning className={cn("tabular-nums", className)} {...props}>
            {text}
        </time>
    );
}
