/* eslint-disable @typescript-eslint/no-unused-vars */
import { createPublicClient, http, createWalletClient, parseAbi, getContract } from "viem";
import { privateKeyToAccount } from "viem/accounts";
import dotenv from "dotenv";
import { entropyAbi } from "@/abis/entropy"; // <-- your abi file

dotenv.config();

const CONTRACT_ADDRESS = "0xYourContractAddressHere";

// Replace with your RPC (Alchemy, Infura, Ankr, local node, etc.)
const client = createPublicClient({
  chain: {
    id: 1, // mainnet id; change if testnet
    name: "Ethereum",
    nativeCurrency: { name: "Ether", symbol: "ETH", decimals: 18 },
    rpcUrls: {
      default: { http: [process.env.RPC_URL as string] },
    },
  },
  transport: http(process.env.RPC_URL),
});

// If you also want to REQUEST random numbers (pay fee), you need a wallet client
const account = privateKeyToAccount(process.env.PRIVATE_KEY as `0x${string}`);
const walletClient = createWalletClient({
  account,
  chain: client.chain,
  transport: http(process.env.RPC_URL),
});

async function fetchRandomNumber(userAddress: `0x${string}`) {
  const contract = getContract({
    address: CONTRACT_ADDRESS as `0x${string}`,
    abi: entropyAbi,
    client,
  });

  // call getLatestUserResult
  const result = await contract.read.getLatestUserResult([userAddress]);

  console.log("Onchain Result:", result);

  if (!Array.isArray(result) || result.length < 6) {
    console.error("Unexpected result format from contract:", result);
    return;
  }

  const [sequenceNumber, randomValue, rawRandomNumber, timestamp, requester, fulfilled] = result as [
    bigint,
    bigint,
    bigint,
    bigint,
    string,
    boolean
  ];

  if (!fulfilled) {
    console.log("⚠️ Random number not fulfilled yet. Wait for callback.");
    return;
  }

  const value = Number(randomValue);

  // Select algorithm (offchain)
  const algorithms = [
    "Algorithm 1",
    "Algorithm 2",
    "Algorithm 3",
    "Algorithm 4",
    "Algorithm 5",
  ];
  console.log(`🎲 Random Value: ${value} → Running ${algorithms[value - 1]}`);
}

// Example usage
fetchRandomNumber("0xUserWalletAddressHere").catch(console.error);
