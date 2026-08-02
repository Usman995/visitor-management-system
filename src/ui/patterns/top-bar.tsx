import type { HTMLAttributes, ReactNode } from "react";
import { cn } from "../lib/utils";

export interface TopBarProps extends Omit<HTMLAttributes<HTMLElement>, "title"> {
    /** Mobile menu trigger. Apps own the trigger because it controls app-level state. */
    leading?: ReactNode;
    /** Page title or breadcrumbs slot. Kept ReactNode so apps can drop in a Breadcrumb pattern. */
    title?: ReactNode;
    /** Right-side cluster: search, notifications, user menu. */
    actions?: ReactNode;
}

export function TopBar({ leading, title, actions, className, children, ...props }: TopBarProps) {
    return (
        <header
            className={cn(
                "sticky top-0 z-30 flex h-16 items-center gap-4 border-b border-border bg-surface px-4 shadow-sm sm:px-5",
                className,
            )}
            {...props}
        >
            {leading}
            <div className="min-w-0 flex-1">
                {typeof title === "string" ? (
                    <h1 className="truncate text-base font-semibold text-foreground">{title}</h1>
                ) : (
                    title
                )}
                {children}
            </div>
            {actions && <div className="flex items-center gap-4">{actions}</div>}
        </header>
    );
}
