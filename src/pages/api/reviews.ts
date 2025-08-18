import type { NextApiRequest, NextApiResponse } from 'next';
import { getServerSession } from 'next-auth/next';
import { authOptions } from '@/app/api/auth/[...nextauth]/route';
import prisma from '@/lib/prisma';

export default async function handler(req: NextApiRequest, res: NextApiResponse) {
  if (req.method !== 'POST') return res.status(405).json({ error: 'Method not allowed' });

  const session: any = await getServerSession(req, res, authOptions as any);
  let userId: number | null = (session && (session as any).user && (session as any).user.id)
    ? Number((session as any).user.id)
    : null;

  // Fallback: Eğer session.user.id yoksa, email ile kullanıcıyı DB'den bul
  if (!userId && (session as any)?.user?.email) {
    const email = String((session as any).user.email);
    const user = await prisma.app_user.findUnique({ where: { email } });
    if (user) userId = user.id;
  }

  // Additional fallback: if session is null, try to read next-auth cookie (JWT strategy)
  if (!userId) {
    const cookieHeader = req.headers.cookie || '';
    // NextAuth default cookie name for session token in JWT strategy is `next-auth.session-token` (or `__Secure-next-auth.session-token` on HTTPS)
    const m = cookieHeader.match(/(?:__Secure-)?next-auth\.session-token=([^;]+)/);
    const raw = m ? decodeURIComponent(m[1]) : null;
    // We can't decode JWT here without secret easily; rely on DB by email already above.
    // If we had a custom cookie with email, we could parse; skipping heavy decode here.
  }

  if (!userId) {
    return res.status(401).json({ error: 'Giriş gerekli' });
  }

  const { product_id, rating, title, body } = req.body || {};
  if (!product_id || !rating) return res.status(400).json({ error: 'product_id and rating required' });

  try {
  const review = await prisma.review.create({ data: {
      product_id: Number(product_id),
      user_id: userId,
      rating: Number(rating),
      title: title || null,
      body: body || null,
      is_approved: true // publish immediately as requested
    }});

    // Update product aggregates (note: will not include this review until approved)
    const agg = await prisma.review.aggregate({
      where: { product_id: Number(product_id), is_approved: true },
      _avg: { rating: true },
      _count: { rating: true }
    });

    return res.status(201).json({ success: true, review, aggregates: agg });
  } catch (err: any) {
    console.error('reviews API error', err);
    return res.status(500).json({ error: 'Sunucu hatası' });
  }
}
