-- Migration 004: User Compliance, Legal Consent and Marketing Preferences
-- Idempotent schema additions for SaaS compliance audit requirements 03, 04, 09, 10

ALTER TABLE "user" ADD COLUMN IF NOT EXISTS terms_accepted_at TIMESTAMP WITH TIME ZONE;
ALTER TABLE "user" ADD COLUMN IF NOT EXISTS terms_version VARCHAR(32);
ALTER TABLE "user" ADD COLUMN IF NOT EXISTS privacy_accepted_at TIMESTAMP WITH TIME ZONE;
ALTER TABLE "user" ADD COLUMN IF NOT EXISTS privacy_version VARCHAR(32);
ALTER TABLE "user" ADD COLUMN IF NOT EXISTS marketing_consent BOOLEAN DEFAULT FALSE;
ALTER TABLE "user" ADD COLUMN IF NOT EXISTS marketing_consent_at TIMESTAMP WITH TIME ZONE;
ALTER TABLE "user" ADD COLUMN IF NOT EXISTS marketing_unsubscribed_at TIMESTAMP WITH TIME ZONE;

-- Index for querying marketing consent lists efficiently without full table scan
CREATE INDEX IF NOT EXISTS idx_user_marketing_consent ON "user" (marketing_consent) WHERE marketing_consent = TRUE;
