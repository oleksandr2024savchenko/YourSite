import type { NextConfig } from "next";

/**
 * Two build targets:
 * - GITHUB_PAGES=true -> static export for the GitHub Pages preview (no backend)
 * - otherwise         -> standalone Node server incl. /api/lead
 * Server-only route handlers end in `.server.ts`, so the static export never
 * picks them up (it cannot serve POST handlers).
 */
const isGithubPages = process.env.GITHUB_PAGES === "true";
const basePath = isGithubPages ? "/YourSite" : "";

const nextConfig: NextConfig = {
  output: isGithubPages ? "export" : "standalone",
  pageExtensions: isGithubPages ? ["tsx", "ts", "jsx", "js"] : ["server.ts", "tsx", "ts", "jsx", "js"],
  trailingSlash: true,
  ...(basePath
    ? {
        basePath,
        assetPrefix: `${basePath}/`,
      }
    : {}),
  env: {
    NEXT_PUBLIC_BASE_PATH: basePath,
    // Forms post here when the site runs with its own backend.
    NEXT_PUBLIC_LEAD_ENDPOINT: isGithubPages ? "" : "/api/lead/",
    NEXT_PUBLIC_SITE_ORIGIN:
      process.env.NEXT_PUBLIC_SITE_ORIGIN ??
      "https://oleksandr2024savchenko.github.io",
  },
  images: {
    // Required for static export (next/image optimizer is unavailable on GitHub Pages)
    unoptimized: true,
    remotePatterns: [
      {
        protocol: "https",
        hostname: "images.unsplash.com",
      },
      {
        protocol: "https",
        hostname: "i.postimg.cc",
      },
    ],
  },
};

export default nextConfig;
