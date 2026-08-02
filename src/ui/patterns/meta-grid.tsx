import type { HTMLAttributes, ReactNode } from "react";
import { cn } from "../lib/utils";

export interface MetaGridItem {
    label: ReactNode;
    value: ReactNode;
    /** "—" placeholder when value is nullish. Default true. */
    fallback?: boolean;
}

export interface MetaGridProps extends HTMLAttributes<HTMLDListElement> {
    items: MetaGridItem[];
    /** Tailwind grid-cols class. Default "sm:grid-cols-2 lg:grid-cols-3". */
    columns?: string;
}

/**
 * Definition-list grid for displaying entity metadata (Reference, Agency,
 * Fiscal Year, Estimated Value, …). Renders as <dl> for accessibility.
 */
export function MetaGrid({
    items,
    columns = "sm:grid-cols-2 lg:grid-cols-3",
    className,
    ...props
}: MetaGridProps) {
    return (
        <dl className={cn("grid grid-cols-1 gap-4", columns, className)} {...props}>
            {items.map((item, idx) => {
                const isEmpty = item.value == null || item.value === "";
                const showFallback = isEmpty && item.fallback !== false;
                return (
                    // biome-ignore lint/suspicious/noArrayIndexKey: items array is caller-defined and stable per render
                    <div key={idx} className="flex flex-col gap-1">
                        <dt className="text-xs font-medium uppercase tracking-wider text-foreground-muted">
                            {item.label}
                        </dt>
                        <dd className="text-sm text-foreground">
                            {showFallback ? (
                                <span className="text-foreground-muted">—</span>
                            ) : (
                                item.value
                            )}
                        </dd>
                    </div>
                );
            })}
        </dl>
    );
}

// Re-export ReactNode for callers that build items inline.
export type { ReactNode };
