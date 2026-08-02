"use client";

import { ChevronDown, ChevronRight, type LucideIcon } from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { type ReactElement, type ReactNode, useEffect, useState } from "react";
import { cn } from "../lib/utils";
import {
    DropdownMenu,
    DropdownMenuContent,
    DropdownMenuItem,
    DropdownMenuLabel,
    DropdownMenuSeparator,
    DropdownMenuTrigger,
} from "../primitives/dropdown-menu";
import { Tooltip, TooltipContent, TooltipTrigger } from "../primitives/tooltip";
import { useSidebar } from "./context";

/**
 * How a nav entry decides whether it is the active route.
 * `prefix` (the default) also matches nested segments — `/projects` stays
 * active on `/projects/pool/PRJ-1`.
 */
export type ShellNavMatch = "exact" | "prefix";

export interface ShellNavChild {
    /**
     * Stable identity. Used as the React key and for group open-state, so it
     * must not be derived from the label — two portals can ship the same label
     * and labels change when copy or locale changes.
     */
    id: string;
    label: string;
    /**
     * Optional — portals differ here. MDA gives every child an icon; BPP's
     * nested entries are text-only and indent instead.
     */
    icon?: LucideIcon;
    /** Omit to render a non-navigable placeholder for a route that isn't built yet. */
    href?: string;
    match?: ShellNavMatch;
}

export interface ShellNavItem {
    /** Stable identity — see {@link ShellNavChild.id}. */
    id: string;
    label: string;
    icon: LucideIcon;
    /** Omit on a group, or to render a non-navigable placeholder. */
    href?: string;
    match?: ShellNavMatch;
    /** On a group, auto-expands whenever the pathname sits under this prefix. */
    basePath?: string;
    children?: ShellNavChild[];
    /** Optional trailing content — a count, a dot. Hidden while collapsed. */
    badge?: ReactNode;
}

export interface ShellBrand {
    /**
     * App-owned mark. The shell owns the surrounding layout and the collapse
     * animation; the app owns what the mark looks like, so a portal can use a
     * Lucide glyph, a tenant-colored initial block, or an <img>.
     */
    logo: ReactNode;
    title: string;
    subtitle?: string;
}

interface SidebarProps {
    nav: ShellNavItem[];
    brand: ShellBrand;
    /** Rendered above the bottom border; collapses away with the rail. */
    footer?: ReactNode;
    /** Forces the expanded rail regardless of collapse state — used by the mobile drawer. */
    forceExpanded?: boolean;
    onNavigate?: () => void;
}

/** Exact match for `/`, otherwise honors `match` (default: prefix on segment boundaries). */
function isNavPathActive(pathname: string, href: string, match: ShellNavMatch = "prefix"): boolean {
    if (href === "/") return pathname === "/";
    if (match === "exact") return pathname === href;
    return pathname === href || pathname.startsWith(`${href}/`);
}

function isGroupRouteActive(pathname: string, item: ShellNavItem): boolean {
    if (item.basePath) {
        return pathname === item.basePath || pathname.startsWith(`${item.basePath}/`);
    }
    return (
        item.children?.some(
            (child) => child.href && isNavPathActive(pathname, child.href, child.match),
        ) ?? false
    );
}

/** Group open-state keys off `id`, never `label` — labels are not unique or stable. */
function activeNavGroupId(pathname: string, nav: ShellNavItem[]): string | null {
    const match = nav.find((item) => item.children && isGroupRouteActive(pathname, item));
    return match?.id ?? null;
}

// Visual collapse state is driven by `data-collapsed` on the root and read
// by every child via Tailwind's `group-data-[collapsed=true]/sidebar:`
// utilities. The React tree itself does not re-render padding/labels mid
// animation — only the data-attribute flips — so transitions are smooth.
export function Sidebar({ nav, brand, footer, forceExpanded = false, onNavigate }: SidebarProps) {
    const pathname = usePathname();
    const { collapsed } = useSidebar();
    const effectiveCollapsed = forceExpanded ? false : collapsed;
    const [openGroup, setOpenGroup] = useState<string | null>(() =>
        activeNavGroupId(pathname, nav),
    );
    const [flyoutGroup, setFlyoutGroup] = useState<string | null>(null);

    // Derived every render — a `.find` over a handful of items. Because the
    // effect below depends on this *value* (a string or null) rather than on
    // the `nav` array, an app that builds or filters its nav inline can hand
    // us a new array on every render without resetting a group the user opened
    // by hand. Consumers do not need to memoize, and this holds for changes at
    // any depth: if a child edit changes which group owns the route, the value
    // changes; if it doesn't, there is nothing to reset.
    const routeGroupId = activeNavGroupId(pathname, nav);

    // `pathname` is an intentional extra dependency: selecting a flyout item
    // already closes it, but navigating by keyboard or browser-back would
    // otherwise leave a stale flyout open when the route stays inside the same
    // group. Do not let the lint autofix drop it.
    // biome-ignore lint/correctness/useExhaustiveDependencies: dismisses a stale flyout on any navigation.
    useEffect(() => {
        setOpenGroup(routeGroupId);
        setFlyoutGroup(null);
    }, [routeGroupId, pathname]);

    useEffect(() => {
        if (!effectiveCollapsed) setFlyoutGroup(null);
    }, [effectiveCollapsed]);

    return (
        <div
            data-collapsed={effectiveCollapsed}
            className="group/sidebar flex h-full min-h-screen flex-col overflow-hidden bg-shell-gradient text-(--shell-fg)"
        >
            <SidebarBrand brand={brand} />

            <nav className="flex-1 overflow-y-auto px-3 py-5 [scrollbar-width:thin]">
                <ul className="space-y-1.5">
                    {nav.map((item) => {
                        if (item.children) {
                            return (
                                <SidebarGroup
                                    key={item.id}
                                    item={item}
                                    open={openGroup === item.id}
                                    flyoutOpen={flyoutGroup === item.id}
                                    collapsed={effectiveCollapsed}
                                    pathname={pathname}
                                    onNavigate={onNavigate}
                                    onToggle={() =>
                                        setOpenGroup((current) =>
                                            current === item.id ? null : item.id,
                                        )
                                    }
                                    onFlyoutOpenChange={(nextOpen) =>
                                        setFlyoutGroup(nextOpen ? item.id : null)
                                    }
                                />
                            );
                        }

                        if (item.href) {
                            return (
                                <SidebarLink
                                    key={item.id}
                                    item={item}
                                    active={isNavPathActive(pathname, item.href, item.match)}
                                    collapsed={effectiveCollapsed}
                                    onNavigate={onNavigate}
                                />
                            );
                        }

                        return (
                            <SidebarPlaceholder
                                key={item.id}
                                item={item}
                                collapsed={effectiveCollapsed}
                            />
                        );
                    })}
                </ul>
            </nav>

            {footer && (
                <div
                    className={cn(
                        "overflow-hidden border-t border-(--shell-border) transition-[max-height,padding,opacity,border-color] duration-200 ease-linear motion-reduce:transition-none",
                        "max-h-32 p-3 opacity-100",
                        "group-data-[collapsed=true]/sidebar:max-h-0 group-data-[collapsed=true]/sidebar:border-transparent group-data-[collapsed=true]/sidebar:p-0 group-data-[collapsed=true]/sidebar:opacity-0",
                    )}
                    // The footer is clipped to max-h-0 when collapsed but stays
                    // in the DOM for the transition. `inert` keeps whatever the
                    // app passed out of both the tab order and the a11y tree
                    // without the shell having to reach into unknown children.
                    inert={effectiveCollapsed}
                >
                    {footer}
                </div>
            )}
        </div>
    );
}

function SidebarBrand({ brand }: { brand: ShellBrand }) {
    return (
        <div
            className={cn(
                "flex h-shell-sidebar-header items-center gap-3 overflow-hidden border-b border-(--shell-border) px-5",
                "transition-[padding,gap] duration-200 ease-linear motion-reduce:transition-none",
                "group-data-[collapsed=true]/sidebar:justify-center group-data-[collapsed=true]/sidebar:gap-0 group-data-[collapsed=true]/sidebar:px-3",
            )}
        >
            {brand.logo}
            <div
                className={cn(
                    "min-w-0 flex-1 overflow-hidden",
                    "transition-[opacity,width] duration-200 ease-linear motion-reduce:transition-none",
                    "group-data-[collapsed=true]/sidebar:w-0 group-data-[collapsed=true]/sidebar:flex-none group-data-[collapsed=true]/sidebar:opacity-0",
                )}
            >
                <p className="truncate text-base font-semibold leading-6 text-(--shell-fg)">
                    {brand.title}
                </p>
                {brand.subtitle && (
                    <p className="truncate text-xs leading-5 text-(--shell-fg-muted)">
                        {brand.subtitle}
                    </p>
                )}
            </div>
        </div>
    );
}

function SidebarLink({
    item,
    active,
    collapsed,
    onNavigate,
}: {
    item: ShellNavItem;
    active: boolean;
    collapsed: boolean;
    onNavigate?: () => void;
}) {
    const link = (
        <Link
            href={item.href ?? "#"}
            aria-current={active ? "page" : undefined}
            onClick={onNavigate}
            className={cn(
                "flex h-9 w-full items-center gap-3 overflow-hidden rounded-lg px-3 text-sm font-medium",
                "transition-[padding,gap,background-color,color,box-shadow] duration-200 ease-linear motion-reduce:transition-none",
                "group-data-[collapsed=true]/sidebar:justify-center group-data-[collapsed=true]/sidebar:gap-0 group-data-[collapsed=true]/sidebar:px-0",
                active
                    ? "bg-(--shell-active-bg) text-(--shell-fg) shadow-shell-sidebar-active"
                    : "text-(--shell-fg-muted) hover:bg-(--shell-hover-bg) hover:text-(--shell-fg)",
            )}
        >
            <span className="flex size-5 shrink-0 items-center justify-center">
                <item.icon className="size-[17px]" />
            </span>
            <NavLabel>{item.label}</NavLabel>
            {item.badge && <NavBadge>{item.badge}</NavBadge>}
        </Link>
    );

    return <li>{wrapCollapsedTooltip(link, item.label, collapsed)}</li>;
}

function SidebarGroup({
    item,
    open,
    flyoutOpen,
    collapsed,
    onToggle,
    onFlyoutOpenChange,
    pathname,
    onNavigate,
}: {
    item: ShellNavItem;
    open: boolean;
    flyoutOpen: boolean;
    collapsed: boolean;
    onToggle: () => void;
    onFlyoutOpenChange: (open: boolean) => void;
    pathname: string;
    onNavigate?: () => void;
}) {
    const [tooltipOpen, setTooltipOpen] = useState(false);
    const routeActive = isGroupRouteActive(pathname, item);
    const emphasized = routeActive || open || flyoutOpen;

    useEffect(() => {
        if (flyoutOpen || !collapsed) setTooltipOpen(false);
    }, [collapsed, flyoutOpen]);

    const handleFlyoutOpenChange = (nextOpen: boolean) => {
        if (nextOpen) setTooltipOpen(false);
        onFlyoutOpenChange(nextOpen);
    };

    const trigger = (
        <button
            type="button"
            aria-expanded={collapsed ? flyoutOpen : open}
            aria-haspopup={collapsed ? "menu" : undefined}
            onClick={collapsed ? undefined : onToggle}
            className={cn(
                "relative flex h-9 w-full items-center gap-3 overflow-hidden rounded-lg px-3 text-left text-sm font-medium",
                "transition-[padding,gap,background-color,color,box-shadow] duration-200 ease-linear motion-reduce:transition-none",
                "group-data-[collapsed=true]/sidebar:justify-center group-data-[collapsed=true]/sidebar:gap-0 group-data-[collapsed=true]/sidebar:px-0",
                emphasized
                    ? "bg-(--shell-active-bg) text-(--shell-fg) shadow-shell-sidebar-active"
                    : "text-(--shell-fg-muted) hover:bg-(--shell-hover-bg) hover:text-(--shell-fg)",
            )}
        >
            <span className="flex size-5 shrink-0 items-center justify-center">
                <item.icon className="size-[17px]" />
            </span>
            {collapsed && (
                <ChevronRight
                    aria-hidden="true"
                    className="absolute right-1 top-1/2 size-3 -translate-y-1/2 text-(--shell-fg-muted)"
                />
            )}
            <NavLabel>{item.label}</NavLabel>
            <ChevronDown
                className={cn(
                    "size-4 shrink-0 text-(--shell-fg-muted)",
                    "transition-[transform,opacity,width] duration-200 ease-linear motion-reduce:transition-none",
                    open && "rotate-180",
                    "group-data-[collapsed=true]/sidebar:w-0 group-data-[collapsed=true]/sidebar:opacity-0",
                )}
            />
        </button>
    );

    if (collapsed) {
        return (
            <li>
                <DropdownMenu open={flyoutOpen} onOpenChange={handleFlyoutOpenChange}>
                    <Tooltip
                        open={tooltipOpen && !flyoutOpen}
                        onOpenChange={(nextOpen) => setTooltipOpen(nextOpen && !flyoutOpen)}
                    >
                        <DropdownMenuTrigger asChild>
                            <TooltipTrigger asChild>{trigger}</TooltipTrigger>
                        </DropdownMenuTrigger>
                        <TooltipContent
                            side="right"
                            sideOffset={10}
                            className="bg-slate-950 text-white"
                        >
                            {item.label}
                        </TooltipContent>
                    </Tooltip>
                    <DropdownMenuContent
                        side="right"
                        align="start"
                        sideOffset={10}
                        collisionPadding={12}
                        className="w-60 rounded-lg border-(--shell-flyout-border) bg-(--shell-flyout-bg) p-1.5 text-(--shell-flyout-fg) shadow-shell-flyout"
                    >
                        <DropdownMenuLabel className="px-2.5 py-2 text-xs font-semibold uppercase tracking-wide text-(--shell-flyout-muted)">
                            {item.label}
                        </DropdownMenuLabel>
                        <DropdownMenuSeparator className="bg-(--shell-flyout-border)" />
                        {item.children?.map((child) => {
                            const active = child.href
                                ? isNavPathActive(pathname, child.href, child.match)
                                : false;

                            if (!child.href) {
                                return (
                                    <DropdownMenuItem
                                        key={child.id}
                                        disabled
                                        className="gap-3 rounded-md px-2.5 py-2 text-(--shell-flyout-muted)"
                                    >
                                        {child.icon && <child.icon className="size-4 shrink-0" />}
                                        {child.label}
                                    </DropdownMenuItem>
                                );
                            }

                            return (
                                <DropdownMenuItem
                                    key={child.id}
                                    asChild
                                    className={cn(
                                        "gap-3 rounded-md px-2.5 py-2 text-(--shell-flyout-fg) focus:bg-(--shell-flyout-accent-bg) focus:text-(--shell-flyout-accent-fg)",
                                        active &&
                                            "bg-(--shell-flyout-accent-bg) font-medium text-(--shell-flyout-accent-fg)",
                                    )}
                                >
                                    <Link
                                        href={child.href}
                                        aria-current={active ? "page" : undefined}
                                        onClick={() => {
                                            handleFlyoutOpenChange(false);
                                            onNavigate?.();
                                        }}
                                    >
                                        {child.icon && <child.icon className="size-4 shrink-0" />}
                                        <span className="truncate">{child.label}</span>
                                    </Link>
                                </DropdownMenuItem>
                            );
                        })}
                    </DropdownMenuContent>
                </DropdownMenu>
            </li>
        );
    }

    return (
        <li>
            {trigger}
            {open && item.children && (
                <ul className="mt-1.5 ml-3 space-y-1">
                    {item.children.map((child) => (
                        <SidebarChild
                            key={child.id}
                            child={child}
                            active={
                                child.href
                                    ? isNavPathActive(pathname, child.href, child.match)
                                    : false
                            }
                            onNavigate={onNavigate}
                        />
                    ))}
                </ul>
            )}
        </li>
    );
}

function SidebarChild({
    child,
    active,
    onNavigate,
}: {
    child: ShellNavChild;
    active: boolean;
    onNavigate?: () => void;
}) {
    const className = cn(
        "flex h-8 items-center gap-3 rounded-lg px-3 text-sm",
        "transition-[background-color,color,box-shadow] duration-200 ease-linear motion-reduce:transition-none",
        active
            ? "bg-(--shell-active-bg) text-(--shell-fg) shadow-shell-sidebar-active"
            : "text-(--shell-fg-muted) hover:bg-(--shell-hover-bg) hover:text-(--shell-fg)",
    );

    if (child.href) {
        return (
            <li>
                <Link
                    href={child.href}
                    aria-current={active ? "page" : undefined}
                    onClick={onNavigate}
                    className={className}
                >
                    {child.icon && <child.icon className="size-4 shrink-0" />}
                    <span className="truncate">{child.label}</span>
                </Link>
            </li>
        );
    }

    return (
        <li>
            <span aria-disabled="true" className={cn(className, "select-none opacity-70")}>
                {child.icon && <child.icon className="size-4 shrink-0" />}
                <span className="truncate">{child.label}</span>
            </span>
        </li>
    );
}

/** A nav entry with no `href` and no children — a route that isn't built yet. */
function SidebarPlaceholder({ item, collapsed }: { item: ShellNavItem; collapsed: boolean }) {
    const itemNode = (
        <span
            aria-disabled="true"
            className={cn(
                "flex h-9 w-full select-none items-center gap-3 overflow-hidden rounded-lg px-3 text-sm font-medium text-(--shell-fg-muted)",
                "transition-[padding,gap,background-color,color] duration-200 ease-linear motion-reduce:transition-none",
                "hover:bg-(--shell-hover-bg) hover:text-(--shell-fg)",
                "group-data-[collapsed=true]/sidebar:justify-center group-data-[collapsed=true]/sidebar:gap-0 group-data-[collapsed=true]/sidebar:px-0",
            )}
        >
            <span className="flex size-5 shrink-0 items-center justify-center">
                <item.icon className="size-[17px]" />
            </span>
            <NavLabel>{item.label}</NavLabel>
        </span>
    );

    return <li>{wrapCollapsedTooltip(itemNode, item.label, collapsed)}</li>;
}

// Label stays mounted at all times — width and opacity animate so the
// container can clip it smoothly as the sidebar shrinks instead of snap-
// removing the node mid-transition.
function NavLabel({ children }: { children: ReactNode }) {
    return (
        <span
            className={cn(
                "min-w-0 flex-1 truncate text-left",
                "transition-[opacity,width] duration-200 ease-linear motion-reduce:transition-none",
                "group-data-[collapsed=true]/sidebar:w-0 group-data-[collapsed=true]/sidebar:flex-none group-data-[collapsed=true]/sidebar:opacity-0",
            )}
        >
            {children}
        </span>
    );
}

function NavBadge({ children }: { children: ReactNode }) {
    return (
        <span
            className={cn(
                "shrink-0 overflow-hidden transition-[opacity,width] duration-200 ease-linear motion-reduce:transition-none",
                "group-data-[collapsed=true]/sidebar:w-0 group-data-[collapsed=true]/sidebar:opacity-0",
            )}
        >
            {children}
        </span>
    );
}

function wrapCollapsedTooltip(node: ReactElement, label: string, collapsed: boolean) {
    if (!collapsed) return node;

    return (
        <Tooltip>
            <TooltipTrigger asChild>{node}</TooltipTrigger>
            {/* Near-black on purpose: readable against any portal rail color. */}
            <TooltipContent side="right" className="bg-slate-950 text-white">
                {label}
            </TooltipContent>
        </Tooltip>
    );
}
