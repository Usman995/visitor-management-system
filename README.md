# NNPC Visitor Management System (Demo)

An enterprise **Visitor Management System (VMS)** for NNPC, built end-to-end in **Next.js 15** (App Router, React 19, TypeScript, Tailwind v4). It replaces manual, paper-based visitor registration across NNPC offices with digital pre-registration, reception check-in, identity screening, badging, overstay tracking and emergency evacuation.

The UI is built on the **Zamfara-BPP design system** (`@workspace/ui` — primitives, patterns and app shell), vendored into `src/ui/` and re-themed to NNPC green.

## Running

```bash
pnpm install
pnpm dev          # http://localhost:3200
pnpm typecheck
pnpm build
```

This is a **front-end demo**: there is no backend. All data lives in an in-memory store (`src/features/demo-store/`) seeded with realistic NNPC data, with timestamps computed relative to load time so the dashboard always looks live. State resets on refresh (or via the user menu → *Reset demo data*).

## Roles (demo persona switcher)

Use the **role switcher** in the top bar (or the login screen) to view the app as any of the seven roles from the requirements: Receptionist, Security Officer, Host (Employee), Administrator, HSE Officer, IT Administrator, Facilities Manager. Some actions are role-gated — e.g. only Security/Admin can override a watchlist match or manage the blacklist.

## Modules

| Route | What it covers |
|---|---|
| `/` | Operations dashboard — onsite count, expected, pending, alerts, live on-site list, arrivals-by-hour |
| `/reception` | Reception desk — scan/search, blacklist screening, photo/ID consent capture, badge issuance, check-out |
| `/visits`, `/visits/[id]` | All visits with status filters; full record with lifecycle timeline, approval trail, screening, badge |
| `/pre-register` | Host pre-registration & walk-in registration (group, delegate, badge tiers) → QR invitation |
| `/approvals` | Host approval queue for walk-ins and pre-registrations |
| `/blacklist` | Blacklist / watchlist entries (add/deactivate) + screening attempts log |
| `/badges` | Live badges in circulation + configurable badge templates (standard / contractor / VIP) |
| `/emergency` | Trigger evacuation → live onsite list grouped by assembly point + muster reconciliation |
| `/contractors` | Long-term/recurring visitors — HSE induction & certification expiry tracking |
| `/reports` | Analytics (daily, peak hours, by department, by host, attempts) + PDF/CSV/scheduled export |
| `/admin/*` | Sites & organisation, notification templates, data retention (NDPA 2023), immutable audit log |
| `/settings` | Site thresholds, security (MFA/SSO), profile |
| `/login` | Persona-based sign-in |
| `/preregister`, `/invitation/[code]` | **Public** visitor self-service pre-registration + QR invitation (no shell) |

## Architecture

- **`src/ui/`** — vendored `@workspace/ui` design system (primitives, patterns, shell, tokens, styles). Internal relative imports are preserved; app code imports via `@/ui/*`.
- **`src/features/demo-store/`** — domain types, seed data, and the React-context store (`useStore`) exposing all workflow actions. Every mutation writes an audit entry and, where relevant, a notification.
- **`src/features/`** — feature components (shell, visits, reception, pre-register, badges).
- **`src/components/`** — shared VMS bits: status mapping, initials avatar, dependency-free QR renderer, themed charts.
- **`src/app/(app)/`** — authenticated pages wrapped in the shell; other routes are public.

## Requirements coverage

Implements the functional requirements from `requirements.docx`: pre-registration (incl. group & delegate), invitation + QR, blacklist screening at pre-registration **and** check-in with logged override, walk-in approval routing, core visitor data set, badge management, check-in/out with host notification and overstay flagging, emergency evacuation with assembly-point muster, contractor induction/cert tracking, reporting & analytics, and system administration (templates, retention, audit). Notes on integrations (AD/SSO/Graph/access-control/fire-panel) and NDPA 2023 data protection are surfaced in the relevant screens.
