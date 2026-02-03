import { ethers, network } from "hardhat";

/**
 * Deployment script for RaylsToken contract
 *
 * Usage:
 *   Local:   npx hardhat run scripts/deploy.ts
 *   Devnet:  npx hardhat run scripts/deploy.ts --network rayls_devnet
 */
async function main() {
  console.log("🚀 Starting RaylsToken Deployment...\n");

  // Get deployer account
  const [deployer] = await ethers.getSigners();

  console.log("📋 Deployment Configuration:");
  console.log(`   Network: ${network.name}`);
  console.log(`   Chain ID: ${(await ethers.provider.getNetwork()).chainId}`);
  console.log(`   Deployer: ${deployer.address}`);

  // Get deployer balance
  const balance = await ethers.provider.getBalance(deployer.address);
  console.log(`   Balance: ${ethers.formatEther(balance)} ETH\n`);

  // Check minimum balance for deployment
  if (balance < ethers.parseEther("0.01")) {
    throw new Error(
      "Insufficient balance for deployment. Need at least 0.01 ETH."
    );
  }

  // Deploy the contract
  console.log("⏳ Deploying RaylsToken contract...");

  const RaylsTokenFactory = await ethers.getContractFactory("RaylsToken");
  const raylsToken = await RaylsTokenFactory.deploy(deployer.address);

  // Wait for deployment
  await raylsToken.waitForDeployment();

  const contractAddress = await raylsToken.getAddress();
  const deploymentTx = raylsToken.deploymentTransaction();

  console.log("\n✅ Deployment Successful!\n");
  console.log("📍 Contract Details:");
  console.log(`   Address: ${contractAddress}`);
  console.log(`   Transaction Hash: ${deploymentTx?.hash}`);

  // Verify deployment
  console.log("\n🔍 Verifying deployment...");

  const owner = await raylsToken.owner();
  const name = await raylsToken.name();
  const symbol = await raylsToken.symbol();
  const totalSupply = await raylsToken.totalSupply();

  console.log(`   Owner: ${owner}`);
  console.log(`   Token Name: ${name}`);
  console.log(`   Token Symbol: ${symbol}`);
  console.log(`   Total Supply: ${ethers.formatEther(totalSupply)}`);

  // Output for block explorer
  if (network.name === "rayls_devnet") {
    console.log("\n🔗 Block Explorer:");
    console.log(
      `   https://devnet-explorer.rayls.com/address/${contractAddress}`
    );
    console.log(
      `   https://devnet-explorer.rayls.com/tx/${deploymentTx?.hash}`
    );
  }

  console.log("\n🎉 Deployment complete!");

  return {
    address: contractAddress,
    owner: owner,
    txHash: deploymentTx?.hash,
  };
}

main()
  .then((result) => {
    console.log("\nDeployment result:", result);
    process.exit(0);
  })
  .catch((error) => {
    console.error("\n❌ Deployment failed:", error);
    process.exit(1);
  });
