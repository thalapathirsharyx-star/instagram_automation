# Proposal

## Why

Super Admins can suspend or activate client workspaces in the Client Management module, but they have no way to view full subscription details, change a tenant's plan, grant a complimentary tier, adjust billing period dates, or audit manual subscription changes. Meanwhile, clients' UI permissions and Billing views rely on stale login-time `localStorage` state rather than synced workspace subscription state, so manual backend updates would not take effect immediately in an active session.

## What Changes

- Add an admin **Manage Plan** workflow in `ClientManagement` (`/admin/clients`) supporting viewing current plan/status/dates, switching between all 5 `PlanLimits` tiers (`Free`, `Essential`, `Pro`, `Business`, `Advanced`), toggling complimentary assignment, setting start and expiry dates, previewing plan entitlements, reviewing change history, and requiring a change reason.
- Add Super Admin API endpoints on `CompanyController` / `CompanyService` to read a tenant's subscription detail + change history (`Owner` and `Support`) and apply manual/complimentary plan updates inside an atomic database transaction (`Owner` only), preserving strict payment verification rules for client accounts.
- Add a PostgreSQL `subscription_history` entity and additive SQL migration (`006_subscription_management.sql`) to persist manual/complimentary subscription changes, reasons, complimentary flags, dates, and admin actors reliably without relying on the disabled MySQL/InfluxDB `AuditLogService`.
- Add a client-accessible subscription summary endpoint (`GET /Company/SubscriptionSummary`) plus real-time `plan_updated` WebSocket notification via `InstagramGateway` and `AuthContext` refresh so admin plan changes update the client's `Billing` page, `Sidebar`, `AISettings`, `Broadcasts`, and `Team` limits immediately.
- Update frontend `planLimits` and `Billing.tsx` so all 5 plan tiers (`Free`, `Essential`, `Pro`, `Business`, `Advanced`) display accurate limits, entitlements, and complimentary status without disturbing existing Razorpay checkout flows (`Pro` and `Business`).

## Capabilities

### New Capabilities
- `client-subscription-management`: Super Admin management of client workspace subscriptions (inspecting status/entitlements/history, manual upgrades/downgrades, complimentary grants, custom period dates, audited change reasons) and real-time propagation of active subscription state to client Billing, feature gates, and usage quotas.

### Modified Capabilities
<!-- No existing specs exist under openspec/specs/. -->

## Impact

- **Backend Database & Migrations:** New `subscription_history` entity under `backend/src/Database/Table/Admin/` and idempotent migration `backend/deployment/migrations/006_subscription_management.sql`.
- **Backend API & Services:** Updates to `CompanyController`, `CompanyService`, `SubscriptionCronService`, `InstagramGateway`, `PlanLimits`, and `app.module.ts`.
- **Frontend Admin & Client UI:** Updates to `ClientManagement.tsx`, new `ManagePlanModal` component (or modal inside `ClientManagement`), `AuthContext.tsx`, `Billing.tsx`, `lib/planLimits.ts`, `AISettings.tsx`, `Broadcasts.tsx`, and `Sidebar.tsx`.
- **Authorization & Existing Flows:** Preserves `ClientAdminGuard` + `UpdatePlan` restriction blocking non-Free self-service client upgrades and leaves Razorpay `CreateRazorpayOrder` / `VerifyRazorpayPayment` untouched.
