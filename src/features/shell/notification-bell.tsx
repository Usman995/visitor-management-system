"use client";

import {
    DropdownMenu,
    DropdownMenuContent,
    DropdownMenuLabel,
    DropdownMenuSeparator,
    DropdownMenuTrigger,
} from "@/ui/primitives/dropdown-menu";
import { EmptyState } from "@/ui/patterns/empty-state";
import { DateDisplay } from "@/ui/patterns/date-display";
import { cn } from "@/ui/lib/utils";
import { useStore } from "@/features/demo-store/store";
import { Bell, BellOff } from "lucide-react";

const TONE_DOT: Record<string, string> = {
    info: "bg-info",
    warning: "bg-warning",
    danger: "bg-danger",
    success: "bg-success",
};

/** Top-bar notification bell, scoped to the current persona's audience. */
export function NotificationBell() {
    const { feed, persona, markNotificationRead, markAllNotificationsRead } = useStore();
    const mine = feed.filter((n) => n.audience.includes(persona.role));
    const unread = mine.filter((n) => !n.read).length;

    return (
        <DropdownMenu>
            <DropdownMenuTrigger
                aria-label="Notifications"
                className="relative flex size-9 items-center justify-center rounded-full text-foreground-muted hover:bg-surface-muted focus:outline-none focus-visible:ring-2 focus-visible:ring-brand-500"
            >
                <Bell className="size-4" />
                {unread > 0 && (
                    <span className="absolute right-1 top-1 flex size-4 items-center justify-center rounded-full bg-danger text-[10px] font-semibold text-white">
                        {unread}
                    </span>
                )}
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end" className="w-96">
                <div className="flex items-center justify-between px-1">
                    <DropdownMenuLabel className="text-sm font-medium">Notifications</DropdownMenuLabel>
                    {unread > 0 && (
                        <button
                            type="button"
                            onClick={markAllNotificationsRead}
                            className="pr-2 text-xs font-medium text-brand-600 hover:underline"
                        >
                            Mark all read
                        </button>
                    )}
                </div>
                <DropdownMenuSeparator />
                {mine.length === 0 ? (
                    <EmptyState
                        icon={<BellOff />}
                        title="No notifications"
                        description="Arrivals, approvals and alerts for your role will appear here."
                        className="min-h-0 px-3 py-6"
                    />
                ) : (
                    <ul className="max-h-96 overflow-y-auto py-1">
                        {mine.slice(0, 12).map((n) => (
                            <li key={n.id}>
                                <button
                                    type="button"
                                    onClick={() => markNotificationRead(n.id)}
                                    className={cn(
                                        "flex w-full items-start gap-2.5 px-3 py-2 text-left hover:bg-surface-muted",
                                        !n.read && "bg-brand-50/40",
                                    )}
                                >
                                    <span className={cn("mt-1.5 size-2 shrink-0 rounded-full", TONE_DOT[n.tone])} />
                                    <span className="min-w-0 flex-1">
                                        <span className="flex items-center justify-between gap-2">
                                            <span className="truncate text-sm font-medium text-foreground">{n.title}</span>
                                            <DateDisplay value={n.createdAt} format="relative" className="shrink-0 text-xs text-foreground-muted" />
                                        </span>
                                        <span className="mt-0.5 block text-xs text-foreground-muted">{n.body}</span>
                                    </span>
                                </button>
                            </li>
                        ))}
                    </ul>
                )}
            </DropdownMenuContent>
        </DropdownMenu>
    );
}
