"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import { toast } from "sonner";
import { PageHeader } from "@/ui/patterns/page-header";
import { Card, CardContent, CardHeader, CardTitle } from "@/ui/primitives/card";
import { Button } from "@/ui/primitives/button";
import { Input } from "@/ui/primitives/input";
import { Textarea } from "@/ui/primitives/textarea";
import { Checkbox } from "@/ui/primitives/checkbox";
import { FormField } from "@/ui/patterns/form-field";
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from "@/ui/primitives/select";
import { QrCode } from "@/components/qr-code";
import { useStore } from "@/features/demo-store/store";
import type { BadgeType, VisitType } from "@/features/demo-store/types";
import { CalendarPlus, CheckCircle2, Mail, ShieldAlert, Users } from "lucide-react";

const DURATIONS = [
    { v: 30, label: "30 minutes" },
    { v: 60, label: "1 hour" },
    { v: 120, label: "2 hours" },
    { v: 240, label: "Half day (4h)" },
    { v: 480, label: "Full day (8h)" },
];

function defaultStart() {
    const d = new Date();
    d.setDate(d.getDate() + 1);
    d.setHours(10, 0, 0, 0);
    // format for datetime-local input
    const pad = (n: number) => String(n).padStart(2, "0");
    return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}T${pad(d.getHours())}:${pad(d.getMinutes())}`;
}

export function PreRegisterForm({ walkin = false }: { walkin?: boolean }) {
    const store = useStore();
    const { hosts, sites, buildings, departmentName, screen, registerVisit } = store;

    const [type] = useState<VisitType>(walkin ? "walk_in" : "pre_registered");
    const [form, setForm] = useState({
        visitorName: "",
        company: "",
        email: "",
        phone: "",
        hostId: hosts[0]?.id ?? "",
        siteId: sites[0]?.id ?? "",
        buildingId: "",
        meetingRoom: "",
        purpose: "",
        scheduledStart: walkin ? new Date().toISOString().slice(0, 16) : defaultStart(),
        expectedDurationMins: 60,
        badgeType: "standard" as BadgeType,
        vehicleReg: "",
        accessibility: "",
        groupSize: 1,
        idType: "",
        idNumber: "",
    });
    const [consentPhoto, setConsentPhoto] = useState(false);
    const [errors, setErrors] = useState<Record<string, string>>({});
    const [created, setCreated] = useState<null | { ref: string; id: string; type: VisitType }>(null);

    const set = <K extends keyof typeof form>(k: K, v: (typeof form)[K]) =>
        setForm((f) => ({ ...f, [k]: v }));

    const siteBuildings = useMemo(
        () => buildings.filter((b) => b.siteId === form.siteId),
        [buildings, form.siteId],
    );
    const host = hosts.find((h) => h.id === form.hostId);

    // Live screening preview against the blacklist as the name is typed.
    const preMatches = form.visitorName.trim().length > 2 ? screen(form.visitorName, form.phone) : [];

    const validate = () => {
        const e: Record<string, string> = {};
        if (form.visitorName.trim().length < 2) e.visitorName = "Enter the visitor's full name";
        if (!form.company.trim()) e.company = "Company is required";
        if (!/^\+?[0-9\s-]{7,}$/.test(form.phone)) e.phone = "Enter a valid phone number";
        if (form.email && !/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(form.email)) e.email = "Enter a valid email";
        if (!form.hostId) e.hostId = "Select a host";
        if (!form.buildingId) e.buildingId = "Select a building";
        if (!form.purpose.trim()) e.purpose = "Describe the purpose of visit";
        setErrors(e);
        return Object.keys(e).length === 0;
    };

    const onSubmit = () => {
        if (!validate()) {
            toast.error("Please fix the highlighted fields");
            return;
        }
        if (preMatches.some((m) => m.severity === "deny")) {
            toast.error("Screening block — this visitor cannot be pre-registered. Security notified.");
            return;
        }
        const visit = registerVisit({
            ...form,
            type,
            scheduledStart: new Date(form.scheduledStart).toISOString(),
            consentPhoto,
            consentId: false,
        });
        setCreated({ ref: visit.ref, id: visit.id, type });
        toast.success(
            type === "walk_in"
                ? "Walk-in registered — sent to host for approval"
                : "Visitor pre-registered — invitation issued",
        );
    };

    if (created) {
        return (
            <>
                <PageHeader title="Registration complete" description={`Reference ${created.ref}`} />
                <div className="mx-auto grid w-full max-w-3xl grid-cols-1 gap-4 md:grid-cols-2">
                    <Card>
                        <CardContent className="flex flex-col items-center gap-3 py-8 text-center">
                            <span className="flex size-12 items-center justify-center rounded-full bg-success-soft text-success">
                                <CheckCircle2 className="size-6" />
                            </span>
                            <p className="text-lg font-semibold text-foreground">
                                {created.type === "walk_in" ? "Sent for approval" : "Invitation issued"}
                            </p>
                            <p className="max-w-xs text-sm text-foreground-muted">
                                {created.type === "walk_in"
                                    ? `${form.visitorName} has been registered. ${host?.name} has been notified to approve before a badge is issued.`
                                    : `An email invitation with the QR code below has been sent to ${form.email || "the visitor"}. A reminder will follow before the visit.`}
                            </p>
                            <div className="flex gap-2 pt-2">
                                <Button asChild variant="outline" size="sm">
                                    <Link href={`/visits/${created.id}`}>View record</Link>
                                </Button>
                                <Button size="sm" onClick={() => window.location.reload()}>
                                    Register another
                                </Button>
                            </div>
                        </CardContent>
                    </Card>
                    {created.type !== "walk_in" && (
                        <Card>
                            <CardHeader>
                                <CardTitle className="flex items-center gap-2 text-sm">
                                    <Mail className="size-4 text-brand-600" /> Invitation preview
                                </CardTitle>
                            </CardHeader>
                            <CardContent className="flex flex-col items-center gap-3 text-center">
                                <QrCode value={created.ref} size={148} />
                                <p className="text-sm font-medium text-foreground">{form.visitorName}</p>
                                <p className="text-xs text-foreground-muted">
                                    Present this QR at {sites.find((s) => s.id === form.siteId)?.name} reception.
                                </p>
                                <Button asChild variant="link" size="sm">
                                    <Link href={`/invitation/${created.ref}`}>Open visitor invitation page →</Link>
                                </Button>
                            </CardContent>
                        </Card>
                    )}
                </div>
            </>
        );
    }

    return (
        <>
            <PageHeader
                title={walkin ? "Register walk-in visitor" : "Pre-register a visitor"}
                description={
                    walkin
                        ? "Capture an unscheduled arrival and route it to the host for approval."
                        : "Invite a visitor ahead of their arrival. They receive a QR invitation by email."
                }
            />

            <div className="grid grid-cols-1 gap-4 lg:grid-cols-3">
                <div className="space-y-4 lg:col-span-2">
                    <Card>
                        <CardHeader>
                            <CardTitle>Visitor details</CardTitle>
                        </CardHeader>
                        <CardContent className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                            <FormField label="Full name" required error={errors.visitorName}>
                                <Input value={form.visitorName} onChange={(e) => set("visitorName", e.target.value)} placeholder="e.g. John Okafor" />
                            </FormField>
                            <FormField label="Company / organisation" required error={errors.company}>
                                <Input value={form.company} onChange={(e) => set("company", e.target.value)} placeholder="e.g. Shell Nigeria" />
                            </FormField>
                            <FormField label="Email" error={errors.email} description="Invitation & QR are sent here">
                                <Input type="email" value={form.email} onChange={(e) => set("email", e.target.value)} placeholder="name@company.com" />
                            </FormField>
                            <FormField label="Phone" required error={errors.phone}>
                                <Input value={form.phone} onChange={(e) => set("phone", e.target.value)} placeholder="+234 …" />
                            </FormField>
                            {walkin && (
                                <>
                                    <FormField label="ID type">
                                        <Select value={form.idType} onValueChange={(v) => set("idType", v)}>
                                            <SelectTrigger><SelectValue placeholder="Select ID" /></SelectTrigger>
                                            <SelectContent>
                                                <SelectItem value="National ID (NIN)">National ID (NIN)</SelectItem>
                                                <SelectItem value="Driver's Licence">Driver's Licence</SelectItem>
                                                <SelectItem value="International Passport">International Passport</SelectItem>
                                                <SelectItem value="Voter's Card">Voter's Card</SelectItem>
                                            </SelectContent>
                                        </Select>
                                    </FormField>
                                    <FormField label="ID number">
                                        <Input value={form.idNumber} onChange={(e) => set("idNumber", e.target.value)} placeholder="ID / document number" />
                                    </FormField>
                                </>
                            )}
                        </CardContent>
                    </Card>

                    <Card>
                        <CardHeader>
                            <CardTitle>Visit details</CardTitle>
                        </CardHeader>
                        <CardContent className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                            <FormField label="Host" required error={errors.hostId}>
                                <Select value={form.hostId} onValueChange={(v) => set("hostId", v)}>
                                    <SelectTrigger><SelectValue placeholder="Select host" /></SelectTrigger>
                                    <SelectContent>
                                        {hosts.map((h) => (
                                            <SelectItem key={h.id} value={h.id}>
                                                {h.name} — {departmentName(h.departmentId)}
                                            </SelectItem>
                                        ))}
                                    </SelectContent>
                                </Select>
                            </FormField>
                            <FormField label="Site" required>
                                <Select value={form.siteId} onValueChange={(v) => { set("siteId", v); set("buildingId", ""); }}>
                                    <SelectTrigger><SelectValue placeholder="Select site" /></SelectTrigger>
                                    <SelectContent>
                                        {sites.map((s) => (
                                            <SelectItem key={s.id} value={s.id}>{s.name}</SelectItem>
                                        ))}
                                    </SelectContent>
                                </Select>
                            </FormField>
                            <FormField label="Building" required error={errors.buildingId}>
                                <Select value={form.buildingId} onValueChange={(v) => set("buildingId", v)}>
                                    <SelectTrigger><SelectValue placeholder="Select building" /></SelectTrigger>
                                    <SelectContent>
                                        {siteBuildings.map((b) => (
                                            <SelectItem key={b.id} value={b.id}>{b.name}</SelectItem>
                                        ))}
                                    </SelectContent>
                                </Select>
                            </FormField>
                            <FormField label="Meeting room (optional)">
                                <Input value={form.meetingRoom} onChange={(e) => set("meetingRoom", e.target.value)} placeholder="e.g. Conference Room 12A" />
                            </FormField>
                            <FormField label="Date & time" required>
                                <Input type="datetime-local" value={form.scheduledStart} onChange={(e) => set("scheduledStart", e.target.value)} />
                            </FormField>
                            <FormField label="Expected duration">
                                <Select value={String(form.expectedDurationMins)} onValueChange={(v) => set("expectedDurationMins", Number(v))}>
                                    <SelectTrigger><SelectValue /></SelectTrigger>
                                    <SelectContent>
                                        {DURATIONS.map((d) => (
                                            <SelectItem key={d.v} value={String(d.v)}>{d.label}</SelectItem>
                                        ))}
                                    </SelectContent>
                                </Select>
                            </FormField>
                            <FormField label="Purpose of visit" required error={errors.purpose} className="sm:col-span-2">
                                <Textarea value={form.purpose} onChange={(e) => set("purpose", e.target.value)} rows={2} placeholder="Reason for the visit" />
                            </FormField>
                        </CardContent>
                    </Card>

                    <Card>
                        <CardHeader>
                            <CardTitle>Options</CardTitle>
                        </CardHeader>
                        <CardContent className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                            <FormField label="Badge type">
                                <Select value={form.badgeType} onValueChange={(v) => set("badgeType", v as BadgeType)}>
                                    <SelectTrigger><SelectValue /></SelectTrigger>
                                    <SelectContent>
                                        <SelectItem value="standard">Standard</SelectItem>
                                        <SelectItem value="contractor">Contractor</SelectItem>
                                        <SelectItem value="vip">VIP</SelectItem>
                                    </SelectContent>
                                </Select>
                            </FormField>
                            <FormField label="Group size" description="For crews / bus arrivals (batch check-in)">
                                <Input type="number" min={1} max={50} value={form.groupSize} onChange={(e) => set("groupSize", Number(e.target.value) || 1)} />
                            </FormField>
                            <FormField label="Vehicle registration (optional)">
                                <Input value={form.vehicleReg} onChange={(e) => set("vehicleReg", e.target.value)} placeholder="e.g. ABC-123-XY" />
                            </FormField>
                            <FormField label="Accessibility needs (optional)" description="Facilities notified in advance">
                                <Input value={form.accessibility} onChange={(e) => set("accessibility", e.target.value)} placeholder="e.g. Wheelchair access" />
                            </FormField>
                        </CardContent>
                    </Card>
                </div>

                {/* Summary rail */}
                <div className="space-y-4">
                    <Card className="lg:sticky lg:top-20">
                        <CardHeader>
                            <CardTitle className="text-sm">Summary</CardTitle>
                        </CardHeader>
                        <CardContent className="space-y-3 text-sm">
                            <div className="flex items-center justify-between">
                                <span className="text-foreground-muted">Type</span>
                                <span className="font-medium">{walkin ? "Walk-in" : "Pre-registered"}</span>
                            </div>
                            <div className="flex items-center justify-between">
                                <span className="text-foreground-muted">Host</span>
                                <span className="font-medium">{host?.name ?? "—"}</span>
                            </div>
                            {host?.delegateHostId && (
                                <p className="flex items-start gap-1.5 rounded-md bg-brand-50/60 p-2 text-xs text-brand-700">
                                    <Users className="mt-0.5 size-3.5 shrink-0" />
                                    Host has a delegate approver set for absence cover.
                                </p>
                            )}
                            {form.groupSize > 1 && (
                                <div className="flex items-center justify-between">
                                    <span className="text-foreground-muted">Group</span>
                                    <span className="font-medium">{form.groupSize} visitors</span>
                                </div>
                            )}

                            {preMatches.length > 0 && (
                                <div className="flex items-start gap-2 rounded-md border border-danger/40 bg-danger-soft/40 p-2 text-xs">
                                    <ShieldAlert className="mt-0.5 size-4 shrink-0 text-danger" />
                                    <span className="text-foreground-muted">
                                        <span className="font-medium text-danger">Watchlist match.</span> This name matches an active
                                        blacklist entry — registration will be blocked and Security alerted.
                                    </span>
                                </div>
                            )}

                            <label className="flex items-start gap-2 pt-1 text-xs">
                                <Checkbox checked={consentPhoto} onCheckedChange={(c) => setConsentPhoto(Boolean(c))} className="mt-0.5" />
                                <span className="text-foreground-muted">
                                    Visitor consents to photograph & ID capture on arrival (NDPA 2023).
                                </span>
                            </label>

                            <Button className="w-full" onClick={onSubmit}>
                                <CalendarPlus className="size-4" />
                                {walkin ? "Register & request approval" : "Pre-register & send invite"}
                            </Button>
                        </CardContent>
                    </Card>
                </div>
            </div>
        </>
    );
}
