import { IconArrowUpRight } from "@tabler/icons-react";
import Link from "next/link";
import {
  QuotaTelemetrySvg,
  ScopedVaultSvg,
  TicketHandshakeSvg,
} from "@/components/art/PiaFeaturePlates";
import { PiaRuntimeMarks } from "@/components/art/PiaRuntimeMarks";
import { FaqSection } from "@/components/FaqSection";
import { HeroBackdrop } from "@/components/HeroBackdrop";
import { HeroStudioStage } from "@/components/HeroStudioStage";
import { PricingSection } from "@/components/PricingSection";
import { SdkQuickstart } from "@/components/SdkQuickstart";
import { Glow } from "@/components/ui/Glow";
import { LayoutLines } from "@/components/ui/LayoutLines";
import {
  DOCS_URL,
  ORCA_RELEASES_URL,
  ORCA_WEB_URL,
  ORPIA_URL,
  PIA_STATS,
  PLATFORM_CAPABILITIES,
} from "@/lib/site";

export default function HomePage() {
  return (
    <>
      <LayoutLines />

      <section className="hero-band">
        <HeroBackdrop />
        <div className="container">
          <div className="hero-centered">
            <h1 className="hero-title">
              Market data infrastructure built for production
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

      <section className="band-runtimes" aria-label="Supported runtimes and protocols">
        <div className="container">
          <p className="runtime-heading">
            Official client runtimes and open standards powering PIA Engine
          </p>
          <PiaRuntimeMarks />
        </div>
      </section>

      <section id="architecture" className="band-architecture">
        <div className="container">
          <div className="section-header-center">
            <h2 className="section-title">
              Every credential, stream, and quota stays observable
            </h2>
            <p className="section-desc">
              Designed around explicit least-privilege scopes, short-lived
              WebSocket upgrade tickets, and RFC quota headers enforced at the
              edge.
            </p>
          </div>

          <div className="feature-plates-grid">
            <article className="glass-card feature-plate-card">
              <span className="luminous-rule" aria-hidden="true" />
              <ScopedVaultSvg />
              <div>
                <h3 className="feature-plate-title">
                  {PLATFORM_CAPABILITIES[2].title}
                </h3>
                <p className="feature-plate-desc">
                  {PLATFORM_CAPABILITIES[2].body}
                </p>
              </div>
            </article>

            <article className="glass-card feature-plate-card">
              <span className="luminous-rule" aria-hidden="true" />
              <TicketHandshakeSvg />
              <div>
                <h3 className="feature-plate-title">
                  {PLATFORM_CAPABILITIES[1].title}
                </h3>
                <p className="feature-plate-desc">
                  {PLATFORM_CAPABILITIES[1].body}
                </p>
              </div>
            </article>

            <article className="glass-card feature-plate-card">
              <span className="luminous-rule" aria-hidden="true" />
              <QuotaTelemetrySvg />
              <div>
                <h3 className="feature-plate-title">
                  {PLATFORM_CAPABILITIES[0].title}
                </h3>
                <p className="feature-plate-desc">
                  {PLATFORM_CAPABILITIES[0].body}
                </p>
              </div>
            </article>
          </div>
        </div>
      </section>

      <section id="sdks" className="band-sdks">
        <div className="container">
          <div className="section-header-left">
            <h2 className="section-title">
              One typed contract across every runtime
            </h2>
            <p className="section-desc">
              Pick TypeScript, Python, or Rust and choose an endpoint preset to
              copy a verified snippet straight into your service.
            </p>
          </div>

          <SdkQuickstart />
        </div>
      </section>

      <section className="band-stats" aria-label="Platform surface specifications">
        <div className="container">
          <div className="stats-grid">
            {PIA_STATS.map((stat) => (
              <div key={stat.description} className="stat-item">
                <span className="stat-label">{stat.label}</span>
                <div className="stat-value-row">
                  <span className="stat-value tabular">{stat.value}</span>
                  {stat.suffix && (
                    <span className="stat-suffix">{stat.suffix}</span>
                  )}
                </div>
                <p className="stat-desc">{stat.description}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section id="pricing" className="band-pricing">
        <div className="container">
          <div className="section-header-center">
            <h2 className="section-title">
              Capacity aligned with real workload limits
            </h2>
            <p className="section-desc">
              Start free with scoped credentials and request higher daily
              request or WebSocket stream allocations as traffic grows.
            </p>
          </div>

          <PricingSection />
        </div>
      </section>

      <section id="faq" className="band-faq">
        <div className="container">
          <div className="section-header-center">
            <h2 className="section-title">Questions and answers</h2>
            <p className="section-desc">
              Key operational details on WebSocket tickets, API key scopes,
              hosted proxy sessions, and plan upgrades.
            </p>
          </div>

          <FaqSection />
        </div>
      </section>

      <section className="band-cta">
        <div className="container">
          <div className="cta-inner">
            <h2 className="section-title">Start building with PIA Engine</h2>
            <p className="section-desc">
              Create a free workspace to generate your first scoped key, inspect
              usage history, and connect official SDKs.
            </p>
            <div className="hero-actions">
              <Link href="/console?mode=register" className="btn-primary">
                Create free account
              </Link>
              <Link href="/console" className="btn-secondary">
                Open Developer Console
              </Link>
            </div>
            <div className="cta-eco-links">
              <a href={ORCA_WEB_URL} target="_blank" rel="noopener noreferrer">
                ORCA Web
              </a>
              <a
                href={ORCA_RELEASES_URL}
                target="_blank"
                rel="noopener noreferrer"
              >
                ORCA Desktop Releases
              </a>
              <a href={ORPIA_URL} target="_blank" rel="noopener noreferrer">
                Orpia Labs
              </a>
            </div>
          </div>
        </div>
        <Glow variant="bottom" />
      </section>
    </>
  );
}
