-- Flazly — Migration 006: Client subscription change history and admin audit trail.
--
-- RUN THIS BEFORE DEPLOYING the matching backend. DB_SYNC is false in production and
-- TypeORM enumerates every declared column on entity queries.
--
-- Additive, idempotent, non-destructive. Safe to re-run.
--
-- Usage:
--   psql "$DATABASE_URL" -f 006_subscription_management.sql

BEGIN;

CREATE TABLE IF NOT EXISTS subscription_history (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  status boolean NOT NULL DEFAULT true,
  created_by_id varchar NOT NULL DEFAULT '00000000-0000-0000-0000-000000000000',
  created_on timestamp NOT NULL DEFAULT NOW(),
  updated_by_id varchar,
  updated_on timestamp,
  company_id uuid NOT NULL REFERENCES company(id) ON DELETE CASCADE,
  changed_by_user_id varchar,
  changed_by_email varchar,
  source varchar NOT NULL DEFAULT 'admin_manual',
  previous_plan varchar,
  new_plan varchar NOT NULL,
  previous_status varchar,
  new_status varchar NOT NULL,
  is_complimentary boolean NOT NULL DEFAULT false,
  period_start timestamp,
  period_end timestamp,
  usage_reset boolean NOT NULL DEFAULT false,
  reason text
);

CREATE INDEX IF NOT EXISTS idx_subscription_history_company_id
  ON subscription_history (company_id);

CREATE INDEX IF NOT EXISTS idx_subscription_history_company_created
  ON subscription_history (company_id, created_on DESC);

COMMIT;
