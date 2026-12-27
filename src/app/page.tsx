import { IconArrowUpRight } from "@tabler/icons-react";
import Link from "next/link";
import { HeroStudioStage } from "@/components/HeroStudioStage";
import { PricingSection } from "@/components/PricingSection";
import { SdkQuickstart } from "@/components/SdkQuickstart";
import {
  DOCS_URL,
  ORCA_RELEASES_URL,
  ORCA_WEB_URL,
  ORPIA_URL,
  PLATFORM_CAPABILITIES,
} from "@/lib/site";

export default function HomePage() {
  return (
    <>
      <section className="hero-band">
        <div className="container">
          <div className="hero-centered">
            <h1 className="hero-title">
              Market data infrastructure,{" "}
              <span className="heading-muted">
                engineered as a precision instrument.
              </span>
            </h1>
            <p className="hero-lead">
              Provision scoped API keys, monitor daily usage quotas, and stream
              multi-asset quotes, OHLCV history, macro series, and curated news
              through ticket-authenticated WebSockets.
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
                <IconArrowUpRight size={15} stroke={1.7} aria-hidden="true" />
              </a>
            </div>
          </div>

          <HeroStudioStage />
        </div>
      </section>

      <section id="sdks" className="band-sdks">
        <div className="container">
          <div className="section-header-left">
            <h2 className="section-title">
              One typed contract across every runtime.{" "}
              <span className="heading-muted">
                Switch language or endpoint preset, then drop the verified
                snippet directly into your service.
              </span>
            </h2>
          </div>

          <SdkQuickstart />

          <div className="capability-strip">
            {PLATFORM_CAPABILITIES.map((item) => (
              <div key={item.title} className="capability-card">
                <h3 className="capability-title">{item.title}</h3>
                <p className="capability-body">{item.body}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section id="pricing" className="band-pricing">
        <div className="container">
          <div className="section-header-left">
            <h2 className="section-title">
              Capacity aligned with real workload limits.{" "}
              <span className="heading-muted">
                Start free with scoped keys and request higher allocations when
                traffic scales.
              </span>
            </h2>
          </div>

          <PricingSection />
        </div>
      </section>

      <section className="band-ecosystem">
        <div className="container">
          <div className="studio-frame ecosystem-banner">
            <div className="stack-sm">
              <h2
                className="section-title"
                style={{ fontSize: "clamp(1.45rem, 2.3vw, 1.95rem)" }}
              >
                Built alongside the ORCA trading suite.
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
