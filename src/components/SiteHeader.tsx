"use client";

import * as Dialog from "@radix-ui/react-dialog";
import { IconArrowUpRight, IconMenu2, IconX } from "@tabler/icons-react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { DOCS_URL, ORG_NAME, PRODUCT_NAME } from "@/lib/site";
import { ThemeToggle } from "./ThemeToggle";

const NAV_ITEMS = [
  { label: "Architecture", href: "/#architecture", external: false },
  { label: "SDKs", href: "/#sdks", external: false },
  { label: "Pricing", href: "/#pricing", external: false },
  { label: "FAQ", href: "/#faq", external: false },
  { label: "Docs", href: DOCS_URL, external: true },
];

export function SiteHeader() {
  const pathname = usePathname();
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 12);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  const solid = scrolled || pathname !== "/";

  return (
    <header className="site-header" data-solid={solid ? "true" : "false"}>
      <div className="container site-header-inner">
        <div className="header-left">
        <Link
          href="/"
          className="brand-link"
          aria-label={`${PRODUCT_NAME} by ${ORG_NAME} home`}
        >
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
          <span className="brand-org">by {ORG_NAME}</span>
        </Link>

          <nav className="desktop-nav" aria-label="Primary">
            {NAV_ITEMS.map((item) =>
              item.external ? (
                <a
                  key={item.href}
                  href={item.href}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="nav-link"
                >
                  {item.label}
                  <IconArrowUpRight size={13} stroke={1.7} aria-hidden="true" />
                </a>
              ) : (
                <Link key={item.href} href={item.href} className="nav-link">
                  {item.label}
                </Link>
              ),
            )}
          </nav>
        </div>

        <div className="header-right">
          <div className="header-actions">
            <ThemeToggle />
            <Link
              href="/console?mode=register"
              className="btn-primary btn-header"
            >
              Sign up
            </Link>
            <Link
              href="/console"
              className="btn-secondary btn-header"
              aria-current={pathname === "/console" ? "page" : undefined}
            >
              Console
            </Link>

            <Dialog.Root open={drawerOpen} onOpenChange={setDrawerOpen}>
              <Dialog.Trigger asChild>
                <button
                  type="button"
                  className="mobile-menu-btn"
                  aria-label="Open navigation menu"
                >
                  <IconMenu2 size={18} stroke={1.8} aria-hidden="true" />
                </button>
              </Dialog.Trigger>
              <Dialog.Portal>
                <Dialog.Overlay className="dialog-overlay" />
                <Dialog.Content
                  className="drawer-content"
                  aria-describedby={undefined}
                >
                  <div className="dialog-head">
                    <Dialog.Title className="dialog-title">
                      {PRODUCT_NAME}
                    </Dialog.Title>
                    <Dialog.Close asChild>
                      <button
                        type="button"
                        className="dialog-close"
                        aria-label="Close navigation menu"
                      >
                        <IconX size={16} stroke={1.8} aria-hidden="true" />
                      </button>
                    </Dialog.Close>
                  </div>

                  <nav className="drawer-nav" aria-label="Mobile">
                    {NAV_ITEMS.map((item) =>
                      item.external ? (
                        <a
                          key={item.href}
                          href={item.href}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="drawer-link"
                          onClick={() => setDrawerOpen(false)}
                        >
                          <span>{item.label}</span>
                          <IconArrowUpRight
                            size={15}
                            stroke={1.7}
                            aria-hidden="true"
                          />
                        </a>
                      ) : (
                        <Link
                          key={item.href}
                          href={item.href}
                          className="drawer-link"
                          onClick={() => setDrawerOpen(false)}
                        >
                          {item.label}
                        </Link>
                      ),
                    )}
                  </nav>

                  <div className="stack-sm">
                    <Link
                      href="/console?mode=register"
                      className="btn-primary"
                      onClick={() => setDrawerOpen(false)}
                    >
                      Create free account
                    </Link>
                    <Link
                      href="/console"
                      className="btn-secondary"
                      onClick={() => setDrawerOpen(false)}
                    >
                      Open Developer Console
                    </Link>
                  </div>
                </Dialog.Content>
              </Dialog.Portal>
            </Dialog.Root>
          </div>
        </div>
      </div>
    </header>
  );
}
