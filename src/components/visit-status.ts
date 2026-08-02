import type { StatusKey } from "@/ui/tokens";
import type { BadgeType, VisitStatus } from "@/features/demo-store/types";

/** Maps a domain visit status onto the design-system status-pill palette. */
export function visitStatusBadge(status: VisitStatus): { status: StatusKey; label: string } {
    switch (status) {
        case "pending_approval":
            return { status: "pending", label: "Pending approval" };
        case "approved":
            return { status: "active", label: "Approved" };
        case "invited":
            return { status: "active", label: "Invited" };
        case "checked_in":
            return { status: "approved", label: "On site" };
        case "checked_out":
            return { status: "closed", label: "Checked out" };
        case "denied":
            return { status: "rejected", label: "Denied" };
        case "expired":
            return { status: "draft", label: "Expired" };
        case "no_show":
            return { status: "draft", label: "No-show" };
    }
}

export const BADGE_TYPE_LABEL: Record<BadgeType, string> = {
    standard: "Standard",
    contractor: "Contractor",
    vip: "VIP",
};

/** Badge-tier accent classes for the printable badge + chips. */
export const BADGE_TYPE_CLASS: Record<BadgeType, string> = {
    standard: "bg-brand-50 text-brand-700 border-brand-200",
    contractor: "bg-amber-50 text-amber-700 border-amber-200",
    vip: "bg-violet-50 text-violet-700 border-violet-200",
};
