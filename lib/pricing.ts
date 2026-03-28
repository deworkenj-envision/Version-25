export type ProductType = "business-cards" | "flyers" | "postcards" | "banners" | "stickers" | "booklets";

export interface QuoteInput {
  product: ProductType;
  quantity: number;
  turnaround: "standard" | "rush";
  coating: "none" | "matte" | "gloss" | "soft-touch";
  size: "standard" | "large";
  designService?: boolean;
  shippingSpeed?: "ground" | "express";
}

const baseRates: Record<ProductType, number> = {
  "business-cards": 0.12,
  flyers: 0.24,
  postcards: 0.28,
  banners: 24,
  stickers: 0.18,
  booklets: 1.9
};

const coatingMultiplier = { none: 1, matte: 1.08, gloss: 1.12, "soft-touch": 1.22 } as const;
const sizeMultiplier = { standard: 1, large: 1.35 } as const;
const turnaroundMultiplier = { standard: 1, rush: 1.25 } as const;
const shippingRates = { ground: 14.95, express: 34.95 } as const;

export function calculateQuote(input: QuoteInput) {
  const base = baseRates[input.product] * input.quantity;
  const materials = base * coatingMultiplier[input.coating] * sizeMultiplier[input.size] * turnaroundMultiplier[input.turnaround];
  const setup = input.product === "banners" ? 18 : input.product === "booklets" ? 24 : 8;
  const design = input.designService ? Math.max(29, materials * 0.08) : 0;
  const shippingBase = shippingRates[input.shippingSpeed ?? "ground"];
  const shipping = materials > 300 ? Math.max(0, shippingBase - 14.95) : shippingBase;
  const subtotal = materials + setup + design;
  const tax = subtotal * 0.0825;
  const total = subtotal + shipping + tax;
  return { subtotal: round(subtotal), setup: round(setup), design: round(design), shipping: round(shipping), tax: round(tax), total: round(total) };
}

function round(value: number) { return Math.round(value * 100) / 100; }
