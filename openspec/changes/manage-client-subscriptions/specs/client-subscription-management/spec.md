# Spec Delta

## Purpose

Enables authorized Super Admins to inspect, configure, comp, and audit client workspace subscriptions from Client Management while ensuring subscription changes take effect immediately across client billing views, feature permissions, and usage limits without compromising payment verification controls.

## ADDED Requirements

### Requirement: Super Admin subscription inspection and history viewing
Authorized Super Admins (`Owner` and `Support` sub-roles) SHALL be able to view a client's current subscription plan, subscription status (`active`, `expired`, `cancelled`, or inactive/none), period start and expiry dates, complimentary status, current monthly AI usage, applicable plan limits and feature entitlements across all 5 plans (`Free`, `Essential`, `Pro`, `Business`, `Advanced`), and chronological subscription change history.

#### Scenario: Viewing active and legacy client subscriptions
- **WHEN** an `Owner` or `Support` Super Admin opens **Manage Plan** for a client from the Clients table
- **THEN** the system displays the client's current plan, subscription status, billing/complimentary indicator, start and expiry dates (if set), monthly AI usage, full limit/feature breakdown for the selected tier, and past subscription change history entries

#### Scenario: Non-admin or unauthenticated caller requests subscription admin details
- **WHEN** a `CLIENT_ADMIN`, `AGENT`, or unauthenticated user requests a client's admin subscription detail or history
- **THEN** the system rejects the request with `401` or `403`

### Requirement: Restricted manual and complimentary plan assignment
Only Super Admins with the `Owner` sub-role SHALL be allowed to modify a client's subscription plan, assign a complimentary subscription, configure start and expiry dates, or optionally reset monthly AI usage. Every change SHALL require a non-empty reason and support all 5 tiers (`Free`, `Essential`, `Pro`, `Business`, `Advanced`).

#### Scenario: Owner upgrades a client to a paid or complimentary tier
- **WHEN** an `Owner` Super Admin submits a valid target plan, start date, expiry date, complimentary toggle, and non-empty reason for a client workspace
- **THEN** the system atomically updates the workspace plan and expiry, upserts the subscription record, appends an immutable subscription change history record with admin identity, previous/new plan and status, period dates, complimentary flag, and reason, and emits an audit event

#### Scenario: Complimentary plan assigned without expiry date
- **WHEN** an `Owner` Super Admin marks a paid tier as complimentary with no expiry date (`null`)
- **THEN** the subscription remains active without automatic expiration and is surfaced as complimentary rather than paid checkout revenue

#### Scenario: Validation rejects invalid dates or empty reason
- **WHEN** an `Owner` submits a change with a blank reason, an unsupported plan identifier, or an expiry date on or before the start date
- **THEN** the system rejects the update with `400` validation feedback and leaves the subscription unchanged

#### Scenario: Support sub-role attempts to mutate subscription
- **WHEN** a Super Admin with the `Support` sub-role attempts to submit a subscription change
- **THEN** the system denies the mutation with `403` (`Forbidden`) while allowing read-only viewing of the current plan and history

### Requirement: Immediate propagation to client billing, permissions, and limits
Any subscription modification performed by a Super Admin SHALL immediately govern backend enforcement (`aiMessagesLimit`, `activeContactsLimit`, `teamUsersLimit`, `maxAutomationsLimit`, `hasBroadcasts`, `hasFullAi`, `hasBranding`) and SHALL synchronize to active client sessions and client page loads/reloads so the Billing page, navigation lock badges, and feature gates reflect the new tier without requiring logout/login.

#### Scenario: Logged-in client sees admin upgrade without logging out
- **WHEN** an `Owner` Super Admin changes a client's plan while a client user is actively logged in or reloads the app
- **THEN** the client receives live subscription synchronization and sees updated tier limits, Billing overview/entitlements (across all 5 tiers), complimentary status (when applicable), sidebar locks, AI Persona/Broadcast access, and team seat limits immediately

### Requirement: Preservation of payment verification and Razorpay checkout flows
Client-initiated plan changes SHALL remain strictly protected so client accounts cannot bypass payment verification or upgrade themselves without completed checkout, and existing Razorpay order creation, signature/payment verification, invoice creation, and automatic expiration cron behavior SHALL continue working and also record subscription history entries on verified checkout upgrades and expirations.

#### Scenario: Client attempts self-service upgrade without payment
- **WHEN** a `CLIENT_ADMIN` calls the client self-service plan endpoint with any tier other than `'Free'`
- **THEN** the system rejects the request with `403` (`Forbidden`)

#### Scenario: Client completes Razorpay checkout after prior admin adjustment
- **WHEN** a client completes a valid Razorpay `Pro` or `Business` payment
- **THEN** invoice, payment transaction, and paid `subscription` records are updated atomically as before, and a corresponding non-complimentary entry appears in subscription history
