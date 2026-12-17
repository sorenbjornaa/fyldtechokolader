import type { NextConfig } from "next";

import { shellPages } from "./src/lib/shell-pages";

const nextConfig: NextConfig = {
  async redirects() {
    return [
      { source: "/index", destination: "/", statusCode: 301 },
      ...shellPages.map(({ slug, path }) => ({
        source: `/chokolade_typer/${slug}`,
        destination: path,
        statusCode: 301,
      })),
    ];
  },
  cacheComponents: true,
  partialPrefetching: true,
  reactCompiler: true,
  experimental: {
    turbopackFileSystemCacheForDev: false,
  },
  images: {
    remotePatterns: [
      {
        protocol: "https",
        hostname: "cms.fyldtechokolader.dk",
        port: "",
        pathname: "/wp-content/uploads/**",
      },
    ],
  },
  turbopack: {
    root: process.cwd(),
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
};

export default nextConfig;
