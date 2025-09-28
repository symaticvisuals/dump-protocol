/* tslint:disable */
/* eslint-disable */
export function init(): void;
/**
 * Get list of available algorithms (legacy function)
 */
export function get_available_algorithms(): any[];
/**
 * Get algorithm information
 */
export function get_algorithm_info(algorithm_name: string): string;
/**
 * Legacy function for backwards compatibility
 */
export function greet(name: string): void;
/**
 * Check if a file path is supported by any algorithm
 */
export function is_file_supported(file_path: string): boolean;
/**
 * Get recommended algorithm for a file
 */
export function get_recommended_algorithm(file_path: string): string | undefined;
/**
 * Validate configuration for an algorithm
 */
export function validate_algorithm_config(algorithm_name: string, config_json: string): boolean;
/**
 * Shard a file into 10 encrypted shards
 */
export function shard_file_data(file_data: Uint8Array): string;
/**
 * Recombine shards back into original file with random ordering
 */
export function recombine_shards_data(shards_json: string, shard_map_json: string): string;
/**
 * Get sharding algorithm information
 */
export function get_sharding_info(): string;
/**
 * Dynamic encryption engine that can use different algorithms
 */
export class DynamicEncryption {
  free(): void;
  [Symbol.dispose](): void;
  /**
   * Create new dynamic encryption instance
   */
  constructor();
  /**
   * Set the encryption algorithm to use
   */
  set_algorithm(algorithm_name: string): void;
  /**
   * Set configuration for the current algorithm
   */
  set_config(config_json: string): void;
  /**
   * Get current algorithm name
   */
  get_current_algorithm(): string;
  /**
   * Encrypt data using the selected algorithm
   */
  encrypt(data: Uint8Array): Uint8Array;
  /**
   * Decrypt data using the selected algorithm
   */
  decrypt(encrypted_data: Uint8Array): Uint8Array;
}
/**
 * Encryption algorithm registry for dynamic selection
 */
export class EncryptionRegistry {
  private constructor();
  free(): void;
  [Symbol.dispose](): void;
  /**
   * Get list of available encryption algorithms (synced with AlgorithmSelector)
   */
  static get_available_algorithms(): any[];
  /**
   * Get algorithm information by name
   */
  static get_algorithm_info(algorithm_name: string): string;
  /**
   * Check if algorithm is available
   */
  static is_algorithm_available(algorithm_name: string): boolean;
  /**
   * Get algorithm by index (matches AlgorithmSelector indexing)
   */
  static get_algorithm_by_index(index: number): string | undefined;
}
/**
 * WASM-friendly wrapper for text file destruction
 */
export class TextDestructor {
  free(): void;
  [Symbol.dispose](): void;
  constructor();
  /**
   * Create destructor with custom configuration
   */
  static with_config(config_json: string): TextDestructor;
  /**
   * Set security level (0=Low, 1=Medium, 2=High)
   */
  set_security_level(level: number): void;
  /**
   * Set linguistic depth (0=Shallow, 1=Deep)
   */
  set_linguistic_depth(depth: number): void;
  /**
   * Set number of overwrite passes
   */
  set_overwrite_passes(passes: number): void;
  /**
   * Enable or disable verification between passes
   */
  set_verify_hash(verify: boolean): void;
  /**
   * Destroy a text file
   */
  destroy_file(file_path: string): string;
  /**
   * Destroy text data in memory (works in browser/serverless environments)
   */
  destroy_data(data: Uint8Array): Uint8Array;
  /**
   * Encrypt data using AES-256 (works in browser/serverless environments)
   */
  encrypt_data(data: Uint8Array): Uint8Array;
  /**
   * Decrypt data using AES-256
   */
  decrypt_data(encrypted_data: Uint8Array): Uint8Array;
  /**
   * Get current configuration as JSON
   */
  get_config(): string;
}

export type InitInput = RequestInfo | URL | Response | BufferSource | WebAssembly.Module;

export interface InitOutput {
  readonly memory: WebAssembly.Memory;
  readonly init: () => void;
  readonly __wbg_textdestructor_free: (a: number, b: number) => void;
  readonly textdestructor_new: () => number;
  readonly textdestructor_with_config: (a: number, b: number, c: number) => void;
  readonly textdestructor_set_security_level: (a: number, b: number) => void;
  readonly textdestructor_set_linguistic_depth: (a: number, b: number) => void;
  readonly textdestructor_set_overwrite_passes: (a: number, b: number) => void;
  readonly textdestructor_set_verify_hash: (a: number, b: number) => void;
  readonly textdestructor_destroy_file: (a: number, b: number, c: number, d: number) => void;
  readonly textdestructor_destroy_data: (a: number, b: number, c: number, d: number) => void;
  readonly textdestructor_encrypt_data: (a: number, b: number, c: number, d: number) => void;
  readonly textdestructor_decrypt_data: (a: number, b: number, c: number, d: number) => void;
  readonly textdestructor_get_config: (a: number, b: number) => void;
  readonly __wbg_encryptionregistry_free: (a: number, b: number) => void;
  readonly encryptionregistry_get_available_algorithms: (a: number) => void;
  readonly encryptionregistry_get_algorithm_info: (a: number, b: number, c: number) => void;
  readonly encryptionregistry_is_algorithm_available: (a: number, b: number) => number;
  readonly encryptionregistry_get_algorithm_by_index: (a: number, b: number) => void;
  readonly __wbg_dynamicencryption_free: (a: number, b: number) => void;
  readonly dynamicencryption_new: () => number;
  readonly dynamicencryption_set_algorithm: (a: number, b: number, c: number, d: number) => void;
  readonly dynamicencryption_set_config: (a: number, b: number, c: number, d: number) => void;
  readonly dynamicencryption_get_current_algorithm: (a: number, b: number) => void;
  readonly dynamicencryption_encrypt: (a: number, b: number, c: number, d: number) => void;
  readonly dynamicencryption_decrypt: (a: number, b: number, c: number, d: number) => void;
  readonly get_algorithm_info: (a: number, b: number, c: number) => void;
  readonly greet: (a: number, b: number) => void;
  readonly is_file_supported: (a: number, b: number) => number;
  readonly get_recommended_algorithm: (a: number, b: number, c: number) => void;
  readonly validate_algorithm_config: (a: number, b: number, c: number, d: number, e: number) => void;
  readonly shard_file_data: (a: number, b: number, c: number) => void;
  readonly recombine_shards_data: (a: number, b: number, c: number, d: number, e: number) => void;
  readonly get_sharding_info: (a: number) => void;
  readonly get_available_algorithms: (a: number) => void;
  readonly __wbindgen_export_0: (a: number) => void;
  readonly __wbindgen_export_1: (a: number, b: number, c: number) => void;
  readonly __wbindgen_export_2: (a: number, b: number) => number;
  readonly __wbindgen_export_3: (a: number, b: number, c: number, d: number) => number;
  readonly __wbindgen_add_to_stack_pointer: (a: number) => number;
  readonly __wbindgen_start: () => void;
}

export type SyncInitInput = BufferSource | WebAssembly.Module;
/**
* Instantiates the given `module`, which can either be bytes or
* a precompiled `WebAssembly.Module`.
*
* @param {{ module: SyncInitInput }} module - Passing `SyncInitInput` directly is deprecated.
*
* @returns {InitOutput}
*/
export function initSync(module: { module: SyncInitInput } | SyncInitInput): InitOutput;

/**
* If `module_or_path` is {RequestInfo} or {URL}, makes a request and
* for everything else, calls `WebAssembly.instantiate` directly.
*
* @param {{ module_or_path: InitInput | Promise<InitInput> }} module_or_path - Passing `InitInput` directly is deprecated.
*
* @returns {Promise<InitOutput>}
*/
export default function __wbg_init (module_or_path?: { module_or_path: InitInput | Promise<InitInput> } | InitInput | Promise<InitInput>): Promise<InitOutput>;
