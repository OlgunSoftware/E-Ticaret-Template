import type { NextApiRequest, NextApiResponse } from 'next';
import { listActiveProducts, searchProducts, listProducts } from '@/lib/repositories';

export default async function handler(req: NextApiRequest, res: NextApiResponse) {
  try {
    const { q, page = '1', limit = '20', category } = req.query as any;
    const pageNum = parseInt(page, 10) || 1;
    const limitNum = Math.min(parseInt(limit, 10) || 20, 100);

    let data;
    if (q) {
      data = await searchProducts(q, { page: pageNum, limit: limitNum });
    } else if (category) {
      data = await listProducts({ categoryName: category as string, page: pageNum, limit: limitNum });
    } else {
      data = await listActiveProducts({ page: pageNum, limit: limitNum });
    }

    return res.status(200).json(data);
  } catch (err: any) {
    console.error('API hata:', err);
    return res.status(500).json({ error: 'Sunucu hatası.' });
  }
}
