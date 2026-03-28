import { QuoteCalculator } from "@/components/QuoteCalculator";

export default function PricingPage() {
  return (
    <main className="container">
      <section className="pageHead">
        <div className="kicker">Pricing</div>
        <h1 className="pageTitle">Advanced print pricing calculator.</h1>
        <p className="lead">This V21 pricing flow supports more products, service add-ons, and a checkout handoff.</p>
      </section>
      <section className="section">
        <QuoteCalculator />
      </section>
    </main>
  );
}
