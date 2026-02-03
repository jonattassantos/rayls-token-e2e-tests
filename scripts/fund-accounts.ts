import { ethers, network } from "hardhat";

/**
 * Script to fund test accounts (User A and User B) from the Owner account
 *
 * Usage:
 *   npx hardhat run scripts/fund-accounts.ts --network rayls_devnet
 *
 * This script:
 *   1. Gets all configured accounts from hardhat config
 *   2. Checks balances of User A and User B
 *   3. Funds them from Owner if balance is below threshold
 */

const FUND_AMOUNT = ethers.parseEther("0.1"); // Amount to send to each user
const MIN_BALANCE_THRESHOLD = ethers.parseEther("0.05"); // Minimum balance to trigger funding

async function main() {
  console.log("💰 Account Funding Script\n");
  console.log(`   Network: ${network.name}`);
  console.log(`   Chain ID: ${(await ethers.provider.getNetwork()).chainId}\n`);

  // Get all signers
  const signers = await ethers.getSigners();

  if (signers.length < 3) {
    throw new Error(
      "Need at least 3 accounts configured. Check your .env file."
    );
  }

  const [owner, userA, userB] = signers;

  console.log("📋 Account Addresses:");
  console.log(`   Owner:  ${owner.address}`);
  console.log(`   User A: ${userA.address}`);
  console.log(`   User B: ${userB.address}\n`);

  // Get current balances
  const ownerBalance = await ethers.provider.getBalance(owner.address);
  const userABalance = await ethers.provider.getBalance(userA.address);
  const userBBalance = await ethers.provider.getBalance(userB.address);

  console.log("💵 Current Balances:");
  console.log(`   Owner:  ${ethers.formatEther(ownerBalance)} ETH`);
  console.log(`   User A: ${ethers.formatEther(userABalance)} ETH`);
  console.log(`   User B: ${ethers.formatEther(userBBalance)} ETH\n`);

  // Check if owner has enough balance
  const requiredForFunding = FUND_AMOUNT * 2n + ethers.parseEther("0.02"); // Extra for gas
  if (ownerBalance < requiredForFunding) {
    console.log("⚠️  Warning: Owner may not have enough balance to fund both accounts.");
    console.log(`   Required: ~${ethers.formatEther(requiredForFunding)} ETH`);
    console.log(`   Available: ${ethers.formatEther(ownerBalance)} ETH\n`);
  }

  // Fund accounts that are below threshold
  const accountsToFund = [
    { name: "User A", signer: userA, balance: userABalance },
    { name: "User B", signer: userB, balance: userBBalance },
  ];

  let fundedCount = 0;

  for (const account of accountsToFund) {
    if (account.balance < MIN_BALANCE_THRESHOLD) {
      console.log(
        `⏳ Funding ${account.name} (${account.signer.address})...`
      );

      try {
        const tx = await owner.sendTransaction({
          to: account.signer.address,
          value: FUND_AMOUNT,
        });

        console.log(`   Transaction: ${tx.hash}`);
        await tx.wait();

        const newBalance = await ethers.provider.getBalance(
          account.signer.address
        );
        console.log(
          `   ✅ ${account.name} funded! New balance: ${ethers.formatEther(newBalance)} ETH\n`
        );
        fundedCount++;
      } catch (error) {
        console.error(`   ❌ Failed to fund ${account.name}:`, error);
      }
    } else {
      console.log(
        `   ⏭️  ${account.name} already has sufficient balance (${ethers.formatEther(account.balance)} ETH)\n`
      );
    }
  }

  // Final summary
  console.log("📊 Final Balances:");
  const finalOwnerBalance = await ethers.provider.getBalance(owner.address);
  const finalUserABalance = await ethers.provider.getBalance(userA.address);
  const finalUserBBalance = await ethers.provider.getBalance(userB.address);

  console.log(`   Owner:  ${ethers.formatEther(finalOwnerBalance)} ETH`);
  console.log(`   User A: ${ethers.formatEther(finalUserABalance)} ETH`);
  console.log(`   User B: ${ethers.formatEther(finalUserBBalance)} ETH\n`);

  console.log(
    `🎉 Funding complete! ${fundedCount} account(s) funded.`
  );
}

main()
  .then(() => process.exit(0))
  .catch((error) => {
    console.error("❌ Script failed:", error);
    process.exit(1);
  });
