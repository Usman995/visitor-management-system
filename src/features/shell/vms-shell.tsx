"use client";

import { AppShell } from "@/ui/shell/layout";
import type { ShellBrand } from "@/ui/shell/sidebar";
import { Fuel } from "lucide-react";
import type { ReactNode } from "react";
import { vmsNavItems } from "./nav";
import { VmsTopBar } from "./vms-topbar";

const brand: ShellBrand = {
    logo: (
        <div className="flex size-11 shrink-0 items-center justify-center rounded-lg bg-white text-brand-700 shadow-sm">
            <Fuel className="size-6" />
        </div>
    ),
    title: "NNPC VMS",
    subtitle: "Visitor Management",
};

export function VmsShell({ children }: { children: ReactNode }) {
    return (
        <AppShell
            nav={vmsNavItems}
            brand={brand}
            topbar={<VmsTopBar />}
            cookieName="nnpc-vms-sidebar-collapsed"
        >
            <div className="flex min-h-full flex-col gap-6">{children}</div>
        </AppShell>
    );
}
