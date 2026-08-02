import type { ReactNode } from "react";
import { cn } from "../lib/utils";

export interface PageHeaderProps {
    title: ReactNode;
    description?: ReactNode;
    actions?: ReactNode;
    className?: string;
}

export function PageHeader({ title, description, actions, className }: PageHeaderProps) {
    return (
        <header
            className={cn(
                "flex flex-col gap-2 border-b border-border pb-4 sm:flex-row sm:items-center sm:justify-between",
                className,
            )}
        >
            <div>
                <h1 className="text-xl font-semibold text-foreground">{title}</h1>
                {description && <p className="text-sm text-foreground-muted">{description}</p>}
            </div>
            {actions && <div className="flex items-center gap-2">{actions}</div>}
        </header>
    );
}
