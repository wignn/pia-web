"use client";

import { IconPlayerPause, IconPlayerPlay } from "@tabler/icons-react";
import { useEffect, useState } from "react";
import {
  DOCS_URL,
  PLATFORM_SPECS,
  STUDIO_SCENES,
  type StudioScene,
} from "@/lib/site";
import { PiaTopologySvg } from "./art/PiaTopologySvg";
import { CopyButton } from "./CopyButton";
import { Glow } from "./ui/Glow";
import { MockupFrame } from "./ui/MockupFrame";

export function HeroStudioStage() {
  const [sceneId, setSceneId] = useState<StudioScene["id"]>("snapshot");
  const [paused, setPaused] = useState(false);

  useEffect(() => {
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    if (mq.matches) {
      setPaused(true);
    }
    const handleChange = (e: MediaQueryListEvent) => {
      if (e.matches) setPaused(true);
    };
    mq.addEventListener("change", handleChange);
    return () => mq.removeEventListener("change", handleChange);
  }, []);

  const active =
    STUDIO_SCENES.find((s) => s.id === sceneId) || STUDIO_SCENES[0];

  return (
    <div id="studio" className="mockup-stage">
      <Glow variant="top" />
      <MockupFrame>
        <div className="workbench-topbar">
          <div className="workbench-topbar-left">
            <span className="status-pill status-neutral">API Studio</span>
            <code className="workbench-endpoint-pill">
              <span className="method-tag">{active.method}</span>
              <span>{active.path}</span>
            </code>
          </div>

          <div className="workbench-topbar-right">
            <button
              type="button"
              className="btn-secondary btn-sm"
              aria-pressed={paused}
              onClick={() => setPaused((prev) => !prev)}
            >
              {paused ? (
                <IconPlayerPlay size={14} stroke={1.8} aria-hidden="true" />
              ) : (
                <IconPlayerPause size={14} stroke={1.8} aria-hidden="true" />
              )}
              <span>{paused ? "Play motion" : "Pause motion"}</span>
            </button>
            <CopyButton text={active.code} label="Copy payload" />
          </div>
        </div>

        <PiaTopologySvg paused={paused} activeId={active.id} />

        <div className="workbench-grid">
          <div
            className="workbench-rail"
            role="group"
            aria-label="API studio surfaces"
          >
            <p className="workbench-rail-title">Surfaces</p>
            {STUDIO_SCENES.map((scene) => (
              <button
                key={scene.id}
                type="button"
                className="scene-btn"
                aria-pressed={scene.id === active.id}
                onClick={() => setSceneId(scene.id)}
              >
                <span className="scene-btn-label">{scene.label}</span>
                <span className="scene-btn-meta">{scene.scopes}</span>
              </button>
            ))}
          </div>

          <div className="workbench-stage">
            <div className="workbench-stage-head">
              <span style={{ fontSize: 13, fontWeight: 500, color: "var(--ink)" }}>
                {active.summary}
              </span>
              <span className="scope-chip">{active.scopes}</span>
            </div>
            <pre className="workbench-pre">
              <code>{active.code}</code>
            </pre>
          </div>

          <aside className="workbench-inspector" aria-label="Service contract">
            <p className="workbench-rail-title" style={{ padding: 0 }}>
              Service contract
            </p>
            <dl className="inspector-list">
              {PLATFORM_SPECS.map((spec) => (
                <div key={spec.label} className="inspector-row">
                  <dt>{spec.label}</dt>
                  <dd className={spec.mono ? "mono" : undefined}>{spec.value}</dd>
                </div>
              ))}
            </dl>
            <a
              href={`${DOCS_URL}/openapi.json`}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-link"
              style={{ fontSize: 12.5, marginTop: "auto" }}
            >
              Inspect OpenAPI 3.1 JSON
            </a>
          </aside>
        </div>
      </MockupFrame>
    </div>
  );
}
