import { Price } from "@/types";

const CURRENCY_REGEX = /^[A-Z]{3}$/;

// 149.50 gibi iki ondalık gösterimi zorunlu kılar (Intl minimumFractionDigits ekledik)
export const formatPrice = ({ value, currency }: Price) => {
  let code = (currency || "").toUpperCase();
  if (!CURRENCY_REGEX.test(code)) code = "TRY";
  const num = typeof value === 'number' && !Number.isNaN(value) ? value : 0;
  try {
    return new Intl.NumberFormat("tr-TR", {
      style: "currency",
      currency: code,
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    }).format(num);
  } catch {
    return `${num.toFixed(2)} ${code}`;
  }
};

// Form input (string / number) -> number (2 ondalığa yuvarla)
export function parsePriceInput(input: string | number): number {
  if (typeof input === 'number') return round2(input);
  if (!input) return 0;
  // virgülü noktaya çevir, sadece rakam . ve - kalsın
  const cleaned = input.replace(/,/g, '.').replace(/[^0-9.\-]/g, '');
  const val = parseFloat(cleaned);
  return Number.isFinite(val) ? round2(val) : 0;
}

export function round2(v: number): number {
  return Math.round((v + Number.EPSILON) * 100) / 100;
}

// Kullanım örneği: const priceValue = parsePriceInput(formData.price)
