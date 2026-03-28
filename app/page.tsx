import Link from "next/link";

const features = [
  "Real prompt-driven SVG artwork generation in the browser",
  "Three premium concept directions per prompt",
  "Editable brand, headline, CTA, and detail fields",
  "Instant artwork preview for cards, flyers, postcards, and banners",
  "Downloadable SVG assets ready for the next production phase",
  "Saved artwork library support carried over from V21"
];

export default function HomePage() {
  return (
    <main>
      <section className="hero">
        <div className="container heroGrid">
          <div>
            <div className="eyebrow">V22 phase 1</div>
            <h1 className="headline">Your first real artwork generator is live.</h1>
            <p className="lead">
              This phase upgrades the designer from a mock brief tool into a working concept generator that creates downloadable SVG artwork in-browser.
              Customers can choose a product format, enter a creative brief, review multiple visual directions, edit copy, and export the selected concept.
            </p>
            <div className="ctaRow" style={{ marginTop: 22 }}>
              <Link href="/designer" className="btn">Generate artwork</Link>
              <Link href="/pricing" className="btnGhost">Build a quote</Link>
              <Link href="/dashboard" className="btnGhost">Customer dashboard</Link>
            </div>
            <div className="stats">
              <div className="stat"><strong>3</strong><span className="muted">Concepts per prompt</span></div>
              <div className="stat"><strong>4</strong><span className="muted">Print formats supported</span></div>
              <div className="stat"><strong>SVG</strong><span className="muted">Export included</span></div>
            </div>
          </div>
          <div className="glass heroCard">
            <div className="kicker">What changed from V21</div>
            <h3>From mock studio to working design engine</h3>
            <div style={{ display: "grid", gap: 12, marginTop: 14 }}>
              {features.map((feature) => (<div className="card" key={feature}><p style={{ margin: 0 }}>{feature}</p></div>))}
            </div>
          </div>
        </div>
      </section>

      <section className="section">
        <div className="container grid3">
          <div className="card"><div className="kicker">Generator</div><h3>Prompt in, artwork out</h3><p>Customers now get live visual concepts instead of text-only creative direction.</p></div>
          <div className="card"><div className="kicker">Editing</div><h3>Fast copy and brand tuning</h3><p>Brand name, messaging, and CTA can be adjusted before exporting the concept.</p></div>
          <div className="card"><div className="kicker">Phase 2 ready</div><h3>Prepared for image AI and full canvas editing</h3><p>This structure can be upgraded next into external AI image generation and a richer drag-and-drop editor.</p></div>
        </div>
      </section>
    </main>
  );
}
