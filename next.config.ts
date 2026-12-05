import type { NextConfig } from "next";

// On Vercel, API_PROXY_TARGET is the Render server. Requests to /api, /lab5, and /lab6 on this site
// are forwarded there, so the browser only ever talks to one site and the sign in cookie works on
// phones, in Safari, and in private windows. Locally the variable is not set, so nothing is forwarded.
// Real files win over these rules, so the Lab 5 route handlers in app/api/lab5 still run here.
const API_PROXY_TARGET = process.env.API_PROXY_TARGET;

const nextConfig: NextConfig = {
  async rewrites() {
    if (!API_PROXY_TARGET) return [];
    return [
      { source: "/api/:path*", destination: `${API_PROXY_TARGET}/api/:path*` },
      { source: "/lab5/:path*", destination: `${API_PROXY_TARGET}/lab5/:path*` },
      { source: "/lab6/:path*", destination: `${API_PROXY_TARGET}/lab6/:path*` },
    ];
  },
};

export default nextConfig;
