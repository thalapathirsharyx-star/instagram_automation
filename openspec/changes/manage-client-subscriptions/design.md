# Design

## Context

See `proposal.md` for motivation and `specs/client-subscription-management/spec.md` for observable requirements.
Key technical constraints from the codebase:
- `DB_SYNC` is `false` in production; TypeORM `BaseEntity` selects every declared column, so any schema addition needs an additive SQL migration in `backend/deployment/migrations/` before deploying matching entity code.
- `AuditLogService` (`AUDIT_LOG=false`) generates MySQL-only SQL against PostgreSQL + InfluxDB and cannot store or query client subscription change logs reliably.
- `company` holds cached active runtime fields (`plan`, `plan_expires_at`, `monthly_ai_usage`), while `subscription` holds the billing period record (`plan_id`, `subscription_status`, `current_period_start`, `current_period_end`, `cancel_at_period_end`, `payment_provider_subscription_id`).
- `Billing.tsx`, `AISettings.tsx`, `Broadcasts.tsx`, `Team.tsx`, `Sidebar.tsx`, and `SidebarStatusCard.tsx` currently read `user?.company?.plan` from `AuthContext` (`localStorage.user`), which does not refresh automatically after login unless updated.

## Goals / Non-Goals

**Goals:**
- Provide an `Owner`-only backend mutation and `Owner`/`Support` read endpoints for full client subscription inspection, manual/complimentary assignment, date configuration, optional AI usage reset, and audited change history.
- Keep `subscription` table backward compatible with zero destructive schema changes while persisting full immutable audit history in a new Postgres `subscription_history` table.
- Keep `AuthContext` synchronized with server state via a lightweight client subscription summary endpoint (`GET /Company/SubscriptionSummary`) plus a tenant-scoped WebSocket `plan_updated` push via `InstagramGateway`.
- Align `frontend/src/lib/planLimits.ts` and `Billing.tsx` cleanly to support all 5 `PLAN_LIMITS` tiers (`Free`, `Essential`, `Pro`, `Business`, `Advanced`) and render complimentary grants accurately without touching Razorpay paid pricing (`Pro` and `Business`).

**Non-Goals:**
- Rewriting the legacy `AuditLogService` InfluxDB module across unrelated tables.
- Turning `Essential` or `Advanced` into online Razorpay checkout tiers in this change (Razorpay checkout remains `Pro` and `Business`; Super Admin can assign any of the 5 tiers manually/complimentarily).
- Modifying `AdminRevenue.tsx` historical invoice reporting outside ensuring complimentary subscriptions do not generate fake paid `invoice` or `payment_transaction` rows.

## Decisions

### Decision 1: Dedicated `subscription_history` Postgres Table (`006_subscription_management.sql`) vs Altering `subscription` / Fixing `AuditLogService`
- **Choice:** Introduce a dedicated `subscription_history` entity (`company_id`, `changed_by_user_id`, `changed_by_email`, `source` `'admin_manual' | 'admin_complimentary' | 'razorpay' | 'client_downgrade' | 'cron_expired'`, `previous_plan`, `new_plan`, `previous_status`, `new_status`, `is_complimentary`, `period_start`, `period_end`, `usage_reset`, `reason`, `created_on`) via idempotent migration `006_subscription_management.sql`, without altering existing columns on `subscription` or `company`.
- **Rationale:** Zero `ALTER TABLE` risk on hot `company` and `subscription` selects when `DB_SYNC=false`, gives full chronological history with admin email & reason cleanly queryable by Postgres, and lets `Billing` / `Manage Plan` derive `is_complimentary` and `latestChange` cleanly from the latest `subscription_history` row (plus unifying Razorpay/client-cancel/cron events in one audit trail!).
- **Alternative Considered:** Adding columns to `subscription` or `company` (`is_complimentary`, `notes`). Even if low-risk, storing multiple edits still needs a separate history table, and avoiding extra columns on `company` keeps hot Instagram webhook reads decoupled from the new table until migrated cleanly (and `Admin` / `SubscriptionSummary` reads can wrap optional query safety if needed, though migration must be run).

### Decision 2: Client State Synchronization via `GET /Company/SubscriptionSummary` + `InstagramGateway` Push
- **Choice:** Add `GET /Company/SubscriptionSummary` (guarded by `JwtAuthGuard`, allowed for any tenant member `CLIENT_ADMIN` or `AGENT` with `company_id`, returning live `{ company: { plan, plan_expires_at, monthly_ai_usage }, subscription, is_complimentary, limits }`). Call it in `AuthContext` on session hydration (for non-`SUPER_ADMIN` users with `company_id`) and on `Billing.tsx` mount, AND add an authenticated tenant WebSocket event `plan_updated` emitted via `InstagramGateway` whenever a company's plan changes (listened to in `AuthContext` / `App` authenticated shell or a shared socket hook, OR re-fetching summary on window focus + `Billing` + `Inbox`!).
- **Rationale:** Calling `GET /Company/SubscriptionSummary` on `AuthContext` boot + window `focus` (throttled, e.g. min 15s interval) + listening to `plan_updated` via `InstagramGateway` guarantees BOTH already-open browser tabs and reloads pick up admin changes within seconds, without polling in tight loops!

### Decision 3: Single Source of Truth for 5-Plan Metadata (`lib/planLimits.ts` & `PlanLimits.ts`)
- **Choice:** Expand `frontend/src/lib/planLimits.ts` cleanly with full 5-tier metadata (`PLAN_CATALOG`: display label, monthly price display, active contacts, IG accounts, team seats, max automations, AI credits, `hasBroadcasts`, `hasFullAi`, `hasBranding`, feature bullets) mirroring `backend/src/Config/PlanLimits.ts`, and share it across `Billing.tsx` AND the Super Admin `Manage Plan` modal (`ClientManagement.tsx`) so entitlement previews match server limits identically.

### Decision 4: RBAC Split (`Owner` vs `Support`) and Razorpay Safety
- **Choice:**
  - `GET /Company/Admin/:companyId/Subscription`: `@UseGuards(JwtAuthGuard, TwoFactorEnforcedGuard, AdminSubRoleGuard)` + `@SuperAdminRoles('Owner', 'Support')`.
  - `PATCH /Company/Admin/:companyId/Subscription`: `@UseGuards(JwtAuthGuard, TwoFactorEnforcedGuard, AdminSubRoleGuard)` + `@SuperAdminRoles('Owner')`.
  - `GET /Company/Admin/All`: stays `'Owner', 'Support'`, enriched cleanly with active `subscription_status` & `is_complimentary` summary for table display.
  - Client `PUT /Company/UpdatePlan`: keeps `ForbiddenException` for any non-`'Free'` plan so payment bypass remains impossible.
  - Razorpay `verifyAndApplyRazorpayPayment`, `UpdatePlan('Free')`, and `SubscriptionCronService` also write a `subscription_history` row (with `source: 'razorpay' | 'client_downgrade' | 'cron_expired'`) inside their atomic writes / cron loop.

## Risks / Trade-offs

- **[Production DB migration required before deploy]** -> Adding `subscription_history` requires running `backend/deployment/migrations/006_subscription_management.sql` against production Postgres (`DB_SYNC=false`). Mitigation: Migration is strictly `CREATE TABLE IF NOT EXISTS` + indexes (idempotent, non-destructive), and rollback is simply ignoring/dropping the new table with zero impact on existing Razorpay/CRM tables.
- **[Complimentary plans have no payment transaction]** -> Setting `is_complimentary = true` without writing `invoice`/`payment_transaction` ensures real financial ledgers stay accurate and `Billing` history shows no fake receipt, while `Billing` Overview clearly displays `"Complimentary"` access.
- **[Multi-tab or idle open tab refresh]** -> Adding both WebSocket `plan_updated` (when a WS connection is active, e.g. client shell/Inbox) AND a throttled visibility/focus + route-mount `refreshSubscription()` in `AuthContext` ensures immediate updates even on routes that do not hold a permanent WebSocket (`Billing`, `AISettings`, `Team`, `Broadcasts`).

## Migration Plan

1. Apply `backend/deployment/migrations/006_subscription_management.sql` (`CREATE TABLE IF NOT EXISTS subscription_history (...)` + index on `(company_id, created_on DESC)`).
2. Deploy backend (`nest build`) and frontend (`tsc -b && vite build`).
3. Verify `GET /Company/Admin/:id/Subscription`, `PATCH /Company/Admin/:id/Subscription`, `GET /Company/SubscriptionSummary`, `Billing.tsx`, and `Manage Plan` modal cleanly; existing active `company` and `subscription` rows continue operating with no data backfill needed.
