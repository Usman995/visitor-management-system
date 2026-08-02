"use client";

import {
    DropdownMenu,
    DropdownMenuContent,
    DropdownMenuItem,
    DropdownMenuLabel,
    DropdownMenuSeparator,
    DropdownMenuTrigger,
} from "@/ui/primitives/dropdown-menu";
import { useStore } from "@/features/demo-store/store";
import { ChevronDown, LogOut, RotateCcw } from "lucide-react";
import { useRouter } from "next/navigation";

/** Top-bar user pill. Sign-out returns to the login screen; reset re-seeds the demo. */
export function UserMenu() {
    const { persona, reset } = useStore();
    const router = useRouter();

    const initials = persona.name
        .split(" ")
        .map((p) => p[0])
        .filter(Boolean)
        .slice(0, 2)
        .join("")
        .toUpperCase();

    return (
        <DropdownMenu>
            <DropdownMenuTrigger className="flex items-center gap-2.5 rounded-full px-1.5 py-1 text-left text-foreground hover:bg-surface-muted focus:outline-none focus-visible:ring-2 focus-visible:ring-brand-500">
                <span className="flex size-8 shrink-0 items-center justify-center rounded-full bg-brand-100 text-xs font-semibold text-brand-700">
                    {initials || "?"}
                </span>
                <span className="hidden flex-col text-xs leading-tight sm:flex">
                    <span className="font-medium text-foreground">{persona.name}</span>
                    <span className="text-foreground-muted">{persona.roleLabel}</span>
                </span>
                <ChevronDown className="size-4 shrink-0 text-foreground-muted" />
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end" className="w-56">
                <DropdownMenuLabel className="flex flex-col">
                    <span className="text-sm font-medium">{persona.name}</span>
                    <span className="text-xs text-foreground-muted">{persona.email}</span>
                </DropdownMenuLabel>
                <DropdownMenuSeparator />
                <DropdownMenuItem onSelect={() => reset()}>
                    <RotateCcw className="size-4" />
                    Reset demo data
                </DropdownMenuItem>
                <DropdownMenuItem
                    onSelect={() => router.push("/login")}
                    className="text-danger focus:bg-danger-soft focus:text-danger"
                >
                    <LogOut className="size-4" />
                    Sign out
                </DropdownMenuItem>
            </DropdownMenuContent>
        </DropdownMenu>
    );
}
