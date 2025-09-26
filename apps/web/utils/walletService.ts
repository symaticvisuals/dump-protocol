import {
  createModularAccountAlchemyClient,
  AlchemySmartAccountClient,
} from "@account-kit/smart-contracts";
import { sepolia, Chain } from "@account-kit/infra";
import { LocalAccountSigner, type Hex } from "@aa-sdk/core";

// Types for better type safety
interface UserOperation {
  target: Hex;
  data: Hex;
  value?: bigint;
}

interface SendResult {
  success: boolean;
  userOpHash: string;
  txHash: Hex;
}

interface SignResult {
  success: boolean;
  signature: Hex;
}

interface InitResult {
  success: boolean;
  address: Hex;
}

// Configuration
const ALCHEMY_API_KEY = process.env.ALCHEMY_API_KEY || "";
const PRIVATE_KEY = (process.env.PRIVATE_KEY || "0x") as Hex;

class AlchemySmartWallet {
  private apiKey: string;
  private privateKey: Hex;
  private chain: Chain;
  private client: AlchemySmartAccountClient | null = null;
  private address: Hex | null = null;

  constructor(apiKey: string, privateKey: Hex, chain: Chain = sepolia) {
    this.apiKey = apiKey;
    this.privateKey = privateKey;
    this.chain = chain;
  }

  /**
   * Initialize the smart wallet client
   */
  async initialize(): Promise<InitResult> {
    try {
      // Create a signer from the private key
      const signer = LocalAccountSigner.privateKeyToAccountSigner(
        this.privateKey
      );

      // Create the modular account client
      this.client = await createModularAccountAlchemyClient({
        apiKey: this.apiKey,
        chain: this.chain,
        signer,
      });

      // Get the smart wallet address
      this.address = this.client.getAddress();

      console.log("Smart Wallet initialized successfully!");
      console.log("Smart Wallet Address:", this.address);

      return {
        success: true,
        address: this.address,
      };
    } catch (error) {
      console.error("Error initializing smart wallet:", error);
      throw error;
    }
  }

  /**
   * Get the smart wallet address
   */
  getAddress(): Hex {
    if (!this.address) {
      throw new Error("Wallet not initialized. Call initialize() first.");
    }
    return this.address;
  }

  /**
   * Send a user operation (transaction)
   */
  async sendUserOperation(
    target: Hex,
    data: Hex,
    value: bigint = 0n
  ): Promise<SendResult> {
    try {
      if (!this.client) {
        throw new Error("Wallet not initialized. Call initialize() first.");
      }

      const result = await this.client.sendUserOperation({
        uo: {
          target,
          data,
          value,
        },
      });

      console.log("User operation sent:", result.hash);

      // Wait for the transaction to be mined
      const txHash = await this.client.waitForUserOperationTransaction(result);

      console.log("Transaction mined:", txHash);

      return {
        success: true,
        userOpHash: result.hash,
        txHash,
      };
    } catch (error) {
      console.error("Error sending user operation:", error);
      throw error;
    }
  }

  /**
   * Send ETH to an address
   */
  async sendEth(to: Hex, amount: bigint): Promise<SendResult> {
    try {
      const result = await this.sendUserOperation(
        to,
        "0x" as Hex, // Empty data for ETH transfer
        amount
      );

      return result;
    } catch (error) {
      console.error("Error sending ETH:", error);
      throw error;
    }
  }

  /**
   * Sign a message
   */
  async signMessage(message: string): Promise<SignResult> {
    try {
      if (!this.client) {
        throw new Error("Wallet not initialized. Call initialize() first.");
      }

      const signature = await this.client.signMessage({ message });

      console.log("Message signed successfully");

      return {
        success: true,
        signature,
      };
    } catch (error) {
      console.error("Error signing message:", error);
      throw error;
    }
  }

  /**
   * Sign typed data (EIP-712)
   */
  async signTypedData(typedData: any): Promise<SignResult> {
    try {
      if (!this.client) {
        throw new Error("Wallet not initialized. Call initialize() first.");
      }

      const signature = await this.client.signTypedData(typedData);

      console.log("Typed data signed successfully");

      return {
        success: true,
        signature,
      };
    } catch (error) {
      console.error("Error signing typed data:", error);
      throw error;
    }
  }

  /**
   * Batch multiple transactions
   */
  async sendBatchTransactions(calls: UserOperation[]): Promise<SendResult> {
    try {
      if (!this.client) {
        throw new Error("Wallet not initialized. Call initialize() first.");
      }

      const result = await this.client.sendUserOperation({
        uo: calls,
      });

      console.log("Batch user operation sent:", result.hash);

      const txHash = await this.client.waitForUserOperationTransaction(result);

      console.log("Batch transaction mined:", txHash);

      return {
        success: true,
        userOpHash: result.hash,
        txHash,
      };
    } catch (error) {
      console.error("Error sending batch transactions:", error);
      throw error;
    }
  }

  /**
   * Get the client instance for advanced operations
   */
  getClient(): AlchemySmartAccountClient {
    if (!this.client) {
      throw new Error("Wallet not initialized. Call initialize() first.");
    }
    return this.client;
  }
}

// Export the class and a helper function
export default AlchemySmartWallet;

/**
 * Helper function to create and initialize a smart wallet
 */
export async function createSmartWallet(
  apiKey: string,
  privateKey: Hex,
  chain?: Chain
): Promise<AlchemySmartWallet> {
  const wallet = new AlchemySmartWallet(apiKey, privateKey, chain);
  await wallet.initialize();
  return wallet;
}

// Example usage (for testing)
async function exampleUsage(): Promise<void> {
  try {
    // Initialize wallet
    const wallet = await createSmartWallet(
      ALCHEMY_API_KEY,
      PRIVATE_KEY,
      sepolia
    );

    console.log("Wallet Address:", wallet.getAddress());

    // Example 1: Sign a message
    const messageSignature = await wallet.signMessage("Hello, Alchemy!");
    console.log("Message Signature:", messageSignature);

    // Example 2: Send ETH (0.001 ETH)
    // const sendResult = await wallet.sendEth(
    //   "0xRecipientAddress" as Hex,
    //   1000000000000000n // 0.001 ETH in wei
    // );
    // console.log("Send Result:", sendResult);

    // Example 3: Batch transactions
    // const batchResult = await wallet.sendBatchTransactions([
    //   {
    //     target: "0xAddress1" as Hex,
    //     data: "0x" as Hex,
    //     value: 1000000000000000n,
    //   },
    //   {
    //     target: "0xAddress2" as Hex,
    //     data: "0x" as Hex,
    //     value: 1000000000000000n,
    //   },
    // ]);
    // console.log("Batch Result:", batchResult);

  } catch (error) {
    console.error("Example usage error:", error);
  }
}

// Uncomment to run the example
// exampleUsage();