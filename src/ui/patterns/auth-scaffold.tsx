import type { HTMLAttributes, ReactNode } from "react";
import { cn } from "../lib/utils";

export interface AuthScaffoldProps extends Omit<HTMLAttributes<HTMLElement>, "title"> {
    title: ReactNode;
    subtitle?: ReactNode;
    /** Logo or persona mark above the title. */
    logo?: ReactNode;
    children: ReactNode;
}

/**
 * Centered card scaffold for login / register / forgot-password / reset.
 * Each app passes its persona title/subtitle and slots the form inside.
 */
export function AuthScaffold({
    title,
    subtitle,
    logo,
    children,
    className,
    ...props
}: AuthScaffoldProps) {
    return (
        <main
            className={cn(
                "min-h-screen bg-surface-muted flex items-center justify-center px-4",
                className,
            )}
            {...props}
        >
            <div className="w-full max-w-sm space-y-6 rounded-lg border border-border bg-surface p-8 shadow-sm">
                <header className="space-y-2 text-center">
                    {logo && <div className="flex justify-center">{logo}</div>}
                    <h1 className="text-2xl font-semibold text-foreground">{title}</h1>
                    {subtitle && <p className="text-sm text-foreground-muted">{subtitle}</p>}
                </header>
                {children}
            </div>
        </main>
    );
}
