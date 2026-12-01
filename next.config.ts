import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // hide the black "N" Next.js dev-tools badge while developing
  devIndicators: false,
  cacheComponents: true,
  partialPrefetching: true,
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
};

export default nextConfig;
