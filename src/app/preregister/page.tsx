"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import { toast } from "sonner";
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
import { CalendarCheck, CheckCircle2, Fuel } from "lucide-react";

export default function PublicPreRegisterPage() {
    const { hosts, sites, buildings, departmentName, registerVisit } = useStore();
    const [form, setForm] = useState({
        visitorName: "",
        company: "",
        email: "",
        phone: "",
        hostId: hosts[0]?.id ?? "",
        siteId: sites[0]?.id ?? "",
        purpose: "",
        date: "",
    });
    const [consent, setConsent] = useState(false);
    const [done, setDone] = useState<null | { ref: string }>(null);

    const set = <K extends keyof typeof form>(k: K, v: (typeof form)[K]) => setForm((f) => ({ ...f, [k]: v }));
    const building = useMemo(() => buildings.find((b) => b.siteId === form.siteId), [buildings, form.siteId]);

    const submit = () => {
        if (form.visitorName.trim().length < 2 || !form.company.trim() || !/^\+?[0-9\s-]{7,}$/.test(form.phone) || !form.purpose.trim()) {
            toast.error("Please complete all required fields");
            return;
        }
        if (!consent) {
            toast.error("Please accept the data-processing notice");
            return;
        }
        const start = form.date ? new Date(form.date) : new Date(Date.now() + 86400000);
        const visit = registerVisit({
            visitorName: form.visitorName,
            company: form.company,
            email: form.email,
            phone: form.phone,
            hostId: form.hostId,
            siteId: form.siteId,
            buildingId: building?.id ?? buildings[0].id,
            purpose: form.purpose,
            scheduledStart: start.toISOString(),
            expectedDurationMins: 60,
            badgeType: "standard",
            type: "pre_registered",
            consentPhoto: consent,
            consentId: false,
        });
        setDone({ ref: visit.ref });
        toast.success("Pre-registration submitted");
    };

    return (
        <main className="min-h-screen bg-surface-muted">
            <header className="border-b border-border bg-surface">
                <div className="mx-auto flex max-w-2xl items-center gap-3 px-4 py-4">
                    <div className="flex size-10 items-center justify-center rounded-lg bg-brand-600 text-white">
                        <Fuel className="size-5" />
                    </div>
                    <div>
                        <p className="text-sm font-semibold text-foreground">NNPC Visitor Pre-Registration</p>
                        <p className="text-xs text-foreground-muted">Register ahead of your visit for a faster check-in</p>
                    </div>
                </div>
            </header>

            <div className="mx-auto max-w-2xl px-4 py-8">
                {done ? (
                    <Card>
                        <CardContent className="flex flex-col items-center gap-4 py-10 text-center">
                            <span className="flex size-14 items-center justify-center rounded-full bg-success-soft text-success">
                                <CheckCircle2 className="size-7" />
                            </span>
                            <div>
                                <h1 className="text-xl font-semibold text-foreground">You're pre-registered</h1>
                                <p className="mt-1 max-w-sm text-sm text-foreground-muted">
                                    Reference <span className="font-mono font-medium">{done.ref}</span>. Present the QR code below at
                                    reception on arrival. A copy has been sent to {form.email || "your email"}.
                                </p>
                            </div>
                            <QrCode value={done.ref} size={172} />
                            <p className="text-xs text-foreground-muted">Bring a valid photo ID. Please arrive 15 minutes early.</p>
                            <Button asChild variant="outline" size="sm">
                                <Link href={`/invitation/${done.ref}`}>View full invitation</Link>
                            </Button>
                        </CardContent>
                    </Card>
                ) : (
                    <Card>
                        <CardHeader>
                            <CardTitle className="flex items-center gap-2">
                                <CalendarCheck className="size-5 text-brand-600" /> Visit details
                            </CardTitle>
                        </CardHeader>
                        <CardContent className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                            <FormField label="Full name" required>
                                <Input value={form.visitorName} onChange={(e) => set("visitorName", e.target.value)} />
                            </FormField>
                            <FormField label="Company" required>
                                <Input value={form.company} onChange={(e) => set("company", e.target.value)} />
                            </FormField>
                            <FormField label="Email">
                                <Input type="email" value={form.email} onChange={(e) => set("email", e.target.value)} />
                            </FormField>
                            <FormField label="Phone" required>
                                <Input value={form.phone} onChange={(e) => set("phone", e.target.value)} placeholder="+234 …" />
                            </FormField>
                            <FormField label="Who are you visiting?" required>
                                <Select value={form.hostId} onValueChange={(v) => set("hostId", v)}>
                                    <SelectTrigger><SelectValue /></SelectTrigger>
                                    <SelectContent>
                                        {hosts.map((h) => (
                                            <SelectItem key={h.id} value={h.id}>{h.name} — {departmentName(h.departmentId)}</SelectItem>
                                        ))}
                                    </SelectContent>
                                </Select>
                            </FormField>
                            <FormField label="Site" required>
                                <Select value={form.siteId} onValueChange={(v) => set("siteId", v)}>
                                    <SelectTrigger><SelectValue /></SelectTrigger>
                                    <SelectContent>
                                        {sites.map((s) => (
                                            <SelectItem key={s.id} value={s.id}>{s.name}</SelectItem>
                                        ))}
                                    </SelectContent>
                                </Select>
                            </FormField>
                            <FormField label="Preferred date & time" className="sm:col-span-2">
                                <Input type="datetime-local" value={form.date} onChange={(e) => set("date", e.target.value)} />
                            </FormField>
                            <FormField label="Purpose of visit" required className="sm:col-span-2">
                                <Textarea rows={2} value={form.purpose} onChange={(e) => set("purpose", e.target.value)} />
                            </FormField>
                            <label className="flex items-start gap-2 text-xs sm:col-span-2">
                                <Checkbox checked={consent} onCheckedChange={(c) => setConsent(Boolean(c))} className="mt-0.5" />
                                <span className="text-foreground-muted">
                                    I consent to NNPC processing my personal data (including a photograph and ID captured on arrival)
                                    for site security, in line with the Nigeria Data Protection Act 2023.
                                </span>
                            </label>
                            <div className="sm:col-span-2">
                                <Button className="w-full" onClick={submit}>Submit pre-registration</Button>
                            </div>
                        </CardContent>
                    </Card>
                )}
            </div>
        </main>
    );
}
