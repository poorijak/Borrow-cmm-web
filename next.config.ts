import type { NextConfig } from "next";

const apiUrl = process.env.API_INTERNAL_URL;

const nextConfig: NextConfig = {
  experimental: {
    // Tool calling can require several sequential model requests.
    proxyTimeout: 120_000,
    // Allow a 50 MiB PDF plus multipart fields and headers through the API rewrite.
    proxyClientMaxBodySize: 55 * 1024 * 1024,
  },
  turbopack: {
    root: process.cwd(),
  },
  output: "standalone",
  typescript: {
    ignoreBuildErrors: true,
  },
  images: {
    dangerouslyAllowSVG: true,
    remotePatterns: [
      {
        protocol: "https",
        hostname: "pub-fc617485688f4d8882eb3b12e10bad97.r2.dev",
        pathname: "/**",
      },
      {
        protocol: "https",
        hostname: "lh3.googleusercontent.com",
        pathname: "/**",
      },
      {
        protocol: "https",
        hostname: "api.dicebear.com",
        pathname: "/**",
      },
    ],
  },
  async rewrites() {
    return [
      {
        source: "/api/:path*",
        destination: `${apiUrl}/:path*`,
      },
    ];
  },
};

export default nextConfig;
