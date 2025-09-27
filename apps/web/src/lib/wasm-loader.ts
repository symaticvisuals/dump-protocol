// Client-side loader for wasm-pack output served from public/wasm
// Usage: const wasm = await loadWasm();
//        await wasm.default(); // initialize if required by glue
//        // exported bindings available on the imported module

export async function loadWasm(): Promise<any> {
  if (typeof window === 'undefined') {
    throw new Error('WASM can only be loaded in the browser');
  }
  // Dynamically import from public path at runtime; bundler should not rewrite
  // eslint-disable-next-line @typescript-eslint/ban-ts-comment
  // @ts-ignore
  const mod = await import(/* webpackIgnore: true */ '/wasm/wasm.js');
  return mod;
}

