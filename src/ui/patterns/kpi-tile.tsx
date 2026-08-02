import type { ReactNode } from "react";
import { cn } from "../lib/utils";
import { Card } from "../primitives/card";

export interface KpiTileProps {
    label: string;
    value: ReactNode;
    trend?: { direction: "up" | "down"; value: string; label?: string };
    icon?: ReactNode;
    className?: string;
}

export function KpiTile({ label, value, trend, icon, className }: KpiTileProps) {
    return (
        <Card className={cn("p-4", className)}>
            <div className="flex items-start justify-between">
                <div className="flex flex-col gap-1">
                    <span className="text-sm text-foreground-muted">{label}</span>
                    <span className="text-2xl font-semibold text-foreground">{value}</span>
                    {trend && (
                        <span
                            className={cn(
                                "text-xs",
                                trend.direction === "up" ? "text-success" : "text-danger",
                            )}
                        >
                            {trend.direction === "up" ? "↑" : "↓"} {trend.value}
                            {trend.label && (
                                <span className="ml-1 text-foreground-muted">{trend.label}</span>
                            )}
                        </span>
                    )}
                </div>
                {icon && (
                    <div className="flex size-10 items-center justify-center rounded-md bg-brand-50 text-brand-600">
                        {icon}
                    </div>
                )}
            </div>
        </Card>
    );
}
