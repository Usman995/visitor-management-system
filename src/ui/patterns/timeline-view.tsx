import { Check, Circle, X } from "lucide-react";
import type { HTMLAttributes, ReactNode } from "react";
import { cn } from "../lib/utils";

export interface TimelinePhase {
    id: string;
    name: ReactNode;
    status: "complete" | "current" | "pending" | "blocked";
    /** Right side: actor / timestamp / DateDisplay. */
    meta?: ReactNode;
    /** Optional supporting text below the name. */
    description?: ReactNode;
}

export interface TimelineViewProps extends HTMLAttributes<HTMLOListElement> {
    phases: TimelinePhase[];
    /** Called when a phase row is clicked — typically opens a PhaseDetailModal. */
    onPhaseClick?: (phase: TimelinePhase) => void;
}

const STATUS_CONFIG = {
    complete: {
        node: "bg-success text-white border-success",
        icon: Check,
        line: "bg-success",
    },
    current: {
        node: "bg-brand-600 text-white border-brand-600 ring-4 ring-brand-100",
        icon: Circle,
        line: "bg-border",
    },
    pending: {
        node: "bg-surface text-foreground-muted border-border",
        icon: Circle,
        line: "bg-border",
    },
    blocked: {
        node: "bg-danger text-white border-danger",
        icon: X,
        line: "bg-border",
    },
} as const;

function PhaseRowContent({ phase }: { phase: TimelinePhase }) {
    return (
        <>
            <div className="flex flex-wrap items-baseline justify-between gap-2">
                <p className="text-sm font-medium text-foreground">{phase.name}</p>
                {phase.meta && <span className="text-xs text-foreground-muted">{phase.meta}</span>}
            </div>
            {phase.description && (
                <p className="mt-0.5 text-xs text-foreground-muted">{phase.description}</p>
            )}
        </>
    );
}

/**
 * Vertical phase sequence used by procurement workflows (plan → tender →
 * evaluation → award → contract → completion). Status drives the node icon,
 * color, and connector line above each row.
 */
export function TimelineView({ phases, onPhaseClick, className, ...props }: TimelineViewProps) {
    return (
        <ol className={cn("flex flex-col", className)} {...props}>
            {phases.map((phase, idx) => {
                const config = STATUS_CONFIG[phase.status];
                const Icon = config.icon;
                const isLast = idx === phases.length - 1;
                const interactive = Boolean(onPhaseClick);
                return (
                    <li key={phase.id} className="relative flex gap-4 pb-6 last:pb-0">
                        {!isLast && (
                            <span
                                aria-hidden="true"
                                className={cn(
                                    "absolute left-3.5 top-7 h-[calc(100%-1.75rem)] w-px",
                                    config.line,
                                )}
                            />
                        )}
                        <span
                            className={cn(
                                "relative z-10 mt-0.5 flex size-7 shrink-0 items-center justify-center rounded-full border-2 transition-colors",
                                config.node,
                            )}
                        >
                            <Icon className="size-3.5" strokeWidth={3} />
                        </span>
                        {interactive ? (
                            <button
                                type="button"
                                className={cn(
                                    "min-w-0 flex-1 rounded-md border border-transparent px-2 py-1.5 -mx-2 -my-1.5 text-left cursor-pointer hover:border-border hover:bg-surface-muted",
                                )}
                                onClick={() => onPhaseClick?.(phase)}
                            >
                                <PhaseRowContent phase={phase} />
                            </button>
                        ) : (
                            <div className="min-w-0 flex-1 px-2 py-1.5 -mx-2 -my-1.5">
                                <PhaseRowContent phase={phase} />
                            </div>
                        )}
                    </li>
                );
            })}
        </ol>
    );
}
