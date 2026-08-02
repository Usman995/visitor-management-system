"use client";

import { use } from "react";
import Link from "next/link";
import { Card, CardContent } from "@/ui/primitives/card";
import { MetaGrid } from "@/ui/patterns/meta-grid";
import { DateDisplay } from "@/ui/patterns/date-display";
import { QrCode } from "@/components/qr-code";
import { useStore } from "@/features/demo-store/store";
import { Car, Clock, Fuel, MapPin, ShieldCheck } from "lucide-react";

export default function InvitationPage({ params }: { params: Promise<{ code: string }> }) {
    const { code } = use(params);
    const { visits, hostById, siteById, buildingById } = useStore();
    const visit = visits.find((v) => v.ref === code);

    const site = visit ? siteById(visit.siteId) : undefined;

    return (
        <main className="min-h-screen bg-surface-muted">
            <div className="mx-auto max-w-md px-4 py-8">
                <div className="mb-4 flex items-center gap-3">
                    <div className="flex size-10 items-center justify-center rounded-lg bg-brand-600 text-white">
                        <Fuel className="size-5" />
                    </div>
                    <div>
                        <p className="text-sm font-semibold text-foreground">NNPC Visitor Invitation</p>
                        <p className="text-xs text-foreground-muted">Present this at reception</p>
                    </div>
                </div>

                <Card>
                    <CardContent className="flex flex-col items-center gap-4 py-8 text-center">
                        <QrCode value={code} size={188} />
                        <p className="font-mono text-sm font-medium text-foreground">{code}</p>
                        {visit ? (
                            <>
                                <div className="w-full text-left">
                                    <MetaGrid
                                        columns="grid-cols-2"
                                        items={[
                                            { label: "Visitor", value: visit.visitorName },
                                            { label: "Company", value: visit.company },
                                            { label: "Host", value: hostById(visit.hostId)?.name },
                                            { label: "Date & time", value: <DateDisplay value={visit.scheduledStart} format="datetime" /> },
                                        ]}
                                    />
                                </div>
                                <div className="w-full space-y-2 rounded-lg border border-border bg-surface-muted p-3 text-left text-xs text-foreground-muted">
                                    <p className="flex items-center gap-2"><MapPin className="size-3.5 text-brand-600" /> {site?.name} — {buildingById(visit.buildingId)?.name}</p>
                                    <p className="flex items-center gap-2"><Clock className="size-3.5 text-brand-600" /> Arrive 15 minutes early with valid photo ID</p>
                                    <p className="flex items-center gap-2"><Car className="size-3.5 text-brand-600" /> Visitor parking available at the main gate</p>
                                    <p className="flex items-center gap-2"><ShieldCheck className="size-3.5 text-brand-600" /> You will be screened and photographed on arrival</p>
                                </div>
                            </>
                        ) : (
                            <p className="max-w-xs text-sm text-foreground-muted">
                                This invitation code is ready to scan. Present it at the reception desk on arrival with a valid photo
                                ID.
                            </p>
                        )}
                        <Link href="/preregister" className="text-xs text-brand-600 hover:underline">
                            ← Back to pre-registration
                        </Link>
                    </CardContent>
                </Card>
            </div>
        </main>
    );
}
