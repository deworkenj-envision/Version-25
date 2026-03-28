import { NextResponse } from "next/server";
import { cancelOrderByStripeSession, markOrderPaidByStripeSession } from "@/lib/serverStore";
import { verifyStripeWebhookSignature } from "@/lib/stripe";

export async function POST(request: Request) {
  const rawBody = await request.text();
  try {
    verifyStripeWebhookSignature(rawBody, request.headers.get("stripe-signature"));
    const event = JSON.parse(rawBody) as { type: string; data?: { object?: Record<string, unknown> } };
    const object = event.data?.object || {};
    if (event.type === "checkout.session.completed") {
      await markOrderPaidByStripeSession(String(object.id || ""), object.payment_intent ? String(object.payment_intent) : undefined);
    }
    if (event.type === "checkout.session.expired") {
      await cancelOrderByStripeSession(String(object.id || ""));
    }
    return NextResponse.json({ received: true });
  } catch (error) {
    return NextResponse.json({ error: error instanceof Error ? error.message : "Webhook error" }, { status: 400 });
  }
}
