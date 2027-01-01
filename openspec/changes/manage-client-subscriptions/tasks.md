# Tasks

## 1. Database Schema & Migration

- [x] 1.1 Create `backend/src/Database/Table/Admin/subscription_history.ts` extending `BaseTable` (fields: `company_id`, `changed_by_user_id`, `changed_by_email`, `source`, `previous_plan`, `new_plan`, `previous_status`, `new_status`, `is_complimentary`, `period_start`, `period_end`, `usage_reset`, `reason`) and verify TypeScript compilation with `npm run build` in `backend/`.
- [x] 1.2 Create idempotent migration `backend/deployment/migrations/006_subscription_management.sql` (`CREATE TABLE IF NOT EXISTS subscription_history` + index on `(company_id, created_on DESC)`) and document migration usage matching `005_comment_trigger_public_reply.sql`.

## 2. Backend Admin Subscription, Client Sync & Audit History

- [x] 2.1 Add `emitPlanUpdated(companyId, payload)` to `backend/src/Gateway/Instagram.gateway.ts` scoped strictly to room `company:<id>` and add unit tests in `backend/src/Gateway/Instagram.gateway.spec.ts` verifying room isolation and fail-closed checks.
- [x] 2.2 Implement `getAdminCompanySubscription(companyId)` and `updateAdminCompanySubscription(companyId, adminUser, dto)` in `CompanyService` (supporting all 5 `PLAN_LIMITS` tiers, complimentary flag, date validation, optional `monthly_ai_usage` reset, atomic `DataSource.transaction`, `subscription_history` insert, cache invalidation, `AuditEmitEvent`, and `emitPlanUpdated` broadcast) and update `GetAllForAdmin`, `UpdatePlan`, `verifyAndApplyRazorpayPayment`, and `SubscriptionCronService` to keep `subscription_history` in sync.
- [x] 2.3 Add `GET /Company/Admin/:companyId/Subscription` (`Owner`, `Support`), `PATCH /Company/Admin/:companyId/Subscription` (`Owner` only), and `GET /Company/SubscriptionSummary` (any authenticated workspace member with `company_id`) in `CompanyController`, keeping `PUT /Company/UpdatePlan` locked to `'Free'` for clients and leaving Razorpay checkout untouched.
- [x] 2.4 Add unit tests in `backend/src/Service/Admin/Billing.spec.ts` (and RBAC guard metadata checks) verifying `Owner` mutation access, `Support` `403` on mutation vs read allowed, date/reason validation, complimentary grants, history persistence, `SubscriptionSummary`, and client upgrade blocks; verify `npm run build` and targeted Jest suites pass.

## 3. Shared Plan Metadata & Client Live Sync

- [x] 3.1 Expand `frontend/src/lib/planLimits.ts` with a 5-tier `PLAN_CATALOG` (`Free`, `Essential`, `Pro`, `Business`, `Advanced` limits, pricing labels, and feature lists) mirroring `backend/src/Config/PlanLimits.ts`, and verify frontend TypeScript build (`npm run build`).
- [x] 3.2 Add `refreshSubscription()` and `plan_updated` synchronization (boot hydration, throttled focus/navigation refresh, and optional WebSocket listener) in `frontend/src/context/AuthContext.tsx` / `App.tsx`, and verify client plan state updates in place without re-login.
- [x] 3.3 Update `frontend/src/pages/Billing.tsx` (Overview, Plans, entitlements, and `Complimentary` badge) so all 5 plan tiers display accurate limits and dates while preserving existing Razorpay `Pro`/`Business` checkout and cancellation flows; verify `AISettings.tsx`, `Broadcasts.tsx`, `Team.tsx`, and `Sidebar.tsx` honor synced plans cleanly.

## 4. Super Admin Manage Plan UI

- [x] 4.1 Add typed API helpers in `frontend/src/api/admin.api.ts` for fetching/updating client subscriptions and listing plan history, and update `ClientManagement.tsx` table status/plan display + action button (`Manage plan`).
- [x] 4.2 Build the Super Admin **Manage Plan** modal/drawer matching the Super Admin design system (`surface`, `modal`, `field`, `chip`, `btn`), supporting current plan & status inspection, 5-tier selection, live limits/entitlements preview, complimentary toggle, start/expiry date controls, optional AI usage reset toggle, required change reason, subscription change history timeline, and read-only view for `Support` admins.
- [x] 4.3 Run final end-to-end verification (`backend` `npm run build` + all targeted Jest specs including `Billing.spec.ts`, `RbacGuards.spec.ts`, `Instagram.gateway.spec.ts`; `frontend` `npm run build` + `eslint` on modified files) and verify all checks pass cleanly.
