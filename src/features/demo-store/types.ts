/**
 * Domain model for the NNPC Visitor Management System demo.
 *
 * The demo runs entirely in the browser against an in-memory store (see
 * `store.tsx`), so these types double as the "database schema" and the wire
 * shape. Visitor identity is denormalised onto the Visit to keep the demo
 * store flat and easy to reason about; a returning-visitor lookup table
 * (`visitors`) is kept alongside for recognition-by-phone/email.
 */

export type RoleId =
    | "receptionist"
    | "security"
    | "host"
    | "admin"
    | "hse"
    | "it_admin"
    | "facilities";

export interface Persona {
    id: string;
    name: string;
    email: string;
    role: RoleId;
    roleLabel: string;
    department?: string;
    siteId?: string;
}

export type VisitType = "pre_registered" | "walk_in";

/** Badge tiers from the requirements: standard, contractor and VIP. */
export type BadgeType = "standard" | "contractor" | "vip";

/**
 * The visit lifecycle. Ordering roughly follows the happy path; `denied`,
 * `expired` and `no_show` are terminal off-ramps.
 */
export type VisitStatus =
    | "pending_approval"
    | "approved"
    | "invited"
    | "checked_in"
    | "checked_out"
    | "denied"
    | "expired"
    | "no_show";

export type BadgeStatus = "active" | "returned" | "lost" | "expired";

export type ApprovalDecision = "pending" | "approved" | "denied";

export interface Approval {
    id: string;
    level: number;
    approverName: string;
    approverRole: string;
    decision: ApprovalDecision;
    decidedAt?: string;
    note?: string;
    /** True when this approver is acting as a delegate for an absent host. */
    delegated?: boolean;
}

export interface Site {
    id: string;
    name: string;
    city: string;
    address: string;
    assemblyPoints: string[];
}

export interface Building {
    id: string;
    siteId: string;
    name: string;
    /** Assembly point this building musters to during an evacuation. */
    assemblyPoint: string;
}

export interface Department {
    id: string;
    name: string;
}

export interface Host {
    id: string;
    name: string;
    email: string;
    phone: string;
    departmentId: string;
    siteId: string;
    /** Optional delegate approver for the range below (host absence cover). */
    delegateHostId?: string;
    delegateFrom?: string;
    delegateTo?: string;
}

export interface VisitorProfile {
    id: string;
    fullName: string;
    company: string;
    email: string;
    phone: string;
    idType?: string;
    idNumber?: string;
    photoUrl?: string;
    accessibility?: string;
    /** Count of prior completed visits — powers "returning visitor" recognition. */
    priorVisits: number;
}

export interface Badge {
    id: string;
    code: string;
    type: BadgeType;
    issuedAt: string;
    expiresAt: string;
    status: BadgeStatus;
}

export interface Visit {
    id: string;
    ref: string;
    type: VisitType;
    badgeType: BadgeType;

    // Denormalised visitor identity
    visitorId?: string;
    visitorName: string;
    company: string;
    email: string;
    phone: string;
    photoUrl?: string;
    idType?: string;
    idNumber?: string;
    accessibility?: string;
    vehicleReg?: string;

    hostId: string;
    departmentId: string;
    siteId: string;
    buildingId: string;
    meetingRoom?: string;
    assemblyPoint: string;

    purpose: string;
    scheduledStart: string;
    scheduledEnd: string;
    expectedDurationMins: number;

    status: VisitStatus;
    checkInAt?: string;
    checkOutAt?: string;
    waitingSince?: string;
    badge?: Badge;

    /** Group visits (crew / bus arrival) share a groupId + lead registrant. */
    groupId?: string;
    groupSize?: number;

    consentPhoto: boolean;
    consentId: boolean;

    approvals: Approval[];

    createdAt: string;
    createdBy: string;
}

export type BlacklistSeverity = "watch" | "deny";

export interface BlacklistEntry {
    id: string;
    fullName: string;
    reason: string;
    idNumber?: string;
    phone?: string;
    severity: BlacklistSeverity;
    addedBy: string;
    addedAt: string;
    /** Optional expiry — the requirements call for blacklist review/expiry. */
    expiresAt?: string;
    active: boolean;
}

export type ScreeningStage = "pre_registration" | "check_in";
export type ScreeningOutcome = "blocked" | "override";

export interface BlacklistAttempt {
    id: string;
    visitorName: string;
    matchedEntryId: string;
    matchedReason: string;
    stage: ScreeningStage;
    hostName: string;
    occurredAt: string;
    outcome: ScreeningOutcome;
    overrideBy?: string;
    overrideReason?: string;
}

export type CertStatus = "valid" | "expiring" | "expired";

export interface ContractorCertification {
    name: string;
    expiresAt: string;
}

export interface Contractor {
    id: string;
    company: string;
    personName: string;
    phone: string;
    trade: string;
    inductionCompletedAt?: string;
    inductionExpiresAt?: string;
    certifications: ContractorCertification[];
    siteId: string;
    active: boolean;
}

export type NotificationChannel = "email" | "sms" | "push" | "dashboard";

export interface NotificationTemplate {
    id: string;
    name: string;
    event: string;
    channels: NotificationChannel[];
    subject: string;
    body: string;
    enabled: boolean;
}

export interface AuditEntry {
    id: string;
    actor: string;
    action: string;
    target: string;
    timestamp: string;
    category: "config" | "override" | "access" | "blacklist" | "evacuation";
}

export interface FeedNotification {
    id: string;
    audience: RoleId[];
    title: string;
    body: string;
    createdAt: string;
    read: boolean;
    tone: "info" | "warning" | "danger" | "success";
}

export type EvacuationStatus = "active" | "stood_down";

export interface EvacuationIncident {
    id: string;
    ref: string;
    siteId: string;
    triggeredBy: string;
    triggerReason: string;
    triggeredAt: string;
    status: EvacuationStatus;
    /** Visit ids confirmed accounted-for at an assembly point. */
    accountedVisitIds: string[];
    standDownAt?: string;
    headcountAtTrigger: number;
}

export interface RetentionPolicy {
    category: string;
    retentionDays: number;
    note: string;
}
