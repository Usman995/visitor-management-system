"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import { toast } from "sonner";
import { PageHeader } from "@/ui/patterns/page-header";
import { Card, CardContent } from "@/ui/primitives/card";
import { Button } from "@/ui/primitives/button";
import { Badge } from "@/ui/primitives/badge";
import { Textarea } from "@/ui/primitives/textarea";
import { EmptyState } from "@/ui/patterns/empty-state";
import { DateDisplay } from "@/ui/patterns/date-display";
import { VisitorAvatar } from "@/components/visitor-avatar";
import { useStore } from "@/features/demo-store/store";
import { CheckCircle2, CheckSquare, Clock, ShieldAlert, XCircle } from "lucide-react";

export default function ApprovalsPage() {
    const { visits, hostById, departmentName, screen, approveVisit, denyVisit } = useStore();
    const [notes, setNotes] = useState<Record<string, string>>({});

    const queue = useMemo(
        () => visits.filter((v) => v.status === "pending_approval"),
        [visits],
    );

    return (
        <>
            <PageHeader
                title="Approvals"
                description="Visit requests awaiting host decision. Walk-ins and pre-registrations route here first."
                actions={<Badge variant={queue.length ? "warning" : "muted"}>{queue.length} pending</Badge>}
            />

            {queue.length === 0 ? (
                <EmptyState
                    icon={<CheckSquare />}
                    title="Nothing awaiting approval"
                    description="New walk-ins and pre-registrations needing a decision will appear here."
                />
            ) : (
                <div className="space-y-4">
                    {queue.map((v) => {
                        const host = hostById(v.hostId);
                        const flagged = screen(v.visitorName, v.phone, v.idNumber).length > 0;
                        return (
                            <Card key={v.id} className={flagged ? "border-danger/30" : undefined}>
                                <CardContent className="flex flex-col gap-4 p-4 lg:flex-row lg:items-start lg:justify-between">
                                    <div className="flex flex-1 items-start gap-3">
                                        <VisitorAvatar name={v.visitorName} />
                                        <div className="min-w-0">
                                            <div className="flex flex-wrap items-center gap-2">
                                                <Link href={`/visits/${v.id}`} className="font-medium text-foreground hover:underline">
                                                    {v.visitorName}
                                                </Link>
                                                <Badge variant={v.type === "walk_in" ? "warning" : "info"}>
                                                    {v.type === "walk_in" ? "Walk-in" : "Pre-registered"}
                                                </Badge>
                                                {flagged && (
                                                    <Badge variant="danger">
                                                        <ShieldAlert className="mr-1 size-3" /> Watchlist
                                                    </Badge>
                                                )}
                                            </div>
                                            <p className="mt-0.5 text-sm text-foreground-muted">
                                                {v.company} · {v.purpose}
                                            </p>
                                            <p className="mt-1 text-xs text-foreground-muted">
                                                Host {host?.name} ({departmentName(v.departmentId)}) ·{" "}
                                                {v.waitingSince ? (
                                                    <>waiting <DateDisplay value={v.waitingSince} format="relative" /></>
                                                ) : (
                                                    <>requested <DateDisplay value={v.createdAt} format="relative" /></>
                                                )}
                                            </p>
                                            {host?.delegateHostId && (
                                                <p className="mt-1 flex items-center gap-1 text-xs text-brand-700">
                                                    <Clock className="size-3" /> Escalates to delegate approver if no response.
                                                </p>
                                            )}
                                        </div>
                                    </div>
                                    <div className="w-full lg:w-72 lg:shrink-0">
                                        <Textarea
                                            value={notes[v.id] ?? ""}
                                            onChange={(e) => setNotes((n) => ({ ...n, [v.id]: e.target.value }))}
                                            rows={2}
                                            placeholder="Optional note to reception…"
                                            className="mb-2 text-sm"
                                        />
                                        <div className="flex gap-2">
                                            <Button
                                                variant="outline"
                                                size="sm"
                                                className="flex-1"
                                                onClick={() => {
                                                    denyVisit(v.id, notes[v.id]);
                                                    toast.error(`${v.visitorName} denied`);
                                                }}
                                            >
                                                <XCircle className="size-4" /> Deny
                                            </Button>
                                            <Button
                                                size="sm"
                                                className="flex-1"
                                                disabled={flagged}
                                                onClick={() => {
                                                    approveVisit(v.id, notes[v.id]);
                                                    toast.success(`${v.visitorName} approved`);
                                                }}
                                            >
                                                <CheckCircle2 className="size-4" /> Approve
                                            </Button>
                                        </div>
                                        {flagged && (
                                            <p className="mt-1.5 text-center text-xs text-danger">
                                                Blocked — resolve watchlist match first
                                            </p>
                                        )}
                                    </div>
                                </CardContent>
                            </Card>
                        );
                    })}
                </div>
            )}
        </>
    );
}
