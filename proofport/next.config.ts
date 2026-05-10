import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // Next.js 16 uses Turbopack by default.
  // All @polkadot/* imports are dynamic (browser-only async functions),
  // so no special bundler config is needed.
  turbopack: {},
};

export default nextConfig;
