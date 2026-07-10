import type { NextConfig } from "next";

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
};

export default nextConfig;
