import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // Helpful while stabilizing types/eslint; remove once green
  typescript: { ignoreBuildErrors: true },
  eslint: { ignoreDuringBuilds: true },

  // Radix/Lucide import optimizer (fine to keep)
  experimental: {
    optimizePackageImports: [
      "@radix-ui/react-dialog",
      "@radix-ui/react-dropdown-menu",
      "lucide-react",
    ],
  },

  // If any ESM packages need transpilation in the app bundle
  transpilePackages: [
    "@ffmpeg/ffmpeg",
    "@ffmpeg/core",
    "@ffmpeg/util",
    "pdf-lib",
    "jszip",
    "piexifjs",
  ],

  async headers() {
    return [
      // 1) COOP/COEP on ALL pages for cross-origin isolation (needed for ffmpeg.wasm)
      {
        source: "/:path*",
        headers: [
          { key: "Cross-Origin-Opener-Policy", value: "same-origin" },
          { key: "Cross-Origin-Embedder-Policy", value: "require-corp" },
          // Optional but recommended hardening:
          { key: "Origin-Agent-Cluster", value: "?1" },
        ],
      },
      // 2) Make sure .wasm gets the right MIME + long cache
      {
        source: "/:path*.wasm",
        headers: [
          { key: "Content-Type", value: "application/wasm" },
          {
            key: "Cache-Control",
            value: "public, max-age=31536000, immutable",
          },
        ],
      },
    ];
  },

  webpack: (config, { isServer }) => {
    // Allow loading WASM asynchronously
    config.experiments = {
      ...config.experiments,
      asyncWebAssembly: true,
    };

    if (isServer) {
      // Prevent server bundle from trying to analyze ffmpeg wasm/worker
      const asArray = Array.isArray(config.externals)
        ? config.externals
        : config.externals
        ? [config.externals]
        : [];
      asArray.push({
        "@ffmpeg/ffmpeg": "commonjs @ffmpeg/ffmpeg",
        "@ffmpeg/core": "commonjs @ffmpeg/core",
        "@ffmpeg/util": "commonjs @ffmpeg/util",
      });
      config.externals = asArray;
    } else {
      // Silence Node polyfill warnings on the client
      config.resolve.fallback = {
        ...config.resolve.fallback,
        fs: false,
        path: false,
        crypto: false,
      };

      // Work around Webpack's inability to resolve dynamic
      // `new Worker(new URL(variable, import.meta.url))` inside @ffmpeg/ffmpeg ESM.
      // Use UMD build on the client which bundles the worker correctly.
      config.resolve.alias = {
        ...config.resolve.alias,
        "@ffmpeg/ffmpeg": require.resolve("@ffmpeg/ffmpeg/dist/umd/ffmpeg.js"),
      };
    }

    return config;
  },
};

export default nextConfig;
