/**
 * Integration Helper for AlgorithmSelector + WASM Dynamic Encryption
 * Bridges the gap between your algorithm selection and WASM execution
 */

import init, { DynamicEncryption, EncryptionRegistry } from './pkg/wasm.js';

interface AlgorithmSelectionResult {
  algorithmIndex: number;
  algorithmName: string;
  randomValue: number;
  timestamp: Date;
  source: 'pyth' | 'fallback';
}

interface EncryptionResult {
  encryptedData: Uint8Array;
  algorithm: string;
  timestamp: Date;
  metadata: {
    originalSize: number;
    encryptedSize: number;
    selectionSource: 'pyth' | 'fallback';
    randomValue: number;
  };
}

export class WasmEncryptionBridge {
  private wasmInitialized = false;
  private dynamicEncryption: DynamicEncryption | null = null;

  /**
   * Initialize WASM module
   */
  async initialize(): Promise<void> {
    if (this.wasmInitialized) return;
    
    try {
      await init();
      this.dynamicEncryption = new DynamicEncryption();
      this.wasmInitialized = true;
      console.log('✅ WASM Encryption Bridge initialized');
    } catch (error) {
      console.error('❌ WASM initialization failed:', error);
      throw error;
    }
  }

  /**
   * Validate that AlgorithmSelector result is compatible with WASM
   */
  validateAlgorithmSelection(selection: AlgorithmSelectionResult): boolean {
    if (!this.wasmInitialized || !this.dynamicEncryption) {
      console.error('WASM not initialized');
      return false;
    }

    // Check if algorithm is available in WASM
    const isAvailable = EncryptionRegistry.is_algorithm_available(selection.algorithmName);
    
    if (!isAvailable) {
      console.error(`Algorithm ${selection.algorithmName} not available in WASM`);
      return false;
    }

    // Validate index matches
    const wasmAlgorithm = EncryptionRegistry.get_algorithm_by_index(selection.algorithmIndex);
    if (wasmAlgorithm !== selection.algorithmName) {
      console.error(`Index mismatch: AlgorithmSelector[${selection.algorithmIndex}] = ${selection.algorithmName}, WASM[${selection.algorithmIndex}] = ${wasmAlgorithm}`);
      return false;
    }

    return true;
  }

  /**
   * Encrypt data using algorithm selected by AlgorithmSelector
   */
  async encryptWithSelection(
    data: Uint8Array, 
    selection: AlgorithmSelectionResult,
    config?: Record<string, any>
  ): Promise<EncryptionResult> {
    if (!this.wasmInitialized || !this.dynamicEncryption) {
      throw new Error('WASM not initialized. Call initialize() first.');
    }

    // Validate selection
    if (!this.validateAlgorithmSelection(selection)) {
      throw new Error(`Invalid algorithm selection: ${selection.algorithmName}`);
    }

    try {
      // Set algorithm in WASM
      this.dynamicEncryption.set_algorithm(selection.algorithmName);
      
      // Set configuration if provided
      if (config) {
        this.dynamicEncryption.set_config(JSON.stringify(config));
      }

      // Encrypt data
      const encryptedData = this.dynamicEncryption.encrypt(data);
      
      console.log(`🔐 Encrypted with ${selection.algorithmName} (${selection.source} randomness)`);

      return {
        encryptedData: new Uint8Array(encryptedData),
        algorithm: selection.algorithmName,
        timestamp: new Date(),
        metadata: {
          originalSize: data.length,
          encryptedSize: encryptedData.length,
          selectionSource: selection.source,
          randomValue: selection.randomValue,
        }
      };
    } catch (error) {
      console.error(`Encryption failed with ${selection.algorithmName}:`, error);
      throw error;
    }
  }

  /**
   * Get algorithm information from WASM
   */
  getAlgorithmInfo(algorithmName: string): any {
    if (!this.wasmInitialized) {
      throw new Error('WASM not initialized');
    }

    try {
      const info = EncryptionRegistry.get_algorithm_info(algorithmName);
      return JSON.parse(info);
    } catch (error) {
      console.error(`Failed to get info for ${algorithmName}:`, error);
      return null;
    }
  }

  /**
   * Get all available algorithms from WASM
   */
  getAvailableAlgorithms(): string[] {
    if (!this.wasmInitialized) {
      throw new Error('WASM not initialized');
    }

    return EncryptionRegistry.get_available_algorithms();
  }

  /**
   * Verify algorithm synchronization between AlgorithmSelector and WASM
   */
  verifyAlgorithmSync(): { 
    synchronized: boolean; 
    mismatches: Array<{ index: number; selector: string; wasm: string | null }> 
  } {
    if (!this.wasmInitialized) {
      throw new Error('WASM not initialized');
    }

    // AlgorithmSelector algorithms (from your code)
    const selectorAlgorithms = [
      "text_dump_a",      // 0
      "metadata_dump",    // 1  
      "crypto_wipe",      // 2
      "secure_shred",     // 3
      "quantum_safe"      // 4
    ];

    const mismatches: Array<{ index: number; selector: string; wasm: string | null }> = [];

    for (let i = 0; i < selectorAlgorithms.length; i++) {
      const selectorAlg = selectorAlgorithms[i];
      const wasmAlg = EncryptionRegistry.get_algorithm_by_index(i);
      
      if (selectorAlg !== wasmAlg) {
        mismatches.push({
          index: i,
          selector: selectorAlg,
          wasm: wasmAlg
        });
      }
    }

    return {
      synchronized: mismatches.length === 0,
      mismatches
    };
  }

  /**
   * Test encryption with all algorithms
   */
  async testAllAlgorithms(): Promise<Record<string, boolean>> {
    if (!this.wasmInitialized || !this.dynamicEncryption) {
      throw new Error('WASM not initialized');
    }

    const testData = new TextEncoder().encode("Test data for algorithm validation");
    const results: Record<string, boolean> = {};

    const algorithms = ["text_dump_a", "metadata_dump", "crypto_wipe", "secure_shred", "quantum_safe"];

    for (const algorithm of algorithms) {
      try {
        this.dynamicEncryption.set_algorithm(algorithm);
        const encrypted = this.dynamicEncryption.encrypt(testData);
        results[algorithm] = encrypted.length > 0;
        console.log(`✅ ${algorithm}: ${encrypted.length} bytes`);
      } catch (error) {
        results[algorithm] = false;
        console.error(`❌ ${algorithm}: ${error}`);
      }
    }

    return results;
  }
}

// Export singleton instance
export const wasmBridge = new WasmEncryptionBridge();
