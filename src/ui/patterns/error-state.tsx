import { AlertCircle } from "lucide-react";
import type { HTMLAttributes, ReactNode } from "react";
import { cn } from "../lib/utils";

export interface ErrorStateProps extends Omit<HTMLAttributes<HTMLDivElement>, "title"> {
    title?: ReactNode;
    description?: ReactNode;
    /** Optional retry / back-to-list button. */
    action?: ReactNode;
    icon?: ReactNode;
}

/**
 * Page- or panel-level error display. Use when a query fails or a route
 * returns 404/500. For inline form validation, use FormField's `error` prop
 * instead — this is for "the data didn't load" not "you typed wrong".
 */
export function ErrorState({
    title = "Something went wrong",
    description = "Please try again. If the problem persists, contact support.",
    action,
    icon,
    className,
    ...props
}: ErrorStateProps) {
    return (
        <div
            role="alert"
            className={cn(
                "flex flex-col items-center justify-center gap-3 rounded-lg border border-danger/30 bg-danger-soft px-6 py-12 text-center",
                className,
            )}
            {...props}
        >
            <div className="flex size-10 items-center justify-center rounded-full bg-surface text-danger [&_svg]:size-5">
                {icon ?? <AlertCircle />}
            </div>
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
