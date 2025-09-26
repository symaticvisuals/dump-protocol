import { ethers } from "hardhat";

async function main() {
  console.log("Deploying SecureDataDump contract...");

  // Template Pyth contract address for Mumbai testnet
  // Replace with actual Pyth contract address
  const pythContractAddress = "0x0000000000000000000000000000000000000000";

  const SecureDataDump = await ethers.getContractFactory("SecureDataDump");
  const secureDataDump = await SecureDataDump.deploy(pythContractAddress);

  await secureDataDump.waitForDeployment();

  const address = await secureDataDump.getAddress();
  console.log("SecureDataDump deployed to:", address);

  // Verify contract if on testnet
  const network = await ethers.provider.getNetwork();
  if (network.chainId === 80001n) { // Mumbai
    console.log("Waiting for block confirmations...");
    await secureDataDump.deploymentTransaction()?.wait(5);
    
    console.log("Verifying contract...");
    try {
      await require("hardhat").run("verify:verify", {
        address: address,
        constructorArguments: [pythContractAddress],
      });
    } catch (error) {
      console.log("Verification failed:", error);
    }
  }

  console.log("Deployment completed!");
}

main()
  .then(() => process.exit(0))
  .catch((error) => {
    console.error(error);
    process.exit(1);
  });