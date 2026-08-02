"use client";

import { PageHeader } from "@/ui/patterns/page-header";
import { Card, CardContent, CardHeader, CardTitle } from "@/ui/primitives/card";
import { Badge } from "@/ui/primitives/badge";
import { DataTable, type DataTableColumn } from "@/ui/patterns/data-table";
import { MetaGrid } from "@/ui/patterns/meta-grid";
import { useStore } from "@/features/demo-store/store";
import type { Host } from "@/features/demo-store/types";
import { Building2, MapPin, Users } from "lucide-react";

export default function OrganisationPage() {
    const { sites, buildings, departments, hosts, departmentName, siteById } = useStore();

    const hostCols: DataTableColumn<Host>[] = [
        { id: "name", header: "Host", cell: (h) => <span className="font-medium text-foreground">{h.name}</span> },
        { id: "dept", header: "Department", cell: (h) => departmentName(h.departmentId) },
        {
            id: "site",
            header: "Site",
            headerClassName: "hidden md:table-cell",
            cellClassName: "hidden md:table-cell text-xs",
            cell: (h) => siteById(h.siteId)?.name ?? "—",
        },
        {
            id: "delegate",
            header: "Delegate",
            align: "right",
            cell: (h) =>
                h.delegateHostId ? (
                    <Badge variant="info">Delegate set</Badge>
                ) : (
                    <span className="text-xs text-foreground-muted">—</span>
                ),
        },
    ];

    return (
        <>
            <PageHeader
                title="Sites & Organisation"
                description="Sites, buildings, departments and hosts consumed across the VMS. Multi-site with per-site overrides."
            />

            <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
                {sites.map((s) => (
                    <Card key={s.id}>
                        <CardHeader className="flex-row items-start justify-between">
                            <CardTitle className="flex items-center gap-2 text-sm">
                                <MapPin className="size-4 text-brand-600" /> {s.name}
                            </CardTitle>
                            <Badge variant="muted">{buildings.filter((b) => b.siteId === s.id).length} buildings</Badge>
                        </CardHeader>
                        <CardContent>
                            <MetaGrid
                                columns="grid-cols-1"
                                items={[
                                    { label: "City", value: s.city },
                                    { label: "Address", value: s.address },
                                    { label: "Assembly points", value: s.assemblyPoints.join(" · ") },
                                    {
                                        label: "Buildings",
                                        value: buildings.filter((b) => b.siteId === s.id).map((b) => b.name).join(", ") || "—",
                                    },
                                ]}
                            />
                        </CardContent>
                    </Card>
                ))}
            </div>

            <div className="grid grid-cols-1 gap-4 lg:grid-cols-3">
                <Card className="lg:col-span-1">
                    <CardHeader className="flex-row items-center justify-between">
                        <CardTitle className="flex items-center gap-2 text-sm">
                            <Building2 className="size-4 text-brand-600" /> Departments
                        </CardTitle>
                        <Badge variant="muted">{departments.length}</Badge>
                    </CardHeader>
                    <CardContent className="p-0">
                        <ul>
                            {departments.map((d) => (
                                <li key={d.id} className="flex items-center justify-between border-b border-border px-6 py-2.5 text-sm last:border-0">
                                    <span className="text-foreground">{d.name}</span>
                                    <span className="text-xs text-foreground-muted">
                                        {hosts.filter((h) => h.departmentId === d.id).length} hosts
                                    </span>
                                </li>
                            ))}
                        </ul>
                    </CardContent>
                </Card>

                <div className="lg:col-span-2">
                    <Card>
                        <CardHeader className="flex-row items-center justify-between">
                            <CardTitle className="flex items-center gap-2 text-sm">
                                <Users className="size-4 text-brand-600" /> Hosts
                            </CardTitle>
                            <Badge variant="muted">{hosts.length}</Badge>
                        </CardHeader>
                        <CardContent className="p-0">
                            <DataTable data={hosts} columns={hostCols} rowKey={(h) => h.id} empty={null} className="rounded-none border-0" />
                        </CardContent>
                    </Card>
                </div>
            </div>
        </>
    );
}
