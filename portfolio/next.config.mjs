import path from "node:path";
import { fileURLToPath } from "node:url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));

// Static pages carry inline Next.js scripts, so a nonce would force dynamic
// rendering. `next dev` also needs eval and the Vercel Analytics debug script.
// Add any new third-party origin to this policy.
const scriptSrc =
  process.env.NODE_ENV === "development"
    ? "script-src 'self' 'unsafe-inline' 'unsafe-eval' https://va.vercel-scripts.com"
    : "script-src 'self' 'unsafe-inline'";

const contentSecurityPolicy = [
  "default-src 'self'",
  scriptSrc,
  "style-src 'self' 'unsafe-inline'",
  "img-src 'self' data: blob:",
  "font-src 'self' data:",
  "connect-src 'self'",
  "worker-src 'self' blob:",
  "object-src 'none'",
  "base-uri 'self'",
  "form-action 'self'",
  "frame-ancestors 'none'",
].join("; ");

/** @type {import('next').NextConfig} */
const nextConfig = {
  devIndicators: false,
  reactStrictMode: true,
  poweredByHeader: false,
  /**
   * Pin Next's file-tracing root to this project. There's a `yarn.lock` in
   * the developer's home directory which Next would otherwise pick up as the
   * workspace root and warn about.
   */
  outputFileTracingRoot: __dirname,
  // The artwork is already sized and compressed. Keep `/_next/image` closed.
  images: { unoptimized: true },
  async headers() {
    // Leave the PDF without a CSP so browsers can use their built-in viewer.
    const pages = ["/", "/resume"].map((source) => ({
      source,
      headers: [
        { key: "Content-Security-Policy", value: contentSecurityPolicy },
      ],
    }));
    return [
      {
        source: "/:path*",
        headers: [
          { key: "X-Content-Type-Options", value: "nosniff" },
          { key: "X-Frame-Options", value: "DENY" },
          { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
          {
            key: "Permissions-Policy",
            value: "camera=(), microphone=(), geolocation=()",
          },
        ],
      },
      ...pages,
    ];
  },
  webpack: (config) => {
    /**
     * `react-pdf` ships an optional `canvas` dep that is only used in Node.
     * In the browser bundle we alias it to `false` so webpack doesn't try
     * to resolve it.
     */
    config.resolve.alias.canvas = false;
    return config;
  },
};

export default nextConfig;
