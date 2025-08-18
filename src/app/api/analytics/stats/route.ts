import { NextResponse } from "next/server";
import prisma from "@/lib/prisma";

export const dynamic = 'force-dynamic';

export async function GET() {
  try {
    const now = new Date();
    const fiveMinAgo = new Date(now.getTime() - 5 * 60 * 1000);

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

    const [onlineCountRow, totalVisitsRow] = await Promise.all([
      prisma.$queryRaw<{ count: bigint }[]>`
        SELECT COUNT(*)::bigint as count FROM visitor_session WHERE last_seen >= ${fiveMinAgo}
      `,
      prisma.$queryRaw<{ count: bigint }[]>`
        SELECT COUNT(*)::bigint as count FROM visitor_session
      `,
    ]);
    const onlineCount = Number(onlineCountRow?.[0]?.count ?? 0);
    const totalVisits = Number(totalVisitsRow?.[0]?.count ?? 0);

    return NextResponse.json({ online: onlineCount, total: totalVisits, windowMinutes: 5 });
  } catch (e) {
    console.error("analytics stats error", e);
    return NextResponse.json({ online: 0, total: 0 }, { status: 500 });
  }
}
