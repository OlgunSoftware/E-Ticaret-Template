export type SellerInfo = {
  name: string;
  mersisNo?: string;
  taxOffice?: string;
  taxNo?: string;
  address: string;
  phone?: string;
  email?: string;
  website?: string;
};

// Basic seller info (override with NEXT_PUBLIC_* envs at build time if needed)
export const SELLER: SellerInfo = {
  name: process.env.NEXT_PUBLIC_SELLER_NAME || "DN Charme Ticaret A.Ş.",
  mersisNo: process.env.NEXT_PUBLIC_SELLER_MERSIS || undefined,
  taxOffice: process.env.NEXT_PUBLIC_SELLER_TAX_OFFICE || undefined,
  taxNo: process.env.NEXT_PUBLIC_SELLER_TAX_NO || undefined,
  address:
    process.env.NEXT_PUBLIC_SELLER_ADDRESS ||
    "Büyükdere Cd. No:123 Şişli/İstanbul, Türkiye",
  phone: process.env.NEXT_PUBLIC_SELLER_PHONE || "+90 212 000 00 00",
  email: process.env.NEXT_PUBLIC_SELLER_EMAIL || "destek@dncharme.com",
  website: process.env.NEXT_PUBLIC_SELLER_WEBSITE || "https://dncharme.com",
};
