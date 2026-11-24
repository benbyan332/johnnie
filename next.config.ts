import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  experimental: {
    // Room for a blog cover image upload (capped at 4 MB in the dashboard).
    serverActions: { bodySizeLimit: "5mb" },
  },
};

export default nextConfig;
