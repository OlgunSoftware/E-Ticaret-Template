import { NextResponse } from "next/server";
import prisma from "@/lib/prisma";

export const dynamic = 'force-dynamic';

export async function GET() {
  const fiveMinAgo = new Date(Date.now() - 5 * 60 * 1000);
  try {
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
    const rows = await prisma.$queryRawUnsafe<{ session_id: string; last_seen: Date }[]>(
      `SELECT session_id, last_seen FROM visitor_session ORDER BY last_seen DESC LIMIT 10`
    );
    const online = await prisma.$queryRawUnsafe<{ count: bigint }[]>(
      `SELECT COUNT(*)::bigint as count FROM visitor_session WHERE last_seen >= $1`, fiveMinAgo
    );
    return NextResponse.json({ ok: true, recent: rows, online: Number(online?.[0]?.count ?? 0) });
  } catch (e) {
    console.error("analytics debug error", e);
    return NextResponse.json({ ok: false }, { status: 500 });
  }
}
