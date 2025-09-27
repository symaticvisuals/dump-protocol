// Client-side loader for wasm-pack output served from public/wasm
// Usage: const wasm = await loadWasm();
//        await wasm.default(); // initialize if required by glue
//        // exported bindings available on the imported module

import { AlgorithmSelector } from './algoSelector';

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
  if (typeof window === 'undefined') {
    throw new Error('WASM can only be loaded in the browser');
  }
  // Dynamically import from public path at runtime; bundler should not rewrite
  // Dynamic import from a public path; instruct bundlers not to rewrite it.
  // Import from the public WASM directory
  // eslint-disable-next-line @typescript-eslint/ban-ts-comment
  // @ts-ignore
  const mod = (await import(/* webpackIgnore: true */ '/wasm/wasm.js')) as unknown as WasmGlueModule;
  return mod;
}

// Minimal wrapper expected by Upload component
type SecurityLevel = 'low' | 'medium' | 'high';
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

let dynamicEncryption: DynamicEncryption | null = null;

export const wasmLoader = {
  async initialize(): Promise<void> {
    if (initialized) return;
    
    try {
      const mod = await loadWasm();
      
      // Initialize WASM module
      if (typeof mod.init === 'function') {
        await mod.init();
      } else if (typeof mod.default === 'function') {
        await mod.default();
      }
      
      // Create DynamicEncryption instance
      if (mod.DynamicEncryption) {
        dynamicEncryption = new mod.DynamicEncryption();
        console.log('✅ DynamicEncryption instance created');
      }
      
      wasmModule = mod;
      initialized = true;
      console.log('✅ WASM module fully initialized');
    } catch (error) {
      console.error('❌ WASM initialization failed:', error);
      throw error;
    }
  },

  async processFileData(
    data: Uint8Array,
    filename: string,
    options: ProcessOptions
  ): Promise<ProcessResult> {
    try {
      if (!initialized || !dynamicEncryption) {
        console.log('🔄 Initializing WASM...');
        await this.initialize();
      }

      if (!dynamicEncryption) {
        throw new Error('DynamicEncryption not available');
      }

      // Get algorithm name from index using AlgorithmSelector
      const algorithmName = AlgorithmSelector.getAlgorithmByIndex(options.algorithmIndex);
      if (!algorithmName) {
        throw new Error(`Invalid algorithm index: ${options.algorithmIndex}`);
      }

      console.log(`🔐 Encrypting ${filename} with ${algorithmName}`);

      // Set algorithm
      dynamicEncryption.set_algorithm(algorithmName);

      // Set configuration based on security level
      const config = {
        security_level: options.securityLevel === 'low' ? 0 : options.securityLevel === 'medium' ? 1 : 2,
        filename: filename
      };
      dynamicEncryption.set_config(JSON.stringify(config));

      // Encrypt the data
      const encryptedData = dynamicEncryption.encrypt(data);
      
      console.log(`✅ Encryption successful: ${data.length} → ${encryptedData.length} bytes`);
      
      return { 
        success: true, 
        processedData: new Uint8Array(encryptedData)
      };

    } catch (error) {
      const msg = error instanceof Error ? error.message : String(error);
      console.error(`❌ WASM encryption failed for ${filename}:`, msg);
      return { success: false, error: msg };
    }
  },
};
