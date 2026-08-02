"use client";

import { useState } from "react";
import { toast } from "sonner";
import { PageHeader } from "@/ui/patterns/page-header";
import { Card, CardContent } from "@/ui/primitives/card";
import { Button } from "@/ui/primitives/button";
import { Badge } from "@/ui/primitives/badge";
import { Input } from "@/ui/primitives/input";
import { Textarea } from "@/ui/primitives/textarea";
import { FormField } from "@/ui/patterns/form-field";
import { DataTable, type DataTableColumn } from "@/ui/patterns/data-table";
import { StatusBadge } from "@/ui/patterns/status-badge";
import { DateDisplay } from "@/ui/patterns/date-display";
import { EmptyState } from "@/ui/patterns/empty-state";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/ui/primitives/tabs";
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogFooter,
    DialogHeader,
    DialogTitle,
    DialogTrigger,
} from "@/ui/primitives/dialog";
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from "@/ui/primitives/select";
import { useStore } from "@/features/demo-store/store";
import type { BlacklistAttempt, BlacklistEntry, BlacklistSeverity } from "@/features/demo-store/types";
import { Ban, Plus, ShieldAlert, ShieldOff } from "lucide-react";

export default function BlacklistPage() {
    const { blacklist, attempts, persona, addBlacklistEntry, deactivateBlacklistEntry } = useStore();
    const [open, setOpen] = useState(false);
    const [draft, setDraft] = useState({ fullName: "", reason: "", idNumber: "", phone: "", severity: "deny" as BlacklistSeverity });

    const canManage = persona.role === "security" || persona.role === "admin";

    const submit = () => {
        if (draft.fullName.trim().length < 2 || draft.reason.trim().length < 4) {
            toast.error("Name and reason are required");
            return;
        }
        addBlacklistEntry({
            fullName: draft.fullName.trim(),
            reason: draft.reason.trim(),
            idNumber: draft.idNumber.trim() || undefined,
            phone: draft.phone.trim() || undefined,
            severity: draft.severity,
        });
        toast.success("Blacklist entry added — change logged");
        setOpen(false);
        setDraft({ fullName: "", reason: "", idNumber: "", phone: "", severity: "deny" });
    };

    const entryCols: DataTableColumn<BlacklistEntry>[] = [
        {
            id: "name",
            header: "Name / entity",
            cell: (e) => (
                <div>
                    <p className="font-medium text-foreground">{e.fullName}</p>
                    <p className="max-w-md text-xs text-foreground-muted">{e.reason}</p>
                </div>
            ),
        },
        {
            id: "sev",
            header: "Severity",
            cell: (e) =>
                e.severity === "deny" ? (
                    <Badge variant="danger">Deny entry</Badge>
                ) : (
                    <Badge variant="warning">Watch</Badge>
                ),
        },
        {
            id: "id",
            header: "ID / phone",
            headerClassName: "hidden md:table-cell",
            cellClassName: "hidden md:table-cell text-xs font-mono",
            cell: (e) => e.idNumber ?? e.phone ?? "—",
        },
        {
            id: "added",
            header: "Added",
            headerClassName: "hidden lg:table-cell",
            cellClassName: "hidden lg:table-cell text-xs",
            cell: (e) => (
                <>
                    <DateDisplay value={e.addedAt} /> · {e.addedBy}
                </>
            ),
        },
        {
            id: "status",
            header: "Status",
            align: "right",
            cell: (e) =>
                e.active ? (
                    <StatusBadge status="active" label="Active" />
                ) : (
                    <StatusBadge status="draft" label="Inactive" />
                ),
        },
        {
            id: "action",
            header: "",
            align: "right",
            cell: (e) =>
                canManage && e.active ? (
                    <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => {
                            deactivateBlacklistEntry(e.id);
                            toast.success(`${e.fullName} deactivated`);
                        }}
                    >
                        <ShieldOff className="size-3.5" /> Remove
                    </Button>
                ) : null,
        },
    ];

    const attemptCols: DataTableColumn<BlacklistAttempt>[] = [
        {
            id: "name",
            header: "Visitor",
            cell: (a) => (
                <div>
                    <p className="font-medium text-foreground">{a.visitorName}</p>
                    <p className="max-w-md text-xs text-foreground-muted">{a.matchedReason}</p>
                </div>
            ),
        },
        {
            id: "stage",
            header: "Stage",
            cell: (a) => (
                <span className="text-xs capitalize text-foreground-muted">{a.stage.replace("_", "-")}</span>
            ),
        },
        {
            id: "host",
            header: "Host",
            headerClassName: "hidden md:table-cell",
            cellClassName: "hidden md:table-cell text-xs",
            cell: (a) => a.hostName,
        },
        {
            id: "when",
            header: "When",
            headerClassName: "hidden sm:table-cell",
            cellClassName: "hidden sm:table-cell text-xs",
            cell: (a) => <DateDisplay value={a.occurredAt} format="relative" />,
        },
        {
            id: "outcome",
            header: "Outcome",
            align: "right",
            cell: (a) =>
                a.outcome === "blocked" ? (
                    <StatusBadge status="rejected" label="Blocked" />
                ) : (
                    <StatusBadge status="approved" label="Override" />
                ),
        },
    ];

    return (
        <>
            <PageHeader
                title="Blacklist / Watchlist"
                description="Screened at pre-registration and again at check-in. Every change and override is logged."
                actions={
                    canManage && (
                        <Dialog open={open} onOpenChange={setOpen}>
                            <DialogTrigger asChild>
                                <Button size="sm">
                                    <Plus className="size-4" /> Add entry
                                </Button>
                            </DialogTrigger>
                            <DialogContent>
                                <DialogHeader>
                                    <DialogTitle>Add blacklist entry</DialogTitle>
                                    <DialogDescription>
                                        This blocks or flags matching visitors at screening. The change is recorded in the audit
                                        log with your name and a timestamp.
                                    </DialogDescription>
                                </DialogHeader>
                                <div className="space-y-3">
                                    <FormField label="Full name / entity" required>
                                        <Input value={draft.fullName} onChange={(e) => setDraft((d) => ({ ...d, fullName: e.target.value }))} />
                                    </FormField>
                                    <FormField label="Reason" required>
                                        <Textarea rows={2} value={draft.reason} onChange={(e) => setDraft((d) => ({ ...d, reason: e.target.value }))} />
                                    </FormField>
                                    <div className="grid grid-cols-2 gap-3">
                                        <FormField label="ID number">
                                            <Input value={draft.idNumber} onChange={(e) => setDraft((d) => ({ ...d, idNumber: e.target.value }))} />
                                        </FormField>
                                        <FormField label="Phone">
                                            <Input value={draft.phone} onChange={(e) => setDraft((d) => ({ ...d, phone: e.target.value }))} />
                                        </FormField>
                                    </div>
                                    <FormField label="Severity">
                                        <Select value={draft.severity} onValueChange={(v) => setDraft((d) => ({ ...d, severity: v as BlacklistSeverity }))}>
                                            <SelectTrigger><SelectValue /></SelectTrigger>
                                            <SelectContent>
                                                <SelectItem value="deny">Deny entry (block)</SelectItem>
                                                <SelectItem value="watch">Watch (flag & alert)</SelectItem>
                                            </SelectContent>
                                        </Select>
                                    </FormField>
                                </div>
                                <DialogFooter>
                                    <Button variant="ghost" onClick={() => setOpen(false)}>Cancel</Button>
                                    <Button onClick={submit}>
                                        <Ban className="size-4" /> Add entry
                                    </Button>
                                </DialogFooter>
                            </DialogContent>
                        </Dialog>
                    )
                }
            />

            <Tabs defaultValue="entries">
                <TabsList>
                    <TabsTrigger value="entries">Entries ({blacklist.filter((e) => e.active).length})</TabsTrigger>
                    <TabsTrigger value="attempts">Screening log ({attempts.length})</TabsTrigger>
                </TabsList>
                <TabsContent value="entries" className="mt-4">
                    <DataTable
                        data={blacklist}
                        columns={entryCols}
                        rowKey={(e) => e.id}
                        empty={<EmptyState icon={<ShieldOff />} title="No blacklist entries" />}
                    />
                </TabsContent>
                <TabsContent value="attempts" className="mt-4">
                    <DataTable
                        data={attempts}
                        columns={attemptCols}
                        rowKey={(a) => a.id}
                        empty={<EmptyState icon={<ShieldAlert />} title="No screening events" description="Blocked attempts and overrides will appear here." />}
                    />
                </TabsContent>
            </Tabs>
        </>
    );
}
