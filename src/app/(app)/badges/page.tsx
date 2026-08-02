"use client";

import { useMemo } from "react";
import { PageHeader } from "@/ui/patterns/page-header";
import { Card, CardContent, CardHeader, CardTitle } from "@/ui/primitives/card";
import { KpiTile } from "@/ui/patterns/kpi-tile";
import { EmptyState } from "@/ui/patterns/empty-state";
import { Badge } from "@/ui/primitives/badge";
import { cn } from "@/ui/lib/utils";
import { BadgePreview } from "@/features/badges/badge-preview";
import { BADGE_TYPE_CLASS, BADGE_TYPE_LABEL } from "@/components/visit-status";
import { useStore } from "@/features/demo-store/store";
import type { BadgeType } from "@/features/demo-store/types";
import { IdCard, ShieldCheck, Sparkles, HardHat } from "lucide-react";

const TEMPLATE_INFO: Record<BadgeType, { icon: typeof IdCard; desc: string; access: string }> = {
    standard: { icon: ShieldCheck, desc: "General business visitors and meetings.", access: "Escorted access to meeting areas only." },
    contractor: { icon: HardHat, desc: "Contractors and maintenance crews.", access: "Work-area access; HSE induction & certs required." },
    vip: { icon: Sparkles, desc: "Executive and dignitary visits.", access: "Expedited, abbreviated data set; host-escorted." },
};

export default function BadgesPage() {
    const { visits } = useStore();

    const active = useMemo(() => visits.filter((v) => v.status === "checked_in" && v.badge), [visits]);
    const lost = useMemo(() => visits.filter((v) => v.badge?.status === "lost"), [visits]);
    const byType = (t: BadgeType) => active.filter((v) => v.badgeType === t).length;

    return (
        <>
            <PageHeader
                title="Badges"
                description="Live visitor badges in circulation, plus the configurable badge templates."
            />

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
                <KpiTile label="Active badges" value={active.length} icon={<IdCard className="size-5" />} />
                <KpiTile label="Contractor badges" value={byType("contractor")} icon={<HardHat className="size-5" />} />
                <KpiTile label="VIP badges" value={byType("vip")} icon={<Sparkles className="size-5" />} />
                <KpiTile
                    label="Unreturned / lost"
                    value={lost.length}
                    icon={<ShieldCheck className="size-5" />}
                    className={lost.length ? "border-danger/30" : undefined}
                />
            </div>

            <Card>
                <CardHeader>
                    <CardTitle>Badge templates</CardTitle>
                </CardHeader>
                <CardContent className="grid grid-cols-1 gap-3 sm:grid-cols-3">
                    {(Object.keys(TEMPLATE_INFO) as BadgeType[]).map((t) => {
                        const info = TEMPLATE_INFO[t];
                        const Icon = info.icon;
                        return (
                            <div key={t} className={cn("rounded-lg border p-4", BADGE_TYPE_CLASS[t])}>
                                <div className="mb-2 flex items-center gap-2">
                                    <Icon className="size-5" />
                                    <span className="font-semibold">{BADGE_TYPE_LABEL[t]}</span>
                                </div>
                                <p className="text-sm opacity-90">{info.desc}</p>
                                <p className="mt-2 text-xs opacity-80">{info.access}</p>
                            </div>
                        );
                    })}
                </CardContent>
            </Card>

            <Card>
                <CardHeader className="flex-row items-center justify-between">
                    <CardTitle>Badges in circulation</CardTitle>
                    <Badge variant="muted">{active.length}</Badge>
                </CardHeader>
                <CardContent>
                    {active.length === 0 ? (
                        <EmptyState
                            icon={<IdCard />}
                            title="No active badges"
                            description="Badges appear here once visitors are checked in."
                            className="border-0"
                        />
                    ) : (
                        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-3">
                            {active.map((v) => (
                                <BadgePreview key={v.id} visit={v} />
                            ))}
                        </div>
                    )}
                </CardContent>
            </Card>
        </>
    );
}
