import { expect } from "chai";
import { RaylsToken } from "../../typechain-types";
import { ethers } from "hardhat";

/**
 * Custom assertion helpers for RaylsToken testing
 * Provides semantic, readable assertions for common test scenarios
 */

/**
 * Asserts that the token balance of an address matches the expected amount
 * @param token - RaylsToken contract instance
 * @param address - Address to check balance of
 * @param expectedBalance - Expected balance in wei
 * @param message - Optional custom assertion message
 */
export async function assertBalance(
  token: RaylsToken,
  address: string,
  expectedBalance: bigint,
  message?: string
): Promise<void> {
  const actualBalance = await token.balanceOf(address);
  const formattedExpected = ethers.formatEther(expectedBalance);
  const formattedActual = ethers.formatEther(actualBalance);

  expect(actualBalance).to.equal(
    expectedBalance,
    message ||
      `Expected balance of ${formattedExpected} but got ${formattedActual}`
  );
}

/**
 * Asserts that the total supply matches the expected amount
 * @param token - RaylsToken contract instance
 * @param expectedSupply - Expected total supply in wei
 * @param message - Optional custom assertion message
 */
export async function assertTotalSupply(
  token: RaylsToken,
  expectedSupply: bigint,
  message?: string
): Promise<void> {
  const actualSupply = await token.totalSupply();
  const formattedExpected = ethers.formatEther(expectedSupply);
  const formattedActual = ethers.formatEther(actualSupply);

  expect(actualSupply).to.equal(
    expectedSupply,
    message ||
      `Expected total supply of ${formattedExpected} but got ${formattedActual}`
  );
}

/**
 * Asserts that the allowance between two addresses matches expected
 * @param token - RaylsToken contract instance
 * @param owner - Token owner address
 * @param spender - Approved spender address
 * @param expectedAllowance - Expected allowance in wei
 * @param message - Optional custom assertion message
 */
export async function assertAllowance(
  token: RaylsToken,
  owner: string,
  spender: string,
  expectedAllowance: bigint,
  message?: string
): Promise<void> {
  const actualAllowance = await token.allowance(owner, spender);
  const formattedExpected = ethers.formatEther(expectedAllowance);
  const formattedActual = ethers.formatEther(actualAllowance);

  expect(actualAllowance).to.equal(
    expectedAllowance,
    message ||
      `Expected allowance of ${formattedExpected} but got ${formattedActual}`
  );
}

/**
 * Asserts token metadata (name, symbol, decimals)
 * @param token - RaylsToken contract instance
 * @param expectedName - Expected token name
 * @param expectedSymbol - Expected token symbol
 * @param expectedDecimals - Expected decimals (default 18)
 */
export async function assertTokenMetadata(
  token: RaylsToken,
  expectedName: string,
  expectedSymbol: string,
  expectedDecimals: number = 18
): Promise<void> {
  const [name, symbol, decimals] = await Promise.all([
    token.name(),
    token.symbol(),
    token.decimals(),
  ]);

  expect(name).to.equal(expectedName, `Token name mismatch`);
  expect(symbol).to.equal(expectedSymbol, `Token symbol mismatch`);
  expect(decimals).to.equal(expectedDecimals, `Token decimals mismatch`);
}

/**
 * Asserts that the contract owner matches expected address
 * @param token - RaylsToken contract instance
 * @param expectedOwner - Expected owner address
 * @param message - Optional custom assertion message
 */
export async function assertOwner(
  token: RaylsToken,
  expectedOwner: string,
  message?: string
): Promise<void> {
  const actualOwner = await token.owner();

  expect(actualOwner).to.equal(
    expectedOwner,
    message || `Expected owner ${expectedOwner} but got ${actualOwner}`
  );
}

/**
 * Asserts that balance changes match expected deltas after a transaction
 * @param token - RaylsToken contract instance
 * @param balancesBefore - Map of address to balance before tx
 * @param expectedChanges - Map of address to expected change (can be negative)
 */
export async function assertBalanceChanges(
  token: RaylsToken,
  balancesBefore: Map<string, bigint>,
  expectedChanges: Map<string, bigint>
): Promise<void> {
  for (const [address, expectedChange] of expectedChanges) {
    const balanceBefore = balancesBefore.get(address) ?? 0n;
    const balanceAfter = await token.balanceOf(address);
    const actualChange = balanceAfter - balanceBefore;

    expect(actualChange).to.equal(
      expectedChange,
      `Balance change for ${address}: expected ${ethers.formatEther(expectedChange)} but got ${ethers.formatEther(actualChange)}`
    );
  }
}

/**
 * Helper to capture balances before a transaction
 * @param token - RaylsToken contract instance
 * @param addresses - Array of addresses to capture balances for
 * @returns Map of address to balance
 */
export async function captureBalances(
  token: RaylsToken,
  addresses: string[]
): Promise<Map<string, bigint>> {
  const balances = new Map<string, bigint>();

  for (const address of addresses) {
    const balance = await token.balanceOf(address);
    balances.set(address, balance);
  }

  return balances;
}
