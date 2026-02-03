import { ethers } from "ethers";

/**
 * Utility script to generate new wallet addresses for testing
 *
 * Usage:
 *   npx ts-node scripts/generate-wallets.ts
 *
 * This script generates new random wallets that can be used for User A and User B.
 * Copy the private keys to your .env file.
 *
 * ⚠️  IMPORTANT: These are for DEVNET TESTING ONLY.
 *     Never use these wallets for real funds on mainnet!
 */

async function main() {
  console.log("🔑 Wallet Generator for RaylsToken Testing\n");
  console.log("=" .repeat(60) + "\n");

  // Generate User A wallet
  const userAWallet = ethers.Wallet.createRandom();
  console.log("👤 User A Wallet:");
  console.log(`   Address: ${userAWallet.address}`);
  console.log(`   Private Key: ${userAWallet.privateKey}`);
  console.log();

  // Generate User B wallet
  const userBWallet = ethers.Wallet.createRandom();
  console.log("👤 User B Wallet:");
  console.log(`   Address: ${userBWallet.address}`);
  console.log(`   Private Key: ${userBWallet.privateKey}`);
  console.log();

  console.log("=" .repeat(60) + "\n");
  console.log("📋 Copy to your .env file:\n");
  console.log(`PRIVATE_KEY_USER_A="${userAWallet.privateKey}"`);
  console.log(`PRIVATE_KEY_USER_B="${userBWallet.privateKey}"`);
  console.log();

  console.log("=" .repeat(60) + "\n");
  console.log("⚠️  SECURITY NOTES:");
  console.log("   1. These wallets are for DEVNET testing only");
  console.log("   2. Never share private keys");
  console.log("   3. Never commit your .env file to git");
  console.log("   4. Fund these wallets using the fund-accounts.ts script\n");
}

main().catch(console.error);
