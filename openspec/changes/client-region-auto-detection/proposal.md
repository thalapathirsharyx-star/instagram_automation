# Proposal

## Why

Every newly signed-up workspace in Flazly currently displays **United Kingdom** as its region in Super Admin's Clients view, regardless of where the business actually operates. This happens because `CommonSeederService` seeds only one country (`United Kingdom`) and `company.country_id` is non-nullable, causing email, Google, and Facebook registration flows to fall back to `country.findOne({ where: {} })` and silently tag all tenants as UK.

## What Changes

- Seed a standard catalog of countries and currencies (including India / `INR`, United States / `USD`, United Kingdom / `GBP`, and major markets) in `CommonSeederService` instead of seeding only United Kingdom and Pound sterling.
- Make `company.country_id` nullable via a versioned PostgreSQL migration and entity update so tenants with unknown location are left unset (displayed as `Global`) rather than mislabeled as United Kingdom.
- Cleanly backfill/clear false `United Kingdom` defaults on non-UK tenants (excluding explicit admin-set values where applicable, and updating existing seeded/default rows cleanly via migration).
- Auto-detect client country during registration (Email, Google, and Facebook signups across `Login.tsx` / `Signup.tsx` / `Auth.service.ts`) using trusted reverse-proxy geo headers first and browser timezone/locale hints second, resolving against seeded countries without adding required fields to signup.
- Expose authenticated client endpoints on `CompanyController` to list supported countries and allow workspace owners (`CLIENT_ADMIN`) to update their workspace country/region from `Settings.tsx`, syncing immediately to Super Admin client views.
- Preserve existing Super Admin RBAC protection on `CountryController` and `CurrencyController`.

## Capabilities

### New Capabilities
- `client-region-management`: Reference country/currency catalog seeding, automatic non-blocking country resolution on email and social signups with nullable fallback, and workspace owner region editing in Settings.

### Modified Capabilities
<!-- None: openspec/specs currently has no existing capability specs. -->

## Impact

- **Backend Database & Seeds:** `backend/src/Database/Table/Admin/company.ts`, `backend/deployment/migrations/008_company_nullable_country.sql`, `backend/src/Database/Seeds/CommonSeeder.service.ts`.
- **Backend Auth & Company APIs:** `backend/src/Controller/Auth/Login.controller.ts`, `backend/src/Model/Admin/User.model.ts`, `backend/src/Service/Auth/Auth.service.ts`, `backend/src/Controller/Admin/Company.controller.ts`, `backend/src/Service/Admin/Company.service.ts`.
- **Frontend Auth & Settings:** `frontend/src/pages/Signup.tsx`, `frontend/src/pages/Login.tsx`, `frontend/src/pages/Settings.tsx`, `frontend/src/context/AuthContext.tsx` (region state sync).
- **Super Admin Display:** Existing `ClientManagement.tsx` and `ClientSubscription.tsx` automatically show accurate country names or `Global` when unset.
