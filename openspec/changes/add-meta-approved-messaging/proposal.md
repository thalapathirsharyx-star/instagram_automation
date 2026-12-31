# Proposal

## Why

Flazly has received Meta App Review approval and renewed access for all required Instagram and Messenger permissions (including `Human Agent`, `instagram_business_manage_comments`, `instagram_manage_messages`, `instagram_basic`, `instagram_business_basic`, `instagram_business_manage_messages`, and `public_profile`). Updating the landing page and in-app connection UI to reflect Meta-approved status builds user trust during signup and Meta OAuth onboarding while avoiding trademarked terms like "Meta Verified" that could violate Meta Brand Guidelines.

## What Changes

- Update landing page trust and security copy to highlight Meta App Review approval and official Meta Graph API / Human Agent compliance (without claiming "Meta Verified" or Meta endorsement).
- Update the in-app Meta integration page (`MetaIntegration.tsx`) to display a concise Meta-approved permissions reassurance note during connection and status views.

## Capabilities

### New Capabilities
- `meta-approval-trust`: Consistent, policy-compliant UI messaging across marketing and onboarding surfaces communicating Flazly's Meta App Review approval and official OAuth/API usage.

### Modified Capabilities
<!-- None: no existing specs exist in openspec/specs/ -->

## Impact

- `frontend/src/pages/landing/TrustStrip.tsx`
- `frontend/src/pages/landing/HeroSection.tsx`
- `frontend/src/pages/landing/SecuritySection.tsx`
- `frontend/src/pages/landing/FAQSection.tsx`
- `frontend/src/pages/MetaIntegration.tsx`
