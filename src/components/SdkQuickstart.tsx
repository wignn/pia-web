"use client";

import * as Tabs from "@radix-ui/react-tabs";
import { IconArrowUpRight } from "@tabler/icons-react";
import { useState } from "react";
import { DOCS_URL, SDK_EXAMPLES, type SdkExample } from "@/lib/site";
import { CopyButton } from "./CopyButton";

export function SdkQuickstart() {
  const [activeId, setActiveId] = useState<SdkExample["id"]>("typescript");
  const active =
    SDK_EXAMPLES.find((example) => example.id === activeId) || SDK_EXAMPLES[0];

  return (
    <div id="sdks" className="sdk-panel">
      <Tabs.Root
        value={activeId}
        onValueChange={(value) => setActiveId(value as SdkExample["id"])}
      >
        <div className="sdk-panel-head">
          <Tabs.List className="sdk-tabs-list" aria-label="SDK languages">
            {SDK_EXAMPLES.map((example) => (
              <Tabs.Trigger
                key={example.id}
                value={example.id}
                className="sdk-tab-trigger"
              >
                {example.label}
              </Tabs.Trigger>
            ))}
          </Tabs.List>
          <span className="mono" style={{ fontSize: 12, color: "var(--ink-muted)" }}>
            {active.packageName}
          </span>
        </div>

        {SDK_EXAMPLES.map((example) => (
          <Tabs.Content key={example.id} value={example.id}>
            <div className="sdk-install-bar">
              <code className="sdk-install-cmd">$ {example.install}</code>
              <CopyButton text={example.install} label="Copy install" />
            </div>

            <pre className="sdk-pre">
              <code>{example.code}</code>
            </pre>

            <div className="sdk-panel-foot">
              <span className="mono">{example.filename}</span>
              <div style={{ display: "flex", alignItems: "center", gap: 14, flexWrap: "wrap" }}>
                <CopyButton text={example.code} label="Copy snippet" />
                <a
                  href={`${DOCS_URL}/guides/sdks`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-link"
                >
                  SDK guides
                  <IconArrowUpRight size={14} stroke={1.7} aria-hidden="true" />
                </a>
              </div>
            </div>
          </Tabs.Content>
        ))}
      </Tabs.Root>
    </div>
  );
}
