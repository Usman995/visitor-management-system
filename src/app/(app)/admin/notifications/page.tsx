"use client";

import { PageHeader } from "@/ui/patterns/page-header";
import { Card, CardContent, CardHeader, CardTitle } from "@/ui/primitives/card";
import { Badge } from "@/ui/primitives/badge";
import { Switch } from "@/ui/primitives/switch";
import { useStore } from "@/features/demo-store/store";
import type { NotificationChannel } from "@/features/demo-store/types";
import { Bell, Mail, MessageSquare, Smartphone, Monitor } from "lucide-react";

const CHANNEL_META: Record<NotificationChannel, { label: string; icon: typeof Mail }> = {
    email: { label: "Email", icon: Mail },
    sms: { label: "SMS", icon: MessageSquare },
    push: { label: "Push", icon: Smartphone },
    dashboard: { label: "Dashboard", icon: Monitor },
};

export default function NotificationTemplatesPage() {
    const { templates, toggleTemplate } = useStore();

    return (
        <>
            <PageHeader
                title="Notification Templates"
                description="Messages sent to visitors, hosts and security across email, SMS, push and dashboard channels."
            />

            <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
                {templates.map((t) => (
                    <Card key={t.id} className={t.enabled ? undefined : "opacity-70"}>
                        <CardHeader className="flex-row items-start justify-between">
                            <div>
                                <CardTitle className="flex items-center gap-2 text-sm">
                                    <Bell className="size-4 text-brand-600" /> {t.name}
                                </CardTitle>
                                <p className="mt-1 text-xs text-foreground-muted">Trigger: {t.event}</p>
                            </div>
                            <Switch checked={t.enabled} onCheckedChange={() => toggleTemplate(t.id)} />
                        </CardHeader>
                        <CardContent className="space-y-3">
                            <div className="flex flex-wrap gap-1.5">
                                {t.channels.map((c) => {
                                    const meta = CHANNEL_META[c];
                                    const Icon = meta.icon;
                                    return (
                                        <Badge key={c} variant="muted">
                                            <Icon className="mr-1 size-3" /> {meta.label}
                                        </Badge>
                                    );
                                })}
                            </div>
                            <div className="rounded-lg border border-border bg-surface-muted p-3">
                                <p className="text-xs font-semibold text-foreground">{t.subject}</p>
                                <p className="mt-1 text-xs text-foreground-muted">{t.body}</p>
                            </div>
                        </CardContent>
                    </Card>
                ))}
            </div>

            <Card>
                <CardContent className="p-4 text-xs text-foreground-muted">
                    Placeholders like <code className="rounded bg-surface-muted px-1">{"{{visitorName}}"}</code>,{" "}
                    <code className="rounded bg-surface-muted px-1">{"{{hostName}}"}</code> and{" "}
                    <code className="rounded bg-surface-muted px-1">{"{{siteName}}"}</code> are substituted at send time.
                </CardContent>
            </Card>
        </>
    );
}
