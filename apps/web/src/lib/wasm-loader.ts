// Client-side loader for wasm-pack output served from public/wasm
// Usage: const wasm = await loadWasm();
//        await wasm.default(); // initialize if required by glue
//        // exported bindings available on the imported module

export async function loadWasm(): Promise<unknown> {
  if (typeof window === 'undefined') {
    throw new Error('WASM can only be loaded in the browser');
  }
  // Dynamically import from public path at runtime; bundler should not rewrite
  // eslint-disable-next-line @typescript-eslint/ban-ts-comment
  // @ts-ignore
  const mod = await import(/* webpackIgnore: true */ '/wasm/wasm.js');
  return mod as unknown;
}

// Minimal wrapper expected by Upload component
type SecurityLevel = 'low' | 'medium' | 'high';
export interface ProcessOptions {
  securityLevel: SecurityLevel;
  algorithmIndex: number;
}

interface ProcessResult {
  success: boolean;
  processedData?: Uint8Array;
  error?: string;
}

let wasmModule: { default?: () => Promise<void> | void } | null = null;
let initialized = false;

export const wasmLoader = {
  async initialize(): Promise<void> {
    if (initialized) return;
    const mod = (await loadWasm()) as { default?: () => Promise<void> | void };
    // wasm-pack glue usually exports a default init function
    if (typeof mod.default === 'function') {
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
    // If there is a specific exported function in your wasm glue
    // you can call it here via wasmModule?.<fn>. For now, perform a no-op
    // transformation and return the input data to keep the pipeline working.
    try {
      if (!initialized) {
        // Best-effort lazy init
        await this.initialize();
      }
      const copy = data.slice();
      return { success: true, processedData: copy };
    } catch (e) {
      const msg = e instanceof Error ? e.message : String(e);
      return { success: false, error: msg };
    }
  },
};
