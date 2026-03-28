import { CheckoutExperience } from "@/components/CheckoutExperience";

export default function CheckoutPage() {
  return (
    <main className="container">
      <section className="pageHead">
        <div className="kicker">Checkout</div>
        <h1 className="pageTitle">Payment and shipping flow.</h1>
        <p className="lead">A polished checkout prototype that prepares the project for live Stripe wiring in a later production pass.</p>
      </section>
      <section className="section">
        <CheckoutExperience />
      </section>
    </main>
  );
}
