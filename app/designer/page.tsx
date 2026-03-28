import { DesignerStudio } from "@/components/DesignerStudio";

export default function DesignerPage() {
  return (
    <main className="container">
      <section className="pageHead">
        <div className="kicker">Designer</div>
        <h1 className="pageTitle">Generate, edit, upload, and export production-ready concepts.</h1>
        <p className="lead">This complete build adds uploaded assets, interactive canvas positioning, PNG export, print-to-PDF workflow, and a saved design library.</p>
      </section>
      <section className="section">
        <DesignerStudio />
      </section>
    </main>
  );
}
