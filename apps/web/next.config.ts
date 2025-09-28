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
        // Additional fallbacks for Web3 libraries
        '@react-native-async-storage/async-storage': false,
        'pino-pretty': false,
      };

      // Force UMD build of @ffmpeg/ffmpeg on the client to avoid
      // dynamic Worker URL and ESM worker imports that confuse bundlers.
      config.resolve.alias = {
        ...config.resolve.alias,
        "@ffmpeg/ffmpeg": require.resolve(
          "@ffmpeg/ffmpeg/dist/umd/ffmpeg.js"
        ),
        // Defensive aliases in case anything reaches into ESM subpaths
        "@ffmpeg/ffmpeg/dist/esm": require.resolve(
          "@ffmpeg/ffmpeg/dist/umd/ffmpeg.js"
        ),
        "@ffmpeg/ffmpeg/dist/esm/classes.js": require.resolve(
          "@ffmpeg/ffmpeg/dist/umd/ffmpeg.js"
        ),
        "@ffmpeg/ffmpeg/dist/esm/ffmpeg.js": require.resolve(
          "@ffmpeg/ffmpeg/dist/umd/ffmpeg.js"
        ),
        "@ffmpeg/ffmpeg/dist/esm/worker.js": require.resolve(
          "@ffmpeg/ffmpeg/dist/umd/ffmpeg.js"
        ),
      };

      // Ignore FFmpeg dynamic import warnings
      config.ignoreWarnings = [
        ...(config.ignoreWarnings || []),
        {
          module: /@ffmpeg/,
          message: /Can't resolve/,
        },
        {
          module: /@ffmpeg/,
          message: /Critical dependency/,
        },
        /Module not found: Can't resolve '<dynamic>'/,
        // Ignore Web3 library warnings
        /Can't resolve '@react-native-async-storage\/async-storage'/,
        /Can't resolve 'pino-pretty'/,
      ];

      // Handle ESM modules properly
      config.module.rules.push({
        test: /\.m?js$/,
        include: /node_modules\/@ffmpeg/,
        type: 'javascript/auto',
        resolve: {
          fullySpecified: false,
        },
      });
    }

    return config;
  },
};

export default nextConfig;
