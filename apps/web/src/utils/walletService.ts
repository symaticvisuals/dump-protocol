import {
  createModularAccountAlchemyClient,
} from "@account-kit/smart-contracts";
import type { SmartAccountClient } from "@aa-sdk/core";
import { sepolia, alchemy } from "@account-kit/infra";
import type { Chain } from "viem";
import {
  createSmartWalletClient,
  type SmartWalletClient,
} from "@account-kit/wallet-client";
import { LocalAccountSigner } from "@aa-sdk/core";
import type { Hex } from "viem";
import { generatePrivateKey } from "viem/accounts";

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
// Prefer NEXT_PUBLIC var in browser builds, fallback to non-public for server
const ALCHEMY_API_KEY =
  (process.env.NEXT_PUBLIC_ALCHEMY_API_KEY || process.env.ALCHEMY_API_KEY || "");
const PRIVATE_KEY = (process.env.PRIVATE_KEY || process.env.NEXT_PUBLIC_DEV_PRIVATE_KEY || "");

function normalizePrivateKey(input: string): Hex {
  const raw = (input || "").trim().replace(/^"|"$/g, "");
  if (!raw || raw === "0x" || /your_.*private_key/i.test(raw)) {
    throw new Error(
      "Missing or placeholder private key. Set NEXT_PUBLIC_DEV_PRIVATE_KEY to a 0x-prefixed 32-byte hex string for development."
    );
  }
  const noPrefix = raw.startsWith("0x") ? raw.slice(2) : raw;
  if (!/^[0-9a-fA-F]{64}$/.test(noPrefix)) {
    throw new Error(
      "Invalid private key format. Expected 64 hex chars (32 bytes), optionally 0x-prefixed."
    );
  }
  return ("0x" + noPrefix) as Hex;
}

class AlchemySmartWallet {
  private apiKey: string;
  private privateKey: Hex;
  private chain: Chain;
  private client: SmartAccountClient | null = null;
  private walletClient: SmartWalletClient | null = null;
  private address: Hex | null = null;

  constructor(apiKey: string, privateKey: string | Hex, chain: Chain = sepolia) {
    this.apiKey = apiKey;
    // Normalize early to surface readable errors to the caller
    this.privateKey = typeof privateKey === "string" ? normalizePrivateKey(privateKey) : privateKey;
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
        transport: alchemy({ apiKey: this.apiKey }),
        chain: this.chain,
        signer,
      });

      // Get the smart wallet address
      this.address = this.client.account?.address as Hex;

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
   * Initialize using Alchemy Smart Wallet Client (API SDK) and trigger connect flow.
   * This path aligns with the Smart Wallet Quickstart and can surface the Smart Wallet UI.
   * Note: Avoid using raw private keys in production.
   */
  async initializeWithSmartWalletUI(): Promise<InitResult> {
    try {
      // Use an ephemeral dev signer by default. In production, replace with
      // an authenticated signer (e.g., embedded/passkey) per Alchemy docs.
      const ephemeral = LocalAccountSigner.privateKeyToAccountSigner(
        generatePrivateKey()
      );

      this.walletClient = createSmartWalletClient({
        transport: alchemy({ apiKey: this.apiKey }),
        chain: this.chain,
        signer: ephemeral,
      });

      // Request or create an account for this signer. Depending on configuration,
      // this can engage Smart Wallet’s hosted flow.
      const account = await this.walletClient.requestAccount();
      this.address = account.address as Hex;

      return { success: true, address: this.address };
    } catch (error) {
      console.error("Error initializing Smart Wallet UI:", error);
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
  async signTypedData(typedData: unknown): Promise<SignResult> {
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
  getClient(): SmartAccountClient {
    if (!this.client) {
      throw new Error("Wallet not initialized. Call initialize() first.");
    }
    return this.client;
  }

  /** Get Smart Wallet API client (UI/Wallet server) */
  getSmartWalletClient(): SmartWalletClient {
    if (!this.walletClient) {
      throw new Error(
        "Smart Wallet client not initialized. Call initializeWithSmartWalletUI() first."
      );
    }
    return this.walletClient;
  }
}

// Export the class and a helper function
export default AlchemySmartWallet;

/**
 * Helper function to create and initialize a smart wallet
 */
export async function createSmartWallet(
  apiKey: string,
  privateKey: string | Hex,
  chain?: Chain
): Promise<AlchemySmartWallet> {
  const wallet = new AlchemySmartWallet(apiKey, privateKey, chain);
  await wallet.initialize();
  return wallet;
}

/**
 * Helper to create the Smart Wallet API client path and kick off the connect flow.
 * This creates a new ephemeral account each time for demonstration.
 * In production, you'd want to persist or authenticate the signer.
 */
export async function createSmartWalletWithUI(
  apiKey: string,
  chain?: Chain
): Promise<AlchemySmartWallet> {
  const wallet = new AlchemySmartWallet(apiKey, normalizePrivateKey(generatePrivateKey()), chain);
  await wallet.initializeWithSmartWalletUI();
  return wallet;
}

/**
 * Helper to create a Smart Wallet with an existing private key (for persistent accounts)
 */
export async function createSmartWalletWithPrivateKey(
  apiKey: string,
  privateKey: string,
  chain?: Chain
): Promise<AlchemySmartWallet> {
  const wallet = new AlchemySmartWallet(apiKey, privateKey, chain);
  await wallet.initialize();
  return wallet;
}

// Example usage (for testing)
// eslint-disable-next-line @typescript-eslint/no-unused-vars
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
