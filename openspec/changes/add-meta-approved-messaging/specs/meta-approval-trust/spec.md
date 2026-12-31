# Spec Delta

## Purpose

Communicates Flazly's Meta App Review approval and official Instagram API usage across landing and onboarding pages without violating Meta Brand Guidelines.

## ADDED Requirements

### Requirement: Policy-compliant Meta approval terminology
All public and in-app UI copy describing Meta permissions SHALL refer to Flazly as Meta-approved or built on the official Meta Graph API and Instagram Messaging API, and SHALL NOT use the phrase "Meta Verified" or imply Meta sponsorship or certification.

#### Scenario: Landing and onboarding copy avoids Meta Verified
- **WHEN** a user views the landing page or Instagram connection page
- **THEN** the UI displays Meta-approved and official API messaging without using "Meta Verified"

### Requirement: Landing page Meta approval visibility
The landing page SHALL surface Flazly's Meta App Review approval across the hero micro-badges, trust strip, security section, and FAQ answer on account safety.

#### Scenario: Trust strip and hero highlight Meta-approved status
- **WHEN** a visitor loads the landing page
- **THEN** the hero micro-badges and trust strip indicate Meta-approved OAuth and Graph API integration

#### Scenario: Security section and FAQ explain approved capabilities
- **WHEN** a visitor reads the security section or the account-ban FAQ item
- **THEN** the copy states that Flazly passed Meta App Review for Instagram Messaging, Comment Management, and Human Agent replies

### Requirement: In-app Meta connection reassurance
The Meta integration page SHALL display a concise Meta-approved permissions reassurance note on the Meta account connection card.

#### Scenario: Disconnected account view shows OAuth reassurance
- **WHEN** an authenticated user views the Meta integration page before connecting an account
- **THEN** the connection card displays a note stating that Flazly is a Meta-approved app using official OAuth without storing passwords
