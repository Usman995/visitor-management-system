"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { toast } from "sonner";
import { DetailHeader } from "@/ui/patterns/detail-header";
import { MetaGrid } from "@/ui/patterns/meta-grid";
import { StatusBadge } from "@/ui/patterns/status-badge";
import { DateDisplay } from "@/ui/patterns/date-display";
import { TimelineView, type TimelinePhase } from "@/ui/patterns/timeline-view";
import { Card, CardContent, CardHeader, CardTitle } from "@/ui/primitives/card";
import { Button } from "@/ui/primitives/button";
import { Badge } from "@/ui/primitives/badge";
import { Textarea } from "@/ui/primitives/textarea";
import { cn } from "@/ui/lib/utils";
import { VisitorAvatar } from "@/components/visitor-avatar";
import { BadgePreview } from "@/features/badges/badge-preview";
import { BADGE_TYPE_LABEL, visitStatusBadge } from "@/components/visit-status";
import { isOverstay, useStore } from "@/features/demo-store/store";
import type { Visit } from "@/features/demo-store/types";
import {
    AlertTriangle,
    ArrowLeft,
    Ban,
    CheckCircle2,
    Clock,
    LogIn,
    LogOut,
    ShieldAlert,
    ShieldCheck,
    XCircle,
} from "lucide-react";

function lifecycle(v: Visit): TimelinePhase[] {
    const order = ["registered", "approved", "checked_in", "checked_out"];
    const stateIndex =
        v.status === "denied"
            ? -1
            : v.status === "checked_out"
              ? 3
              : v.status === "checked_in"
                ? 2
                : v.status === "invited" || v.status === "approved"
                  ? 1
                  : 0;

    const phase = (id: string, name: string, idx: number, meta?: string): TimelinePhase => ({
        id,
        name,
        meta,
        status:
            v.status === "denied" && idx > 0
                ? idx === 1
                    ? "blocked"
                    : "pending"
                : idx < stateIndex
                  ? "complete"
                  : idx === stateIndex
                    ? "current"
                    : "pending",
    });

    return [
        phase("registered", "Registered", 0),
        phase("approved", v.status === "denied" ? "Denied / screening" : "Approved", 1),
        phase("checked_in", "Checked in", 2, v.checkInAt ? undefined : undefined),
        phase("checked_out", "Checked out", 3),
    ];
    void order;
}

export function VisitDetail({ visitId }: { visitId: string }) {
    const router = useRouter();
    const store = useStore();
    const {
        visits,
        hostById,
        departmentName,
        siteById,
        buildingById,
        screen,
        persona,
        approveVisit,
        denyVisit,
        checkIn,
        checkOut,
        overrideScreening,
        denyOnScreening,
        extendDuration,
        markBadgeLost,
    } = store;

    const v = visits.find((x) => x.id === visitId);
    const [overrideReason, setOverrideReason] = useState("");

    if (!v) {
        return (
            <Card>
                <CardContent className="flex flex-col items-center gap-3 py-16 text-center">
                    <p className="text-sm text-foreground-muted">This visit could not be found.</p>
                    <Button asChild variant="outline" size="sm">
                        <Link href="/visits">Back to visits</Link>
                    </Button>
                </CardContent>
            </Card>
        );
    }

    const host = hostById(v.hostId);
    const badge = visitStatusBadge(v.status);
    const matches = screen(v.visitorName, v.phone, v.idNumber);
    const flagged = matches.length > 0 && (v.status === "pending_approval" || v.status === "invited" || v.status === "approved");
    const over = isOverstay(v);
    const canApprove = v.status === "pending_approval";
    const canCheckIn = (v.status === "invited" || v.status === "approved") && !flagged;
    const canCheckOut = v.status === "checked_in";

    return (
        <>
            <DetailHeader
                back={
                    <Link href="/visits" className="inline-flex items-center gap-1 text-brand-600 hover:underline">
                        <ArrowLeft className="size-4" /> Visits
                    </Link>
                }
                eyebrow={v.ref}
                title={v.visitorName}
                description={`${v.company} · ${v.purpose}`}
                badges={
                    <>
                        <StatusBadge status={badge.status} label={badge.label} />
                        <Badge variant={v.badgeType === "vip" ? "info" : v.badgeType === "contractor" ? "warning" : "muted"}>
                            {BADGE_TYPE_LABEL[v.badgeType]} badge
                        </Badge>
                        {over && <Badge variant="danger">Overstay</Badge>}
                    </>
                }
                actions={
                    <div className="flex flex-wrap gap-2">
                        {canApprove && (
                            <>
                                <Button
                                    variant="outline"
                                    size="sm"
                                    onClick={() => {
                                        denyVisit(v.id);
                                        toast.error(`Visit for ${v.visitorName} denied`);
                                    }}
                                >
                                    <XCircle className="size-4" /> Deny
                                </Button>
                                <Button
                                    size="sm"
                                    disabled={flagged}
                                    onClick={() => {
                                        approveVisit(v.id);
                                        toast.success(`${v.visitorName} approved`);
                                    }}
                                >
                                    <CheckCircle2 className="size-4" /> Approve
                                </Button>
                            </>
                        )}
                        {canCheckIn && (
                            <Button
                                size="sm"
                                onClick={() => {
                                    checkIn(v.id, { consentPhoto: v.consentPhoto, consentId: v.consentId, capturedPhoto: v.consentPhoto });
                                    toast.success(`${v.visitorName} checked in — badge issued`);
                                }}
                            >
                                <LogIn className="size-4" /> Check in
                            </Button>
                        )}
                        {canCheckOut && (
                            <>
                                {over && (
                                    <Button
                                        variant="outline"
                                        size="sm"
                                        onClick={() => {
                                            extendDuration(v.id, 60);
                                            toast.success("Visit extended by 60 minutes");
                                        }}
                                    >
                                        <Clock className="size-4" /> Extend 60m
                                    </Button>
                                )}
                                <Button
                                    variant="outline"
                                    size="sm"
                                    onClick={() => {
                                        markBadgeLost(v.id);
                                        toast.warning("Badge flagged as not returned");
                                    }}
                                >
                                    Badge lost
                                </Button>
                                <Button
                                    size="sm"
                                    onClick={() => {
                                        checkOut(v.id);
                                        toast.success(`${v.visitorName} checked out`);
                                    }}
                                >
                                    <LogOut className="size-4" /> Check out
                                </Button>
                            </>
                        )}
                    </div>
                }
            />

            {flagged && (
                <Card className="border-danger/40 bg-danger-soft/40">
                    <CardContent className="space-y-3 p-4">
                        <div className="flex items-start gap-3">
                            <ShieldAlert className="mt-0.5 size-5 shrink-0 text-danger" />
                            <div className="text-sm">
                                <p className="font-semibold text-foreground">Watchlist match — standard check-in blocked</p>
                                <p className="text-foreground-muted">
                                    {matches.map((m) => m.reason).join(" · ")}
                                </p>
                            </div>
                        </div>
                        {(persona.role === "security" || persona.role === "admin") ? (
                            <div className="space-y-2 rounded-md border border-border bg-surface p-3">
                                <p className="text-xs font-medium text-foreground">Security decision (logged)</p>
                                <Textarea
                                    value={overrideReason}
                                    onChange={(e) => setOverrideReason(e.target.value)}
                                    placeholder="Justification for override (name conflict, expired entry, verified ID)…"
                                    rows={2}
                                />
                                <div className="flex justify-end gap-2">
                                    <Button
                                        variant="danger"
                                        size="sm"
                                        onClick={() => {
                                            denyOnScreening(v.id);
                                            toast.error("Access denied — incident logged");
                                        }}
                                    >
                                        <Ban className="size-4" /> Confirm block
                                    </Button>
                                    <Button
                                        variant="outline"
                                        size="sm"
                                        disabled={overrideReason.trim().length < 4}
                                        onClick={() => {
                                            overrideScreening(v.id, overrideReason.trim());
                                            approveVisit(v.id);
                                            setOverrideReason("");
                                            toast.success("Override recorded — access granted");
                                        }}
                                    >
                                        <ShieldCheck className="size-4" /> Override & allow
                                    </Button>
                                </div>
                            </div>
                        ) : (
                            <p className="rounded-md border border-border bg-surface p-3 text-xs text-foreground-muted">
                                Assigned Security Officer has been alerted. Only Security or an Administrator can override
                                or deny this match.
                            </p>
                        )}
                    </CardContent>
                </Card>
            )}

            <div className="grid grid-cols-1 gap-4 lg:grid-cols-3">
                <div className="space-y-4 lg:col-span-2">
                    <Card>
                        <CardHeader>
                            <CardTitle>Visitor & visit details</CardTitle>
                        </CardHeader>
                        <CardContent className="space-y-4">
                            <div className="flex items-center gap-4">
                                <VisitorAvatar name={v.visitorName} hasPhoto={v.consentPhoto} size="lg" />
                                <div>
                                    <p className="text-base font-semibold text-foreground">{v.visitorName}</p>
                                    <p className="text-sm text-foreground-muted">{v.company}</p>
                                    {v.groupSize && (
                                        <Badge variant="warning" className="mt-1">Group of {v.groupSize}</Badge>
                                    )}
                                </div>
                            </div>
                            <MetaGrid
                                items={[
                                    { label: "Email", value: v.email || "—" },
                                    { label: "Phone", value: v.phone },
                                    { label: "ID type", value: v.idType },
                                    { label: "ID number", value: v.idNumber },
                                    { label: "Vehicle", value: v.vehicleReg },
                                    { label: "Accessibility", value: v.accessibility },
                                    { label: "Visit type", value: v.type === "walk_in" ? "Walk-in" : "Pre-registered" },
                                    { label: "Purpose", value: v.purpose },
                                ]}
                            />
                        </CardContent>
                    </Card>

                    <Card>
                        <CardHeader>
                            <CardTitle>Host & location</CardTitle>
                        </CardHeader>
                        <CardContent>
                            <MetaGrid
                                items={[
                                    { label: "Host", value: host?.name },
                                    { label: "Department", value: departmentName(v.departmentId) },
                                    { label: "Site", value: siteById(v.siteId)?.name },
                                    { label: "Building", value: buildingById(v.buildingId)?.name },
                                    { label: "Meeting room", value: v.meetingRoom },
                                    { label: "Assembly point", value: v.assemblyPoint },
                                    { label: "Scheduled start", value: <DateDisplay value={v.scheduledStart} format="datetime" /> },
                                    { label: "Expected end", value: <DateDisplay value={v.scheduledEnd} format="datetime" /> },
                                    { label: "Checked in", value: v.checkInAt ? <DateDisplay value={v.checkInAt} format="datetime" /> : null },
                                    { label: "Checked out", value: v.checkOutAt ? <DateDisplay value={v.checkOutAt} format="datetime" /> : null },
                                ]}
                            />
                        </CardContent>
                    </Card>

                    <Card>
                        <CardHeader>
                            <CardTitle>Approval trail</CardTitle>
                        </CardHeader>
                        <CardContent>
                            {v.approvals.length === 0 ? (
                                <p className="text-sm text-foreground-muted">No approval steps recorded.</p>
                            ) : (
                                <ul className="space-y-3">
                                    {v.approvals.map((a) => (
                                        <li key={a.id} className="flex items-center gap-3">
                                            <span
                                                className={cn(
                                                    "flex size-8 items-center justify-center rounded-full",
                                                    a.decision === "approved"
                                                        ? "bg-success-soft text-success"
                                                        : a.decision === "denied"
                                                          ? "bg-danger-soft text-danger"
                                                          : "bg-warning-soft text-warning",
                                                )}
                                            >
                                                {a.decision === "approved" ? (
                                                    <CheckCircle2 className="size-4" />
                                                ) : a.decision === "denied" ? (
                                                    <XCircle className="size-4" />
                                                ) : (
                                                    <Clock className="size-4" />
                                                )}
                                            </span>
                                            <div className="min-w-0 flex-1 text-sm">
                                                <p className="font-medium text-foreground">
                                                    Level {a.level} · {a.approverRole}
                                                    {a.delegated && <span className="text-foreground-muted"> (delegate)</span>}
                                                </p>
                                                <p className="text-xs text-foreground-muted">
                                                    {a.approverName}
                                                    {a.decidedAt && (
                                                        <>
                                                            {" · "}
                                                            <DateDisplay value={a.decidedAt} format="relative" />
                                                        </>
                                                    )}
                                                </p>
                                                {a.note && <p className="mt-0.5 text-xs italic text-foreground-muted">“{a.note}”</p>}
                                            </div>
                                            <span className="text-xs font-medium capitalize text-foreground-muted">
                                                {a.decision}
                                            </span>
                                        </li>
                                    ))}
                                </ul>
                            )}
                        </CardContent>
                    </Card>
                </div>

                <div className="space-y-4">
                    <Card>
                        <CardHeader>
                            <CardTitle>Lifecycle</CardTitle>
                        </CardHeader>
                        <CardContent>
                            <TimelineView phases={lifecycle(v)} />
                        </CardContent>
                    </Card>

                    <Card>
                        <CardHeader className="flex-row items-center justify-between">
                            <CardTitle>Screening & consent</CardTitle>
                            {matches.length === 0 ? (
                                <Badge variant="success">Clear</Badge>
                            ) : (
                                <Badge variant="danger">Match</Badge>
                            )}
                        </CardHeader>
                        <CardContent className="space-y-2 text-sm">
                            <div className="flex items-center justify-between">
                                <span className="text-foreground-muted">Blacklist screen</span>
                                <span className={matches.length ? "font-medium text-danger" : "font-medium text-success"}>
                                    {matches.length ? `${matches.length} match` : "No match"}
                                </span>
                            </div>
                            <div className="flex items-center justify-between">
                                <span className="text-foreground-muted">Photo consent</span>
                                <span>{v.consentPhoto ? "Given" : "Not captured"}</span>
                            </div>
                            <div className="flex items-center justify-between">
                                <span className="text-foreground-muted">ID consent</span>
                                <span>{v.consentId ? "Given" : "Not captured"}</span>
                            </div>
                        </CardContent>
                    </Card>

                    {v.badge && (
                        <Card>
                            <CardHeader>
                                <CardTitle>Badge</CardTitle>
                            </CardHeader>
                            <CardContent>
                                <BadgePreview visit={v} />
                            </CardContent>
                        </Card>
                    )}

                    {over && (
                        <Card className="border-warning/40 bg-warning-soft/30">
                            <CardContent className="flex items-start gap-2 p-4 text-sm">
                                <AlertTriangle className="mt-0.5 size-4 shrink-0 text-warning" />
                                <p className="text-foreground-muted">
                                    Expected departure has passed. Host has been notified; Security is alerted after the
                                    grace period.
                                </p>
                            </CardContent>
                        </Card>
                    )}
                </div>
            </div>
        </>
    );
}
