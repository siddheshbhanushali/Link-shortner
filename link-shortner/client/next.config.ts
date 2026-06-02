import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  env: {
    NEXT_PUBLIC_API_URL:
      process.env.NEXT_PUBLIC_API_URL || "http://localhost:5001/api/v1",
    NEXT_PUBLIC_REDIRECT_URL:
      process.env.NEXT_PUBLIC_REDIRECT_URL || "http://localhost:5001",
  },
};

export default nextConfig;
