-- CreateTable: visitor_session for tracking online visitors
CREATE TABLE IF NOT EXISTS "visitor_session" (
  "id" text PRIMARY KEY DEFAULT gen_random_uuid(),
  "session_id" text NOT NULL UNIQUE,
  "user_id" integer NULL REFERENCES "app_user"("id") ON DELETE SET NULL,
  "user_agent" text NULL,
  "first_seen" timestamptz(6) NOT NULL DEFAULT now(),
  "last_seen" timestamptz(6) NOT NULL DEFAULT now()
);

-- Index for fast online queries
CREATE INDEX IF NOT EXISTS "visitor_session_last_seen_idx" ON "visitor_session" ("last_seen");
