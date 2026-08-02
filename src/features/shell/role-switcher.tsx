"use client";

import {
    DropdownMenu,
    DropdownMenuContent,
    DropdownMenuItem,
    DropdownMenuLabel,
    DropdownMenuSeparator,
    DropdownMenuTrigger,
} from "@/ui/primitives/dropdown-menu";
import { personas } from "@/features/demo-store/data";
import { useStore } from "@/features/demo-store/store";
import { Check, ChevronDown, Users } from "lucide-react";

/**
 * Demo-only persona switcher. Real deployments resolve the role from AD/SSO;
 * here we let a reviewer jump between the seven roles to see how the same
 * screens serve Reception, Security, Host, Admin, HSE, IT and Facilities.
 */
export function RoleSwitcher() {
    const { persona, setPersona } = useStore();

    return (
        <DropdownMenu>
            <DropdownMenuTrigger className="flex items-center gap-2 rounded-full border border-border bg-surface px-2.5 py-1.5 text-left text-xs text-foreground hover:bg-surface-muted focus:outline-none focus-visible:ring-2 focus-visible:ring-brand-500">
                <Users className="size-3.5 text-brand-600" />
                <span className="hidden font-medium sm:inline">{persona.roleLabel}</span>
                <ChevronDown className="size-3.5 text-foreground-muted" />
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end" className="w-64">
                <DropdownMenuLabel className="text-xs uppercase tracking-wide text-foreground-muted">
                    View as (demo)
                </DropdownMenuLabel>
                <DropdownMenuSeparator />
                {personas.map((p) => (
                    <DropdownMenuItem
                        key={p.id}
                        onSelect={() => setPersona(p.id)}
                        className="flex items-center justify-between gap-2"
                    >
                        <span className="flex flex-col">
                            <span className="text-sm font-medium">{p.roleLabel}</span>
                            <span className="text-xs text-foreground-muted">{p.name}</span>
                        </span>
                        {persona.id === p.id && <Check className="size-4 text-brand-600" />}
                    </DropdownMenuItem>
                ))}
            </DropdownMenuContent>
        </DropdownMenu>
    );
}
