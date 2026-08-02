"use client";

import { useMemo, useState } from "react";
import { toast } from "sonner";
import { PageHeader } from "@/ui/patterns/page-header";
import { Card, CardContent, CardHeader, CardTitle } from "@/ui/primitives/card";
import { Button } from "@/ui/primitives/button";
import { Badge } from "@/ui/primitives/badge";
import { KpiTile } from "@/ui/patterns/kpi-tile";
import { DateDisplay } from "@/ui/patterns/date-display";
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from "@/ui/primitives/select";
import { cn } from "@/ui/lib/utils";
import { VisitorAvatar } from "@/components/visitor-avatar";
import { useStore } from "@/features/demo-store/store";
import {
    CheckCircle2,
    Circle,
    Clock,
    MapPin,
    Siren,
    TriangleAlert,
    Users,
} from "lucide-react";

export default function EmergencyPage() {
    const store = useStore();
    const { visits, sites, siteById, evacuation, evacHistory, hostById, triggerEvacuation, toggleAccounted, standDownEvacuation } = store;
    const [siteId, setSiteId] = useState(sites[0]?.id ?? "");
    const [reason, setReason] = useState("Fire alarm — Tower A");

    const onsite = useMemo(() => visits.filter((v) => v.status === "checked_in"), [visits]);

    // Active-incident view
    if (evacuation) {
        const site = siteById(evacuation.siteId);
        const incidentOnsite = onsite.filter((v) => v.siteId === evacuation.siteId);
        const points = site?.assemblyPoints ?? [];
        const accountedCount = incidentOnsite.filter((v) => evacuation.accountedVisitIds.includes(v.id)).length;
        const unaccounted = incidentOnsite.length - accountedCount;
        const pct = incidentOnsite.length ? Math.round((accountedCount / incidentOnsite.length) * 100) : 100;

        return (
            <>
                <div className="flex flex-col gap-3 rounded-lg border border-danger/40 bg-danger-soft/50 p-4 sm:flex-row sm:items-center sm:justify-between">
                    <div className="flex items-start gap-3">
                        <span className="flex size-11 shrink-0 animate-pulse items-center justify-center rounded-full bg-danger text-white">
                            <Siren className="size-6" />
                        </span>
                        <div>
                            <p className="text-lg font-semibold text-foreground">Evacuation in progress — {site?.name}</p>
                            <p className="text-sm text-foreground-muted">
                                {evacuation.ref} · {evacuation.triggerReason} · triggered by {evacuation.triggeredBy}{" "}
                                <DateDisplay value={evacuation.triggeredAt} format="relative" />
                            </p>
                        </div>
                    </div>
                    <Button
                        variant="outline"
                        onClick={() => {
                            standDownEvacuation();
                            toast.success("Evacuation stood down — incident recorded");
                        }}
                    >
                        Stand down
                    </Button>
                </div>

                <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
                    <KpiTile label="On site at trigger" value={incidentOnsite.length} icon={<Users className="size-5" />} />
                    <KpiTile label="Accounted for" value={`${accountedCount} / ${incidentOnsite.length}`} icon={<CheckCircle2 className="size-5" />} />
                    <KpiTile
                        label="Unaccounted"
                        value={unaccounted}
                        icon={<TriangleAlert className="size-5" />}
                        className={unaccounted > 0 ? "border-danger/40" : "border-success/40"}
                    />
                </div>

                <Card>
                    <CardContent className="p-4">
                        <div className="mb-2 flex items-center justify-between text-sm">
                            <span className="font-medium text-foreground">Muster reconciliation</span>
                            <span className="text-foreground-muted">{pct}% accounted</span>
                        </div>
                        <div className="h-2.5 overflow-hidden rounded-full bg-surface-sunken">
                            <div
                                className={cn("h-full rounded-full transition-all", unaccounted === 0 ? "bg-success" : "bg-danger")}
                                style={{ width: `${pct}%` }}
                            />
                        </div>
                    </CardContent>
                </Card>

                <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
                    {points.map((point) => {
                        const group = incidentOnsite.filter((v) => v.assemblyPoint === point);
                        return (
                            <Card key={point}>
                                <CardHeader className="flex-row items-center justify-between py-4">
                                    <CardTitle className="flex items-center gap-2 text-sm">
                                        <MapPin className="size-4 text-brand-600" /> {point}
                                    </CardTitle>
                                    <Badge variant="muted">
                                        {group.filter((v) => evacuation.accountedVisitIds.includes(v.id)).length}/{group.length}
                                    </Badge>
                                </CardHeader>
                                <CardContent className="p-0">
                                    {group.length === 0 ? (
                                        <p className="px-6 py-5 text-center text-sm text-foreground-muted">No visitors mustering here.</p>
                                    ) : (
                                        <ul>
                                            {group.map((v) => {
                                                const done = evacuation.accountedVisitIds.includes(v.id);
                                                return (
                                                    <li key={v.id}>
                                                        <button
                                                            type="button"
                                                            onClick={() => toggleAccounted(v.id)}
                                                            className={cn(
                                                                "flex w-full items-center gap-3 border-b border-border px-4 py-2.5 text-left last:border-0 hover:bg-surface-muted",
                                                                done && "bg-success-soft/40",
                                                            )}
                                                        >
                                                            {done ? (
                                                                <CheckCircle2 className="size-5 shrink-0 text-success" />
                                                            ) : (
                                                                <Circle className="size-5 shrink-0 text-foreground-subtle" />
                                                            )}
                                                            <VisitorAvatar name={v.visitorName} size="sm" />
                                                            <div className="min-w-0 flex-1">
                                                                <p className="truncate text-sm font-medium text-foreground">{v.visitorName}</p>
                                                                <p className="truncate text-xs text-foreground-muted">
                                                                    {v.company} · host {hostById(v.hostId)?.name}
                                                                </p>
                                                            </div>
                                                            <span className={cn("text-xs font-medium", done ? "text-success" : "text-foreground-muted")}>
                                                                {done ? "Accounted" : "Tap to confirm"}
                                                            </span>
                                                        </button>
                                                    </li>
                                                );
                                            })}
                                        </ul>
                                    )}
                                </CardContent>
                            </Card>
                        );
                    })}
                </div>

                {unaccounted > 0 && (
                    <Card className="border-danger/40 bg-danger-soft/30">
                        <CardContent className="flex items-start gap-2 p-4 text-sm">
                            <TriangleAlert className="mt-0.5 size-4 shrink-0 text-danger" />
                            <p className="text-foreground-muted">
                                <span className="font-medium text-danger">{unaccounted} visitor(s) unaccounted.</span> Escalate to the
                                incident commander for a targeted search before stand-down.
                            </p>
                        </CardContent>
                    </Card>
                )}
            </>
        );
    }

    // Idle view — trigger + history
    return (
        <>
            <PageHeader
                title="Emergency Management"
                description="Generate the live onsite visitor list and reconcile muster during an evacuation."
            />

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
                <KpiTile label="On site now" value={onsite.length} icon={<Users className="size-5" />} />
                <KpiTile label="Sites monitored" value={sites.length} icon={<MapPin className="size-5" />} />
                <KpiTile label="Target muster time" value="< 60s" icon={<Clock className="size-5" />} />
            </div>

            <Card className="border-danger/30">
                <CardHeader>
                    <CardTitle className="flex items-center gap-2">
                        <Siren className="size-5 text-danger" /> Trigger evacuation
                    </CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                    <p className="text-sm text-foreground-muted">
                        Triggering generates the full onsite visitor list grouped by assembly point within 60 seconds, and alerts
                        Security, HSE and Facilities. In production this also fires automatically from the fire-panel integration.
                    </p>
                    <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                        <Select value={siteId} onValueChange={setSiteId}>
                            <SelectTrigger><SelectValue placeholder="Select site" /></SelectTrigger>
                            <SelectContent>
                                {sites.map((s) => (
                                    <SelectItem key={s.id} value={s.id}>
                                        {s.name} ({onsite.filter((v) => v.siteId === s.id).length} on site)
                                    </SelectItem>
                                ))}
                            </SelectContent>
                        </Select>
                        <Select value={reason} onValueChange={setReason}>
                            <SelectTrigger><SelectValue /></SelectTrigger>
                            <SelectContent>
                                <SelectItem value="Fire alarm — Tower A">Fire alarm — Tower A</SelectItem>
                                <SelectItem value="Gas leak alert">Gas leak alert</SelectItem>
                                <SelectItem value="Security incident">Security incident</SelectItem>
                                <SelectItem value="Scheduled fire drill">Scheduled fire drill</SelectItem>
                            </SelectContent>
                        </Select>
                    </div>
                    <Button
                        variant="danger"
                        onClick={() => {
                            triggerEvacuation(siteId, reason);
                            toast.error("Evacuation triggered — onsite list generated");
                        }}
                    >
                        <Siren className="size-4" /> Trigger evacuation
                    </Button>
                </CardContent>
            </Card>

            <Card>
                <CardHeader>
                    <CardTitle>Incident history</CardTitle>
                </CardHeader>
                <CardContent className="p-0">
                    <ul>
                        {evacHistory.map((e) => (
                            <li key={e.id} className="flex items-center justify-between border-b border-border px-6 py-3 last:border-0">
                                <div>
                                    <p className="text-sm font-medium text-foreground">{e.ref} · {e.triggerReason}</p>
                                    <p className="text-xs text-foreground-muted">
                                        {siteById(e.siteId)?.name} · {e.headcountAtTrigger} on site · by {e.triggeredBy}
                                    </p>
                                </div>
                                <div className="text-right text-xs text-foreground-muted">
                                    <Badge variant="muted">Stood down</Badge>
                                    <p className="mt-1"><DateDisplay value={e.triggeredAt} format="date" /></p>
                                </div>
                            </li>
                        ))}
                    </ul>
                </CardContent>
            </Card>
        </>
    );
}
