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
    "text_dump_a",      // 0: Text file destruction with linguistic pattern removal
    "text_dump_b"       // 1: Character frequency flattening algorithm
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
   * Enhanced with better error handling and timeout protection
   */
  private static async getRandomnessFromPyth(): Promise<AlgorithmSelectionResult | null> {
    try {
      console.log('🔮 Attempting Pyth Network randomness...');
      
      // Use BTC/USD price feed as entropy source with timeout protection
      const controller = new AbortController();
      const timeoutId = setTimeout(() => controller.abort(), 5000); // 5 second timeout
      
      const response = await fetch('/api/pyth-random', {
        signal: controller.signal,
        headers: {
          'Accept': 'application/json',
          'Cache-Control': 'no-cache'
        }
      });
      
      clearTimeout(timeoutId);
      if (!response.ok) {
        const errorText = await response.text().catch(() => 'Unknown error');
        throw new Error(`Pyth API failed: ${response.status} - ${errorText}`);
      }

      const data: PythPriceData = await response.json();
      
      // Validate response data
      if (!data.price || !data.publishTime) {
        throw new Error('Invalid Pyth response: missing price or publishTime');
      }
      // Use price and publish time as entropy sources
      const priceEntropy = parseInt(data.price.slice(-6), 10) || 0; // Last 6 digits of price
      const timeEntropy = data.publishTime % 1000000; // Last 6 digits of timestamp

      // Combine entropy sources for randomness verification
      const combinedEntropy = priceEntropy + timeEntropy;
      
      // Use actual randomness now that we have multiple algorithms implemented
      const algorithmIndex = combinedEntropy % this.ALGORITHMS.length;

      console.log(`✅ Pyth Success - Price: ${data.price}, Time: ${data.publishTime}, Index: ${algorithmIndex} (${this.ALGORITHMS[algorithmIndex]})`);

      return {
        algorithmIndex,
        algorithmName: this.ALGORITHMS[algorithmIndex],
        randomValue: combinedEntropy,
        timestamp: new Date(data.publishTime * 1000),
        source: "pyth",
      };
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : String(error);
      console.warn(`⚠️ Pyth failed: ${errorMessage} - Using fallback randomness`);
      return null;
    }
  }

  /**
   * Fallback randomness using Web Crypto API
   * Uses actual randomness to select from available algorithms
   */
  private static async getFallbackRandomness(): Promise<AlgorithmSelectionResult> {
    const array = new Uint32Array(1);
    crypto.getRandomValues(array);

    const randomValue = array[0];
    // Use actual randomness now that we have multiple algorithms implemented
    const algorithmIndex = randomValue % this.ALGORITHMS.length;

    console.log(`🎲 Fallback Randomness Active - Value: ${randomValue}, Selected Index: ${algorithmIndex} (${this.ALGORITHMS[algorithmIndex]})`);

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
