import type { NextConfig } from "next";

// Every external integration in this app is server-to-server (Stripe Checkout is a full-page
// redirect to checkout.stripe.com, not an embedded iframe/script; Resend/Slack/WhatsApp/Twilio
// are all called from the server, never the browser) — confirmed by grepping the whole app/ and
// components/ trees for remote <script>/<iframe>/fetch() usage and finding none. That's what
// keeps this policy this tight: no third-party script/frame/connect allowances are needed.
// 'unsafe-inline' is required in script-src and style-src because Next.js's App Router injects
// inline hydration/RSC-streaming <script> tags and this app sets some inline style={{}} attrs —
// neither is attacker-controlled, but a stricter nonce-based CSP would require adding
// middleware.ts (new architecture) to mint a per-request nonce, which is out of scope for this
// hardening pass.
const CONTENT_SECURITY_POLICY = [
  "default-src 'self'",
  "script-src 'self' 'unsafe-inline'",
  "style-src 'self' 'unsafe-inline'",
  "img-src 'self' data:",
  "font-src 'self'",
  "connect-src 'self'",
  "frame-src 'none'",
  "object-src 'none'",
  "base-uri 'self'",
  "form-action 'self'",
  "frame-ancestors 'none'",
  "upgrade-insecure-requests",
].join("; ");

const nextConfig: NextConfig = {
  async redirects() {
    return [
      {
        source: "/dashboard/marketing/email-sender",
        destination: "/dashboard/marketing",
        permanent: true,
      },
    ];
  },
  async headers() {
    return [
      {
        // Applies to every route, including API/webhook endpoints — these headers only
        // affect how a browser renders a response, so they're inert (and harmless) for the
        // server-to-server calls Stripe/Resend/the mobile app make against those routes.
        source: "/:path*",
        headers: [
          { key: "Content-Security-Policy", value: CONTENT_SECURITY_POLICY },
          { key: "Strict-Transport-Security", value: "max-age=63072000; includeSubDomains; preload" },
          { key: "X-Frame-Options", value: "DENY" },
          { key: "X-Content-Type-Options", value: "nosniff" },
          { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
          {
            key: "Permissions-Policy",
            value: "camera=(), microphone=(), geolocation=(), payment=(), usb=(), interest-cohort=()",
          },
        ],
      },
    ];
  },
};

export default nextConfig;
