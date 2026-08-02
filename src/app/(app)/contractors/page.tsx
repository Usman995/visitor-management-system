"use client";

import { useMemo } from "react";
import { PageHeader } from "@/ui/patterns/page-header";
import { Card, CardContent, CardHeader, CardTitle } from "@/ui/primitives/card";
import { KpiTile } from "@/ui/patterns/kpi-tile";
import { Badge } from "@/ui/primitives/badge";
import { DataTable, type DataTableColumn } from "@/ui/patterns/data-table";
import { DateDisplay } from "@/ui/patterns/date-display";
import { EmptyState } from "@/ui/patterns/empty-state";
import { cn } from "@/ui/lib/utils";
import { useStore } from "@/features/demo-store/store";
import type { CertStatus, Contractor } from "@/features/demo-store/types";
import { CheckCircle2, HardHat, TriangleAlert, XCircle } from "lucide-react";

const DAY = 86400000;

function certStatus(iso?: string): CertStatus {
    if (!iso) return "expired";
    const diff = new Date(iso).getTime() - Date.now();
    if (diff < 0) return "expired";
    if (diff < 30 * DAY) return "expiring";
    return "valid";
}

/** Worst status across induction + all certs drives the contractor's overall flag. */
function overallStatus(c: Contractor): CertStatus {
    const all = [certStatus(c.inductionExpiresAt), ...c.certifications.map((x) => certStatus(x.expiresAt))];
    if (all.includes("expired")) return "expired";
    if (all.includes("expiring")) return "expiring";
    return "valid";
}

const STATUS_META: Record<CertStatus, { label: string; variant: "success" | "warning" | "danger"; icon: typeof CheckCircle2 }> = {
    valid: { label: "Compliant", variant: "success", icon: CheckCircle2 },
    expiring: { label: "Expiring soon", variant: "warning", icon: TriangleAlert },
    expired: { label: "Expired — blocked", variant: "danger", icon: XCircle },
};

export default function ContractorsPage() {
    const { contractors, siteById } = useStore();

    const counts = useMemo(() => {
        const c = { valid: 0, expiring: 0, expired: 0 };
        for (const con of contractors) c[overallStatus(con)]++;
        return c;
    }, [contractors]);

    const columns: DataTableColumn<Contractor>[] = [
        {
            id: "person",
            header: "Contractor",
            cell: (c) => (
                <div>
                    <p className="font-medium text-foreground">{c.personName}</p>
                    <p className="text-xs text-foreground-muted">{c.company} · {c.trade}</p>
                </div>
            ),
        },
        {
            id: "site",
            header: "Site",
            headerClassName: "hidden lg:table-cell",
            cellClassName: "hidden lg:table-cell text-xs",
            cell: (c) => siteById(c.siteId)?.name ?? "—",
        },
        {
            id: "induction",
            header: "HSE induction",
            headerClassName: "hidden md:table-cell",
            cellClassName: "hidden md:table-cell",
            cell: (c) => {
                const s = certStatus(c.inductionExpiresAt);
                return (
                    <span className={cn("text-xs", s === "expired" ? "text-danger" : s === "expiring" ? "text-warning" : "text-foreground-muted")}>
                        {s === "expired" ? "Expired " : "Valid to "}
                        <DateDisplay value={c.inductionExpiresAt} />
                    </span>
                );
            },
        },
        {
            id: "certs",
            header: "Certifications",
            cell: (c) => (
                <div className="flex flex-wrap gap-1">
                    {c.certifications.map((cert) => {
                        const s = certStatus(cert.expiresAt);
                        return (
                            <Badge key={cert.name} variant={s === "expired" ? "danger" : s === "expiring" ? "warning" : "muted"}>
                                {cert.name}
                            </Badge>
                        );
                    })}
                </div>
            ),
        },
        {
            id: "status",
            header: "Status",
            align: "right",
            cell: (c) => {
                const meta = STATUS_META[overallStatus(c)];
                return <Badge variant={meta.variant}>{meta.label}</Badge>;
            },
        },
    ];

    const expiringSoon = contractors
        .flatMap((c) => c.certifications.map((cert) => ({ c, cert, s: certStatus(cert.expiresAt) })))
        .filter((x) => x.s !== "valid")
        .sort((a, b) => new Date(a.cert.expiresAt).getTime() - new Date(b.cert.expiresAt).getTime());

    return (
        <>
            <PageHeader
                title="Contractors"
                description="Long-term and recurring visitors — HSE induction and safety certification tracking."
            />

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
                <KpiTile label="Registered contractors" value={contractors.length} icon={<HardHat className="size-5" />} />
                <KpiTile label="Compliant" value={counts.valid} icon={<CheckCircle2 className="size-5" />} />
                <KpiTile label="Expiring < 30 days" value={counts.expiring} icon={<TriangleAlert className="size-5" />} className={counts.expiring ? "border-warning/40" : undefined} />
                <KpiTile label="Expired / blocked" value={counts.expired} icon={<XCircle className="size-5" />} className={counts.expired ? "border-danger/40" : undefined} />
            </div>

            {expiringSoon.length > 0 && (
                <Card className="border-warning/30">
                    <CardHeader>
                        <CardTitle className="flex items-center gap-2 text-sm">
                            <TriangleAlert className="size-4 text-warning" /> Attention — expiring or expired certifications
                        </CardTitle>
                    </CardHeader>
                    <CardContent className="p-0">
                        <ul>
                            {expiringSoon.map(({ c, cert, s }) => (
                                <li key={`${c.id}-${cert.name}`} className="flex items-center justify-between border-b border-border px-6 py-2.5 text-sm last:border-0">
                                    <span>
                                        <span className="font-medium text-foreground">{cert.name}</span>
                                        <span className="text-foreground-muted"> · {c.personName} ({c.company})</span>
                                    </span>
                                    <span className={cn("text-xs font-medium", s === "expired" ? "text-danger" : "text-warning")}>
                                        {s === "expired" ? "Expired " : "Expires "}
                                        <DateDisplay value={cert.expiresAt} format="relative" />
                                    </span>
                                </li>
                            ))}
                        </ul>
                    </CardContent>
                </Card>
            )}

            <DataTable
                data={contractors}
                columns={columns}
                rowKey={(c) => c.id}
                empty={<EmptyState icon={<HardHat />} title="No contractors registered" />}
            />
        </>
    );
}
