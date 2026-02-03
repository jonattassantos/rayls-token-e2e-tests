import { ethers } from "hardhat";

/**
 * Test constants used across all E2E test scenarios
 */
export const TEST_CONSTANTS = {
  // Token details
  TOKEN_NAME: "Rayls Token",
  TOKEN_SYMBOL: "RAYLS",
  TOKEN_DECIMALS: 18,

  // Test amounts (in wei - 18 decimals)
  MINT_AMOUNT: ethers.parseEther("1000"), // 1000 tokens
  APPROVE_AMOUNT: ethers.parseEther("500"), // 500 tokens for allowance
  TRANSFER_AMOUNT: ethers.parseEther("200"), // 200 tokens for transferFrom
  BURN_AMOUNT: ethers.parseEther("100"), // 100 tokens to burn

  // Gas funding for test accounts (in native token)
  GAS_FUND_AMOUNT: ethers.parseEther("0.1"), // 0.1 ETH/native for gas

  // Timeouts
  TX_TIMEOUT: 60000, // 60 seconds for transaction confirmation
  BLOCK_CONFIRMATIONS: 1, // Blocks to wait for confirmation
} as const;

/**
 * Error messages expected from OpenZeppelin contracts
 */
export const ERROR_MESSAGES = {
  // Ownable errors (OpenZeppelin v5.x format)
  OWNABLE_UNAUTHORIZED: "OwnableUnauthorizedAccount",

  // ERC20 errors
  ERC20_INSUFFICIENT_BALANCE: "ERC20InsufficientBalance",
  ERC20_INSUFFICIENT_ALLOWANCE: "ERC20InsufficientAllowance",

  // Generic revert reasons
  ZERO_ADDRESS: "ERC20InvalidReceiver",
} as const;

/**
 * Account roles for test organization
 */
export enum AccountRole {
  OWNER = 0,
  USER_A = 1,
  USER_B = 2,
}

/**
 * Network configuration for different environments
 */
export const NETWORK_CONFIG = {
  rayls_devnet: {
    rpcUrl: "https://devnet-rpc.rayls.com",
    chainId: 123123,
    explorerUrl: "https://devnet-explorer.rayls.com",
  },
  hardhat: {
    rpcUrl: "http://127.0.0.1:8545",
    chainId: 31337,
    explorerUrl: "",
  },
} as const;
