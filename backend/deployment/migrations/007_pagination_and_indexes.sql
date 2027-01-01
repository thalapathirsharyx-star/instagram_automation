-- Flazly — Migration 007: Composite and lookup indexes for server-side pagination,
-- webhook routing, billing checks, and Super Admin queries.
--
-- RUN THIS BEFORE DEPLOYING when DB_SYNC is false in production.
-- Additive, idempotent, non-destructive. Safe to re-run.
--
-- Usage:
--   psql "$DATABASE_URL" -f 007_pagination_and_indexes.sql

BEGIN;

-- Company webhook lookup & Admin pagination / sorting / analytics
CREATE INDEX IF NOT EXISTS idx_company_instagram_business_id
  ON company (instagram_business_id);

CREATE INDEX IF NOT EXISTS idx_company_created_on
  ON company (created_on);

CREATE INDEX IF NOT EXISTS idx_company_plan
  ON company (plan);

-- Leads: Inbox feed, qualified leads pagination, monthly contact quota, broadcast filters & follow-up cron
CREATE INDEX IF NOT EXISTS idx_instagram_lead_company_last_msg
  ON instagram_lead (company_id, last_message_time);

CREATE INDEX IF NOT EXISTS idx_instagram_lead_company_qualified_last_msg
  ON instagram_lead (company_id, is_qualified, last_message_time);

CREATE INDEX IF NOT EXISTS idx_instagram_lead_company_created
  ON instagram_lead (company_id, created_on);

CREATE INDEX IF NOT EXISTS idx_instagram_lead_company_status_qualified
  ON instagram_lead (company_id, lead_status, is_qualified);

CREATE INDEX IF NOT EXISTS idx_instagram_lead_followup
  ON instagram_lead (lead_status, follow_up_sent);

-- Messages: Thread pagination & 24-hour Meta messaging window lookup
CREATE INDEX IF NOT EXISTS idx_instagram_message_company_lead_created
  ON instagram_message (company_id, lead_id, created_on);

CREATE INDEX IF NOT EXISTS idx_instagram_message_lead_dir_created
  ON instagram_message (lead_id, direction, created_on);

-- Comment triggers: Paginated trigger list & webhook active-rule lookup
CREATE INDEX IF NOT EXISTS idx_comment_trigger_company_created
  ON comment_trigger (company_id, created_on);

DROP INDEX IF EXISTS idx_comment_trigger_company_active;
CREATE INDEX IF NOT EXISTS idx_comment_trigger_company_active_created
  ON comment_trigger (company_id, is_active, created_on);

-- Knowledge base: Paginated asset grid & category filter counts
CREATE INDEX IF NOT EXISTS idx_knowledge_base_company_created
  ON knowledge_base (company_id, created_on);

CREATE INDEX IF NOT EXISTS idx_knowledge_base_company_category
  ON knowledge_base (company_id, category);

-- Broadcasts: Paginated campaigns list
CREATE INDEX IF NOT EXISTS idx_broadcast_company_created
  ON broadcast (company_id, created_on);

-- Product catalog: Paginated products & SKU stock updates
CREATE INDEX IF NOT EXISTS idx_product_company_created
  ON product (company_id, created_on);

CREATE INDEX IF NOT EXISTS idx_product_company_sku
  ON product (company_id, sku);

-- Billing & Subscriptions: Invoice history, Razorpay idempotency & cron expiration check
CREATE INDEX IF NOT EXISTS idx_invoice_company_created
  ON invoice (company_id, created_on);

CREATE INDEX IF NOT EXISTS idx_payment_tx_provider_tx_id
  ON payment_transaction (provider_transaction_id);

CREATE INDEX IF NOT EXISTS idx_subscription_status_period_end
  ON subscription (subscription_status, current_period_end);

CREATE INDEX IF NOT EXISTS idx_subscription_provider_sub_id
  ON subscription (payment_provider_subscription_id);

-- Team members & Error logs: Paginated lists & log retention purge
CREATE INDEX IF NOT EXISTS idx_user_company_created
  ON "user" (company_id, created_on);

CREATE INDEX IF NOT EXISTS idx_error_log_user_created
  ON error_log (created_by_id, created_on);

CREATE INDEX IF NOT EXISTS idx_error_log_created_on
  ON error_log (created_on);

COMMIT;
