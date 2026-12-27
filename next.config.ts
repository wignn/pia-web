import type { NextConfig } from "next";

const docsUrl = (
  process.env.NEXT_PUBLIC_DOCS_URL || "https://docs.orpia.my.id"
).replace(/\/+$/, "");

const nextConfig: NextConfig = {
  images: {
    unoptimized: true,
  },
  poweredByHeader: false,
  async headers() {
    return [
      {
        source: "/(.*)",
        headers: [
          {
            key: "X-Content-Type-Options",
            value: "nosniff",
          },
          {
            key: "Referrer-Policy",
            value: "strict-origin-when-cross-origin",
          },
          {
            key: "X-Frame-Options",
            value: "DENY",
          },
          {
            key: "Permissions-Policy",
            value: "camera=(), microphone=(), geolocation=(), interest-cohort=()",
          },
          {
            key: "Strict-Transport-Security",
            value: "max-age=63072000; includeSubDomains; preload",
          },
        ],
      },
    ];
  },
  async redirects() {
    return [
      {
        source: "/portal",
        destination: "/console",
        permanent: false,
      },
      {
        source: "/portal/account",
        destination: "/console?tab=settings",
        permanent: false,
      },
      {
        source: "/saas",
        destination: "/console",
        permanent: false,
      },
      {
        source: "/login",
        destination: "/console",
        permanent: false,
      },
      {
        source: "/register",
        destination: "/console?mode=register",
        permanent: false,
      },
      {
        source: "/portal/docs",
        destination: docsUrl,
        permanent: false,
      },
    ];
  },
};

export default nextConfig;
