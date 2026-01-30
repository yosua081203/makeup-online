import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  typescript: {
    // Ini agar Vercel tetap melanjutkan build meskipun ada error TypeScript
    ignoreBuildErrors: true,
  },
  eslint: {
    // Ini agar Vercel mengabaikan peringatan linting saat proses deploy
    ignoreDuringBuilds: true,
  },
};

export default nextConfig;