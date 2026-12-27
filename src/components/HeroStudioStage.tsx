"use client";

import { IconPlayerPause, IconPlayerPlay } from "@tabler/icons-react";
import { useEffect, useRef, useState } from "react";
import {
  DOCS_URL,
  PLATFORM_SPECS,
  STUDIO_SCENES,
  type StudioScene,
} from "@/lib/site";
import { CopyButton } from "./CopyButton";

function SignalCanvas({
  paused,
  sceneIndex,
}: {
  paused: boolean;
  sceneIndex: number;
}) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    let rafId = 0;
    let phase = sceneIndex * 1.1;

    function resize() {
      if (!canvas) return;
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const rect = canvas.getBoundingClientRect();
      canvas.width = Math.max(1, Math.round(rect.width * dpr));
      canvas.height = Math.max(1, Math.round(rect.height * dpr));
      ctx?.setTransform(dpr, 0, 0, dpr, 0, 0);
    }

    function drawFrame() {
      if (!canvas || !ctx) return;
      const rect = canvas.getBoundingClientRect();
      const w = rect.width;
      const h = rect.height;
      const isLight = document.documentElement.dataset.theme === "light";

      ctx.clearRect(0, 0, w, h);

      const lineCount = 5;
      for (let i = 0; i < lineCount; i++) {
        ctx.beginPath();
        const isAccent = i === 2;
        ctx.strokeStyle = isAccent
          ? isLight
            ? "rgba(85, 66, 168, 0.72)"
            : "rgba(181, 156, 244, 0.65)"
          : isLight
            ? "rgba(24, 24, 24, 0.14)"
            : "rgba(223, 223, 223, 0.14)";
        ctx.lineWidth = isAccent ? 1.5 : 1;

        const baseY = h * 0.5 + (i - 2) * 10;
        const amp = isAccent ? 11 : 5 + i * 1.4;
        const freq = 0.0085 + i * 0.0018 + sceneIndex * 0.0015;

        for (let x = 0; x <= w; x += 6) {
          const env = Math.sin((x / Math.max(1, w)) * Math.PI);
          const y =
            baseY +
            Math.sin(x * freq + phase + i * 0.75) * amp * (0.35 + env * 0.65);
          if (x === 0) ctx.moveTo(x, y);
          else ctx.lineTo(x, y);
        }
        ctx.stroke();
      }
    }

    resize();
    drawFrame();

    const onResize = () => {
      resize();
      drawFrame();
    };
    window.addEventListener("resize", onResize);

    if (!paused) {
      const tick = () => {
        phase += 0.016;
        drawFrame();
        rafId = window.requestAnimationFrame(tick);
      };
      rafId = window.requestAnimationFrame(tick);
    }

    return () => {
      window.removeEventListener("resize", onResize);
      if (rafId) window.cancelAnimationFrame(rafId);
    };
  }, [paused, sceneIndex]);

  return (
    <canvas
      ref={canvasRef}
      className="workbench-canvas"
      width={1200}
      height={76}
      aria-hidden="true"
    />
  );
}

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

  const sceneIndex = Math.max(
    0,
    STUDIO_SCENES.findIndex((s) => s.id === sceneId),
  );
  const active = STUDIO_SCENES[sceneIndex] || STUDIO_SCENES[0];

  return (
    <div id="studio" className="studio-frame workbench-shell">
      <div className="workbench-topbar">
        <div className="workbench-topbar-left">
          <span className="status-pill status-neutral">API Studio Preview</span>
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

      <div className="workbench-canvas-strip">
        <SignalCanvas paused={paused} sceneIndex={sceneIndex} />
      </div>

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
    </div>
  );
}
