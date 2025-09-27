declare module '/wasm/wasm.js' {
  export interface DynamicEncryption {
    set_algorithm(algorithm: string): void;
    set_config(config: string): void;
    encrypt(data: Uint8Array): Uint8Array;
    get_current_algorithm(): string;
  }

  export interface EncryptionRegistry {
    get_algorithm_by_index(index: number): string | null;
    is_algorithm_available(algorithm: string): boolean;
  }

  export const DynamicEncryption: new () => DynamicEncryption;
  export const EncryptionRegistry: EncryptionRegistry;
  export function init(): Promise<void>;
  export default function(): Promise<void>;
}
