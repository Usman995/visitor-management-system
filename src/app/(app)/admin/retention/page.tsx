"use client";

import { PageHeader } from "@/ui/patterns/page-header";
import { Card, CardContent, CardHeader, CardTitle } from "@/ui/primitives/card";
import { DataTable, type DataTableColumn } from "@/ui/patterns/data-table";
import { useStore } from "@/features/demo-store/store";
import type { RetentionPolicy } from "@/features/demo-store/types";
import { ShieldCheck } from "lucide-react";

function humanize(days: number): string {
    if (days >= 365) {
        const y = Math.round(days / 365);
        return `${y} year${y > 1 ? "s" : ""}`;
    }
    return `${days} days`;
}

export default function RetentionPage() {
    const { retention } = useStore();

    const columns: DataTableColumn<RetentionPolicy>[] = [
        { id: "cat", header: "Data category", cell: (r) => <span className="font-medium text-foreground">{r.category}</span> },
        { id: "period", header: "Retention", cell: (r) => humanize(r.retentionDays) },
        {
            id: "note",
            header: "Basis",
            headerClassName: "hidden md:table-cell",
            cellClassName: "hidden md:table-cell text-xs text-foreground-muted",
            cell: (r) => r.note,
        },
    ];

    return (
        <>
            <PageHeader
                title="Data Retention"
                description="Per-category retention aligned to the Nigeria Data Protection Act 2023. Reviewed by Legal and the DPO."
            />

            <Card>
                <CardContent className="flex items-start gap-3 p-4 text-sm">
                    <ShieldCheck className="mt-0.5 size-5 shrink-0 text-brand-600" />
                    <p className="text-foreground-muted">
                        Retention is defined <span className="font-medium text-foreground">per data category</span> rather than a
                        single blanket period. Photographs and ID scans are minimised aggressively; the audit log is immutable and
                        retained longest. Data subject access and deletion requests are handled under the NDPA 2023 process.
                    </p>
                </CardContent>
            </Card>

            <DataTable data={retention} columns={columns} rowKey={(r) => r.category} empty={null} />

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
                <Card>
                    <CardHeader><CardTitle className="text-sm">Lawful basis</CardTitle></CardHeader>
                    <CardContent className="text-xs text-foreground-muted">
                        Legitimate interest (site security) + explicit consent for photograph and ID capture.
                    </CardContent>
                </Card>
                <Card>
                    <CardHeader><CardTitle className="text-sm">Subject rights</CardTitle></CardHeader>
                    <CardContent className="text-xs text-foreground-muted">
                        Access, correction and erasure requests fulfilled within the statutory window.
                    </CardContent>
                </Card>
                <Card>
                    <CardHeader><CardTitle className="text-sm">Blacklist review</CardTitle></CardHeader>
                    <CardContent className="text-xs text-foreground-muted">
                        Held separately from visitor records and reviewed at 24 months to avoid indefinite retention.
                    </CardContent>
                </Card>
            </div>
        </>
    );
}
