import type { StatusKey } from "../tokens";

const STATUS_LABELS: Record<StatusKey, string> = {
    draft: "Draft",
    pending: "Pending",
    approved: "Approved",
    rejected: "Rejected",
    active: "Active",
    closed: "Closed",
};

const STATUS_CLASSES: Record<StatusKey, string> = {
    draft: "bg-status-draft-bg text-status-draft-fg",
    pending: "bg-status-pending-bg text-status-pending-fg",
    approved: "bg-status-approved-bg text-status-approved-fg",
    rejected: "bg-status-rejected-bg text-status-rejected-fg",
    active: "bg-status-active-bg text-status-active-fg",
    closed: "bg-status-closed-bg text-status-closed-fg",
};

export interface StatusBadgeProps {
    status: StatusKey;
    /** Override the default label (e.g. "Awaiting CNO" instead of "Pending"). */
    label?: string;
    className?: string;
}

/**
 * Procurement status pill. Maps a domain status key to a tokenised bg/fg pair.
 * Use this for any workflow state — keeps colors consistent across apps.
 */
export function StatusBadge({ status, label, className }: StatusBadgeProps) {
    return (
        <span
            className={[
                "inline-flex items-center rounded-pill px-2.5 py-0.5 text-xs font-medium",
                STATUS_CLASSES[status],
                className,
            ]
                .filter(Boolean)
                .join(" ")}
        >
            {label ?? STATUS_LABELS[status]}
        </span>
    );
}
