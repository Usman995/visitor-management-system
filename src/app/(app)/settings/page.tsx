"use client";

import { useState } from "react";
import { toast } from "sonner";
import { PageHeader } from "@/ui/patterns/page-header";
import { Card, CardContent, CardHeader, CardTitle } from "@/ui/primitives/card";
import { Button } from "@/ui/primitives/button";
import { Input } from "@/ui/primitives/input";
import { Switch } from "@/ui/primitives/switch";
import { FormField } from "@/ui/patterns/form-field";
import { MetaGrid } from "@/ui/patterns/meta-grid";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/ui/primitives/tabs";
import { useStore } from "@/features/demo-store/store";

export default function SettingsPage() {
    const { persona } = useStore();
    const [cfg, setCfg] = useState({
        waitingThreshold: 10,
        overstayGrace: 30,
        escalationTimeout: 15,
        badgeDefaultExpiry: "End of day",
        captureRequired: true,
        smsEnabled: true,
        mfaAdmins: true,
        offlineMode: true,
    });

    const save = () => toast.success("Settings saved");

    return (
        <>
            <PageHeader title="Settings" description="System configuration and your profile." />

            <Tabs defaultValue="operations">
                <TabsList>
                    <TabsTrigger value="operations">Operations</TabsTrigger>
                    <TabsTrigger value="security">Security</TabsTrigger>
                    <TabsTrigger value="profile">Profile</TabsTrigger>
                </TabsList>

                <TabsContent value="operations" className="mt-4 space-y-4">
                    <Card>
                        <CardHeader><CardTitle>Site thresholds</CardTitle></CardHeader>
                        <CardContent className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                            <FormField label="Waiting alert (minutes)" description="Notify host if a visitor waits longer">
                                <Input type="number" value={cfg.waitingThreshold} onChange={(e) => setCfg({ ...cfg, waitingThreshold: Number(e.target.value) })} />
                            </FormField>
                            <FormField label="Overstay grace (minutes)" description="Delay before Security is alerted">
                                <Input type="number" value={cfg.overstayGrace} onChange={(e) => setCfg({ ...cfg, overstayGrace: Number(e.target.value) })} />
                            </FormField>
                            <FormField label="Approval escalation (minutes)" description="Escalate to delegate if no host response">
                                <Input type="number" value={cfg.escalationTimeout} onChange={(e) => setCfg({ ...cfg, escalationTimeout: Number(e.target.value) })} />
                            </FormField>
                            <FormField label="Default badge expiry">
                                <Input value={cfg.badgeDefaultExpiry} onChange={(e) => setCfg({ ...cfg, badgeDefaultExpiry: e.target.value })} />
                            </FormField>
                        </CardContent>
                    </Card>
                    <Card>
                        <CardHeader><CardTitle>Toggles</CardTitle></CardHeader>
                        <CardContent className="space-y-3">
                            <ToggleRow label="Photo/ID capture required" desc="Per-site: refuse entry if capture is declined" checked={cfg.captureRequired} onChange={(v) => setCfg({ ...cfg, captureRequired: v })} />
                            <ToggleRow label="SMS invitations & alerts" desc="Send SMS alongside email" checked={cfg.smsEnabled} onChange={(v) => setCfg({ ...cfg, smsEnabled: v })} />
                            <ToggleRow label="Offline reception fallback" desc="Cache blacklist locally; sync on reconnect" checked={cfg.offlineMode} onChange={(v) => setCfg({ ...cfg, offlineMode: v })} />
                        </CardContent>
                    </Card>
                    <div className="flex justify-end"><Button onClick={save}>Save changes</Button></div>
                </TabsContent>

                <TabsContent value="security" className="mt-4 space-y-4">
                    <Card>
                        <CardHeader><CardTitle>Access control</CardTitle></CardHeader>
                        <CardContent className="space-y-3">
                            <ToggleRow label="MFA for Administrator & IT roles" desc="Required by the NNPC security policy" checked={cfg.mfaAdmins} onChange={(v) => setCfg({ ...cfg, mfaAdmins: v })} />
                            <div className="rounded-lg border border-border bg-surface-muted p-3 text-sm text-foreground-muted">
                                Authentication is via Active Directory / SSO in production. Role-based access follows the permission
                                matrix; all personal data is encrypted at rest and in transit.
                            </div>
                        </CardContent>
                    </Card>
                    <div className="flex justify-end"><Button onClick={save}>Save changes</Button></div>
                </TabsContent>

                <TabsContent value="profile" className="mt-4 space-y-4">
                    <Card>
                        <CardHeader><CardTitle>Your profile</CardTitle></CardHeader>
                        <CardContent>
                            <MetaGrid
                                items={[
                                    { label: "Name", value: persona.name },
                                    { label: "Email", value: persona.email },
                                    { label: "Role", value: persona.roleLabel },
                                    { label: "Department", value: persona.department },
                                ]}
                            />
                        </CardContent>
                    </Card>
                </TabsContent>
            </Tabs>
        </>
    );
}

function ToggleRow({ label, desc, checked, onChange }: { label: string; desc: string; checked: boolean; onChange: (v: boolean) => void }) {
    return (
        <div className="flex items-center justify-between gap-4 rounded-lg border border-border p-3">
            <div>
                <p className="text-sm font-medium text-foreground">{label}</p>
                <p className="text-xs text-foreground-muted">{desc}</p>
            </div>
            <Switch checked={checked} onCheckedChange={onChange} />
        </div>
    );
}
