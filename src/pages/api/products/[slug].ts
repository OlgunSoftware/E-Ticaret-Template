
import type { NextApiRequest, NextApiResponse } from 'next';
import { getProductBySlug } from '@/lib/repositories';

export default async function handler(req: NextApiRequest, res: NextApiResponse) {
  const { slug } = req.query;
  if (!slug) {
    return res.status(400).json({ error: 'Slug parametresi gerekli.' });
  }
  try {
  const product = await getProductBySlug(Array.isArray(slug) ? slug[0] : slug);
    if (!product) {
      return res.status(404).json({ error: 'Ürün bulunamadı.' });
    }
    return res.status(200).json(product);
  } catch (err) {
    console.error('API hata:', err);
    return res.status(500).json({ error: 'Sunucu hatası.' });
  }
}
