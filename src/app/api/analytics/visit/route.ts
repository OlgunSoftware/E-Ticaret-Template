import { NextResponse } from "next/server";
import prisma from "@/lib/prisma";

export const dynamic = 'force-dynamic';

export async function POST(req: Request) {
  try {
  const userId = null as number | null; // not needed for basic analytics
    const ua = req.headers.get("user-agent") || undefined;
    const body = await req.json().catch(() => ({}));
    const sessionId: string | undefined = body?.sessionId;
    if (!sessionId) {
      return NextResponse.json({ ok: false, error: "missing sessionId" }, { status: 400 });
    }

    // Ensure table exists (idempotent)
    await prisma.$executeRawUnsafe(
      `CREATE TABLE IF NOT EXISTS visitor_session (
        id bigserial PRIMARY KEY,
        session_id text NOT NULL UNIQUE,
        user_id integer NULL REFERENCES app_user(id) ON DELETE SET NULL,
        user_agent text NULL,
        first_seen timestamptz NOT NULL DEFAULT now(),
        last_seen timestamptz NOT NULL DEFAULT now()
      )`
    );
    await prisma.$executeRawUnsafe(
      `CREATE INDEX IF NOT EXISTS visitor_session_last_seen_idx ON visitor_session(last_seen)`
    );

    // Determine id column type and ensure we provide a value if default is missing
    const idCol: Array<{ data_type: string | null; column_default: string | null }> = await prisma.$queryRawUnsafe(
      `SELECT data_type, column_default FROM information_schema.columns WHERE table_schema = 'public' AND table_name = 'visitor_session' AND column_name = 'id'`
    );
    let idExpr = 'DEFAULT';
    if (idCol && idCol[0] && idCol[0].data_type) {
      const t = idCol[0].data_type.toLowerCase();
      if (t.includes('integer') || t.includes('bigint')) {
        idExpr = "nextval(pg_get_serial_sequence('visitor_session','id'))";
      } else if (t.includes('uuid')) {
        idExpr = 'gen_random_uuid()';
      } else if (t.includes('character') || t.includes('text')) {
        idExpr = "md5(random()::text)";
      }
    }

    // Upsert visitor session
    const result = await prisma.$executeRawUnsafe(
      `INSERT INTO visitor_session (id, session_id, user_id, user_agent, first_seen, last_seen)
       VALUES (${idExpr}, $1, $2, $3, NOW(), NOW())
  ON CONFLICT (session_id)
  DO UPDATE SET last_seen = EXCLUDED.last_seen, user_id = COALESCE(visitor_session.user_id, EXCLUDED.user_id)`,
      sessionId,
      userId,
      ua
    );

  return NextResponse.json({ ok: true, rows: typeof result === 'number' ? result : undefined });
  } catch (e) {
    console.error("visit heartbeat error", e);
    return NextResponse.json({ ok: false }, { status: 500 });
  }
}
