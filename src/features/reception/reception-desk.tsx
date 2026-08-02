"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import { toast } from "sonner";
import { PageHeader } from "@/ui/patterns/page-header";
import { Card, CardContent, CardHeader, CardTitle } from "@/ui/primitives/card";
import { Button } from "@/ui/primitives/button";
import { Input } from "@/ui/primitives/input";
import { Checkbox } from "@/ui/primitives/checkbox";
import { Badge } from "@/ui/primitives/badge";
import { StatusBadge } from "@/ui/patterns/status-badge";
import { EmptyState } from "@/ui/patterns/empty-state";
import { cn } from "@/ui/lib/utils";
import { VisitorAvatar } from "@/components/visitor-avatar";
import { BadgePreview } from "@/features/badges/badge-preview";
import { visitStatusBadge } from "@/components/visit-status";
import { useStore } from "@/features/demo-store/store";
import type { Visit } from "@/features/demo-store/types";
import {
    Camera,
    CalendarPlus,
    IdCard,
    LogOut,
    QrCode,
    ScanLine,
    Search,
    ShieldAlert,
    ShieldCheck,
    UserRoundCheck,
} from "lucide-react";

export function ReceptionDesk() {
    const store = useStore();
    const { visits, hostById, screen, checkIn, checkOut } = store;
    const [q, setQ] = useState("");
    const [selectedId, setSelectedId] = useState<string | null>(null);
    const [photoConsent, setPhotoConsent] = useState(false);
    const [idConsent, setIdConsent] = useState(false);
    const [photoCaptured, setPhotoCaptured] = useState(false);

    const arrivals = useMemo(
        () =>
            visits.filter(
                (v) => v.status === "invited" || v.status === "approved" || v.status === "pending_approval",
            ),
        [visits],
    );
    const onsite = useMemo(() => visits.filter((v) => v.status === "checked_in"), [visits]);

    const term = q.trim().toLowerCase();
    const matchQ = (v: Visit) =>
        !term ||
        v.visitorName.toLowerCase().includes(term) ||
        v.company.toLowerCase().includes(term) ||
        v.ref.toLowerCase().includes(term) ||
        v.phone.replace(/\s/g, "").includes(term.replace(/\s/g, "")) ||
        (hostById(v.hostId)?.name.toLowerCase().includes(term) ?? false);

    const selected = visits.find((v) => v.id === selectedId) ?? null;
    const selectVisit = (v: Visit) => {
        setSelectedId(v.id);
        setPhotoConsent(v.consentPhoto);
        setIdConsent(v.consentId);
        setPhotoCaptured(v.consentPhoto);
    };

    const matches = selected ? screen(selected.visitorName, selected.phone, selected.idNumber) : [];
    const blocked = matches.length > 0;
    const needsApproval = selected?.status === "pending_approval";
    const isNew = selected ? (selected.type === "walk_in" || (selected.photoUrl ? false : !selected.consentPhoto)) : false;

    const doCheckIn = () => {
        if (!selected) return;
        checkIn(selected.id, { consentPhoto: photoConsent && photoCaptured, consentId: idConsent, capturedPhoto: photoCaptured });
        toast.success(`${selected.visitorName} checked in — badge issued`);
    };

    return (
        <>
            <PageHeader
                title="Reception Desk"
                description="Scan or search to check visitors in, verify identity and issue badges."
                actions={
                    <Button asChild variant="outline" size="sm">
                        <Link href="/pre-register?walkin=1">
                            <CalendarPlus className="size-4" /> Register walk-in
                        </Link>
                    </Button>
                }
            />

            <div className="grid grid-cols-1 gap-4 lg:grid-cols-5">
                {/* Queue */}
                <div className="space-y-4 lg:col-span-2">
                    <Card>
                        <CardContent className="p-3">
                            <div className="relative">
                                <ScanLine className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-brand-600" />
                                <Input
                                    value={q}
                                    onChange={(e) => setQ(e.target.value)}
                                    placeholder="Scan QR or search name / phone / ref…"
                                    className="h-11 pl-9 text-base"
                                    autoFocus
                                />
                            </div>
                            <p className="mt-2 flex items-center gap-1.5 px-1 text-xs text-foreground-muted">
                                <QrCode className="size-3.5" /> Tip: scanning a QR fills this field automatically.
                            </p>
                        </CardContent>
                    </Card>

                    <Card>
                        <CardHeader className="flex-row items-center justify-between py-4">
                            <CardTitle className="text-sm">Expected & waiting</CardTitle>
                            <Badge variant="muted">{arrivals.filter(matchQ).length}</Badge>
                        </CardHeader>
                        <CardContent className="p-0">
                            {arrivals.filter(matchQ).length === 0 ? (
                                <p className="px-6 py-6 text-center text-sm text-foreground-muted">No matching arrivals.</p>
                            ) : (
                                <ul className="max-h-[320px] overflow-y-auto">
                                    {arrivals.filter(matchQ).map((v) => {
                                        const b = visitStatusBadge(v.status);
                                        return (
                                            <li key={v.id}>
                                                <button
                                                    type="button"
                                                    onClick={() => selectVisit(v)}
                                                    className={cn(
                                                        "flex w-full items-center gap-3 border-b border-border px-4 py-3 text-left last:border-0 hover:bg-surface-muted",
                                                        selectedId === v.id && "bg-brand-50/60",
                                                    )}
                                                >
                                                    <VisitorAvatar name={v.visitorName} size="sm" />
                                                    <div className="min-w-0 flex-1">
                                                        <p className="truncate text-sm font-medium text-foreground">{v.visitorName}</p>
                                                        <p className="truncate text-xs text-foreground-muted">
                                                            {v.company} · {hostById(v.hostId)?.name}
                                                        </p>
                                                    </div>
                                                    <StatusBadge status={b.status} label={b.label} />
                                                </button>
                                            </li>
                                        );
                                    })}
                                </ul>
                            )}
                        </CardContent>
                    </Card>

                    <Card>
                        <CardHeader className="flex-row items-center justify-between py-4">
                            <CardTitle className="text-sm">On site — check out</CardTitle>
                            <Badge variant="muted">{onsite.filter(matchQ).length}</Badge>
                        </CardHeader>
                        <CardContent className="p-0">
                            {onsite.filter(matchQ).length === 0 ? (
                                <p className="px-6 py-6 text-center text-sm text-foreground-muted">No visitors on site.</p>
                            ) : (
                                <ul className="max-h-[240px] overflow-y-auto">
                                    {onsite.filter(matchQ).map((v) => (
                                        <li
                                            key={v.id}
                                            className="flex items-center gap-3 border-b border-border px-4 py-2.5 last:border-0"
                                        >
                                            <VisitorAvatar name={v.visitorName} hasPhoto={v.consentPhoto} size="sm" />
                                            <div className="min-w-0 flex-1">
                                                <p className="truncate text-sm font-medium text-foreground">{v.visitorName}</p>
                                                <p className="truncate text-xs text-foreground-muted">{v.badge?.code}</p>
                                            </div>
                                            <Button
                                                variant="outline"
                                                size="sm"
                                                onClick={() => {
                                                    checkOut(v.id);
                                                    toast.success(`${v.visitorName} checked out`);
                                                }}
                                            >
                                                <LogOut className="size-3.5" /> Out
                                            </Button>
                                        </li>
                                    ))}
                                </ul>
                            )}
                        </CardContent>
                    </Card>
                </div>

                {/* Check-in panel */}
                <div className="lg:col-span-3">
                    {!selected ? (
                        <Card className="h-full">
                            <CardContent className="flex h-full min-h-[400px] items-center">
                                <EmptyState
                                    icon={<UserRoundCheck />}
                                    title="Select a visitor to check in"
                                    description="Pick an expected arrival from the queue, or scan their invitation QR code, to begin verification and badge issuance."
                                    className="mx-auto border-0"
                                />
                            </CardContent>
                        </Card>
                    ) : selected.status === "checked_in" ? (
                        <Card>
                            <CardHeader>
                                <CardTitle>Already on site</CardTitle>
                            </CardHeader>
                            <CardContent className="space-y-4">
                                <BadgePreview visit={selected} />
                                <Button
                                    className="w-full"
                                    variant="outline"
                                    onClick={() => {
                                        checkOut(selected.id);
                                        toast.success(`${selected.visitorName} checked out`);
                                        setSelectedId(null);
                                    }}
                                >
                                    <LogOut className="size-4" /> Check out
                                </Button>
                            </CardContent>
                        </Card>
                    ) : (
                        <Card>
                            <CardHeader className="flex-row items-start justify-between">
                                <div>
                                    <CardTitle>Check in — {selected.visitorName}</CardTitle>
                                    <p className="mt-1 text-sm text-foreground-muted">
                                        {selected.company} · host {hostById(selected.hostId)?.name} · {selected.ref}
                                    </p>
                                </div>
                                <Link href={`/visits/${selected.id}`} className="text-xs text-brand-600 hover:underline">
                                    Full record
                                </Link>
                            </CardHeader>
                            <CardContent className="space-y-4">
                                {/* Screening */}
                                <div
                                    className={cn(
                                        "flex items-start gap-3 rounded-lg border p-3",
                                        blocked ? "border-danger/40 bg-danger-soft/40" : "border-success/30 bg-success-soft/30",
                                    )}
                                >
                                    {blocked ? (
                                        <ShieldAlert className="mt-0.5 size-5 shrink-0 text-danger" />
                                    ) : (
                                        <ShieldCheck className="mt-0.5 size-5 shrink-0 text-success" />
                                    )}
                                    <div className="text-sm">
                                        <p className="font-medium text-foreground">
                                            {blocked ? "Watchlist match — check-in blocked" : "Blacklist screen clear"}
                                        </p>
                                        <p className="text-foreground-muted">
                                            {blocked
                                                ? `${matches.map((m) => m.reason).join(" · ")}. Alert sent to Security; only Security/Admin can override.`
                                                : "No match against the active blacklist by name, phone or ID."}
                                        </p>
                                        {blocked && (
                                            <Button asChild variant="danger" size="sm" className="mt-2">
                                                <Link href={`/visits/${selected.id}`}>Open Security review</Link>
                                            </Button>
                                        )}
                                    </div>
                                </div>

                                {needsApproval && !blocked && (
                                    <div className="rounded-lg border border-warning/40 bg-warning-soft/30 p-3 text-sm text-foreground-muted">
                                        This walk-in is <span className="font-medium text-foreground">awaiting host approval</span>.
                                        Approve it in the{" "}
                                        <Link href="/approvals" className="text-brand-600 hover:underline">
                                            approvals queue
                                        </Link>{" "}
                                        before issuing a badge.
                                    </div>
                                )}

                                {/* Identity capture */}
                                <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                                    <button
                                        type="button"
                                        onClick={() => setPhotoCaptured((p) => !p)}
                                        className={cn(
                                            "flex flex-col items-center justify-center gap-2 rounded-lg border-2 border-dashed p-5 text-center transition-colors",
                                            photoCaptured
                                                ? "border-brand-500 bg-brand-50/60 text-brand-700"
                                                : "border-border text-foreground-muted hover:bg-surface-muted",
                                        )}
                                    >
                                        <Camera className="size-6" />
                                        <span className="text-sm font-medium">
                                            {photoCaptured ? "Photograph captured" : isNew ? "Capture photograph" : "Confirm photo on file"}
                                        </span>
                                        <span className="text-xs">{isNew ? "Required for new visitors" : "Existing photo may be reused"}</span>
                                    </button>
                                    <div className="flex flex-col justify-center gap-3 rounded-lg border border-border p-4">
                                        <label className="flex items-start gap-2 text-sm">
                                            <Checkbox checked={photoConsent} onCheckedChange={(c) => setPhotoConsent(Boolean(c))} className="mt-0.5" />
                                            <span>
                                                <span className="font-medium text-foreground">Photograph consent</span>
                                                <span className="block text-xs text-foreground-muted">Visitor consents to image capture (NDPA 2023).</span>
                                            </span>
                                        </label>
                                        <label className="flex items-start gap-2 text-sm">
                                            <Checkbox checked={idConsent} onCheckedChange={(c) => setIdConsent(Boolean(c))} className="mt-0.5" />
                                            <span>
                                                <span className="font-medium text-foreground">ID capture consent</span>
                                                <span className="block text-xs text-foreground-muted">{selected.idType ?? "Government ID"} recorded at desk.</span>
                                            </span>
                                        </label>
                                    </div>
                                </div>

                                <div className="flex items-center gap-2 rounded-lg bg-surface-muted px-3 py-2 text-xs text-foreground-muted">
                                    <IdCard className="size-4 text-brand-600" />
                                    A <span className="font-medium capitalize">{selected.badgeType}</span> badge will be issued, valid until the
                                    scheduled visit end.
                                </div>

                                <div className="flex justify-end gap-2">
                                    <Button variant="ghost" onClick={() => setSelectedId(null)}>
                                        Cancel
                                    </Button>
                                    <Button
                                        disabled={blocked || needsApproval || (isNew && !photoCaptured)}
                                        onClick={doCheckIn}
                                    >
                                        <IdCard className="size-4" /> Check in & issue badge
                                    </Button>
                                </div>
                            </CardContent>
                        </Card>
                    )}
                </div>
            </div>
        </>
    );
}
