"use client";

import Link from "next/link";
import { useMemo } from "react";
import { PageHeader } from "@/ui/patterns/page-header";
import { KpiTile } from "@/ui/patterns/kpi-tile";
import { Card, CardContent, CardHeader, CardTitle } from "@/ui/primitives/card";
import { Button } from "@/ui/primitives/button";
import { StatusBadge } from "@/ui/patterns/status-badge";
import { DateDisplay } from "@/ui/patterns/date-display";
import { EmptyState } from "@/ui/patterns/empty-state";
import { BarSeries, type SeriesPoint } from "@/components/charts";
import { VisitorAvatar } from "@/components/visitor-avatar";
import { visitStatusBadge } from "@/components/visit-status";
import { isOverstay, useStore } from "@/features/demo-store/store";
import {
    AlertTriangle,
    ArrowRight,
    CalendarPlus,
    CheckSquare,
    LogIn,
    ScanLine,
    UserCheck,
    Users,
} from "lucide-react";

export default function DashboardPage() {
    const store = useStore();
    const { visits, hostById } = store;

    const today = new Date().toDateString();
    const onsite = useMemo(() => visits.filter((v) => v.status === "checked_in"), [visits]);
    const overstays = useMemo(() => onsite.filter(isOverstay), [onsite]);
    const expectedToday = useMemo(
        () =>
            visits.filter(
                (v) =>
                    (v.status === "invited" || v.status === "approved") &&
                    new Date(v.scheduledStart).toDateString() === today,
            ),
        [visits, today],
    );
    const pending = useMemo(() => visits.filter((v) => v.status === "pending_approval"), [visits]);
    const attemptsToday = store.attempts.filter(
        (a) => new Date(a.occurredAt).toDateString() === today,
    );

    const byHour = useMemo<SeriesPoint[]>(() => {
        const buckets = new Map<number, number>();
        for (let h = 7; h <= 18; h++) buckets.set(h, 0);
        for (const v of visits) {
            if (!v.checkInAt) continue;
            const h = new Date(v.checkInAt).getHours();
            if (buckets.has(h)) buckets.set(h, (buckets.get(h) ?? 0) + 1);
        }
        return [...buckets.entries()].map(([h, value]) => ({
            label: `${h}:00`,
            value,
        }));
    }, [visits]);

    return (
        <>
            <PageHeader
                title="Operations Dashboard"
                description="Live visitor activity across the site — arrivals, approvals and safety at a glance."
                actions={
                    <div className="flex gap-2">
                        <Button asChild variant="outline" size="sm">
                            <Link href="/pre-register">
                                <CalendarPlus className="size-4" /> Pre-register
                            </Link>
                        </Button>
                        <Button asChild size="sm">
                            <Link href="/reception">
                                <ScanLine className="size-4" /> Reception desk
                            </Link>
                        </Button>
                    </div>
                }
            />

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
                <KpiTile label="On site now" value={onsite.length} icon={<Users className="size-5" />} />
                <KpiTile
                    label="Expected today"
                    value={expectedToday.length}
                    icon={<UserCheck className="size-5" />}
                />
                <KpiTile
                    label="Pending approvals"
                    value={pending.length}
                    icon={<CheckSquare className="size-5" />}
                />
                <KpiTile
                    label="Overstays / alerts"
                    value={overstays.length + attemptsToday.length}
                    icon={<AlertTriangle className="size-5" />}
                    className={overstays.length + attemptsToday.length > 0 ? "border-danger/30" : undefined}
                />
            </div>

            {(overstays.length > 0 || attemptsToday.length > 0) && (
                <Card className="border-danger/30 bg-danger-soft/40">
                    <CardContent className="flex flex-col gap-2 p-4 sm:flex-row sm:items-center sm:justify-between">
                        <div className="flex items-start gap-3">
                            <AlertTriangle className="mt-0.5 size-5 shrink-0 text-danger" />
                            <div className="text-sm">
                                <p className="font-medium text-foreground">Attention required</p>
                                <p className="text-foreground-muted">
                                    {overstays.length} visitor(s) overstaying · {attemptsToday.length} watchlist
                                    attempt(s) today.
                                </p>
                            </div>
                        </div>
                        <div className="flex gap-2">
                            <Button asChild variant="outline" size="sm">
                                <Link href="/blacklist">Watchlist log</Link>
                            </Button>
                            <Button asChild variant="danger" size="sm">
                                <Link href="/visits?filter=onsite">Review on site</Link>
                            </Button>
                        </div>
                    </CardContent>
                </Card>
            )}

            <div className="grid grid-cols-1 gap-4 lg:grid-cols-3">
                <Card className="lg:col-span-2">
                    <CardHeader className="flex-row items-center justify-between">
                        <CardTitle>Currently on site</CardTitle>
                        <Button asChild variant="link" size="sm" className="h-auto p-0">
                            <Link href="/visits?filter=onsite">
                                View all <ArrowRight className="size-3.5" />
                            </Link>
                        </Button>
                    </CardHeader>
                    <CardContent>
                        {onsite.length === 0 ? (
                            <EmptyState
                                icon={<Users />}
                                title="No visitors on site"
                                description="Checked-in visitors will appear here in real time."
                                className="border-0"
                            />
                        ) : (
                            <ul className="divide-y divide-border">
                                {onsite.slice(0, 6).map((v) => {
                                    const over = isOverstay(v);
                                    return (
                                        <li key={v.id}>
                                            <Link
                                                href={`/visits/${v.id}`}
                                                className="flex items-center gap-3 py-2.5 hover:bg-surface-muted/60"
                                            >
                                                <VisitorAvatar name={v.visitorName} hasPhoto={v.consentPhoto} />
                                                <div className="min-w-0 flex-1">
                                                    <p className="truncate text-sm font-medium text-foreground">
                                                        {v.visitorName}
                                                    </p>
                                                    <p className="truncate text-xs text-foreground-muted">
                                                        {v.company} · host {hostById(v.hostId)?.name ?? "—"}
                                                    </p>
                                                </div>
                                                <div className="text-right text-xs text-foreground-muted">
                                                    <p>checked in <DateDisplay value={v.checkInAt} format="relative" /></p>
                                                    {over && (
                                                        <span className="font-medium text-danger">Overstay</span>
                                                    )}
                                                </div>
                                            </Link>
                                        </li>
                                    );
                                })}
                            </ul>
                        )}
                    </CardContent>
                </Card>

                <Card>
                    <CardHeader>
                        <CardTitle>Arrivals by hour</CardTitle>
                    </CardHeader>
                    <CardContent>
                        <BarSeries data={byHour} highlightMax height={200} />
                        <p className="mt-2 text-xs text-foreground-muted">
                            Check-ins today, bucketed by hour. Peak hour is highlighted.
                        </p>
                    </CardContent>
                </Card>
            </div>

            <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
                <Card>
                    <CardHeader className="flex-row items-center justify-between">
                        <CardTitle>Awaiting approval</CardTitle>
                        <Button asChild variant="link" size="sm" className="h-auto p-0">
                            <Link href="/approvals">
                                Open queue <ArrowRight className="size-3.5" />
                            </Link>
                        </Button>
                    </CardHeader>
                    <CardContent>
                        {pending.length === 0 ? (
                            <p className="py-6 text-center text-sm text-foreground-muted">
                                Nothing awaiting approval.
                            </p>
                        ) : (
                            <ul className="divide-y divide-border">
                                {pending.map((v) => {
                                    const b = visitStatusBadge(v.status);
                                    return (
                                        <li key={v.id} className="flex items-center gap-3 py-2.5">
                                            <VisitorAvatar name={v.visitorName} size="sm" />
                                            <div className="min-w-0 flex-1">
                                                <p className="truncate text-sm font-medium text-foreground">
                                                    {v.visitorName}
                                                </p>
                                                <p className="truncate text-xs text-foreground-muted">
                                                    {v.type === "walk_in" ? "Walk-in" : "Pre-registered"} · host{" "}
                                                    {hostById(v.hostId)?.name}
                                                </p>
                                            </div>
                                            <StatusBadge status={b.status} label={b.label} />
                                        </li>
                                    );
                                })}
                            </ul>
                        )}
                    </CardContent>
                </Card>

                <Card>
                    <CardHeader>
                        <CardTitle>Recent activity</CardTitle>
                    </CardHeader>
                    <CardContent>
                        <ul className="space-y-3">
                            {store.audit.slice(0, 6).map((a) => (
                                <li key={a.id} className="flex items-start gap-3">
                                    <span className="mt-0.5 flex size-7 shrink-0 items-center justify-center rounded-full bg-brand-50 text-brand-600">
                                        <LogIn className="size-3.5" />
                                    </span>
                                    <div className="min-w-0 flex-1 text-sm">
                                        <p className="text-foreground">
                                            <span className="font-medium">{a.actor}</span> {a.action.toLowerCase()}
                                        </p>
                                        <p className="text-xs text-foreground-muted">
                                            {a.target} · <DateDisplay value={a.timestamp} format="relative" />
                                        </p>
                                    </div>
                                </li>
                            ))}
                        </ul>
                    </CardContent>
                </Card>
            </div>
        </>
    );
}
