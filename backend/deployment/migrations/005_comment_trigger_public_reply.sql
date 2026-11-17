-- Flazly — Comment triggers can also post a short public reply under the comment.
--
-- RUN THIS BEFORE DEPLOYING the matching backend. DB_SYNC is false in production and
-- TypeORM lists every declared column in its SELECTs, so without this column every read
-- of comment_trigger fails (the Automation page and the comment webhook both break).
--
-- Additive, idempotent, non-destructive. Existing triggers get NULL, which means
-- "DM only" — the behaviour they already had. Safe to re-run.
--
-- Usage:
--   psql "$DATABASE_URL" -f 005_comment_trigger_public_reply.sql

BEGIN;

ALTER TABLE comment_trigger ADD COLUMN IF NOT EXISTS public_reply_message text NULL;

COMMIT;
