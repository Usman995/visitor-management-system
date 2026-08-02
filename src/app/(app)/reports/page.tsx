"use client";

import { useMemo } from "react";
import { toast } from "sonner";
import { PageHeader } from "@/ui/patterns/page-header";
import { Card, CardContent, CardHeader, CardTitle } from "@/ui/primitives/card";
import { KpiTile } from "@/ui/patterns/kpi-tile";
import { Button } from "@/ui/primitives/button";
import { BarSeries, LineSeries, type SeriesPoint } from "@/components/charts";
import { useStore } from "@/features/demo-store/store";
import { CalendarClock, Download, FileDown, TrendingUp, Users } from "lucide-react";

const DAYS = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];

export default function ReportsPage() {
    const { visits, hosts, departmentName, attempts } = useStore();

    const byHour = useMemo<SeriesPoint[]>(() => {
        const b = new Map<number, number>();
        for (let h = 7; h <= 18; h++) b.set(h, 0);
        for (const v of visits) {
            if (!v.checkInAt) continue;
            const h = new Date(v.checkInAt).getHours();
            if (b.has(h)) b.set(h, (b.get(h) ?? 0) + 1);
        }
        return [...b.entries()].map(([h, value]) => ({ label: `${h}:00`, value }));
    }, [visits]);

    const byDept = useMemo<SeriesPoint[]>(() => {
        const m = new Map<string, number>();
        for (const v of visits) {
            const d = departmentName(v.departmentId);
            m.set(d, (m.get(d) ?? 0) + 1);
        }
        return [...m.entries()]
            .map(([label, value]) => ({ label: label.split(" ")[0], value }))
            .sort((a, b) => b.value - a.value)
            .slice(0, 6);
    }, [visits, departmentName]);

    const byHost = useMemo<SeriesPoint[]>(() => {
        const m = new Map<string, number>();
        for (const v of visits) {
            const h = hosts.find((x) => x.id === v.hostId)?.name ?? "—";
            m.set(h, (m.get(h) ?? 0) + 1);
        }
        return [...m.entries()]
            .map(([label, value]) => ({ label: label.split(" ").slice(-1)[0], value }))
            .sort((a, b) => b.value - a.value)
            .slice(0, 6);
    }, [visits, hosts]);

    // Weekly trend: seed prior days deterministically, add today's real count.
    const weekly = useMemo<SeriesPoint[]>(() => {
        const todayCount = visits.filter(
            (v) => new Date(v.createdAt).toDateString() === new Date().toDateString(),
        ).length;
        const base = [34, 41, 38, 45, 52, 12, 6];
        return DAYS.map((label, i) => ({
            label,
            value: i === 4 ? Math.max(base[i], todayCount + 40) : base[i],
        }));
    }, [visits]);

    const monthTotal = 812;
    const peakHour = byHour.reduce((a, b) => (b.value > a.value ? b : a), byHour[0] ?? { label: "—", value: 0 });

    const exportToast = (fmt: string) =>
        toast.success(`${fmt} export generated`, { description: "In production this downloads or emails to nominated recipients." });

    return (
        <>
            <PageHeader
                title="Reports & Analytics"
                description="Visitor trends across the site. Export to PDF/CSV or schedule email delivery."
                actions={
                    <div className="flex gap-2">
                        <Button variant="outline" size="sm" onClick={() => exportToast("CSV")}>
                            <FileDown className="size-4" /> CSV
                        </Button>
                        <Button variant="outline" size="sm" onClick={() => exportToast("PDF")}>
                            <Download className="size-4" /> PDF
                        </Button>
                    </div>
                }
            />

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
                <KpiTile label="Visitors this month" value={monthTotal} trend={{ direction: "up", value: "8.4%", label: "vs last month" }} icon={<Users className="size-5" />} />
                <KpiTile label="Avg / working day" value="37" icon={<TrendingUp className="size-5" />} />
                <KpiTile label="Peak hour" value={peakHour.label} icon={<CalendarClock className="size-5" />} />
                <KpiTile label="Watchlist attempts" value={attempts.length} icon={<TrendingUp className="size-5" />} />
            </div>

            <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
                <Card>
                    <CardHeader>
                        <CardTitle>Daily visitors — this week</CardTitle>
                    </CardHeader>
                    <CardContent>
                        <LineSeries data={weekly} />
                    </CardContent>
                </Card>
                <Card>
                    <CardHeader>
                        <CardTitle>Peak visiting hours</CardTitle>
                    </CardHeader>
                    <CardContent>
                        <BarSeries data={byHour} highlightMax />
                    </CardContent>
                </Card>
                <Card>
                    <CardHeader>
                        <CardTitle>Visitors by department</CardTitle>
                    </CardHeader>
                    <CardContent>
                        <BarSeries data={byDept} />
                    </CardContent>
                </Card>
                <Card>
                    <CardHeader>
                        <CardTitle>Visitors by host (top)</CardTitle>
                    </CardHeader>
                    <CardContent>
                        <BarSeries data={byHost} />
                    </CardContent>
                </Card>
            </div>

            <Card>
                <CardHeader>
                    <CardTitle>Standard reports</CardTitle>
                </CardHeader>
                <CardContent className="grid grid-cols-1 gap-2 sm:grid-cols-2 lg:grid-cols-3">
                    {[
                        "Daily visitor log",
                        "Monthly visitor summary",
                        "Visitors by host",
                        "Visitors by department",
                        "Peak visiting hours",
                        "Blacklisted visitor attempts",
                    ].map((r) => (
                        <button
                            key={r}
                            type="button"
                            onClick={() => exportToast(r)}
                            className="flex items-center justify-between rounded-lg border border-border px-4 py-3 text-left text-sm hover:bg-surface-muted"
                        >
                            <span className="font-medium text-foreground">{r}</span>
                            <Download className="size-4 text-foreground-muted" />
                        </button>
                    ))}
                </CardContent>
            </Card>

            <Card>
                <CardContent className="flex items-center gap-2 p-4 text-sm text-foreground-muted">
                    <CalendarClock className="size-4 text-brand-600" />
                    Scheduled delivery: the monthly summary is emailed to nominated recipients on the 1st of each month (configurable
                    in Administration).
                </CardContent>
            </Card>
        </>
    );
}
