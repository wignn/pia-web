import Link from "next/link";
import {
  DOCS_URL,
  ORCA_RELEASES_URL,
  ORCA_WEB_URL,
  ORG_NAME,
  ORPIA_URL,
  PIA_SDK_REPO_URL,
  PRODUCT_FULL_NAME,
  PRODUCT_NAME,
  SITE_DOMAIN,
  SUPPORT_EMAIL,
} from "@/lib/site";

export function SiteFooter() {
  return (
    <footer className="site-footer">
      <div className="container">
        <div className="footer-grid">
          <div className="footer-brand">
            <div className="brand-link">
              <img
                src="/brand/orpia-labs-mark-transparent-dark.svg"
                alt=""
                width={24}
                height={24}
                className="brand-mark theme-light-only"
              />
              <img
                src="/brand/orpia-labs-mark-transparent-light.svg"
                alt=""
                width={24}
                height={24}
                className="brand-mark theme-dark-only"
              />
              <span className="brand-product">{PRODUCT_NAME}</span>
            </div>
            <p className="footer-desc">
              {PRODUCT_FULL_NAME} by {ORG_NAME}. API access, quota telemetry, and
              credential governance at {SITE_DOMAIN}.
            </p>
            <p className="footer-desc">
              Support:{" "}
              <a href={`mailto:${SUPPORT_EMAIL}`} className="inline-link">
                {SUPPORT_EMAIL}
              </a>
            </p>
          </div>

          <div>
            <h2 className="footer-heading">Platform</h2>
            <ul className="footer-list">
              <li>
                <Link href="/console">Developer Console</Link>
              </li>
              <li>
                <Link href="/#pricing">Plans and quotas</Link>
              </li>
              <li>
                <Link href="/#sdks">Official SDKs</Link>
              </li>
              <li>
                <a href={DOCS_URL} target="_blank" rel="noopener noreferrer">
                  API Docs
                </a>
              </li>
              <li>
                <a
                  href={`${DOCS_URL}/openapi.json`}
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  OpenAPI 3.1
                </a>
              </li>
            </ul>
          </div>

          <div>
            <h2 className="footer-heading">Orpia Labs</h2>
            <ul className="footer-list">
              <li>
                <a href={ORPIA_URL} target="_blank" rel="noopener noreferrer">
                  Orpia Labs
                </a>
              </li>
              <li>
                <a href={ORCA_WEB_URL} target="_blank" rel="noopener noreferrer">
                  ORCA Web
                </a>
              </li>
              <li>
                <a
                  href={ORCA_RELEASES_URL}
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  ORCA Desktop Releases
                </a>
              </li>
              <li>
                <a
                  href={PIA_SDK_REPO_URL}
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  SDK Repository
                </a>
              </li>
              <li>
                <a
                  href={`${ORPIA_URL}/privacy`}
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  Privacy Policy
                </a>
              </li>
              <li>
                <a
                  href={`${ORPIA_URL}/terms`}
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  Terms of Use
                </a>
              </li>
              <li>
                <a
                  href={`${ORPIA_URL}/cookies`}
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  Cookies
                </a>
              </li>
            </ul>
          </div>
        </div>

        <div className="footer-bottom">
          <span>
            {ORG_NAME}. Built for transparent market-data infrastructure.
          </span>
          <span className="mono">{SITE_DOMAIN}</span>
        </div>
      </div>
    </footer>
  );
}
