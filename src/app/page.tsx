import { IconArrowUpRight } from "@tabler/icons-react";
import Link from "next/link";
import { PricingSection } from "@/components/PricingSection";
import { SdkQuickstart } from "@/components/SdkQuickstart";
import {
  DOCS_URL,
  ORCA_RELEASES_URL,
  ORCA_WEB_URL,
  ORPIA_URL,
  PLATFORM_CAPABILITIES,
  PLATFORM_SPECS,
} from "@/lib/site";

export default function HomePage() {
  return (
    <>
      <section className="hero-band">
        <div className="container hero-grid">
          <div className="hero-copy">
            <h1 className="hero-title">
              Market data infrastructure built for disciplined teams
            </h1>
            <p className="hero-lead">
              Provision scoped API keys, monitor daily usage quotas, and stream
              multi-asset market data, OHLCV history, macro series, and curated
              news through ticket-authenticated WebSockets.
            </p>
            <div className="hero-actions">
              <Link href="/console" className="btn-primary">
                Open Developer Console
              </Link>
              <a
                href={DOCS_URL}
                target="_blank"
                rel="noopener noreferrer"
                className="btn-secondary"
              >
                Read API Documentation
                <IconArrowUpRight size={16} stroke={1.7} aria-hidden="true" />
              </a>
            </div>
          </div>

          <aside className="contract-card" aria-label="API surface summary">
            <div className="contract-header">
              <h2 className="contract-title">API surface · v1</h2>
              <span className="status-pill status-neutral">OpenAPI 3.1</span>
            </div>
            <dl className="contract-list">
              {PLATFORM_SPECS.map((spec) => (
                <div key={spec.label} className="contract-row">
                  <dt>{spec.label}</dt>
                  <dd className={spec.mono ? "mono" : undefined}>{spec.value}</dd>
                </div>
              ))}
            </dl>
          </aside>
        </div>
      </section>

      <section id="platform" className="band-platform">
        <div className="container">
          <div className="section-header">
            <h2 className="section-title">
              One consistent surface from prototype to production
            </h2>
            <p className="section-desc">
              Every endpoint follows the same authentication, scoping, and
              rate-limit contract across REST calls, WebSocket streams, and
              official client libraries.
            </p>
          </div>

          <div className="platform-grid">
            <div className="capability-list">
              {PLATFORM_CAPABILITIES.map((item) => (
                <div key={item.title} className="capability-item">
                  <h3 className="capability-title">{item.title}</h3>
                  <p className="capability-body">{item.body}</p>
                </div>
              ))}
            </div>

            <SdkQuickstart />
          </div>
        </div>
      </section>

      <section id="pricing" className="band-pricing">
        <div className="container">
          <div className="section-header">
            <h2 className="section-title">
              Predictable capacity aligned with real workload limits
            </h2>
            <p className="section-desc">
              Start on the Free tier with scoped credentials and request higher
              daily request or WebSocket concurrency allocations as traffic grows.
            </p>
          </div>

          <PricingSection />
        </div>
      </section>

      <section className="band-ecosystem">
        <div className="container">
          <div className="ecosystem-banner">
            <div className="stack-sm">
              <h2
                className="section-title"
                style={{ fontSize: "clamp(1.6rem, 2.4vw, 2.1rem)" }}
              >
                Built alongside the ORCA trading suite
              </h2>
              <p className="section-desc" style={{ maxWidth: 560 }}>
                Use PIA Engine directly from your own services or explore the
                native desktop, web, and mobile clients operated by Orpia Labs.
              </p>
            </div>

            <div className="ecosystem-links">
              <a
                href={ORCA_WEB_URL}
                target="_blank"
                rel="noopener noreferrer"
                className="btn-primary"
              >
                ORCA Web
              </a>
              <a
                href={ORCA_RELEASES_URL}
                target="_blank"
                rel="noopener noreferrer"
                className="btn-secondary"
              >
                ORCA Desktop
              </a>
              <a
                href={ORPIA_URL}
                target="_blank"
                rel="noopener noreferrer"
                className="btn-secondary"
              >
                Orpia Labs
              </a>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
