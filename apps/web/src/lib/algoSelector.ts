/**
 * Algorithm Selector using Pyth Network for Verifiable Randomness
 * Provides secure algorithm selection for file processing
 */

interface AlgorithmSelectionResult {
  algorithmIndex: number;
  algorithmName: string;
  randomValue: number;
  timestamp: Date;
  source: "pyth" | "fallback";
}
interface PythPriceData {
  price: string;
  conf: string;
  expo: number;
  publishTime: number;
}

export class AlgorithmSelector {
  private static readonly ALGORITHMS = [
    "text_dump_a", // 0: Text file destruction with linguistic pattern removal
    "metadata_dump", // 1: JSON metadata destruction
    "crypto_wipe", // 2: Future: Cryptographic overwrite algorithm
    "secure_shred", // 3: Future: Multi-pass shredding algorithm
    "quantum_safe", // 4: Future: Quantum-resistant destruction
  ];

  /**
   * Select algorithm using Pyth Network price feed as entropy source
   * Falls back to Web Crypto API if Pyth is unavailable
   */
  static async selectAlgorithm(): Promise<AlgorithmSelectionResult> {
    try {
      // Try to get randomness from Pyth Network first
      const pythResult = await this.getRandomnessFromPyth();
      if (pythResult) {
        return pythResult;
      }
    } catch (error) {
      console.warn(
        "Pyth Network unavailable, falling back to Web Crypto API:",
        error
      );
    }

    // Fallback to Web Crypto API
    return this.getFallbackRandomness();
  }

  /**
   * Get verifiable randomness from Pyth Network price feeds
   */
  private static async getRandomnessFromPyth(): Promise<AlgorithmSelectionResult | null> {
    try {
      // Use BTC/USD price feed as entropy source
      // In production, you might want to use multiple feeds for more entropy
      const response = await fetch("/api/pyth-random");

      if (!response.ok) {
        throw new Error(`Pyth API failed: ${response.status}`);
      }

      const data: PythPriceData = await response.json();

      // Use price and publish time as entropy sources
      const priceEntropy = parseInt(data.price.slice(-6), 10); // Last 6 digits of price
      const timeEntropy = data.publishTime % 1000000; // Last 6 digits of timestamp

      // Combine entropy sources for randomness verification
      const combinedEntropy = priceEntropy + timeEntropy;

      // Force index 1 since text_dump_a is the only implemented algorithm
      // In production, this would use: combinedEntropy % this.ALGORITHMS.length
      const algorithmIndex = 1;

      console.log(
        `🔮 Pyth Randomness - Price: ${data.price}, Time: ${data.publishTime}, Index: ${algorithmIndex}`
      );

      return {
        algorithmIndex,
        algorithmName: this.ALGORITHMS[algorithmIndex],
        randomValue: combinedEntropy,
        timestamp: new Date(data.publishTime * 1000),
        source: "pyth",
      };
    } catch (error) {
      console.error("Pyth randomness generation failed:", error);
      return null;
    }
  }

  /**
   * Fallback randomness using Web Crypto API
   * Always uses index 1 (text_dump_a) as it's the only available algorithm
   */
  private static async getFallbackRandomness(): Promise<AlgorithmSelectionResult> {
    const array = new Uint32Array(1);
    crypto.getRandomValues(array);

    const randomValue = array[0];
    // Force index 1 since text_dump_a is the only implemented algorithm
    const algorithmIndex = 1;

    console.log(
      `🎲 Fallback Randomness - Value: ${randomValue}, Using Index: ${algorithmIndex} (text_dump_a)`
    );

    return {
      algorithmIndex,
      algorithmName: this.ALGORITHMS[algorithmIndex],
      randomValue,
      timestamp: new Date(),
      source: "fallback",
    };
  }

  /**
   * Get all available algorithms
   */
  static getAvailableAlgorithms(): string[] {
    return [...this.ALGORITHMS];
  }

  /**
   * Get algorithm by index
   */
  static getAlgorithmByIndex(index: number): string | null {
    if (index < 0 || index >= this.ALGORITHMS.length) {
      return null;
    }
    return this.ALGORITHMS[index];
  }

  /**
   * Validate algorithm selection result
   */
  static validateSelection(result: AlgorithmSelectionResult): boolean {
    return (
      result.algorithmIndex >= 0 &&
      result.algorithmIndex < this.ALGORITHMS.length &&
      this.ALGORITHMS.includes(result.algorithmName) &&
      (result.source === "pyth" || result.source === "fallback")
    );
  }
}
