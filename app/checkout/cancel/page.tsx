export default function CheckoutCancelPage() {
  return (
    <section className="glass" style={{ padding: 24, marginTop: 24 }}>
      <div className="kicker">Checkout canceled</div>
      <h1>Your payment was not completed.</h1>
      <p className="muted">Your order remains in a pending or canceled state. You can return to checkout any time.</p>
      <a className="btn" href="/checkout">Return to checkout</a>
    </section>
  );
}
