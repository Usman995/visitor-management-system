"use client";

import {
    createContext,
    type ReactNode,
    useCallback,
    useContext,
    useEffect,
    useMemo,
    useRef,
    useState,
} from "react";
import { TooltipProvider } from "../primitives/tooltip";

const SIDEBAR_KEYBOARD_SHORTCUT = "b";
const SIDEBAR_COOKIE_MAX_AGE_SECONDS = 60 * 60 * 24 * 365;

/**
 * Collapse persistence.
 *
 * There is no default cookie name on purpose. Cookies are not isolated by
 * port, so `localhost:3000` and `localhost:3001` share a jar in development —
 * and the portals are intended to co-host on one domain in staging. Every app
 * must pass its own namespaced name (`mda-sidebar-collapsed`,
 * `bpp-sidebar-collapsed`, …) or collapsing one portal would collapse them all.
 */
function writeSidebarCollapsedCookie(cookieName: string, collapsed: boolean): void {
    if (typeof document === "undefined") return;

    // biome-ignore lint/suspicious/noDocumentCookie: one namespaced flag written synchronously to pair with the synchronous reader below; the async CookieStore API isn't universally supported.
    document.cookie = [
        `${cookieName}=${collapsed ? "true" : "false"}`,
        "path=/",
        `max-age=${SIDEBAR_COOKIE_MAX_AGE_SECONDS}`,
        "SameSite=Lax",
    ].join("; ");
}

function readSidebarCollapsedCookie(cookieName: string): boolean | null {
    if (typeof document === "undefined") return null;

    // Split on pairs rather than building a RegExp from `cookieName`: this
    // helper takes an arbitrary caller-supplied name, and regex metacharacters
    // in it would otherwise change the pattern's meaning.
    for (const pair of document.cookie.split(";")) {
        const separator = pair.indexOf("=");
        if (separator === -1) continue;
        if (pair.slice(0, separator).trim() !== cookieName) continue;

        const value = pair.slice(separator + 1).trim();
        if (value === "true") return true;
        if (value === "false") return false;
        return null;
    }

    return null;
}

interface SidebarContextValue {
    collapsed: boolean;
    mobileOpen: boolean;
    setMobileOpen: (open: boolean) => void;
    toggleCollapsed: () => void;
    openMobile: () => void;
    closeMobile: () => void;
    restoreMobileFocus: () => void;
}

const SidebarContext = createContext<SidebarContextValue | null>(null);

interface SidebarProviderProps {
    children: ReactNode;
    /**
     * Namespaced per app — required, no default. See the note in `cookie.ts`:
     * ports do not isolate cookies, so a shared name would let one portal
     * collapse the others.
     */
    cookieName: string;
    /** Seeded from the cookie on the server so the first paint matches the persisted state. */
    defaultCollapsed?: boolean;
}

export function SidebarProvider({
    children,
    cookieName,
    defaultCollapsed = false,
}: SidebarProviderProps) {
    const [collapsed, setCollapsed] = useState(defaultCollapsed);
    const [mobileOpen, setMobileOpen] = useState(false);
    const mobileReturnFocusRef = useRef<HTMLElement | null>(null);

    // Belt-and-suspenders: if the server seed missed the cookie (stale RSC,
    // client-module import quirk, etc.), re-sync once from document.cookie.
    useEffect(() => {
        const stored = readSidebarCollapsedCookie(cookieName);
        if (stored === null || stored === defaultCollapsed) return;
        setCollapsed(stored);
    }, [cookieName, defaultCollapsed]);

    const setCollapsedState = useCallback(
        (value: boolean | ((current: boolean) => boolean)) => {
            setCollapsed((current) => {
                const next = typeof value === "function" ? value(current) : value;
                writeSidebarCollapsedCookie(cookieName, next);
                return next;
            });
        },
        [cookieName],
    );

    const toggleCollapsed = useCallback(() => {
        setCollapsedState((current) => !current);
    }, [setCollapsedState]);

    useEffect(() => {
        function handleKeyDown(event: KeyboardEvent) {
            if (typeof event.key !== "string") return;
            if (event.key.toLowerCase() !== SIDEBAR_KEYBOARD_SHORTCUT) return;
            if (!event.metaKey && !event.ctrlKey) return;

            event.preventDefault();
            toggleCollapsed();
        }

        window.addEventListener("keydown", handleKeyDown);

        return () => window.removeEventListener("keydown", handleKeyDown);
    }, [toggleCollapsed]);

    const openMobile = useCallback(() => {
        if (document.activeElement instanceof HTMLElement) {
            mobileReturnFocusRef.current = document.activeElement;
        }
        setMobileOpen(true);
    }, []);

    const closeMobile = useCallback(() => setMobileOpen(false), []);

    const restoreMobileFocus = useCallback(() => {
        mobileReturnFocusRef.current?.focus();
        mobileReturnFocusRef.current = null;
    }, []);

    const value = useMemo<SidebarContextValue>(
        () => ({
            collapsed,
            mobileOpen,
            setMobileOpen,
            toggleCollapsed,
            openMobile,
            closeMobile,
            restoreMobileFocus,
        }),
        [collapsed, mobileOpen, toggleCollapsed, openMobile, closeMobile, restoreMobileFocus],
    );

    return (
        <SidebarContext.Provider value={value}>
            <TooltipProvider delayDuration={0}>{children}</TooltipProvider>
        </SidebarContext.Provider>
    );
}

export function useSidebar() {
    const context = useContext(SidebarContext);

    if (!context) {
        throw new Error("useSidebar must be used within SidebarProvider.");
    }

    return context;
}
