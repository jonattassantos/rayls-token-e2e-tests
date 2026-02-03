import { ethers } from "hardhat";
import { RaylsToken } from "../../typechain-types";
import { HardhatEthersSigner } from "@nomicfoundation/hardhat-ethers/signers";
import { TEST_CONSTANTS } from "./constants";

/**
 * Test fixture result containing deployed contract and test accounts
 */
export interface DeploymentFixture {
  raylsToken: RaylsToken;
  owner: HardhatEthersSigner;
  userA: HardhatEthersSigner;
  userB: HardhatEthersSigner;
  deploymentTxHash: string;
}

/**
 * Token state fixture for testing specific scenarios
 */
export interface TokenStateFixture extends DeploymentFixture {
  initialBalances: {
    owner: bigint;
    userA: bigint;
    userB: bigint;
  };
  initialTotalSupply: bigint;
}

/**
 * Deploys a fresh RaylsToken contract for testing
 * This is the base fixture used across all test scenarios
 *
 * @returns DeploymentFixture containing the contract and signers
 */
export async function deployRaylsTokenFixture(): Promise<DeploymentFixture> {
  // Get test signers
  const [owner, userA, userB] = await ethers.getSigners();

  // Deploy the RaylsToken contract
  const RaylsTokenFactory = await ethers.getContractFactory("RaylsToken");
  const raylsToken = await RaylsTokenFactory.connect(owner).deploy(
    owner.address
  );

  // Wait for deployment confirmation
  await raylsToken.waitForDeployment();

  // Get deployment transaction hash
  const deploymentTx = raylsToken.deploymentTransaction();
  const deploymentTxHash = deploymentTx?.hash || "";

  return {
    raylsToken,
    owner,
    userA,
    userB,
    deploymentTxHash,
  };
}

/**
 * Deploys RaylsToken and mints initial tokens to User A
 * Used for testing allowance and transfer scenarios
 *
 * @returns TokenStateFixture with tokens minted to User A
 */
export async function deployWithMintedTokensFixture(): Promise<TokenStateFixture> {
  const { raylsToken, owner, userA, userB, deploymentTxHash } =
    await deployRaylsTokenFixture();

  // Mint tokens to User A
  const mintTx = await raylsToken
    .connect(owner)
    .mint(userA.address, TEST_CONSTANTS.MINT_AMOUNT);
  await mintTx.wait();

  // Get initial balances
  const initialBalances = {
    owner: await raylsToken.balanceOf(owner.address),
    userA: await raylsToken.balanceOf(userA.address),
    userB: await raylsToken.balanceOf(userB.address),
  };

  const initialTotalSupply = await raylsToken.totalSupply();

  return {
    raylsToken,
    owner,
    userA,
    userB,
    deploymentTxHash,
    initialBalances,
    initialTotalSupply,
  };
}

/**
 * Deploys RaylsToken with User A having tokens and User B having allowance
 * Used for testing transferFrom and burn scenarios
 *
 * @returns TokenStateFixture with allowance set up
 */
export async function deployWithAllowanceFixture(): Promise<TokenStateFixture> {
  const fixture = await deployWithMintedTokensFixture();
  const { raylsToken, userA, userB } = fixture;

  // User A approves User B to spend tokens
  const approveTx = await raylsToken
    .connect(userA)
    .approve(userB.address, TEST_CONSTANTS.APPROVE_AMOUNT);
  await approveTx.wait();

  // Update balances after approval (balances don't change, only allowance)
  const updatedBalances = {
    owner: await raylsToken.balanceOf(fixture.owner.address),
    userA: await raylsToken.balanceOf(userA.address),
    userB: await raylsToken.balanceOf(userB.address),
  };

  return {
    ...fixture,
    initialBalances: updatedBalances,
  };
}

/**
 * Deploys RaylsToken with User B having tokens (for burn testing)
 * Follows the full flow: deploy -> mint to A -> approve B -> transfer to B
 *
 * @returns TokenStateFixture with User B holding tokens
 */
export async function deployWithUserBHoldingTokensFixture(): Promise<TokenStateFixture> {
  const fixture = await deployWithAllowanceFixture();
  const { raylsToken, userA, userB } = fixture;

  // User B transfers tokens from User A to themselves
  const transferTx = await raylsToken
    .connect(userB)
    .transferFrom(userA.address, userB.address, TEST_CONSTANTS.TRANSFER_AMOUNT);
  await transferTx.wait();

  // Update balances after transfer
  const updatedBalances = {
    owner: await raylsToken.balanceOf(fixture.owner.address),
    userA: await raylsToken.balanceOf(userA.address),
    userB: await raylsToken.balanceOf(userB.address),
  };

  const totalSupply = await raylsToken.totalSupply();

  return {
    ...fixture,
    initialBalances: updatedBalances,
    initialTotalSupply: totalSupply,
  };
}

/**
 * Utility function to fund test accounts with native tokens for gas
 * Useful when testing on actual networks like Rayls Devnet
 *
 * @param owner - The owner signer with funds
 * @param recipients - Array of addresses to fund
 * @param amount - Amount to send to each recipient
 */
export async function fundTestAccounts(
  owner: HardhatEthersSigner,
  recipients: string[],
  amount: bigint = TEST_CONSTANTS.GAS_FUND_AMOUNT
): Promise<void> {
  for (const recipient of recipients) {
    const balance = await ethers.provider.getBalance(recipient);

    // Only fund if balance is low
    if (balance < amount) {
      const tx = await owner.sendTransaction({
        to: recipient,
        value: amount,
      });
      await tx.wait();
      console.log(`Funded ${recipient} with ${ethers.formatEther(amount)} ETH`);
    }
  }
}
