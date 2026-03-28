import { NextResponse } from "next/server";
import { getSessionUser } from "@/lib/auth";
import { attachStripeSessionToOrder, createOrder } from "@/lib/serverStore";
import { createStripeCheckoutSession } from "@/lib/stripe";

export async function POST(request: Request) {
  const user = await getSessionUser();
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const body = await request.json();
  const total = Number(body.total);
  const origin = request.headers.get("origin") || process.env.NEXT_PUBLIC_APP_URL || "http://localhost:3000";
  const order = await createOrder({
    userId: user.id,
    product: String(body.product),
    total,
    status: "Pending Payment",
    eta: String(body.eta || "5–7 business days"),
    designId: body.designId ? String(body.designId) : undefined,
    customer: user.name,
    shippingMethod: String(body.shippingMethod || "Ground"),
    paymentMethod: "Stripe Checkout",
    address: String(body.address || ""),
  });

  try {
    const session = await createStripeCheckoutSession({
      product: order.product,
      amountDollars: total,
      successUrl: `${origin}/checkout/success?session_id={CHECKOUT_SESSION_ID}`,
      cancelUrl: `${origin}/checkout/cancel?order_id=${order.id}`,
      orderId: order.id,
      customerEmail: user.email,
      userId: user.id,
    });
    await attachStripeSessionToOrder(order.id, session.id);
    return NextResponse.json({ checkoutUrl: session.url, orderId: order.id });
  } catch (error) {
    return NextResponse.json({ error: error instanceof Error ? error.message : "Stripe session creation failed." }, { status: 500 });
  }
}
