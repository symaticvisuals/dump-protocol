import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // Ensure correct MIME and caching for .wasm assets in public/
  async headers() {
    return [
      {
        source: "/:path*.wasm",
        headers: [
          { key: "Content-Type", value: "application/wasm" },
          { key: "Cache-Control", value: "public, max-age=31536000, immutable" },
        ],
      },
    ];
  },
};

export default nextConfig;
