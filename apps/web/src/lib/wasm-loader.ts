// Client-side loader for wasm-pack output served from public/wasm
// Usage: const wasm = await loadWasm();
//        await wasm.default(); // initialize if required by glue
//        // exported bindings available on the imported module

import { AlgorithmSelector } from "./algoSelector";

type MaybeProcessBytes = (
  data: Uint8Array,
  algorithmIndex: number,
  level: number
) => Uint8Array | Promise<Uint8Array>;

interface WasmGlueModule {
  // wasm-pack glue typically exposes a default initializer
  default?: () => Promise<void> | void;
  // Optional bytes-based API you can export from Rust
  process_bytes?: MaybeProcessBytes;
  // New WASM functions we created
  DynamicEncryption?: new () => DynamicEncryption;
  EncryptionRegistry?: EncryptionRegistry;
  init?: () => Promise<void>;
  // Sharding functions
  shard_file_data?: (file_data: Uint8Array) => string;
  recombine_shards_data?: (
    shards_json: string,
    shard_map_json: string
  ) => string;
  get_sharding_info?: () => string;
}

interface DynamicEncryption {
  set_algorithm(algorithm: string): void;
  set_config(config: string): void;
  encrypt(data: Uint8Array): Uint8Array;
  get_current_algorithm(): string;
}

interface EncryptionRegistry {
  get_algorithm_by_index(index: number): string | null;
  is_algorithm_available(algorithm: string): boolean;
}

export async function loadWasm(): Promise<WasmGlueModule> {
  if (typeof window === "undefined") {
    throw new Error("WASM can only be loaded in the browser");
  }

  // Build a versioned URL for the glue to avoid stale caching between deploys
  const buildId =
    (typeof window !== "undefined" &&
      (window as { __NEXT_DATA__?: { buildId?: string } }).__NEXT_DATA__
        ?.buildId) ||
    process.env.NEXT_PUBLIC_VERCEL_GIT_COMMIT_SHA ||
    process.env.NEXT_PUBLIC_WASM_VERSION ||
    "";
  const glueUrl = buildId
    ? `/wasm/wasm.js?v=${encodeURIComponent(String(buildId))}`
    : `/wasm/wasm.js`;

  const mod = (await import(
    /* webpackIgnore: true */ glueUrl
  )) as unknown as WasmGlueModule;

  return mod;
}

// Minimal wrapper expected by Upload component
type SecurityLevel = "low" | "medium" | "high";
export interface ProcessOptions {
  securityLevel: SecurityLevel;
  algorithmIndex: number;
}

export interface ProcessResult {
  success: boolean;
  processedData?: Uint8Array;
  error?: string;
}

export interface ShardingResult {
  success: boolean;
  shards?: EncryptedShard[];
  shard_map?: ShardMetadata;
  error?: string;
}

export interface EncryptedShard {
  index: number;
  data: number[];
  hmac: number[];
  iv: number[];
  original_size: number;
}

export interface ShardMetadata {
  original_file_size: number;
  original_hash: number[];
  shard_sizes: number[];
  created_at: string;
  master_salt: number[];
  verification_nonce: number[];
}

let wasmModule: WasmGlueModule | null = null;
let initialized = false;

// We avoid holding a single global DynamicEncryption instance because
// concurrent calls can cause re-entrant borrows in wasm-bindgen, leading to
// "recursive use of an object" aliasing errors. We'll instantiate per-call.

export const wasmLoader = {
  async initialize(): Promise<void> {
    if (initialized) return;

    try {
      const mod = await loadWasm();

      // Initialize WASM module
      // Important: call the default loader first to instantiate the module,
      // then invoke optional exported `init` (which expects `wasm` to exist).
      if (typeof mod.default === "function") {
        // Bust client cache for wasm_bg.wasm by appending a build-scoped query
        // and force network fetch via Request cache control.
        const buildId =
          (typeof window !== "undefined" &&
            (window as { __NEXT_DATA__?: { buildId?: string } }).__NEXT_DATA__
              ?.buildId) ||
          process.env.NEXT_PUBLIC_VERCEL_GIT_COMMIT_SHA ||
          process.env.NEXT_PUBLIC_WASM_VERSION ||
          "";
        const wasmUrl = buildId
          ? `/wasm/wasm_bg.wasm?v=${encodeURIComponent(String(buildId))}`
          : `/wasm/wasm_bg.wasm`;
        const req = new Request(wasmUrl, { cache: "no-store" });
        try {
          // wasm-pack's init accepts a string/Request/URL to override path
          await (
            mod.default as unknown as (p?: Request | string) => Promise<void>
          )(req);
        } catch (e) {
          console.warn(
            "WASM init with Request failed, retrying with URL:",
            (e as Error)?.message
          );
          try {
            await (mod.default as unknown as (p?: string) => Promise<void>)(
              wasmUrl
            );
          } catch {
            // Fallback to default path if parameterized init isn't supported
            await (mod.default as unknown as () => Promise<void>)();
          }
        }
      }
      if (typeof mod.init === "function") {
        await mod.init();
      }

      // Defer creating DynamicEncryption until processing time to avoid
      // long-lived borrows across concurrent operations.

      wasmModule = mod;
      initialized = true;
      console.log("✅ WASM module fully initialized");
      // Sanity check sharding exports are present in this build
      if (
        typeof mod.shard_file_data !== "function" ||
        typeof mod.recombine_shards_data !== "function"
      ) {
        console.warn(
          "WASM sharding exports not found on module. Available keys:",
          Object.keys(mod)
        );
      }
    } catch (error) {
      console.error("❌ WASM initialization failed:", error);
      throw error;
    }
  },
  async processFileData(
    data: Uint8Array,
    filename: string,
    options: ProcessOptions
  ): Promise<ProcessResult> {
    try {
      if (!initialized) {
        console.log("🔄 Initializing WASM...");
        await this.initialize();
      }

      // Create a fresh encryption engine per operation to avoid
      // wasm-bindgen re-entrancy/aliasing errors under concurrency.
      const EngineCtor = wasmModule?.DynamicEncryption;
      if (!EngineCtor) throw new Error("DynamicEncryption not available");
      const engine = new EngineCtor();

      // Get algorithm name from index using AlgorithmSelector
      const algorithmName = AlgorithmSelector.getAlgorithmByIndex(
        options.algorithmIndex
      );
      if (!algorithmName) {
        throw new Error(`Invalid algorithm index: ${options.algorithmIndex}`);
      }

      console.log(`🔐 Encrypting ${filename} with ${algorithmName}`);

      // Set algorithm
      engine.set_algorithm(algorithmName);

      // Set configuration based on security level
      const config = {
        security_level:
          options.securityLevel === "low"
            ? 0
            : options.securityLevel === "medium"
            ? 1
            : 2,
        filename: filename,
      };
      engine.set_config(JSON.stringify(config));

      // Encrypt the data
      const encryptedData = engine.encrypt(data);
      // Explicitly free the engine to release internal borrows
      try {
        (engine as { free?: () => void }).free?.();
      } catch {}

      console.log(
        `✅ Encryption successful: ${data.length} → ${encryptedData.length} bytes`
      );

      return {
        success: true,
        processedData: new Uint8Array(encryptedData),
      };
    } catch (error) {
      const msg = error instanceof Error ? error.message : String(error);
      console.error(`❌ WASM encryption failed for ${filename}:`, msg);
      return { success: false, error: msg };
    }
  },

  async shardFileData(
    data: Uint8Array,
    filename: string
  ): Promise<ShardingResult> {
    try {
      if (!initialized) {
        console.log("🔄 Initializing WASM for sharding...");
        await this.initialize();
      }

      if (!wasmModule) {
        throw new Error("WASM module not loaded");
      }

      // Access the sharding function from the loaded module
      console.log(`🔍 Debugging - wasmModule type:`, typeof wasmModule);
      console.log(
        `🔍 Debugging - wasmModule keys:`,
        Object.keys(wasmModule || {})
      );
      console.log(
        `🔍 Debugging - shard_file_data on module:`,
        typeof (wasmModule as any)?.shard_file_data
      );

      // Try to access the function from the module - it should be a direct export
      let shardFunction = (wasmModule as any).shard_file_data;

      // If not found on the main module, try importing directly
      if (!shardFunction || typeof shardFunction !== "function") {
        console.log(
          `🔍 Function not found on main module, trying direct import...`
        );
        try {
          const buildId =
            (typeof window !== "undefined" &&
              (window as { __NEXT_DATA__?: { buildId?: string } }).__NEXT_DATA__
                ?.buildId) ||
            process.env.NEXT_PUBLIC_VERCEL_GIT_COMMIT_SHA ||
            process.env.NEXT_PUBLIC_WASM_VERSION ||
            "";
          const directUrl = buildId
            ? `/wasm/wasm.js?v=${encodeURIComponent(String(buildId))}`
            : `/wasm/wasm.js`;
          const directModule = await import(
            /* webpackIgnore: true */ directUrl
          );
          if (typeof (directModule as any)?.default === "function") {
            const wasmUrl = buildId
              ? `/wasm/wasm_bg.wasm?v=${encodeURIComponent(String(buildId))}`
              : `/wasm/wasm_bg.wasm`;
            try {
              await (directModule as any).default(
                new Request(wasmUrl, { cache: "no-store" })
              );
            } catch {
              await (directModule as any).default(wasmUrl);
            }
          }
          console.log(`🔍 Direct import keys:`, Object.keys(directModule));
          shardFunction = directModule.shard_file_data;
          console.log(
            `🔍 Direct import shard_file_data:`,
            typeof shardFunction
          );
        } catch (importError) {
          console.error(`🔍 Direct import failed:`, importError);
        }
      }

      if (!shardFunction || typeof shardFunction !== "function") {
        throw new Error(
          `shard_file_data function not available on WASM module. Type: ${typeof shardFunction}`
        );
      }

      console.log(`🔗 Sharding ${filename} into 10 encrypted shards...`);
      console.log(`🔍 Data input type: ${typeof data}, length: ${data.length}`);
      console.log(`🔍 Data constructor: ${data.constructor.name}`);
      console.log(`🔍 Is Uint8Array: ${data instanceof Uint8Array}`);

      // Ensure data is a proper Uint8Array
      let properData = data;
      if (!(data instanceof Uint8Array)) {
        console.log(`🔧 Converting data to Uint8Array...`);
        properData = new Uint8Array(data);
        console.log(
          `🔍 Converted data type: ${typeof properData}, length: ${
            properData.length
          }`
        );
        console.log(
          `🔍 Converted data constructor: ${properData.constructor.name}`
        );
      }

      // Call the WASM sharding function
      try {
        const resultJson = shardFunction(properData);
        console.log(`🔍 Raw WASM result type: ${typeof resultJson}`);
      } catch (error) {
        console.error(`🔍 WASM function call error:`, error);
        console.error(
          `🔍 Error type: ${typeof error}, message: ${error.message}`
        );
        throw error;
      }

      const resultJson = shardFunction(properData);
      const result = JSON.parse(resultJson);

      console.log(`✅ Sharding successful: ${filename} → 10 shards`);

      return {
        success: true,
        shards: result.shards,
        shard_map: result.shard_map,
      };
    } catch (error) {
      const msg = error instanceof Error ? error.message : String(error);
      console.error(`❌ WASM sharding failed for ${filename}:`, msg);
      return { success: false, error: msg };
    }
  },

  async recombineShards(
    shards: EncryptedShard[],
    shardMap: ShardMetadata,
    filename: string
  ): Promise<{ success: boolean; data?: Uint8Array; error?: string }> {
    try {
      if (!initialized) {
        console.log("🔄 Initializing WASM for recombination...");
        await this.initialize();
      }

      if (!wasmModule) {
        throw new Error("WASM module not loaded");
      }

      // Access the recombination function from the loaded module
      const recombineFunction = wasmModule.recombine_shards_data;
      if (!recombineFunction) {
        throw new Error(
          "recombine_shards_data function not available on WASM module"
        );
      }

      console.log(`🔗 Recombining shards for ${filename}...`);

      const shardsJson = JSON.stringify(shards);
      const shardMapJson = JSON.stringify(shardMap);

      const resultJson = recombineFunction(shardsJson, shardMapJson);
      const result = JSON.parse(resultJson);

      // Decode base64 combined file data
      const binaryString = atob(result.combined_file_base64);
      const data = new Uint8Array(binaryString.length);
      for (let i = 0; i < binaryString.length; i++) {
        data[i] = binaryString.charCodeAt(i);
      }

      console.log(`✅ Recombination successful: 10 shards → ${filename}`);

      return {
        success: true,
        data: data,
      };
    } catch (error) {
      const msg = error instanceof Error ? error.message : String(error);
      console.error(`❌ WASM recombination failed for ${filename}:`, msg);
      return { success: false, error: msg };
    }
  },

  getShardingInfo(): string {
    try {
      if (!wasmModule) {
        return JSON.stringify({
          name: "sharding",
          description: "Secure file sharding algorithm",
          shard_count: 10,
          available: false,
        });
      }

      const infoFunction = wasmModule.get_sharding_info;
      if (!infoFunction) {
        return JSON.stringify({
          name: "sharding",
          description: "Secure file sharding algorithm",
          shard_count: 10,
          available: false,
        });
      }
      return infoFunction();
    } catch (error) {
      console.error("Failed to get sharding info:", error);
      return JSON.stringify({ error: "Failed to get sharding info" });
    }
  },
};
