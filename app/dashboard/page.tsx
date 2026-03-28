import { DashboardShell } from "@/components/DashboardShell";

export default function DashboardPage() {
  return (
    <main className="container">
      <section className="pageHead">
        <div className="kicker">Dashboard</div>
        <h1 className="pageTitle">Customer account center.</h1>
        <p className="lead">The dashboard now includes saved designs, uploaded creative assets, richer production visibility, and export history.</p>
      </section>
      <section className="section">
        <DashboardShell />
      </section>
    </main>
  );
}
