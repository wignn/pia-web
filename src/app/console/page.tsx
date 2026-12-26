import type { Metadata } from "next";
import { Suspense } from "react";
import { ConsoleClient } from "@/components/ConsoleClient";

export const metadata: Metadata = {
  title: "Developer Console",
  description:
    "Manage scoped PIA Engine API keys, inspect daily request quotas, request plan changes, and update workspace security settings.",
};

function ConsoleFallback() {
  return (
    <div className="container console-shell">
      <div className="panel-card stack-md" aria-busy="true">
        <p className="eyebrow">Loading Developer Console</p>
        <div className="skeleton-block" style={{ width: "42%", height: 32 }} />
        <div className="skeleton-block" style={{ width: "70%" }} />
      </div>
    </div>
  );
}

export default function ConsolePage() {
  return (
    <Suspense fallback={<ConsoleFallback />}>
      <ConsoleClient />
    </Suspense>
  );
}
