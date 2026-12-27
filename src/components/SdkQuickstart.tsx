"use client";

import * as Tabs from "@radix-ui/react-tabs";
import { IconArrowUpRight } from "@tabler/icons-react";
import { useState } from "react";
import {
  DOCS_URL,
  SDK_EXAMPLES,
  type SdkLanguageId,
  type SdkPresetId,
} from "@/lib/site";
import { CopyButton } from "./CopyButton";

export function SdkQuickstart() {
  const [langId, setLangId] = useState<SdkLanguageId>("typescript");
  const [presetId, setPresetId] = useState<SdkPresetId>("quote");

  const activeLang =
    SDK_EXAMPLES.find((example) => example.id === langId) || SDK_EXAMPLES[0];
  const activePreset =
    activeLang.presets.find((preset) => preset.id === presetId) ||
    activeLang.presets[0];

  return (
    <div className="studio-frame sdk-deck">
      <Tabs.Root
        value={langId}
        onValueChange={(value) => setLangId(value as SdkLanguageId)}
      >
        <div className="sdk-deck-grid">
          <div className="sdk-deck-controls">
            <div className="stack-sm">
              <span className="field-label">Runtime</span>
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
            </div>

            <div className="stack-sm">
              <span className="field-label">Operation preset</span>
              <div
                className="preset-group"
                role="group"
                aria-label="SDK operation presets"
              >
                {activeLang.presets.map((preset) => (
                  <button
                    key={preset.id}
                    type="button"
                    className="preset-btn"
                    aria-pressed={preset.id === activePreset.id}
                    onClick={() => setPresetId(preset.id)}
                  >
                    <span>{preset.label}</span>
                    <span className="mono" style={{ fontSize: 10.5, color: "var(--ink-muted)" }}>
                      {preset.id}
                    </span>
                  </button>
                ))}
              </div>
            </div>

            <div className="stack-sm" style={{ marginTop: "auto" }}>
              <span className="field-label">Install ({activeLang.packageName})</span>
              <div className="sdk-install-bar">
                <code className="sdk-install-cmd">$ {activeLang.install}</code>
                <CopyButton text={activeLang.install} label="Copy" />
              </div>
              <a
                href={`${DOCS_URL}/guides/sdks`}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-link"
                style={{ fontSize: 13 }}
              >
                SDK guides
                <IconArrowUpRight size={14} stroke={1.7} aria-hidden="true" />
              </a>
            </div>
          </div>

          {SDK_EXAMPLES.map((example) => {
            const preset =
              example.presets.find((item) => item.id === presetId) ||
              example.presets[0];
            return (
              <Tabs.Content
                key={example.id}
                value={example.id}
                className="sdk-stage"
              >
                <div className="sdk-stage-head">
                  <div style={{ display: "flex", alignItems: "center", gap: 10, flexWrap: "wrap" }}>
                    <span className="mono" style={{ fontSize: 12.5, color: "var(--ink)" }}>
                      {preset.filename}
                    </span>
                    <span className="scope-chip">{preset.endpoint}</span>
                  </div>
                  <CopyButton text={preset.code} label="Copy snippet" />
                </div>

                <pre className="sdk-pre">
                  <code>{preset.code}</code>
                </pre>
              </Tabs.Content>
            );
          })}
        </div>
      </Tabs.Root>
    </div>
  );
}
