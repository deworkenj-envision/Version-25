const products = [
  { name: "Luxury Business Cards", desc: "Soft-touch, matte, foil-ready cards for premium brands.", from: "$48" },
  { name: "Marketing Flyers", desc: "Fast-turn promotional flyers with gloss and matte options.", from: "$74" },
  { name: "Direct Mail Postcards", desc: "Bold postcard campaigns with upgraded stock and coating.", from: "$92" },
  { name: "Large Format Banners", desc: "Trade show and event banners built for durability and impact.", from: "$89" },
  { name: "Custom Stickers", desc: "Short-run branded stickers for packaging, coffee shops, and merch.", from: "$62" },
  { name: "Premium Booklets", desc: "High-end booklet printing for menus, catalogs, and presentations.", from: "$168" }
];

export default function ProductsPage() {
  const icons = ["✦", "◩", "◉", "▣", "⬢", "▤"];
  return (
    <main className="container">
      <section className="pageHead">
        <div className="kicker">Products</div>
        <h1 className="pageTitle">Print products built for conversion.</h1>
        <p className="lead">V21 expands the storefront with more SKUs and a more premium catalog story.</p>
      </section>
      <section className="section">
        <div className="productGrid">
          {products.map((product, i) => (
            <div className="card" key={product.name}>
              <div className="productVisual">{icons[i]}</div>
              <div style={{ marginTop: 16 }}>
                <div className="productMeta"><h3>{product.name}</h3><strong>{product.from}</strong></div>
                <p>{product.desc}</p>
              </div>
            </div>
          ))}
        </div>
      </section>
    </main>
  );
}
