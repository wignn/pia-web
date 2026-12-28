"use client";

import Lenis from "lenis";
import { usePathname } from "next/navigation";
import { useEffect, type ReactNode } from "react";

export function SmoothScroll({ children }: { children: ReactNode }) {
  const pathname = usePathname();
  const isAdmin = pathname?.startsWith("/admin") ?? false;

  useEffect(() => {
    if (isAdmin) return;
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    if (mq.matches) return;

    const lenis = new Lenis({
      autoRaf: true,
      lerp: 0.08,
      wheelMultiplier: 0.92,
      smoothWheel: true,
      smoothKeyboard: true,
      respectReducedMotion: true,
      stopInertiaOnNavigate: true,
      allowNestedScroll: true,
      prevent: (node) =>
        Boolean(node.closest('[role="dialog"], dialog, [data-lenis-prevent]')),
    });

    const syncModalLock = () => {
      const locked =
        document.body.hasAttribute("data-scroll-locked") ||
        Boolean(document.querySelector('[role="dialog"]'));
      if (locked) {
        lenis.stop();
      } else {
        lenis.start();
      }
    };

    const observer = new MutationObserver(syncModalLock);
    observer.observe(document.body, {
      attributes: true,
      attributeFilter: ["data-scroll-locked", "style"],
      childList: true,
      subtree: false,
    });
    syncModalLock();

    const onAnchorClick = (event: MouseEvent) => {
      if (
        event.defaultPrevented ||
        event.button !== 0 ||
        event.metaKey ||
        event.ctrlKey ||
        event.shiftKey ||
        event.altKey
      ) {
        return;
      }
      const anchor =
        event.target instanceof Element
          ? event.target.closest<HTMLAnchorElement>('a[href^="#"], a[href^="/#"]')
          : null;
      const rawHref = anchor?.getAttribute("href");
      if (!rawHref) return;

      if (rawHref.startsWith("/#") && window.location.pathname !== "/") {
        return;
      }

      const hash = rawHref.startsWith("/#") ? rawHref.slice(1) : rawHref;
      if (!hash || hash === "#") return;

      let id = hash.slice(1);
      try {
        id = decodeURIComponent(id);
      } catch {
        // Keep raw hash identifier
      }

      const target = document.getElementById(id);
      if (!target) return;

      event.preventDefault();
      window.history.replaceState(null, "", hash);
      lenis.scrollTo(target, {
        offset: -84,
        duration: 1.1,
        easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
      });
    };

    let destroyed = false;
    const cleanup = () => {
      if (destroyed) return;
      destroyed = true;
      document.removeEventListener("click", onAnchorClick);
      observer.disconnect();
      lenis.destroy();
    };

    const onReducedMotionChange = (event: MediaQueryListEvent) => {
      if (event.matches) {
        cleanup();
      }
    };

    document.addEventListener("click", onAnchorClick);
    mq.addEventListener("change", onReducedMotionChange);

    return () => {
      mq.removeEventListener("change", onReducedMotionChange);
      cleanup();
    };
  }, [isAdmin]);

  return <>{children}</>;
}
