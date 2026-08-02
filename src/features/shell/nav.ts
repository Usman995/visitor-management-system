import type { ShellNavItem } from "@/ui/shell/sidebar";
import {
    BarChart3,
    Ban,
    CalendarPlus,
    CheckSquare,
    ContactRound,
    Gauge,
    HardHat,
    IdCard,
    ScanLine,
    Settings,
    ShieldAlert,
    Siren,
} from "lucide-react";

/**
 * VMS navigation. Order follows the visitor lifecycle: monitor (dashboard),
 * front-desk operations (reception, visits, pre-register, approvals), controls
 * (blacklist, badges), safety (emergency, contractors), then reporting and
 * administration.
 */
export const vmsNavItems: ShellNavItem[] = [
    { id: "dashboard", label: "Dashboard", icon: Gauge, href: "/" },
    { id: "reception", label: "Reception Desk", icon: ScanLine, href: "/reception" },
    { id: "visits", label: "Visits", icon: ContactRound, href: "/visits", match: "prefix" },
    { id: "pre-register", label: "Pre-Register", icon: CalendarPlus, href: "/pre-register" },
    { id: "approvals", label: "Approvals", icon: CheckSquare, href: "/approvals" },
    { id: "blacklist", label: "Blacklist / Watchlist", icon: Ban, href: "/blacklist" },
    { id: "badges", label: "Badges", icon: IdCard, href: "/badges" },
    { id: "emergency", label: "Emergency", icon: Siren, href: "/emergency" },
    { id: "contractors", label: "Contractors", icon: HardHat, href: "/contractors" },
    { id: "reports", label: "Reports & Analytics", icon: BarChart3, href: "/reports" },
    {
        id: "administration",
        label: "Administration",
        icon: ShieldAlert,
        basePath: "/admin",
        children: [
            { id: "admin-org", label: "Sites & Organisation", href: "/admin/organisation" },
            { id: "admin-notify", label: "Notification Templates", href: "/admin/notifications" },
            { id: "admin-retention", label: "Data Retention", href: "/admin/retention" },
            { id: "admin-audit", label: "Audit Log", href: "/admin/audit" },
        ],
    },
    { id: "settings", label: "Settings", icon: Settings, href: "/settings" },
];
