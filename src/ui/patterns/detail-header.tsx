import type { HTMLAttributes, ReactNode } from "react";
import { cn } from "../lib/utils";

export interface DetailHeaderProps extends Omit<HTMLAttributes<HTMLElement>, "title"> {
    /** Small kicker above the title — typically the entity reference (e.g. "PP-2026-001"). */
    eyebrow?: ReactNode;
    title: ReactNode;
    description?: ReactNode;
    /** Status pill / badge cluster, rendered next to the title. */
    badges?: ReactNode;
    /** Right-side action cluster. */
    actions?: ReactNode;
    /** Back link — typically a Link element. Lives above the eyebrow. */
    back?: ReactNode;
}

/**
 * Header block for a single-record detail view. Renders eyebrow + title +
 * description on the left and an action cluster on the right.
 */
export function DetailHeader({
    eyebrow,
    title,
    description,
    badges,
    actions,
    back,
    className,
    ...props
}: DetailHeaderProps) {
    return (
        <header
            className={cn("flex flex-col gap-3 border-b border-border pb-4", className)}
            {...props}
        >
            {back && <div className="text-sm">{back}</div>}
            <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
                <div className="min-w-0 flex-1">
                    {eyebrow && (
                        <p className="text-xs font-medium uppercase tracking-wider text-foreground-muted">
                            {eyebrow}
                        </p>
                    )}
                    <div className="mt-1 flex flex-wrap items-center gap-2">
                        <h1 className="text-xl font-semibold text-foreground sm:text-2xl">
                            {title}
                        </h1>
                        {badges}
                    </div>
                    {description && (
                        <p className="mt-1 max-w-2xl text-sm text-foreground-muted">
                            {description}
                        </p>
                    )}
                </div>
                {actions && <div className="flex shrink-0 items-center gap-2">{actions}</div>}
            </div>
        </header>
    );
}
