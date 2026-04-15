import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  async headers() {
    return [
      {
        // Apply security headers to all routes.
        source: "/(.*)",
        headers: [
          {
            key: "Content-Security-Policy",
            value: [
              "default-src 'self'",
              // Next.js requires inline scripts for hydration; 'unsafe-inline'
              // is needed for its runtime. Mapbox GL JS loads tiles and workers
              // from its CDN and via blob: URLs.
              // 'unsafe-eval' is required by Mapbox GL JS for WebGL shader compilation.
              // Without it the map fails to render. Removing it would break the location picker.
              "script-src 'self' 'unsafe-inline' 'unsafe-eval' https://api.mapbox.com blob:",
              "style-src 'self' 'unsafe-inline' https://api.mapbox.com",
              "img-src 'self' data: blob: https://*.mapbox.com https://*.supabase.co",
              "font-src 'self'",
              "connect-src 'self' https://*.supabase.co https://*.mapbox.com https://events.mapbox.com",
              "worker-src 'self' blob:",
              "child-src 'self' blob:",
              "media-src 'self' https://*.supabase.co blob:",
              "frame-ancestors 'none'",
            ].join("; "),
          },
          {
            key: "X-Content-Type-Options",
            value: "nosniff",
          },
          {
            key: "X-Frame-Options",
            value: "DENY",
          },
          {
            // Prevent the site URL from leaking via HTTP Referer header when
            // a reporter clicks an external link or loads a third-party resource.
            key: "Referrer-Policy",
            value: "no-referrer",
          },
          {
            // Disable access to sensitive device APIs that this app never needs.
            key: "Permissions-Policy",
            value: "camera=(), microphone=(), geolocation=(), interest-cohort=()",
          },
        ],
      },
    ];
  },
};

export default nextConfig;
