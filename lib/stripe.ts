import crypto from "node:crypto";

const STRIPE_SECRET_KEY = process.env.STRIPE_SECRET_KEY || "";
const STRIPE_WEBHOOK_SECRET = process.env.STRIPE_WEBHOOK_SECRET || "";

export const isStripeConfigured = () => Boolean(STRIPE_SECRET_KEY && STRIPE_WEBHOOK_SECRET);

function authHeaders() {
  return {
    Authorization: `Bearer ${STRIPE_SECRET_KEY}`,
    "Content-Type": "application/x-www-form-urlencoded",
  };
}

function encodeForm(data: Record<string, string | number | undefined>) {
  const params = new URLSearchParams();
  for (const [key, value] of Object.entries(data)) {
    if (value !== undefined) params.append(key, String(value));
  }
  return params.toString();
}

export async function createStripeCheckoutSession(input: {
  product: string;
  amountDollars: number;
  successUrl: string;
  cancelUrl: string;
  orderId: string;
  customerEmail: string;
  userId: string;
}) {
  if (!STRIPE_SECRET_KEY) throw new Error("Stripe is not configured. Add STRIPE_SECRET_KEY.");
  const form = encodeForm({
    mode: "payment",
    success_url: input.successUrl,
    cancel_url: input.cancelUrl,
    customer_email: input.customerEmail,
    "line_items[0][quantity]": 1,
    "line_items[0][price_data][currency]": "usd",
    "line_items[0][price_data][unit_amount]": Math.round(input.amountDollars * 100),
    "line_items[0][price_data][product_data][name]": input.product,
    "metadata[orderId]": input.orderId,
    "metadata[userId]": input.userId,
  });
  const response = await fetch("https://api.stripe.com/v1/checkout/sessions", { method: "POST", headers: authHeaders(), body: form, cache: "no-store" });
  const body = await response.text();
  if (!response.ok) throw new Error(`Stripe checkout creation failed (${response.status}): ${body}`);
  return JSON.parse(body) as { id: string; url: string };
}

function secureCompare(a: string, b: string) {
  const aBuf = Buffer.from(a);
  const bBuf = Buffer.from(b);
  if (aBuf.length !== bBuf.length) return false;
  return crypto.timingSafeEqual(aBuf, bBuf);
}

export function verifyStripeWebhookSignature(rawBody: string, signatureHeader: string | null) {
  if (!STRIPE_WEBHOOK_SECRET) throw new Error("Missing STRIPE_WEBHOOK_SECRET.");
  if (!signatureHeader) throw new Error("Missing Stripe-Signature header.");
  const pieces = Object.fromEntries(signatureHeader.split(",").map((chunk) => {
    const [k, v] = chunk.split("=");
    return [k, v];
  }));
  const timestamp = pieces.t;
  const signature = pieces.v1;
  if (!timestamp || !signature) throw new Error("Malformed Stripe-Signature header.");
  const signedPayload = `${timestamp}.${rawBody}`;
  const expected = crypto.createHmac("sha256", STRIPE_WEBHOOK_SECRET).update(signedPayload, "utf8").digest("hex");
  if (!secureCompare(expected, signature)) throw new Error("Invalid Stripe webhook signature.");
  const age = Math.floor(Date.now() / 1000) - Number(timestamp);
  if (!Number.isFinite(age) || age > 300) throw new Error("Stripe webhook timestamp too old.");
}
