# RaylsToken E2E Test Suite

A comprehensive end-to-end (E2E) testing framework for the RaylsToken smart contract on Rayls Devnet, built with **Hardhat** and **TypeScript**.

## 📋 Table of Contents

- [Overview](#overview)
- [Features](#features)
- [Project Structure](#project-structure)
- [Prerequisites](#prerequisites)
- [Installation](#installation)
- [Configuration](#configuration)
- [Running Tests](#running-tests)
- [Test Scenarios](#test-scenarios)
- [Design Patterns](#design-patterns)
- [Scripts](#scripts)
- [Network Details](#network-details)
- [Troubleshooting](#troubleshooting)

## Overview

This test suite validates the deployment, security, and core ERC20 functionality of the `RaylsToken` smart contract. The token inherits from OpenZeppelin's:
- `ERC20` - Standard token interface
- `ERC20Burnable` - Token burning capability
- `Ownable` - Owner-restricted functions

## Features

- ✅ Complete E2E test coverage for all core scenarios
- ✅ TypeScript with full type safety
- ✅ Hardhat fixtures for efficient test isolation
- ✅ Custom assertion helpers for readable tests
- ✅ Support for both local and Rayls Devnet testing
- ✅ Gas reporting capabilities
- ✅ Deployment scripts and utilities

## Project Structure

```
rayls-token-e2e-tests/
├── contracts/
│   └── RaylsToken.sol          # ERC20 token contract
├── test/
│   ├── RaylsToken.e2e.test.ts  # Main E2E test suite
│   └── helpers/
│       ├── index.ts            # Barrel export
│       ├── constants.ts        # Test constants and config
│       ├── fixtures.ts         # Hardhat test fixtures
│       └── assertions.ts       # Custom assertion helpers
├── scripts/
│   ├── deploy.ts               # Deployment script
│   ├── fund-accounts.ts        # Fund test accounts
│   └── generate-wallets.ts     # Generate new wallets
├── ignition/
│   └── modules/
│       └── RaylsToken.ts       # Ignition deployment module
├── hardhat.config.ts           # Hardhat configuration
├── .env.example                # Environment template
├── tsconfig.json               # TypeScript config
└── README.md                   # This file
```

## Prerequisites

- **Node.js**: v18+ recommended
- **npm** or **yarn**
- **Test Wallet**: Request from hiring team with Rayls Devnet funds

## Installation

1. **Clone the repository** (or copy the project):
   ```bash
   git clone <repository-url>
   cd rayls-token-e2e-tests
   ```

2. **Install dependencies**:
   ```bash
   npm install
   ```

3. **Compile contracts**:
   ```bash
   npm run compile
   ```

## Configuration

### 1. Create Environment File

Copy the example environment file:
```bash
cp .env.example .env
```

### 2. Configure Private Keys

Edit `.env` with your wallet private keys:

```bash
# Rayls Devnet Configuration
RPC_URL="https://devnet-rpc.rayls.com"
CHAIN_ID=123123

# Wallet Private Keys (DO NOT COMMIT!)
PRIVATE_KEY_OWNER="your_owner_private_key"
PRIVATE_KEY_USER_A="your_user_a_private_key"
PRIVATE_KEY_USER_B="your_user_b_private_key"
```

### 3. Generate Test Wallets (Optional)

If you need to create wallets for User A and User B:
```bash
npm run generate-wallets
```

### 4. Fund Test Accounts

Transfer test funds from Owner to User A and User B:
```bash
npm run fund:devnet
```

## Running Tests

### Local Testing (Hardhat Network)

Run tests on the local Hardhat network (no real funds needed):
```bash
npm run test:local
# or
npx hardhat test
```

### Rayls Devnet Testing

Run tests against the actual Rayls Devnet:
```bash
npm run test:devnet
# or
npx hardhat test --network rayls_devnet
```

### With Gas Reporting

```bash
npm run test:gas
```

### Verbose Output

```bash
npm run test:verbose
```

## Test Scenarios

The test suite covers four core scenarios as specified:

### 1. Deployment & Ownership
- ✅ Contract deploys successfully with valid address
- ✅ Token metadata initialized correctly (name, symbol, decimals)
- ✅ Initial total supply is zero
- ✅ `owner()` returns deployer address

### 2. Access Control (Minting)
- ✅ Owner can mint tokens to User A
- ✅ Transfer event emitted on mint
- ✅ Non-owner (User B) cannot mint - reverts with `OwnableUnauthorizedAccount`
- ✅ State remains unchanged after reverted mint

### 3. Allowance Flow (ERC20 Standard)
- ✅ User A can approve User B for spending
- ✅ Approval event emitted correctly
- ✅ User B can call `transferFrom` to move tokens
- ✅ Allowance decreases after transfer
- ✅ Final balances validated
- ✅ Excess transfer reverts with `ERC20InsufficientAllowance`

### 4. Token Destruction (Burn)
- ✅ User B can burn their own tokens
- ✅ Transfer event emitted to zero address
- ✅ `totalSupply` decreases by exact burned amount
- ✅ Multiple burns tracked correctly
- ✅ Burning more than balance reverts

### 5. Full E2E Flow Integration
- ✅ Complete lifecycle test from deployment through burn

## Design Patterns

### Fixture Pattern
Test fixtures (`loadFixture`) ensure:
- Clean state for each test
- Efficient test execution (snapshots)
- Reusable test setup

```typescript
const { raylsToken, owner } = await loadFixture(deployRaylsTokenFixture);
```

### Custom Assertions
Semantic helpers improve readability:
```typescript
await assertBalance(raylsToken, userA.address, expectedAmount);
await assertOwner(raylsToken, owner.address);
await assertAllowance(raylsToken, userA, userB, approveAmount);
```

### Constants Extraction
Centralized test values in `constants.ts`:
```typescript
TEST_CONSTANTS.MINT_AMOUNT    // 1000 tokens
TEST_CONSTANTS.APPROVE_AMOUNT // 500 tokens
TEST_CONSTANTS.TRANSFER_AMOUNT // 200 tokens
TEST_CONSTANTS.BURN_AMOUNT    // 100 tokens
```

### AAA Pattern
All tests follow Arrange-Act-Assert:
1. **Arrange**: Set up initial state
2. **Act**: Execute the operation
3. **Assert**: Verify outcomes

## Scripts

| Script | Description |
|--------|-------------|
| `npm run compile` | Compile Solidity contracts |
| `npm run test` | Run tests on default network |
| `npm run test:local` | Run tests on local Hardhat |
| `npm run test:devnet` | Run tests on Rayls Devnet |
| `npm run test:gas` | Run with gas reporting |
| `npm run deploy:devnet` | Deploy to Rayls Devnet |
| `npm run fund:devnet` | Fund User A and User B |
| `npm run generate-wallets` | Create new test wallets |
| `npm run coverage` | Generate test coverage |
| `npm run clean` | Clean artifacts |

## Network Details

### Rayls Devnet

| Parameter | Value |
|-----------|-------|
| RPC URL | https://devnet-rpc.rayls.com |
| Chain ID | 123123 |
| Block Explorer | https://devnet-explorer.rayls.com |

## Troubleshooting

### Common Issues

**1. "Cannot find module"**
```bash
npm run compile  # Regenerates typechain types
```

**2. "Insufficient funds"**
- Ensure Owner wallet has test funds from hiring team
- Run `npm run fund:devnet` to distribute to User A/B

**3. "Network timeout"**
- Check RPC_URL in .env
- Increase timeout in hardhat.config.ts (default: 120s)

**4. "Nonce too low"**
- Reset account nonce in MetaMask or wait for pending txs

### Logs and Debugging

Tests output detailed logs:
```
✅ Contract deployed at: 0x...
📝 Deployment tx: 0x...
✅ Minted 1000.0 tokens to User A
```

## Security Notes

⚠️ **Important Security Practices**:

1. **Never commit `.env`** - It's in `.gitignore`
2. **Use devnet funds only** - Never test with mainnet wallets
3. **Rotate keys** - Generate new wallets for each test session
4. **Verify contracts** - Check on block explorer after deployment

## License

MIT

---

Built for the Rayls Network QA Challenge 🚀
