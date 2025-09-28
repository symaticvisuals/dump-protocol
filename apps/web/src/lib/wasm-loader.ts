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

  const mod = (await import(
    /* webpackIgnore: true */ "/wasm/wasm.js"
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
        // Bust client cache for wasm_bg.wasm by appending a build-scoped query.
        const buildId =
          (typeof window !== 'undefined' && (window as any).__NEXT_DATA__?.buildId) ||
          process.env.NEXT_PUBLIC_VERCEL_GIT_COMMIT_SHA ||
          process.env.NEXT_PUBLIC_WASM_VERSION ||
          '';
        const wasmUrl = buildId
          ? `/wasm/wasm_bg.wasm?v=${encodeURIComponent(String(buildId))}`
          : `/wasm/wasm_bg.wasm`;
        try {
          // wasm-pack's init accepts a string/Request/URL to override path
          await (mod.default as unknown as (p?: any) => Promise<void>)(wasmUrl);
        } catch {
          // Fallback to default path if paramized init isn't supported
          await (mod.default as unknown as () => Promise<void>)();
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
        (engine as any).free?.();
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
};
