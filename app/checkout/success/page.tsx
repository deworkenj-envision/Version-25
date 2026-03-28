export default function CheckoutSuccessPage() {
  return (
    <section className="glass" style={{ padding: 24, marginTop: 24 }}>
      <div className="kicker">Payment received</div>
      <h1>Thanks — your Stripe checkout completed.</h1>
      <p className="muted">Your order has been recorded and the webhook will mark it paid in your dashboard and admin console.</p>
      <a className="btn" href="/dashboard">Open dashboard</a>
    </section>
  );
}
