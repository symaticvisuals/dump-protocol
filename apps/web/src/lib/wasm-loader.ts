// Client-side loader for wasm-pack output served from public/wasm
// Usage: const wasm = await loadWasm();
//        await wasm.default(); // initialize if required by glue
//        // exported bindings available on the imported module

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
}

export async function loadWasm(): Promise<WasmGlueModule> {
  if (typeof window === "undefined") {
    throw new Error("WASM can only be loaded in the browser");
  }
  // Dynamically import from public path at runtime; bundler should not rewrite
  // Dynamic import from a public path; instruct bundlers not to rewrite it.
  // eslint-disable-next-line @typescript-eslint/ban-ts-comment
  // @ts-ignore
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

export const wasmLoader = {
  async initialize(): Promise<void> {
    if (initialized) return;
    const mod = await loadWasm();
    // wasm-pack glue usually exports a default init function
    if (typeof mod.default === "function") {
      await mod.default();
    }
    wasmModule = mod;
    initialized = true;
  },
  async processFileData(
    data: Uint8Array,
    _filename: string,
    _options: ProcessOptions
  ): Promise<ProcessResult> {
    // If your wasm exposes a bytes API (e.g., process_bytes), use it;
    // otherwise, return a no-op copy so the UI continues to work.
    try {
      if (!initialized) {
        // Best-effort lazy init
        await this.initialize();
      }
      const levelMap: Record<SecurityLevel, number> = {
        low: 0,
        medium: 1,
        high: 2,
      };
      const level = levelMap[_options.securityLevel] ?? 1;
      const fn: MaybeProcessBytes | undefined = wasmModule?.process_bytes;
      if (typeof fn === "function") {
        const out = await fn(data, _options.algorithmIndex, level);
        return { success: true, processedData: out };
      }
      // fallback: noop copy
      return { success: true, processedData: data.slice() };
    } catch (e) {
      const msg = e instanceof Error ? e.message : String(e);
      return { success: false, error: msg };
    }
  },
};
