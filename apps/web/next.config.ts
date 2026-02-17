import type { NextConfig } from "next";
import path from "path";

const withPWA = require("next-pwa")({
  dest: "public",
  disable: process.env.NODE_ENV === "development" && process.env.PWA_DEV !== "true",
  register: true,
  skipWaiting: true,
});

const nextConfig: NextConfig = {
  outputFileTracingRoot: path.join(process.cwd(), "../.."),
  experimental: {
    optimizePackageImports: ["lucide-react", "framer-motion", "recharts"],
  },
  async rewrites() {
    return [
      {
        source: "/api/:path*",
        destination: "http://127.0.0.1:3002/:path*",
      },
    ];
  },
};

export default withPWA(nextConfig);
