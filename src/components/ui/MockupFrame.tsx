import type { ReactNode } from "react";

interface MockupFrameProps {
  children: ReactNode;
  className?: string;
}

export function MockupFrame({ children, className = "" }: MockupFrameProps) {
  return (
    <div className={`mockup-frame ${className}`.trim()}>
      <div className="mockup-inner">{children}</div>
    </div>
  );
}
