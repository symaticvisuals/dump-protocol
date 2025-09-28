import * as snarkjs from "snarkjs";
import * as fs from "fs";
import * as path from "path";
import axios from "axios";
import * as dotenv from "dotenv";

// Load environment variables
dotenv.config();

export class DumpCircuitVerifier {
  private verificationKeyPath: string;
  private apiUrl: string = "https://relayer-api-testnet.horizenlabs.io/api/v1";
  private apiKey: string;
  private vkHashCachePath: string = "./zkverify-vkey.json";

  constructor(vkeyPath: string = "./verification_key.json") {
    this.verificationKeyPath = path.resolve(vkeyPath);
    this.apiKey = process.env.ZKVERIFY_API_KEY || process.env.API_KEY || "";
    
    if (!this.apiKey) {
      console.warn("⚠️  ZKVERIFY_API_KEY not found in environment variables. zkVerify verification will not be available.");
    }
  }

  /**
   * Register verification key with zkVerify relayer service
   */
  private async registerVerificationKey(): Promise<string> {
    if (!this.apiKey) {
      throw new Error("ZKVERIFY_API_KEY is required for zkVerify verification");
    }

    // Check if verification key hash is already cached
    if (fs.existsSync(this.vkHashCachePath)) {
      const cached = JSON.parse(fs.readFileSync(this.vkHashCachePath, "utf8"));
      const vkHash = cached.vkHash || cached.meta?.vkHash;
      if (vkHash) {
        console.log("📋 Using cached verification key hash:", vkHash);
        return vkHash;
      }
    }

    try {
      console.log("🔄 Registering verification key with zkVerify...");
      
      const vKey = JSON.parse(fs.readFileSync(this.verificationKeyPath, "utf8"));
      
      const regParams = {
        "proofType": "groth16",
        "proofOptions": {
          "library": "snarkjs",
          "curve": "bn128"
        },
        "vk": vKey
      };

      const response = await axios.post(`${this.apiUrl}/register-vk/${this.apiKey}`, regParams);
      
      // Cache the verification key hash
      fs.writeFileSync(this.vkHashCachePath, JSON.stringify(response.data));
      
      const vkHash = response.data.vkHash || response.data.meta?.vkHash;
      console.log("✅ Verification key registered with hash:", vkHash);
      
      return vkHash;
    } catch (error: any) {
      const errorData = error.response?.data;
      
      // Handle case where verification key is already registered
      if (errorData?.code === 'REGISTER_VK_FAILED' && 
          errorData?.message?.includes('already registered') && 
          errorData?.meta?.vkHash) {
        
        const vkHash = errorData.meta.vkHash;
        console.log("📋 Verification key already registered with hash:", vkHash);
        
        // Cache the verification key hash for future use
        const cacheData = {
          vkHash: vkHash,
          message: "Already registered",
          registeredAt: new Date().toISOString()
        };
        fs.writeFileSync(this.vkHashCachePath, JSON.stringify(cacheData));
        
        return vkHash;
      }
      
      console.error("❌ Error registering verification key:", errorData || error.message);
      throw error;
    }
  }

  /**
   * Submit proof to zkVerify for verification
   */
  async verifyWithZkVerify(
    proof: any, 
    publicSignals: string[], 
    chainId: number = 11155111, // Sepolia testnet
    waitForFinalization: boolean = true
  ): Promise<{ success: boolean; jobId?: string; txHash?: string; blockHash?: string; status?: string }> {
    if (!this.apiKey) {
      throw new Error("ZKVERIFY_API_KEY is required for zkVerify verification");
    }

    try {
      console.log("🔄 Verifying dump circuit proof with zkVerify...");
      console.log("📊 Public signals to verify:");
      console.log("  - Verification Result:", publicSignals[0] === "1" ? "✅ PASSED" : "❌ FAILED");
      console.log("  - Process ID:", publicSignals[1]);
      console.log("  - Wallet Address:", publicSignals[2]);
      console.log("  - Verified Process ID:", publicSignals[3]);
      console.log("  - Verified Wallet Address:", publicSignals[4]);
      console.log("  - Final Merkle Root:", publicSignals[5]);

      // Register verification key and get hash
      const vkHash = await this.registerVerificationKey();

      // Submit proof for verification
      const params = {
        "proofType": "groth16",
        "vkRegistered": true,
        "chainId": chainId,
        "proofOptions": {
          "library": "snarkjs",
          "curve": "bn128"
        },
        "proofData": {
          "proof": proof,
          "publicSignals": publicSignals,
          "vk": vkHash
        }
      };

      console.log("📤 Submitting proof to zkVerify...");
      const submitResponse = await axios.post(`${this.apiUrl}/submit-proof/${this.apiKey}`, params);
      
      if (submitResponse.data.optimisticVerify !== "success") {
        console.error("❌ Optimistic verification failed");
        console.error("   This usually means the proof doesn't satisfy the circuit constraints");
        console.error("   Check that your input generates a valid proof (verification result = 1)");
        return { success: false };
      }

      console.log("✅ Optimistic verification successful!");
      console.log("🔍 Job ID:", submitResponse.data.jobId);

      if (!waitForFinalization) {
        return { 
          success: true, 
          jobId: submitResponse.data.jobId 
        };
      }

      // Wait for finalization
      console.log("⏳ Waiting for proof to be finalized on zkVerify blockchain...");
      return await this.waitForFinalization(submitResponse.data.jobId);

    } catch (error: any) {
      console.error("❌ Error verifying with zkVerify:", error.response?.data || error.message);
      return { success: false };
    }
  }

  /**
   * Wait for proof verification to be finalized
   */
  private async waitForFinalization(jobId: string): Promise<{ success: boolean; jobId: string; txHash?: string; blockHash?: string; status?: string }> {
    const maxWaitTime = 300000; // 5 minutes
    const pollInterval = 5000; // 5 seconds
    const startTime = Date.now();

    while (Date.now() - startTime < maxWaitTime) {
      try {
        const statusResponse = await axios.get(`${this.apiUrl}/job-status/${this.apiKey}/${jobId}`);
        const status = statusResponse.data.status;
        
        console.log("📈 Job status:", status);
        
        if (status === "Finalized") {
          console.log("🎉 Proof successfully finalized on zkVerify!");
          
          console.log("\n🔗 zkVerify Blockchain Transaction:");
          console.log("  📜 Transaction hash:", statusResponse.data.txHash);
          console.log("  🔗 Block hash:", statusResponse.data.blockHash);
          console.log("  📅 Created at:", statusResponse.data.createdAt);
          console.log("  📅 Updated at:", statusResponse.data.updatedAt);
          
          // Save finalization details to file
          const finalizationData = {
            jobId: jobId,
            status: status,
            txHash: statusResponse.data.txHash,
            blockHash: statusResponse.data.blockHash,
            createdAt: statusResponse.data.createdAt,
            updatedAt: statusResponse.data.updatedAt,
            proofType: statusResponse.data.proofType,
            chainId: statusResponse.data.chainId
          };
          
          fs.writeFileSync("zkverify-finalization.json", JSON.stringify(finalizationData, null, 2));
          console.log("\n💾 Finalization details saved to zkverify-finalization.json");
          
          return {
            success: true,
            jobId: jobId,
            txHash: statusResponse.data.txHash,
            blockHash: statusResponse.data.blockHash,
            status: status
          };
        } else if (status === "Failed") {
          console.error("❌ Proof verification failed on zkVerify");
          return { success: false, jobId: jobId, status: status };
        }
        
        // Wait before next poll
        console.log("⏳ Waiting 5 seconds before checking status again...");
        await new Promise(resolve => setTimeout(resolve, pollInterval));
        
      } catch (error: any) {
        console.error("❌ Error checking job status:", error.response?.data || error.message);
        return { success: false, jobId: jobId };
      }
    }

    console.error("❌ Timeout: Proof did not finalize within 5 minutes");
    return { success: false, jobId: jobId, status: "Timeout" };
  }

  /**
   * Verify a proof from files using zkVerify
   */
  async verifyFromFilesWithZkVerify(
    proofPath: string = "./proof.json",
    publicPath: string = "./public.json",
    chainId: number = 11155111,
    waitForFinalization: boolean = true
  ): Promise<{ success: boolean; jobId?: string; txHash?: string; blockHash?: string; status?: string }> {
    try {
      console.log("🔄 Loading proof and public signals from files for zkVerify verification...");
      
      const proof = JSON.parse(fs.readFileSync(proofPath, "utf8"));
      const publicSignals = JSON.parse(fs.readFileSync(publicPath, "utf8"));
      
      return await this.verifyWithZkVerify(proof, publicSignals, chainId, waitForFinalization);
    } catch (error: any) {
      console.error("❌ Error loading files for zkVerify verification:", error.message);
      return { success: false };
    }
  }

  /**
   * Verify a proof locally using snarkjs
   */
  async verifyFromFiles(
    proofPath: string = "./proof.json",
    publicPath: string = "./public.json"
  ): Promise<boolean> {
    try {
      console.log("🔄 Loading proof and public signals from files...");
      
      const proof = JSON.parse(fs.readFileSync(proofPath, "utf8"));
      const publicSignals = JSON.parse(fs.readFileSync(publicPath, "utf8"));
      
      return await this.verify(proof, publicSignals);
    } catch (error) {
      console.error("❌ Error loading files:", error);
      return false;
    }
  }

  /**
   * Verify a proof locally using snarkjs
   */
  async verify(proof: any, publicSignals: string[]): Promise<boolean> {
    try {
      console.log("🔄 Verifying dump circuit proof locally...");
      console.log("📊 Public signals to verify:");
      console.log("  - Verification Result:", publicSignals[0] === "1" ? "✅ PASSED" : "❌ FAILED");
      console.log("  - Process ID:", publicSignals[1]);
      console.log("  - Wallet Address:", publicSignals[2]);
      console.log("  - Verified Process ID:", publicSignals[3]);
      console.log("  - Verified Wallet Address:", publicSignals[4]);
      console.log("  - Final Merkle Root:", publicSignals[5]);
      
      const vKey = JSON.parse(fs.readFileSync(this.verificationKeyPath, "utf8"));
      const isValid = await snarkjs.groth16.verify(vKey, publicSignals, proof);
      
      if (isValid) {
        console.log("✅ Proof verification successful!");
        if (publicSignals[0] === "1") {
          console.log("🎉 The file destruction process is cryptographically verified!");
        } else {
          console.log("⚠️  Proof is valid but file destruction validation failed!");
        }
      } else {
        console.log("❌ Proof verification failed!");
        console.log("⚠️  The proof is invalid or tampered with!");
      }
      
      return isValid;
    } catch (error) {
      console.error("❌ Error verifying proof:", error);
      return false;
    }
  }

  /**
   * Generate witness from input file
   */
  async generateWitness(
    inputPath: string = "./input.json",
    wasmPath: string = "./build/dump_js/dump.wasm",
    witnessPath: string = "./witness.wtns"
  ): Promise<boolean> {
    try {
      console.log("🔄 Generating witness from input...");
      
      if (!fs.existsSync(inputPath)) {
        console.error(`❌ Input file not found: ${inputPath}`);
        return false;
      }
      
      if (!fs.existsSync(wasmPath)) {
        console.error(`❌ WASM file not found: ${wasmPath}`);
        console.error("   Make sure you've compiled the circuit first");
        return false;
      }

      // Use snarkjs to generate witness
      const input = JSON.parse(fs.readFileSync(inputPath, "utf8"));
      await snarkjs.wtns.calculate(input, wasmPath, witnessPath);
      
      console.log("✅ Witness generated successfully");
      return true;
    } catch (error) {
      console.error("❌ Error generating witness:", error);
      return false;
    }
  }

  /**
   * Generate proof from witness
   */
  async generateProof(
    zkeyPath: string = "./dump_0000.zkey",
    witnessPath: string = "./witness.wtns",
    proofPath: string = "./proof.json",
    publicPath: string = "./public.json"
  ): Promise<boolean> {
    try {
      console.log("🔄 Generating proof...");
      
      if (!fs.existsSync(zkeyPath)) {
        console.error(`❌ zkey file not found: ${zkeyPath}`);
        console.error("   Make sure you've completed the trusted setup");
        return false;
      }
      
      if (!fs.existsSync(witnessPath)) {
        console.error(`❌ Witness file not found: ${witnessPath}`);
        console.error("   Generate witness first using generateWitness()");
        return false;
      }

      // Generate proof using snarkjs
      const { proof, publicSignals } = await snarkjs.groth16.prove(zkeyPath, witnessPath);
      
      // Save proof and public signals
      fs.writeFileSync(proofPath, JSON.stringify(proof, null, 2));
      fs.writeFileSync(publicPath, JSON.stringify(publicSignals, null, 2));
      
      console.log("✅ Proof generated successfully");
      console.log(`   Proof saved to: ${proofPath}`);
      console.log(`   Public signals saved to: ${publicPath}`);
      
      return true;
    } catch (error) {
      console.error("❌ Error generating proof:", error);
      return false;
    }
  }

  /**
   * Complete workflow: generate witness, proof, and verify
   */
  async completeWorkflow(
    inputPath: string = "./input.json",
    verifyLocally: boolean = true,
    verifyZkVerify: boolean = true
  ): Promise<{ localVerification?: boolean; zkVerifyResult?: any }> {
    const results: any = {};

    try {
      // Step 1: Generate witness
      console.log("\n🚀 Step 1: Generating witness...");
      const witnessSuccess = await this.generateWitness(inputPath);
      if (!witnessSuccess) {
        throw new Error("Failed to generate witness");
      }

      // Step 2: Generate proof
      console.log("\n🚀 Step 2: Generating proof...");
      const proofSuccess = await this.generateProof();
      if (!proofSuccess) {
        throw new Error("Failed to generate proof");
      }

      // Step 3: Local verification
      if (verifyLocally) {
        console.log("\n🚀 Step 3: Local verification...");
        results.localVerification = await this.verifyFromFiles();
      }

      // Step 4: zkVerify verification
      if (verifyZkVerify && this.apiKey) {
        console.log("\n🚀 Step 4: zkVerify verification...");
        results.zkVerifyResult = await this.verifyFromFilesWithZkVerify();
      } else if (verifyZkVerify && !this.apiKey) {
        console.log("\n⚠️  Skipping zkVerify verification - no API key provided");
      }

      return results;
    } catch (error) {
      console.error("❌ Workflow failed:", error);
      return results;
    }
  }
}

// CLI interface
async function main() {
  const command = process.argv[2] || "help";
  
  const verifier = new DumpCircuitVerifier();
  
  try {
    switch (command) {
      case "witness":
        const inputFile = process.argv[3] || "./input.json";
        await verifier.generateWitness(inputFile);
        break;
        
      case "prove":
        await verifier.generateProof();
        break;
        
      case "verify":
        const proofFile = process.argv[3] || "./proof.json";
        const publicFile = process.argv[4] || "./public.json";
        const isValid = await verifier.verifyFromFiles(proofFile, publicFile);
        process.exit(isValid ? 0 : 1);
        break;
        
      case "zkverify":
        const zkProofFile = process.argv[3] || "./proof.json";
        const zkPublicFile = process.argv[4] || "./public.json";
        const chainId = process.argv[5] ? parseInt(process.argv[5]) : 11155111;
        const waitForFinalization = process.argv[6] !== "false";
        
        const result = await verifier.verifyFromFilesWithZkVerify(
          zkProofFile, 
          zkPublicFile, 
          chainId, 
          waitForFinalization
        );
        
        if (result.success && result.txHash) {
          console.log("\n🎉 zkVerify verification completed successfully!");
          console.log(`  🔗 Transaction: ${result.txHash}`);
          console.log(`  🔗 Block: ${result.blockHash}`);
        }
        
        process.exit(result.success ? 0 : 1);
        break;
        
      case "workflow":
        const workflowInput = process.argv[3] || "./input.json";
        const skipLocal = process.argv[4] === "skip-local";
        const skipZkVerify = process.argv[5] === "skip-zkverify";
        
        await verifier.completeWorkflow(
          workflowInput,
          !skipLocal,
          !skipZkVerify
        );
        break;
        
      default:
        console.log("🔧 Dump Circuit Verifier - Commands:");
        console.log("");
        console.log("  witness [input.json]                    # Generate witness from input");
        console.log("  prove                                   # Generate proof from witness");
        console.log("  verify [proof.json] [public.json]      # Verify proof locally");
        console.log("  zkverify [proof.json] [public.json] [chainId] [wait]  # Verify on zkVerify");
        console.log("  workflow [input.json] [skip-local] [skip-zkverify]    # Complete workflow");
        console.log("");
        console.log("📋 Examples:");
        console.log("  npx tsx dump-verifier.ts witness input.json");
        console.log("  npx tsx dump-verifier.ts prove");
        console.log("  npx tsx dump-verifier.ts verify");
        console.log("  npx tsx dump-verifier.ts zkverify");
        console.log("  npx tsx dump-verifier.ts workflow input.json");
        console.log("");
        console.log("🔑 Environment Variables:");
        console.log("  ZKVERIFY_API_KEY - Your zkVerify API key");
        console.log("");
        console.log("📁 Required Files:");
        console.log("  - input.json (circuit inputs)");
        console.log("  - dump_final.zkey (trusted setup key)");
        console.log("  - verification_key.json (verification key)");
        console.log("  - build/dump_js/dump.wasm (compiled circuit)");
        break;
    }
    
  } catch (error) {
    console.error("❌ Fatal error:", error);
    process.exit(1);
  }
}

// Run if called directly
if (require.main === module) {
  main();
}

export default DumpCircuitVerifier;
