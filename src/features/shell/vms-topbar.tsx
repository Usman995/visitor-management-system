"use client";

import { TopBar } from "@/ui/patterns/top-bar";
import { Input } from "@/ui/primitives/input";
import { SidebarTrigger } from "@/ui/shell/trigger";
import { useStore } from "@/features/demo-store/store";
import { MapPin, Search } from "lucide-react";
import { NotificationBell } from "./notification-bell";
import { RoleSwitcher } from "./role-switcher";
import { UserMenu } from "./user-menu";

export function VmsTopBar() {
    const { persona, siteById } = useStore();
    const site = siteById(persona.siteId ?? "site-abuja");

    return (
        <TopBar
            leading={<SidebarTrigger />}
            title={
                <div className="flex items-center gap-3">
                    <div className="relative hidden w-full max-w-sm md:block">
                        <Search className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-foreground-muted" />
                        <Input
                            placeholder="Search visitors, hosts, references…"
                            className="h-9 bg-surface-muted pl-9"
                        />
                    </div>
                    <span className="hidden items-center gap-1.5 rounded-full bg-surface-muted px-2.5 py-1 text-xs font-medium text-foreground-muted lg:flex">
                        <MapPin className="size-3.5 text-brand-600" />
                        {site?.name ?? "All sites"}
                    </span>
                </div>
            }
            actions={
                <>
                    <RoleSwitcher />
                    <NotificationBell />
                    <UserMenu />
                </>
            }
        />
    );
}
