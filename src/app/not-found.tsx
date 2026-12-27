import Link from "next/link";

export default function NotFound() {
  return (
    <div className="container centered-page">
      <div className="glass-card centered-card">
        <span className="luminous-rule" aria-hidden="true" />
        <p className="eyebrow">404</p>
        <h1 className="panel-title" style={{ fontSize: 32 }}>
          Page not found
        </h1>
        <p className="panel-desc" style={{ fontSize: 15 }}>
          The requested page does not exist on PIA Market Data Platform. Return
          to the overview or open the Developer Console.
        </p>
        <div style={{ display: "flex", gap: 10, flexWrap: "wrap", paddingTop: 8 }}>
          <Link href="/" className="btn-primary">
            Back to overview
          </Link>
          <Link href="/console" className="btn-secondary">
            Open Console
          </Link>
        </div>
      </div>
    </div>
  );
}
