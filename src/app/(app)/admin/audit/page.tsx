"use client";

import { useMemo, useState } from "react";
import { PageHeader } from "@/ui/patterns/page-header";
import { DataTable, type DataTableColumn } from "@/ui/patterns/data-table";
import { FilterBar } from "@/ui/patterns/filter-bar";
import { Badge } from "@/ui/primitives/badge";
import { DateDisplay } from "@/ui/patterns/date-display";
import { EmptyState } from "@/ui/patterns/empty-state";
import { cn } from "@/ui/lib/utils";
import { useStore } from "@/features/demo-store/store";
import type { AuditEntry } from "@/features/demo-store/types";
import { ScrollText } from "lucide-react";

const CATEGORIES: { key: AuditEntry["category"] | "all"; label: string }[] = [
    { key: "all", label: "All" },
    { key: "access", label: "Access" },
    { key: "blacklist", label: "Blacklist" },
    { key: "override", label: "Overrides" },
    { key: "config", label: "Configuration" },
    { key: "evacuation", label: "Evacuation" },
];

const CAT_VARIANT: Record<AuditEntry["category"], "info" | "danger" | "warning" | "muted" | "success"> = {
    access: "info",
    blacklist: "danger",
    override: "warning",
    config: "muted",
    evacuation: "success",
};

export default function AuditPage() {
    const { audit } = useStore();
    const [cat, setCat] = useState<AuditEntry["category"] | "all">("all");

    const rows = useMemo(() => (cat === "all" ? audit : audit.filter((a) => a.category === cat)), [audit, cat]);

    const columns: DataTableColumn<AuditEntry>[] = [
        { id: "actor", header: "Actor", cell: (a) => <span className="font-medium text-foreground">{a.actor}</span> },
        { id: "action", header: "Action", cell: (a) => a.action },
        {
            id: "target",
            header: "Target",
            headerClassName: "hidden md:table-cell",
            cellClassName: "hidden md:table-cell text-xs text-foreground-muted",
            cell: (a) => a.target,
        },
        {
            id: "cat",
            header: "Category",
            cell: (a) => <Badge variant={CAT_VARIANT[a.category]}>{a.category}</Badge>,
        },
        {
            id: "when",
            header: "When",
            align: "right",
            cellClassName: "text-xs text-foreground-muted",
            cell: (a) => <DateDisplay value={a.timestamp} format="datetime" />,
        },
    ];

    return (
        <>
            <PageHeader
                title="Audit Log"
                description="Immutable record of configuration changes, access events and overrides."
            />

            <FilterBar
                filters={CATEGORIES.map((c) => (
                    <button
                        key={c.key}
                        type="button"
                        onClick={() => setCat(c.key)}
                        className={cn(
                            "rounded-pill border px-3 py-1.5 text-xs font-medium transition-colors",
                            cat === c.key
                                ? "border-brand-600 bg-brand-600 text-white"
                                : "border-border bg-surface text-foreground-muted hover:bg-surface-muted",
                        )}
                    >
                        {c.label}
                    </button>
                ))}
            />

            <DataTable
                data={rows}
                columns={columns}
                rowKey={(a) => a.id}
                empty={<EmptyState icon={<ScrollText />} title="No audit entries" description="Try a different category." />}
            />
        </>
    );
}
