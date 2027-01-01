# Spec Delta

## Purpose

Manages multi-country reference data, automatic non-blocking workspace region detection during registration, and owner-editable workspace region settings so newly created accounts reflect their actual region or fall back to `Global`.

## ADDED Requirements

### Requirement: Country and currency reference catalog seeding
The system SHALL idempotently seed a multi-region catalog of supported countries (including India, United States, United Kingdom, United Arab Emirates, Singapore, Canada, Australia, and Germany) and corresponding currencies (`INR`, `USD`, `GBP`) on startup instead of seeding only United Kingdom and Pound sterling.

#### Scenario: Startup initializes multi-country reference catalog
- **WHEN** application startup seeding runs against an empty or partial reference catalog
- **THEN** all configured countries and currencies exist without duplicating already seeded entries

#### Scenario: Existing custom reference rows are preserved
- **WHEN** startup seeding runs against a database that already contains United Kingdom (`UK`) or custom country records
- **THEN** existing records retain their primary identifiers and associations while missing catalog entries are inserted

### Requirement: Nullable workspace country fallback
Workspaces SHALL allow an unset (`NULL`) country reference whenever no country is resolved during creation or migration, and administrative tenant views SHALL display an unset country as `Global` instead of forcing `United Kingdom`.

#### Scenario: Registration completes without resolvable country
- **WHEN** a new workspace is created and neither geo headers nor client hints match a supported country
- **THEN** account creation succeeds and stores the workspace country as unset (`NULL`)

#### Scenario: Administrative client list renders unset region
- **WHEN** an administrator views the client management list for a workspace whose country is unset
- **THEN** the client region label displays `Global`

### Requirement: Silent region auto-detection during registration
During email, Google, and Facebook registration, the system SHALL silently resolve an initial workspace country using trusted request geolocation headers first and validated client timezone or country hints second, never blocking signup if detection fails or is unrecognized.

#### Scenario: Geolocation header takes precedence on signup
- **WHEN** a signup request includes a recognized country code in trusted proxy headers alongside a differing browser hint
- **THEN** the workspace is assigned the country matching the trusted geolocation header

#### Scenario: Browser timezone or locale resolves country when headers are absent
- **WHEN** a user registers directly without proxy geolocation headers and the client sends an IANA timezone such as `Asia/Kolkata` or `Asia/Calcutta`
- **THEN** the system maps the timezone to India and assigns India as the workspace country

#### Scenario: Unrecognized or invalid detection hint does not block signup
- **WHEN** a registration payload supplies an unknown timezone or unsupported country code
- **THEN** the registration request succeeds and leaves the workspace country unset (`NULL`)

### Requirement: Workspace owner region updates in Settings
Authenticated workspace owners SHALL be able to fetch the supported country list and update their workspace's country from Settings, while non-owner agents, impersonation sessions, and administrative country management routes maintain existing access controls.

#### Scenario: Owner updates workspace country in Settings
- **WHEN** an authenticated workspace owner selects a supported country in Settings and saves
- **THEN** the workspace's stored country updates, the active session reflects the new region, and Super Admin client views display the updated country

#### Scenario: Non-owner or impersonator attempts to change workspace region
- **WHEN** an agent user or an impersonating Super Admin attempts to modify the workspace country through the owner Settings endpoint
- **THEN** the system rejects the mutation with `403 Forbidden` and leaves the workspace country unchanged

#### Scenario: Administrative country management endpoints stay restricted
- **WHEN** a standard workspace user calls Super Admin country administration endpoints
- **THEN** access remains denied while the read-only supported country list endpoint serves authenticated workspace owners

### Requirement: Existing defaulted UK records cleanup migration
A versioned database migration SHALL alter workspace country storage to allow null values and clear legacy system-default `United Kingdom` assignments from workspaces so previously misclassified tenants do not continue appearing as UK-based.

#### Scenario: Migration runs on existing PostgreSQL database
- **WHEN** the versioned migration is applied to a database with non-null `United Kingdom` defaults on existing workspaces
- **THEN** the workspace country column accepts `NULL` and affected workspaces become unset (`Global`) until detected or updated by their owners
