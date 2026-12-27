export function PiaRuntimeMarks() {
  const items = [
    {
      name: "TypeScript",
      meta: "@piaa/sdk",
      icon: (
        <svg viewBox="0 0 24 24" width={20} height={20} fill="none" aria-hidden="true">
          <rect x="3" y="3" width="18" height="18" rx="3" stroke="currentColor" strokeWidth="1.6" />
          <path d="M7.5 10h6M10.5 10v7M16.5 12.2c-.6-.4-1.8-.5-2.3.1-.5.6-.3 1.5.5 1.8l1.2.4c.8.3 1 1.2.5 1.9-.5.7-1.9.7-2.6.2" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
        </svg>
      ),
    },
    {
      name: "Python",
      meta: "piaa-sdk",
      icon: (
        <svg viewBox="0 0 24 24" width={20} height={20} fill="none" aria-hidden="true">
          <path d="M12 3.5c-3 0-3 1.4-3 2.8v2.2h6v1H7.2c-1.8 0-3.2 1.3-3.2 3.5s1.2 3.5 2.8 3.5h1.5v-2.1c0-1.9 1.5-3.4 3.4-3.4h4.1c1.3 0 2.2-1 2.2-2.2V6.3c0-1.7-1.5-2.8-6-2.8Z" stroke="currentColor" strokeWidth="1.5" strokeLinejoin="round" />
          <path d="M12 20.5c3 0 3-1.4 3-2.8v-2.2H9v-1h7.8c1.8 0 3.2-1.3 3.2-3.5" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
          <circle cx="10.2" cy="6.4" r="0.8" fill="currentColor" />
          <circle cx="13.8" cy="17.6" r="0.8" fill="currentColor" />
        </svg>
      ),
    },
    {
      name: "Rust",
      meta: "pia-sdk",
      icon: (
        <svg viewBox="0 0 24 24" width={20} height={20} fill="none" aria-hidden="true">
          <circle cx="12" cy="12" r="7.5" stroke="currentColor" strokeWidth="1.6" strokeDasharray="3 2" />
          <circle cx="12" cy="12" r="4" stroke="currentColor" strokeWidth="1.5" />
          <path d="M12 2.5v2M12 19.5v2M2.5 12h2M19.5 12h2" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" />
        </svg>
      ),
    },
    {
      name: "OpenAPI",
      meta: "3.1.0",
      icon: (
        <svg viewBox="0 0 24 24" width={20} height={20} fill="none" aria-hidden="true">
          <circle cx="12" cy="12" r="8.5" stroke="currentColor" strokeWidth="1.5" />
          <path d="M9.5 9c-.8.4-1.2 1-1.2 1.8 0 .7-.4 1-.9 1.2.5.2.9.5.9 1.2 0 .8.4 1.4 1.2 1.8M14.5 9c.8.4 1.2 1 1.2 1.8 0 .7.4 1 .9 1.2-.5.2-.9.5-.9 1.2 0 .8-.4 1.4-1.2 1.8" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
        </svg>
      ),
    },
    {
      name: "WebSocket",
      meta: "30s ticket",
      icon: (
        <svg viewBox="0 0 24 24" width={20} height={20} fill="none" aria-hidden="true">
          <path d="M4 9h10l-2.5-2.5M20 15H10l2.5 2.5" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
          <rect x="3" y="4" width="18" height="16" rx="3" stroke="currentColor" strokeWidth="1.4" strokeOpacity="0.45" />
        </svg>
      ),
    },
    {
      name: "NATS",
      meta: "JetStream",
      icon: (
        <svg viewBox="0 0 24 24" width={20} height={20} fill="none" aria-hidden="true">
          <polygon points="12,3 20,7.5 20,16.5 12,21 4,16.5 4,7.5" stroke="currentColor" strokeWidth="1.5" strokeLinejoin="round" />
          <path d="M9 15V9l6 6V9" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      ),
    },
  ];

  return (
    <div className="runtime-strip">
      {items.map((item) => (
        <div key={item.name} className="runtime-item">
          <span className="runtime-icon">{item.icon}</span>
          <span className="runtime-name">{item.name}</span>
          <span className="runtime-meta mono">{item.meta}</span>
        </div>
      ))}
    </div>
  );
}
