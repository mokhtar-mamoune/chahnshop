import { prisma } from "./db";

export async function getRates(): Promise<{ CNY: number; USD: number }> {
  const rates = await prisma.exchangeRate.findMany();
  const map: Record<string, number> = {};
  for (const r of rates) map[r.currency] = r.rate;
  return {
    CNY: map["CNY"] ?? 36,
    USD: map["USD"] ?? 40,
  };
}

export async function cnyToMru(cny: number): Promise<number> {
  const { CNY } = await getRates();
  return cny * CNY;
}

export function formatMru(n: number, lang: "fr" | "ar" = "fr"): string {
  const formatted = new Intl.NumberFormat(lang === "ar" ? "ar-MR" : "fr-MR", {
    maximumFractionDigits: 0,
  }).format(Math.round(n));
  return lang === "ar" ? `${formatted} أ.م` : `${formatted} MRU`;
}

export function formatCny(n: number): string {
  return `¥${new Intl.NumberFormat("fr-FR", { maximumFractionDigits: 2 }).format(n)}`;
}

/** Calcule le prix unitaire CNY pour une quantité donnée selon les paliers. */
export function unitPriceForQty(
  tiers: { minQty: number; maxQty: number | null; priceCny: number }[] | undefined,
  basePriceCny: number,
  qty: number
): number {
  if (!tiers || tiers.length === 0) return basePriceCny;
  const sorted = [...tiers].sort((a, b) => a.minQty - b.minQty);
  let price = basePriceCny;
  for (const tier of sorted) {
    if (qty >= tier.minQty && (tier.maxQty === null || qty <= tier.maxQty)) {
      price = tier.priceCny;
    }
  }
  return price;
}

export async function productPriceMru(
  product: { basePriceCny: number; tiers: { minQty: number; maxQty: number | null; priceCny: number }[] },
  qty: number
): Promise<number> {
  const cny = unitPriceForQty(product.tiers, product.basePriceCny, qty);
  return cnyToMru(cny);
}
