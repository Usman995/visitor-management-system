"use client";

import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { useMemo, useState } from "react";
import { PageHeader } from "@/ui/patterns/page-header";
import { FilterBar } from "@/ui/patterns/filter-bar";
import { DataTable, type DataTableColumn } from "@/ui/patterns/data-table";
import { EmptyState } from "@/ui/patterns/empty-state";
import { StatusBadge } from "@/ui/patterns/status-badge";
import { DateDisplay } from "@/ui/patterns/date-display";
import { Input } from "@/ui/primitives/input";
import { Button } from "@/ui/primitives/button";
import { Badge } from "@/ui/primitives/badge";
import { cn } from "@/ui/lib/utils";
import { VisitorAvatar } from "@/components/visitor-avatar";
import { BADGE_TYPE_LABEL, visitStatusBadge } from "@/components/visit-status";
import { isOverstay, useStore } from "@/features/demo-store/store";
import type { Visit, VisitStatus } from "@/features/demo-store/types";
import { CalendarPlus, ContactRound, Search } from "lucide-react";

type FilterKey = "all" | "onsite" | "expected" | "pending" | "completed" | "denied";

const FILTERS: { key: FilterKey; label: string; match: (v: Visit) => boolean }[] = [
    { key: "all", label: "All", match: () => true },
    { key: "onsite", label: "On site", match: (v) => v.status === "checked_in" },
    { key: "expected", label: "Expected", match: (v) => v.status === "invited" || v.status === "approved" },
    { key: "pending", label: "Pending", match: (v) => v.status === "pending_approval" },
    { key: "completed", label: "Completed", match: (v) => v.status === "checked_out" },
    { key: "denied", label: "Denied", match: (v) => v.status === "denied" || v.status === "expired" || v.status === "no_show" },
];

export function VisitsView() {
    const router = useRouter();
    const params = useSearchParams();
    const initial = (params.get("filter") as FilterKey) || "all";
    const [filter, setFilter] = useState<FilterKey>(
        FILTERS.some((f) => f.key === initial) ? initial : "all",
    );
    const [q, setQ] = useState("");
    const { visits, hostById } = useStore();

    const filtered = useMemo(() => {
        const byTab = visits.filter(FILTERS.find((f) => f.key === filter)?.match ?? (() => true));
        const term = q.trim().toLowerCase();
        if (!term) return byTab;
        return byTab.filter(
            (v) =>
                v.visitorName.toLowerCase().includes(term) ||
                v.company.toLowerCase().includes(term) ||
                v.ref.toLowerCase().includes(term) ||
                (hostById(v.hostId)?.name.toLowerCase().includes(term) ?? false),
        );
    }, [visits, filter, q, hostById]);

    const counts = useMemo(() => {
        const map = {} as Record<FilterKey, number>;
        for (const f of FILTERS) map[f.key] = visits.filter(f.match).length;
        return map;
    }, [visits]);

    const columns: DataTableColumn<Visit>[] = [
        {
            id: "visitor",
            header: "Visitor",
            cell: (v) => (
                <div className="flex items-center gap-3">
                    <VisitorAvatar name={v.visitorName} hasPhoto={v.consentPhoto} size="sm" />
                    <div>
                        <p className="font-medium text-foreground">{v.visitorName}</p>
                        <p className="text-xs text-foreground-muted">{v.company}</p>
                    </div>
                </div>
            ),
        },
        {
            id: "ref",
            header: "Reference",
            headerClassName: "hidden lg:table-cell",
            cellClassName: "hidden lg:table-cell font-mono text-xs",
            cell: (v) => v.ref,
        },
        {
            id: "host",
            header: "Host",
            headerClassName: "hidden md:table-cell",
            cellClassName: "hidden md:table-cell",
            cell: (v) => hostById(v.hostId)?.name ?? "—",
        },
        {
            id: "type",
            header: "Badge",
            headerClassName: "hidden sm:table-cell",
            cellClassName: "hidden sm:table-cell",
            cell: (v) => (
                <span className="text-xs text-foreground-muted">{BADGE_TYPE_LABEL[v.badgeType]}</span>
            ),
        },
        {
            id: "time",
            header: "Scheduled",
            cell: (v) => <DateDisplay value={v.scheduledStart} format="datetime" className="text-xs" />,
        },
        {
            id: "status",
            header: "Status",
            align: "right",
            cell: (v) => {
                const b = visitStatusBadge(v.status);
                return (
                    <div className="flex items-center justify-end gap-1.5">
                        {isOverstay(v) && <Badge variant="danger">Overstay</Badge>}
                        <StatusBadge status={b.status} label={b.label} />
                    </div>
                );
            },
        },
    ];

    return (
        <>
            <PageHeader
                title="Visits"
                description="Every visit record — pre-registered and walk-in — across the site."
                actions={
                    <Button asChild size="sm">
                        <Link href="/pre-register">
                            <CalendarPlus className="size-4" /> New pre-registration
                        </Link>
                    </Button>
                }
            />

            <div className="flex flex-wrap gap-2">
                {FILTERS.map((f) => (
                    <button
                        key={f.key}
                        type="button"
                        onClick={() => {
                            setFilter(f.key);
                            router.replace(f.key === "all" ? "/visits" : `/visits?filter=${f.key}`);
                        }}
                        className={cn(
                            "flex items-center gap-1.5 rounded-pill border px-3 py-1.5 text-xs font-medium transition-colors",
                            filter === f.key
                                ? "border-brand-600 bg-brand-600 text-white"
                                : "border-border bg-surface text-foreground-muted hover:bg-surface-muted",
                        )}
                    >
                        {f.label}
                        <span
                            className={cn(
                                "rounded-full px-1.5 text-[10px]",
                                filter === f.key ? "bg-white/20" : "bg-surface-muted",
                            )}
                        >
                            {counts[f.key]}
                        </span>
                    </button>
                ))}
            </div>

            <FilterBar
                search={
                    <div className="relative">
                        <Search className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-foreground-muted" />
                        <Input
                            value={q}
                            onChange={(e) => setQ(e.target.value)}
                            placeholder="Search name, company, reference or host…"
                            className="h-9 pl-9"
                        />
                    </div>
                }
            />

            <DataTable
                data={filtered}
                columns={columns}
                rowKey={(v) => v.id}
                onRowClick={(v) => router.push(`/visits/${v.id}`)}
                empty={
                    <EmptyState
                        icon={<ContactRound />}
                        title="No visits found"
                        description="Try a different filter or search term."
                    />
                }
            />
        </>
    );
}
