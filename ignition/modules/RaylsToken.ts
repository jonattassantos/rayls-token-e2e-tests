import { buildModule } from "@nomicfoundation/hardhat-ignition/modules";

/**
 * Hardhat Ignition deployment module for RaylsToken
 *
 * Usage:
 *   npx hardhat ignition deploy ignition/modules/RaylsToken.ts --network rayls_devnet
 */
const RaylsTokenModule = buildModule("RaylsTokenModule", (m) => {
  // Get the deployer account (first account from config)
  const deployer = m.getAccount(0);

  // Deploy RaylsToken with deployer as initial owner
  const raylsToken = m.contract("RaylsToken", [deployer]);

  return { raylsToken };
});

export default RaylsTokenModule;
