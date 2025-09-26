// Template WASM loader for crypto operations
let wasmModule: typeof import('wasm') | null = null;

export async function loadWasmModule() {
  if (wasmModule) {
    return wasmModule;
  }

  try {
    // Dynamic import of the WASM module
    const wasm = await import('wasm');
    await wasm.init();
    wasmModule = wasm;
    return wasmModule;
  } catch (error) {
    console.error('Failed to load WASM module:', error);
    throw new Error('WASM module loading failed');
  }
}

export async function hashWithWasm(data: Uint8Array): Promise<Uint8Array> {
  const wasm = await loadWasmModule();
  const engine = new wasm.CryptoEngine();
  return engine.sha256_hash(data);
}

export async function encryptWithWasm(data: Uint8Array): Promise<Uint8Array> {
  const wasm = await loadWasmModule();
  const engine = new wasm.CryptoEngine();
  return engine.encrypt_data_template(data);
}

export async function generateRandomBytesWasm(length: number): Promise<Uint8Array> {
  const wasm = await loadWasmModule();
  const engine = new wasm.CryptoEngine();
  return engine.generate_random_bytes(length);
}