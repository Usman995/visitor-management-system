"use client";

import * as DialogPrimitive from "@radix-ui/react-dialog";
import { X } from "lucide-react";
import { type ReactNode, useEffect } from "react";
import { cn } from "../lib/utils";
import { SidebarProvider, useSidebar } from "./context";
import { type ShellBrand, type ShellNavItem, Sidebar } from "./sidebar";

export interface AppShellProps {
    children: ReactNode;
    nav: ShellNavItem[];
    brand: ShellBrand;
    /** Portal-owned topbar. The shell only positions it; composition stays app-local. */
    topbar: ReactNode;
    /** Sidebar footer slot — support card, user card, whatever the portal needs. */
    footer?: ReactNode;
    /** Namespaced per app; see the cookie note in `context.tsx`. */
    cookieName: string;
    defaultCollapsed?: boolean;
}

/**
 * Single entry point for the portal chrome: provider + collapsing rail +
 * mobile drawer + topbar slot. Apps needing finer control can compose
 * `SidebarProvider` / `Sidebar` / `SidebarTrigger` directly instead.
 */
export function AppShell({
    children,
    nav,
    brand,
    topbar,
    footer,
    cookieName,
    defaultCollapsed = false,
}: AppShellProps) {
    return (
        <SidebarProvider cookieName={cookieName} defaultCollapsed={defaultCollapsed}>
            <AppShellInner nav={nav} brand={brand} topbar={topbar} footer={footer}>
                {children}
            </AppShellInner>
        </SidebarProvider>
    );
}

type AppShellInnerProps = Omit<AppShellProps, "cookieName" | "defaultCollapsed">;

function AppShellInner({ children, nav, brand, topbar, footer }: AppShellInnerProps) {
    const { collapsed, mobileOpen, setMobileOpen, closeMobile, restoreMobileFocus } = useSidebar();

    useEffect(() => {
        const desktopMedia = window.matchMedia("(min-width: 1024px)");
        const closeAtDesktop = (event: MediaQueryListEvent) => {
            if (event.matches) closeMobile();
        };

        if (desktopMedia.matches) closeMobile();
        desktopMedia.addEventListener("change", closeAtDesktop);
        return () => desktopMedia.removeEventListener("change", closeAtDesktop);
    }, [closeMobile]);

    return (
        // Single data-attribute on the root drives every collapsed-state
        // CSS change inside the shell — no React re-renders during the
        // animation, so labels/padding/widths stay smooth.
        <div
            data-shell-collapsed={collapsed}
            className="group/shell relative min-h-screen bg-surface-muted text-foreground"
        >
            <a
                href="#portal-main-content"
                className="sr-only fixed left-4 top-4 z-[100] rounded-lg bg-surface px-3 py-2 text-sm font-semibold text-foreground shadow-lg focus:not-sr-only focus:outline-none focus-visible:ring-2 focus-visible:ring-primary"
            >
                Skip to main content
            </a>
            <aside
                className={cn(
                    "fixed inset-y-0 left-0 z-30 hidden h-screen overflow-hidden lg:block",
                    "w-shell-sidebar group-data-[shell-collapsed=true]/shell:w-shell-sidebar-collapsed",
                    "transition-[width] duration-200 ease-linear motion-reduce:transition-none",
                )}
            >
                <Sidebar nav={nav} brand={brand} footer={footer} />
            </aside>

            <DialogPrimitive.Root open={mobileOpen} onOpenChange={setMobileOpen}>
                <DialogPrimitive.Portal>
                    <DialogPrimitive.Overlay
                        className={cn(
                            "fixed inset-0 z-50 bg-slate-950/45 lg:hidden",
                            "data-[state=open]:animate-in data-[state=open]:fade-in-0",
                            "data-[state=closed]:animate-out data-[state=closed]:fade-out-0",
                        )}
                    />
                    <DialogPrimitive.Content
                        aria-describedby={undefined}
                        onCloseAutoFocus={(event) => {
                            event.preventDefault();
                            restoreMobileFocus();
                        }}
                        className={cn(
                            "fixed inset-y-0 left-0 z-50 w-shell-sidebar overflow-hidden shadow-2xl outline-none lg:hidden",
                            "data-[state=open]:animate-in data-[state=open]:slide-in-from-left-4",
                            "data-[state=closed]:animate-out data-[state=closed]:slide-out-to-left-4",
                            "duration-200 motion-reduce:transition-none",
                        )}
                    >
                        <DialogPrimitive.Title className="sr-only">
                            Portal navigation
                        </DialogPrimitive.Title>
                        <DialogPrimitive.Close className="absolute right-3 top-3 z-10 flex size-9 items-center justify-center rounded-lg border border-white/15 bg-slate-950/60 text-white shadow-sm transition-colors hover:bg-slate-800 focus:outline-none focus-visible:ring-2 focus-visible:ring-white">
                            <X className="size-5" aria-hidden="true" />
                            <span className="sr-only">Close navigation</span>
                        </DialogPrimitive.Close>
                        <Sidebar
                            nav={nav}
                            brand={brand}
                            footer={footer}
                            forceExpanded
                            onNavigate={closeMobile}
                        />
                    </DialogPrimitive.Content>
                </DialogPrimitive.Portal>
            </DialogPrimitive.Root>

            <div
                className={cn(
                    "flex min-h-screen min-w-0 flex-col",
                    "lg:pl-shell-sidebar group-data-[shell-collapsed=true]/shell:lg:pl-shell-sidebar-collapsed",
                    "transition-[padding-left] duration-200 ease-linear motion-reduce:transition-none",
                )}
            >
                {topbar}
                <main
                    id="portal-main-content"
                    tabIndex={-1}
                    className="min-w-0 flex-1 px-4 py-5 outline-none sm:px-5"
                >
                    {children}
                </main>
            </div>
        </div>
    );
}
