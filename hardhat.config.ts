import { HardhatUserConfig } from "hardhat/config";
import "@nomicfoundation/hardhat-toolbox";
import * as dotenv from "dotenv";

dotenv.config();

/**
 * Validates that all required environment variables are present
 * @throws Error if any required variable is missing
 */
function validateEnvVariables(): void {
  const requiredVars = [
    "PRIVATE_KEY_OWNER",
    "PRIVATE_KEY_USER_A",
    "PRIVATE_KEY_USER_B"
  ];

  const missing = requiredVars.filter(v => !process.env[v]);

  if (missing.length > 0 && process.env.NODE_ENV !== 'test') {
    console.warn(`⚠️  Warning: Missing environment variables: ${missing.join(", ")}`);
    console.warn("   Make sure to set these in your .env file for network deployments");
  }
}

validateEnvVariables();

/**
 * Gets accounts from environment variables with fallback for local testing
 * @returns Array of private keys for Hardhat accounts
 */
function getAccounts(): string[] {
  const accounts = [
    process.env.PRIVATE_KEY_OWNER,
    process.env.PRIVATE_KEY_USER_A,
    process.env.PRIVATE_KEY_USER_B,
  ].filter(Boolean) as string[];

  return accounts.length > 0 ? accounts : [];
}

const config: HardhatUserConfig = {
  solidity: {
    version: "0.8.20",
    settings: {
      optimizer: {
        enabled: true,
        runs: 200,
      },
    },
  },
  networks: {
    // Local Hardhat Network (default for testing)
    hardhat: {
      chainId: 31337,
    },
    // Rayls Devnet Configuration
    rayls_devnet: {
      url: process.env.RPC_URL || "https://devnet-rpc.rayls.com",
      chainId: parseInt(process.env.CHAIN_ID || "123123"),
      accounts: getAccounts(),
      // Timeout settings for slower networks
      timeout: 60000,
    },
  },
  // TypeScript type generation for contracts
  typechain: {
    outDir: "typechain-types",
    target: "ethers-v6",
  },
  // Etherscan verification (for Blockscout explorer)
  etherscan: {
    apiKey: {
      rayls_devnet: process.env.BLOCKSCOUT_API_KEY || "no-api-key-needed",
    },
    customChains: [
      {
        network: "rayls_devnet",
        chainId: 123123,
        urls: {
          apiURL: "https://devnet-explorer.rayls.com/api",
          browserURL: "https://devnet-explorer.rayls.com",
        },
      },
    ],
  },
  // Gas reporter configuration
  gasReporter: {
    enabled: process.env.REPORT_GAS === "true",
    currency: "USD",
  },
  // Paths configuration
  paths: {
    sources: "./contracts",
    tests: "./test",
    cache: "./cache",
    artifacts: "./artifacts",
  },
  // Mocha settings for longer test timeouts on devnet
  mocha: {
    timeout: 120000, // 2 minutes for network tests
  },
};

export default config;
