"use client";

import { Menu, PanelLeftClose, PanelLeftOpen } from "lucide-react";
import { cn } from "../lib/utils";
import { Button } from "../primitives/button";
import { useSidebar } from "./context";

interface SidebarTriggerProps {
    className?: string;
}

/**
 * Renders two buttons that swap at the `lg` breakpoint: below it, opens the
 * mobile drawer; above it, toggles the desktop collapse. Lives in the topbar,
 * which is why it is exported separately from the shell layout — each portal
 * composes its own topbar.
 */
export function SidebarTrigger({ className }: SidebarTriggerProps) {
    const { collapsed, toggleCollapsed, openMobile } = useSidebar();
    const DesktopIcon = collapsed ? PanelLeftOpen : PanelLeftClose;

    return (
        <>
            <Button
                type="button"
                aria-label="Open navigation"
                onClick={openMobile}
                size="icon"
                variant="outline"
                className={cn(
                    "flex size-9 shrink-0 rounded-lg border-border text-foreground-muted hover:bg-surface-muted focus-visible:ring-(--shell-action) lg:hidden",
                    className,
                )}
            >
                <Menu className="size-5" />
            </Button>
            <Button
                type="button"
                aria-label={
                    collapsed ? "Expand sidebar (Cmd/Ctrl+B)" : "Collapse sidebar (Cmd/Ctrl+B)"
                }
                title="Toggle sidebar (Cmd/Ctrl+B)"
                onClick={toggleCollapsed}
                size="icon"
                variant="outline"
                className={cn(
                    "hidden size-9 shrink-0 rounded-lg border-border text-foreground-muted hover:bg-surface-muted hover:text-foreground focus-visible:ring-(--shell-action) lg:flex",
                    className,
                )}
            >
                <DesktopIcon className="size-4" />
            </Button>
        </>
    );
}
