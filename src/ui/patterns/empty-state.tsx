import type { HTMLAttributes, ReactNode } from "react";
import { cn } from "../lib/utils";

export interface EmptyStateProps extends Omit<HTMLAttributes<HTMLDivElement>, "title"> {
    icon?: ReactNode;
    /** Override the default brand icon swatch (e.g. MDA blue: `bg-blue-50 text-mda-action`). */
    iconClassName?: string;
    title: ReactNode;
    description?: ReactNode;
    action?: ReactNode;
}

/**
 * Empty state for lists, search results, and unpopulated detail panels.
 * Always pair an empty list with one of these — never render a bare table
 * with zero rows; users assume the page is broken.
 */
export function EmptyState({
    icon,
    iconClassName,
    title,
    description,
    action,
    className,
    ...props
}: EmptyStateProps) {
    return (
        <div
            className={cn(
                "flex flex-col items-center justify-center gap-3 rounded-lg border border-dashed border-border bg-surface px-6 py-12 text-center",
                className,
            )}
            {...props}
        >
            {icon && (
                <div
                    className={cn(
                        "flex size-10 items-center justify-center rounded-full bg-brand-50 text-brand-600 [&_svg]:size-5",
                        iconClassName,
                    )}
                >
                    {icon}
                </div>
            )}
            <div className="flex flex-col gap-1">
                <p className="text-sm font-medium text-foreground">{title}</p>
                {description && (
                    <p className="max-w-md text-sm text-foreground-muted">{description}</p>
                )}
            </div>
            {action && <div className="mt-1">{action}</div>}
        </div>
    );
}
