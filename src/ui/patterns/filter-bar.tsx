import type { HTMLAttributes, ReactNode } from "react";
import { cn } from "../lib/utils";

export interface FilterBarProps extends HTMLAttributes<HTMLDivElement> {
    /** Left side: typically a search Input. */
    search?: ReactNode;
    /** Middle: Select / status pills / date range. */
    filters?: ReactNode;
    /** Right: action buttons (Export, New, etc.). */
    actions?: ReactNode;
}

/**
 * Toolbar above DataTable for search + filters + actions. Layout collapses
 * to stacked rows on narrow viewports.
 */
export function FilterBar({
    search,
    filters,
    actions,
    className,
    children,
    ...props
}: FilterBarProps) {
    return (
        <div
            className={cn(
                "flex flex-col gap-3 rounded-lg border border-border bg-surface p-3 sm:flex-row sm:items-center",
                className,
            )}
            {...props}
        >
            {search && <div className="w-full sm:max-w-xs">{search}</div>}
            {filters && <div className="flex flex-wrap items-center gap-2 sm:ml-2">{filters}</div>}
            {actions && <div className="flex items-center gap-2 sm:ml-auto">{actions}</div>}
            {children}
        </div>
    );
}
