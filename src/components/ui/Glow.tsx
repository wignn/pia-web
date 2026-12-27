interface GlowProps {
  variant?: "top" | "bottom";
  className?: string;
}

export function Glow({ variant = "top", className = "" }: GlowProps) {
  return (
    <div
      className={`glow-wrap glow-${variant} ${className}`.trim()}
      aria-hidden="true"
    >
      <div className="glow-outer" />
      <div className="glow-inner" />
    </div>
  );
}
