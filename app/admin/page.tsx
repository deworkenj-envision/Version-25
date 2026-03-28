import { AdminConsole } from "@/components/AdminConsole";

export default function AdminPage() {
  return (
    <main className="container">
      <section className="pageHead">
        <div className="kicker">Admin</div>
        <h1 className="pageTitle">Operations and proofing control center.</h1>
        <p className="lead">Production can now review saved design proofs and update order stages directly from the admin console.</p>
      </section>
      <section className="section">
        <AdminConsole />
      </section>
    </main>
  );
}
