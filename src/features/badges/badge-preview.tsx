"use client";

import { QrCode } from "@/components/qr-code";
import { VisitorAvatar } from "@/components/visitor-avatar";
import { cn } from "@/ui/lib/utils";
import { BADGE_TYPE_LABEL } from "@/components/visit-status";
import { DateDisplay } from "@/ui/patterns/date-display";
import { useStore } from "@/features/demo-store/store";
import type { Visit } from "@/features/demo-store/types";
import { Fuel } from "lucide-react";

const ACCENT: Record<string, string> = {
    standard: "from-brand-700 to-brand-600",
    contractor: "from-amber-700 to-amber-600",
    vip: "from-violet-700 to-violet-600",
};

/**
 * Printable visitor badge — the artefact issued at check-in. Shows the photo
 * (or initials), host, badge tier, QR code and expiry. Used on the visit
 * detail, the badges page and the reception flow.
 */
export function BadgePreview({ visit, compact }: { visit: Visit; compact?: boolean }) {
    const { hostById } = useStore();
    const host = hostById(visit.hostId);
    const code = visit.badge?.code ?? visit.ref;

    return (
        <div className="mx-auto w-full max-w-[280px] overflow-hidden rounded-xl border border-border bg-surface shadow-md">
            <div className={cn("flex items-center justify-between bg-gradient-to-r px-4 py-2.5 text-white", ACCENT[visit.badgeType])}>
                <div className="flex items-center gap-2">
                    <Fuel className="size-4" />
                    <span className="text-xs font-semibold tracking-wide">NNPC VISITOR</span>
                </div>
                <span className="rounded-full bg-white/20 px-2 py-0.5 text-[10px] font-semibold uppercase">
                    {BADGE_TYPE_LABEL[visit.badgeType]}
                </span>
            </div>
            <div className="flex flex-col items-center gap-2 px-4 py-4 text-center">
                <VisitorAvatar name={visit.visitorName} hasPhoto={visit.consentPhoto} size="lg" />
                <div>
                    <p className="text-sm font-semibold text-foreground">{visit.visitorName}</p>
                    <p className="text-xs text-foreground-muted">{visit.company}</p>
                </div>
                {!compact && <QrCode value={code} size={120} />}
                <div className="grid w-full grid-cols-2 gap-1 text-left text-[11px]">
                    <span className="text-foreground-muted">Host</span>
                    <span className="text-right font-medium text-foreground">{host?.name ?? "—"}</span>
                    <span className="text-foreground-muted">Badge</span>
                    <span className="text-right font-mono font-medium text-foreground">{code}</span>
                    <span className="text-foreground-muted">Valid until</span>
                    <span className="text-right font-medium text-foreground">
                        <DateDisplay value={visit.badge?.expiresAt ?? visit.scheduledEnd} format="datetime" />
                    </span>
                </div>
            </div>
            <div className="border-t border-dashed border-border bg-surface-muted px-4 py-1.5 text-center text-[10px] text-foreground-muted">
                Must be worn visibly · Return at exit
            </div>
        </div>
    );
}
