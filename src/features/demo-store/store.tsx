"use client";

/**
 * In-memory demo store. Holds the entire VMS dataset in React state and
 * exposes workflow actions (register, approve, check-in/out, screen, blacklist,
 * evacuate). Every mutation also writes an audit entry and, where the
 * requirements call for it, a notification — so the audit log and notification
 * feed stay believable as you drive the demo.
 *
 * State resets on refresh by design: the seed timestamps are relative to load
 * time, so a fresh load always looks "live".
 */

import {
    createContext,
    useCallback,
    useContext,
    useMemo,
    useState,
    type ReactNode,
} from "react";
import {
    auditLog as seedAudit,
    blacklist as seedBlacklist,
    blacklistAttempts as seedAttempts,
    buildings as seedBuildings,
    contractors as seedContractors,
    departments as seedDepartments,
    evacuationHistory as seedEvac,
    feedNotifications as seedFeed,
    hosts as seedHosts,
    notificationTemplates as seedTemplates,
    personas,
    retentionPolicies as seedRetention,
    sites as seedSites,
    visitors as seedVisitors,
    visits as seedVisits,
} from "./data";
import type {
    AuditEntry,
    Badge,
    BadgeType,
    BlacklistEntry,
    Contractor,
    EvacuationIncident,
    FeedNotification,
    NotificationTemplate,
    Persona,
    RoleId,
    Visit,
    VisitType,
} from "./types";

const uid = (prefix: string) => `${prefix}-${Math.random().toString(36).slice(2, 9)}`;

export interface RegisterVisitInput {
    visitorName: string;
    company: string;
    email: string;
    phone: string;
    hostId: string;
    siteId: string;
    buildingId: string;
    meetingRoom?: string;
    purpose: string;
    scheduledStart: string;
    expectedDurationMins: number;
    badgeType: BadgeType;
    type: VisitType;
    vehicleReg?: string;
    accessibility?: string;
    groupSize?: number;
    idType?: string;
    idNumber?: string;
    consentPhoto?: boolean;
    consentId?: boolean;
}

interface StoreState {
    personaId: string;
    sites: typeof seedSites;
    buildings: typeof seedBuildings;
    departments: typeof seedDepartments;
    hosts: typeof seedHosts;
    visitors: typeof seedVisitors;
    visits: Visit[];
    blacklist: BlacklistEntry[];
    attempts: typeof seedAttempts;
    contractors: Contractor[];
    templates: NotificationTemplate[];
    audit: AuditEntry[];
    feed: FeedNotification[];
    evacuation: EvacuationIncident | null;
    evacHistory: EvacuationIncident[];
    retention: typeof seedRetention;
}

function initialState(): StoreState {
    return {
        personaId: personas[0].id,
        sites: seedSites,
        buildings: seedBuildings,
        departments: seedDepartments,
        hosts: seedHosts,
        visitors: seedVisitors,
        visits: seedVisits,
        blacklist: seedBlacklist,
        attempts: seedAttempts,
        contractors: seedContractors,
        templates: seedTemplates,
        audit: seedAudit,
        feed: seedFeed,
        evacuation: null,
        evacHistory: seedEvac,
        retention: seedRetention,
    };
}

interface StoreContextValue extends StoreState {
    persona: Persona;
    setPersona: (id: string) => void;

    // selectors
    hostById: (id: string) => (typeof seedHosts)[number] | undefined;
    departmentName: (id: string) => string;
    siteById: (id: string) => (typeof seedSites)[number] | undefined;
    buildingById: (id: string) => (typeof seedBuildings)[number] | undefined;
    screen: (name: string, phone?: string, idNumber?: string) => BlacklistEntry[];

    // actions
    registerVisit: (input: RegisterVisitInput) => Visit;
    approveVisit: (id: string, note?: string) => void;
    denyVisit: (id: string, note?: string) => void;
    checkIn: (id: string, opts: { consentPhoto: boolean; consentId: boolean; capturedPhoto: boolean }) => void;
    checkOut: (id: string) => void;
    overrideScreening: (visitId: string, reason: string) => void;
    denyOnScreening: (visitId: string) => void;
    extendDuration: (id: string, addMins: number) => void;
    markBadgeLost: (id: string) => void;

    addBlacklistEntry: (entry: Omit<BlacklistEntry, "id" | "addedBy" | "addedAt" | "active">) => void;
    deactivateBlacklistEntry: (id: string) => void;

    triggerEvacuation: (siteId: string, reason: string) => void;
    toggleAccounted: (visitId: string) => void;
    standDownEvacuation: () => void;

    markNotificationRead: (id: string) => void;
    markAllNotificationsRead: () => void;
    toggleTemplate: (id: string) => void;

    reset: () => void;
}

const StoreContext = createContext<StoreContextValue | null>(null);

export function DemoStoreProvider({ children }: { children: ReactNode }) {
    const [state, setState] = useState<StoreState>(initialState);

    const patch = useCallback((fn: (s: StoreState) => StoreState) => {
        setState((s) => fn(s));
    }, []);

    const persona = useMemo(
        () => personas.find((p) => p.id === state.personaId) ?? personas[0],
        [state.personaId],
    );

    const audit = useCallback(
        (s: StoreState, action: string, target: string, category: AuditEntry["category"]): AuditEntry[] => [
            {
                id: uid("au"),
                actor: personas.find((p) => p.id === s.personaId)?.name ?? "System",
                action,
                target,
                timestamp: new Date().toISOString(),
                category,
            },
            ...s.audit,
        ],
        [],
    );

    const notify = useCallback(
        (s: StoreState, n: Omit<FeedNotification, "id" | "createdAt" | "read">): FeedNotification[] => [
            { ...n, id: uid("n"), createdAt: new Date().toISOString(), read: false },
            ...s.feed,
        ],
        [],
    );

    const setPersona = useCallback((id: string) => patch((s) => ({ ...s, personaId: id })), [patch]);

    const hostById = useCallback((id: string) => state.hosts.find((h) => h.id === id), [state.hosts]);
    const departmentName = useCallback(
        (id: string) => state.departments.find((d) => d.id === id)?.name ?? "—",
        [state.departments],
    );
    const siteById = useCallback((id: string) => state.sites.find((x) => x.id === id), [state.sites]);
    const buildingById = useCallback(
        (id: string) => state.buildings.find((b) => b.id === id),
        [state.buildings],
    );

    const screen = useCallback(
        (name: string, phone?: string, idNumber?: string) => {
            const n = name.trim().toLowerCase();
            return state.blacklist.filter((e) => {
                if (!e.active) return false;
                const nameHit = n.length > 2 && e.fullName.toLowerCase().includes(n);
                const phoneHit = phone && e.phone && e.phone.replace(/\s/g, "") === phone.replace(/\s/g, "");
                const idHit = idNumber && e.idNumber && e.idNumber === idNumber;
                return Boolean(nameHit || phoneHit || idHit);
            });
        },
        [state.blacklist],
    );

    const registerVisit = useCallback(
        (input: RegisterVisitInput): Visit => {
            const host = seedHosts.find((h) => h.id === input.hostId);
            const building = seedBuildings.find((b) => b.id === input.buildingId);
            const start = new Date(input.scheduledStart);
            const end = new Date(start.getTime() + input.expectedDurationMins * 60000);
            const isToday = start.toDateString() === new Date().toDateString();
            // Walk-ins always need host approval; pre-registered go straight to invited.
            const status = input.type === "walk_in" ? "pending_approval" : "invited";

            const visit: Visit = {
                id: uid("v"),
                ref: `VIS-2026-${Math.floor(2000 + Math.random() * 7999)}`,
                type: input.type,
                badgeType: input.badgeType,
                visitorName: input.visitorName,
                company: input.company,
                email: input.email,
                phone: input.phone,
                idType: input.idType,
                idNumber: input.idNumber,
                accessibility: input.accessibility,
                vehicleReg: input.vehicleReg,
                hostId: input.hostId,
                departmentId: host?.departmentId ?? "dep-corporate",
                siteId: input.siteId,
                buildingId: input.buildingId,
                meetingRoom: input.meetingRoom,
                assemblyPoint: building?.assemblyPoint ?? "Tower Forecourt",
                purpose: input.purpose,
                scheduledStart: input.scheduledStart,
                scheduledEnd: end.toISOString(),
                expectedDurationMins: input.expectedDurationMins,
                status,
                waitingSince: input.type === "walk_in" ? new Date().toISOString() : undefined,
                groupSize: input.groupSize && input.groupSize > 1 ? input.groupSize : undefined,
                groupId: input.groupSize && input.groupSize > 1 ? uid("grp") : undefined,
                consentPhoto: input.consentPhoto ?? false,
                consentId: input.consentId ?? false,
                approvals:
                    input.type === "walk_in"
                        ? [{ id: uid("apr"), level: 1, approverName: host?.name ?? "Host", approverRole: "Host", decision: "pending" }]
                        : [{ id: uid("apr"), level: 1, approverName: host?.name ?? "Host", approverRole: "Host", decision: "approved", decidedAt: new Date().toISOString() }],
                createdAt: new Date().toISOString(),
                createdBy: persona.name,
            };

            patch((s) => ({
                ...s,
                visits: [visit, ...s.visits],
                audit: audit(s, `Registered ${input.type === "walk_in" ? "walk-in" : "pre-registered"} visit`, `${input.visitorName} (${visit.ref})`, "access"),
                feed:
                    input.type === "walk_in"
                        ? notify(s, { audience: ["host"], title: "Approval request", body: `${input.visitorName} (${input.company}) is waiting at reception.`, tone: "info" })
                        : notify(s, { audience: ["host"], title: "Visit scheduled", body: `${input.visitorName} pre-registered for ${isToday ? "today" : "an upcoming visit"}.`, tone: "info" }),
            }));
            return visit;
        },
        [patch, audit, notify, persona.name],
    );

    const approveVisit = useCallback(
        (id: string, note?: string) =>
            patch((s) => {
                const v = s.visits.find((x) => x.id === id);
                if (!v) return s;
                return {
                    ...s,
                    visits: s.visits.map((x) =>
                        x.id === id
                            ? {
                                  ...x,
                                  status: x.type === "walk_in" ? "approved" : "invited",
                                  approvals: x.approvals.map((a) =>
                                      a.decision === "pending"
                                          ? { ...a, decision: "approved", decidedAt: new Date().toISOString(), note }
                                          : a,
                                  ),
                              }
                            : x,
                    ),
                    audit: audit(s, "Approved visit", `${v.visitorName} (${v.ref})`, "access"),
                    feed: notify(s, { audience: ["receptionist"], title: "Visit approved", body: `${v.visitorName} approved — ready to issue badge.`, tone: "success" }),
                };
            }),
        [patch, audit, notify],
    );

    const denyVisit = useCallback(
        (id: string, note?: string) =>
            patch((s) => {
                const v = s.visits.find((x) => x.id === id);
                if (!v) return s;
                return {
                    ...s,
                    visits: s.visits.map((x) =>
                        x.id === id
                            ? {
                                  ...x,
                                  status: "denied",
                                  approvals: x.approvals.map((a) =>
                                      a.decision === "pending"
                                          ? { ...a, decision: "denied", decidedAt: new Date().toISOString(), note }
                                          : a,
                                  ),
                              }
                            : x,
                    ),
                    audit: audit(s, "Denied visit", `${v.visitorName} (${v.ref})`, "access"),
                };
            }),
        [patch, audit],
    );

    const checkIn = useCallback(
        (id: string, opts: { consentPhoto: boolean; consentId: boolean; capturedPhoto: boolean }) =>
            patch((s) => {
                const v = s.visits.find((x) => x.id === id);
                if (!v) return s;
                const now = new Date();
                const bdg: Badge = {
                    id: uid("badge"),
                    code: `QR-${Math.floor(2000 + Math.random() * 7999)}`,
                    type: v.badgeType,
                    issuedAt: now.toISOString(),
                    expiresAt: v.scheduledEnd,
                    status: "active",
                };
                return {
                    ...s,
                    visits: s.visits.map((x) =>
                        x.id === id
                            ? {
                                  ...x,
                                  status: "checked_in",
                                  checkInAt: now.toISOString(),
                                  waitingSince: undefined,
                                  consentPhoto: opts.consentPhoto,
                                  consentId: opts.consentId,
                                  badge: bdg,
                              }
                            : x,
                    ),
                    audit: audit(s, `Checked in & issued badge ${bdg.code}`, `${v.visitorName} (${v.ref})`, "access"),
                    feed: notify(s, { audience: ["host"], title: "Visitor arrived", body: `${v.visitorName} has checked in.`, tone: "success" }),
                };
            }),
        [patch, audit, notify],
    );

    const checkOut = useCallback(
        (id: string) =>
            patch((s) => {
                const v = s.visits.find((x) => x.id === id);
                if (!v) return s;
                return {
                    ...s,
                    visits: s.visits.map((x) =>
                        x.id === id
                            ? {
                                  ...x,
                                  status: "checked_out",
                                  checkOutAt: new Date().toISOString(),
                                  badge: x.badge ? { ...x.badge, status: "returned" } : x.badge,
                              }
                            : x,
                    ),
                    audit: audit(s, "Checked out visitor & reclaimed badge", `${v.visitorName} (${v.ref})`, "access"),
                    feed: notify(s, { audience: ["host"], title: "Visitor checked out", body: `${v.visitorName} has departed.`, tone: "info" }),
                };
            }),
        [patch, audit, notify],
    );

    const overrideScreening = useCallback(
        (visitId: string, reason: string) =>
            patch((s) => {
                const v = s.visits.find((x) => x.id === visitId);
                if (!v) return s;
                const match = screenSync(s.blacklist, v.visitorName, v.phone, v.idNumber)[0];
                return {
                    ...s,
                    attempts: [
                        {
                            id: uid("att"),
                            visitorName: v.visitorName,
                            matchedEntryId: match?.id ?? "unknown",
                            matchedReason: match?.reason ?? "Manual override",
                            stage: "check_in",
                            hostName: seedHosts.find((h) => h.id === v.hostId)?.name ?? "—",
                            occurredAt: new Date().toISOString(),
                            outcome: "override",
                            overrideBy: persona.name,
                            overrideReason: reason,
                        },
                        ...s.attempts,
                    ],
                    audit: audit(s, "Recorded screening override", `${v.visitorName} (${v.ref})`, "override"),
                };
            }),
        [patch, audit, persona.name],
    );

    const denyOnScreening = useCallback(
        (visitId: string) =>
            patch((s) => {
                const v = s.visits.find((x) => x.id === visitId);
                if (!v) return s;
                const match = screenSync(s.blacklist, v.visitorName, v.phone, v.idNumber)[0];
                return {
                    ...s,
                    visits: s.visits.map((x) => (x.id === visitId ? { ...x, status: "denied" } : x)),
                    attempts: [
                        {
                            id: uid("att"),
                            visitorName: v.visitorName,
                            matchedEntryId: match?.id ?? "unknown",
                            matchedReason: match?.reason ?? "Watchlist match",
                            stage: "check_in",
                            hostName: seedHosts.find((h) => h.id === v.hostId)?.name ?? "—",
                            occurredAt: new Date().toISOString(),
                            outcome: "blocked",
                        },
                        ...s.attempts,
                    ],
                    audit: audit(s, "Blocked check-in on watchlist match", `${v.visitorName} (${v.ref})`, "blacklist"),
                    feed: notify(s, { audience: ["security", "hse"], title: "Watchlist match blocked", body: `${v.visitorName} blocked at reception.`, tone: "danger" }),
                };
            }),
        [patch, audit, notify],
    );

    const extendDuration = useCallback(
        (id: string, addMins: number) =>
            patch((s) => {
                const v = s.visits.find((x) => x.id === id);
                if (!v) return s;
                const newEnd = new Date(Date.now() + addMins * 60000).toISOString();
                return {
                    ...s,
                    visits: s.visits.map((x) =>
                        x.id === id
                            ? { ...x, scheduledEnd: newEnd, badge: x.badge ? { ...x.badge, expiresAt: newEnd } : x.badge }
                            : x,
                    ),
                    audit: audit(s, `Extended visit duration by ${addMins} min`, `${v.visitorName} (${v.ref})`, "access"),
                };
            }),
        [patch, audit],
    );

    const markBadgeLost = useCallback(
        (id: string) =>
            patch((s) => {
                const v = s.visits.find((x) => x.id === id);
                if (!v) return s;
                return {
                    ...s,
                    visits: s.visits.map((x) =>
                        x.id === id ? { ...x, badge: x.badge ? { ...x.badge, status: "lost" } : x.badge } : x,
                    ),
                    audit: audit(s, "Flagged badge as lost/unreturned", `${v.visitorName} (${v.ref})`, "access"),
                    feed: notify(s, { audience: ["security"], title: "Badge not returned", body: `${v.visitorName}'s badge flagged for follow-up.`, tone: "warning" }),
                };
            }),
        [patch, audit, notify],
    );

    const addBlacklistEntry = useCallback(
        (entry: Omit<BlacklistEntry, "id" | "addedBy" | "addedAt" | "active">) =>
            patch((s) => ({
                ...s,
                blacklist: [
                    { ...entry, id: uid("bl"), addedBy: persona.name, addedAt: new Date().toISOString(), active: true },
                    ...s.blacklist,
                ],
                audit: audit(s, "Added blacklist entry", entry.fullName, "blacklist"),
            })),
        [patch, audit, persona.name],
    );

    const deactivateBlacklistEntry = useCallback(
        (id: string) =>
            patch((s) => {
                const e = s.blacklist.find((x) => x.id === id);
                return {
                    ...s,
                    blacklist: s.blacklist.map((x) => (x.id === id ? { ...x, active: false } : x)),
                    audit: audit(s, "Deactivated blacklist entry", e?.fullName ?? id, "blacklist"),
                };
            }),
        [patch, audit],
    );

    const triggerEvacuation = useCallback(
        (siteId: string, reason: string) =>
            patch((s) => {
                const onsite = s.visits.filter((v) => v.status === "checked_in" && v.siteId === siteId).length;
                const incident: EvacuationIncident = {
                    id: uid("evac"),
                    ref: `EVAC-2026-${Math.floor(10 + Math.random() * 89)}`,
                    siteId,
                    triggeredBy: persona.name,
                    triggerReason: reason,
                    triggeredAt: new Date().toISOString(),
                    status: "active",
                    accountedVisitIds: [],
                    headcountAtTrigger: onsite,
                };
                return {
                    ...s,
                    evacuation: incident,
                    audit: audit(s, "Triggered emergency evacuation", `${incident.ref} — ${reason}`, "evacuation"),
                    feed: notify(s, { audience: ["security", "hse", "facilities"], title: "EVACUATION TRIGGERED", body: `${reason}. Onsite headcount: ${onsite}.`, tone: "danger" }),
                };
            }),
        [patch, audit, notify, persona.name],
    );

    const toggleAccounted = useCallback(
        (visitId: string) =>
            patch((s) => {
                if (!s.evacuation) return s;
                const has = s.evacuation.accountedVisitIds.includes(visitId);
                return {
                    ...s,
                    evacuation: {
                        ...s.evacuation,
                        accountedVisitIds: has
                            ? s.evacuation.accountedVisitIds.filter((x) => x !== visitId)
                            : [...s.evacuation.accountedVisitIds, visitId],
                    },
                };
            }),
        [patch],
    );

    const standDownEvacuation = useCallback(
        () =>
            patch((s) => {
                if (!s.evacuation) return s;
                const done = { ...s.evacuation, status: "stood_down" as const, standDownAt: new Date().toISOString() };
                return {
                    ...s,
                    evacuation: null,
                    evacHistory: [done, ...s.evacHistory],
                    audit: audit(s, "Stood down evacuation", done.ref, "evacuation"),
                };
            }),
        [patch, audit],
    );

    const markNotificationRead = useCallback(
        (id: string) => patch((s) => ({ ...s, feed: s.feed.map((n) => (n.id === id ? { ...n, read: true } : n)) })),
        [patch],
    );
    const markAllNotificationsRead = useCallback(
        () => patch((s) => ({ ...s, feed: s.feed.map((n) => ({ ...n, read: true })) })),
        [patch],
    );
    const toggleTemplate = useCallback(
        (id: string) => patch((s) => ({ ...s, templates: s.templates.map((t) => (t.id === id ? { ...t, enabled: !t.enabled } : t)) })),
        [patch],
    );

    const reset = useCallback(() => setState(initialState()), []);

    const value: StoreContextValue = {
        ...state,
        persona,
        setPersona,
        hostById,
        departmentName,
        siteById,
        buildingById,
        screen,
        registerVisit,
        approveVisit,
        denyVisit,
        checkIn,
        checkOut,
        overrideScreening,
        denyOnScreening,
        extendDuration,
        markBadgeLost,
        addBlacklistEntry,
        deactivateBlacklistEntry,
        triggerEvacuation,
        toggleAccounted,
        standDownEvacuation,
        markNotificationRead,
        markAllNotificationsRead,
        toggleTemplate,
        reset,
    };

    return <StoreContext.Provider value={value}>{children}</StoreContext.Provider>;
}

function screenSync(list: BlacklistEntry[], name: string, phone?: string, idNumber?: string) {
    const n = name.trim().toLowerCase();
    return list.filter((e) => {
        if (!e.active) return false;
        const nameHit = n.length > 2 && e.fullName.toLowerCase().includes(n);
        const phoneHit = phone && e.phone && e.phone.replace(/\s/g, "") === phone.replace(/\s/g, "");
        const idHit = idNumber && e.idNumber && e.idNumber === idNumber;
        return Boolean(nameHit || phoneHit || idHit);
    });
}

export function useStore() {
    const ctx = useContext(StoreContext);
    if (!ctx) throw new Error("useStore must be used within DemoStoreProvider");
    return ctx;
}

/** True when a checked-in visit has exceeded its expected end time. */
export function isOverstay(v: Visit): boolean {
    return v.status === "checked_in" && new Date(v.scheduledEnd).getTime() < Date.now();
}

export const ROLE_LABELS: Record<RoleId, string> = {
    receptionist: "Receptionist",
    security: "Security Officer",
    host: "Host (Employee)",
    admin: "Administrator",
    hse: "HSE Officer",
    it_admin: "IT Administrator",
    facilities: "Facilities Manager",
};
