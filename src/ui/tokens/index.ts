/**
 * Design tokens — single source of truth for color, radius, shadow, type.
 *
 * The CSS counterpart lives in src/styles/globals.css under `@theme`. Keep
 * these two files in sync: the CSS exposes the tokens to Tailwind utilities;
 * this TS module exposes them to logic that needs the raw values (e.g. chart
 * colors, dynamic style props, status-pill mappings).
 *
 * Tenant branding overrides --color-brand-* at runtime via <html style>, so
 * any semantic token referencing a brand step shifts with the active tenant.
 */

export const brandGreen = {
    50: "#E8F5EE",
    100: "#C5E5D1",
    200: "#9ED3B2",
    300: "#77C193",
    400: "#4FB274",
    500: "#1F9A6B",
    600: "#18714F",
    700: "#0D4F2C",
    800: "#0A2F21",
    900: "#061C14",
} as const;

export const semanticColors = {
    success: "#16A34A",
    successSoft: "#DCFCE7",
    warning: "#EAB308",
    warningSoft: "#FEF3C7",
    danger: "#DC2626",
    dangerSoft: "#FEE2E2",
    info: "#2563EB",
    infoSoft: "#DBEAFE",
} as const;

export const surfaceColors = {
    surface: "#FFFFFF",
    surfaceMuted: "#F7FAF8",
    surfaceSunken: "#EEF3EF",
    border: "#E5E7EB",
    borderStrong: "#CBD5E1",
    foreground: "#0A2F21",
    foregroundMuted: "#4B5563",
    foregroundSubtle: "#6B7280",
} as const;

/**
 * Procurement workflow status colors. Each pill is a (bg, fg) pair — keep
 * AA contrast against bg. Components like StatusBadge map status → key.
 */
export const statusColors = {
    draft: { bg: "#F1F5F9", fg: "#475569" },
    pending: { bg: semanticColors.warningSoft, fg: "#854D0E" },
    approved: { bg: semanticColors.successSoft, fg: "#166534" },
    rejected: { bg: semanticColors.dangerSoft, fg: "#991B1B" },
    active: { bg: semanticColors.infoSoft, fg: "#1E40AF" },
    closed: { bg: "#EDE9FE", fg: "#5B21B6" },
} as const;

export const radius = {
    sm: 6,
    md: 10,
    lg: 14,
    xl: 20,
    pill: 9999,
} as const;

export const shadows = {
    xs: "0 1px 2px 0 rgb(0 0 0 / 0.04)",
    sm: "0 1px 3px 0 rgb(0 0 0 / 0.06), 0 1px 2px -1px rgb(0 0 0 / 0.06)",
    md: "0 4px 8px -2px rgb(0 0 0 / 0.08), 0 2px 4px -2px rgb(0 0 0 / 0.06)",
    lg: "0 12px 24px -8px rgb(0 0 0 / 0.12), 0 4px 8px -4px rgb(0 0 0 / 0.08)",
} as const;

export const typography = {
    display: { fontSize: 30, lineHeight: 36 },
    h1: { fontSize: 24, lineHeight: 32 },
    h2: { fontSize: 20, lineHeight: 28 },
    h3: { fontSize: 16, lineHeight: 24 },
    body: { fontSize: 14, lineHeight: 20 },
    caption: { fontSize: 12, lineHeight: 16 },
} as const;

export type BrandScale = keyof typeof brandGreen;
export type StatusKey = keyof typeof statusColors;
export type SemanticKey = keyof typeof semanticColors;
