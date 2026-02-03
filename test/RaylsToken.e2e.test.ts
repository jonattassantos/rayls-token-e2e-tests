import { expect } from "chai";
import { ethers } from "hardhat";
import { loadFixture } from "@nomicfoundation/hardhat-toolbox/network-helpers";
import {
  TEST_CONSTANTS,
  ERROR_MESSAGES,
  deployRaylsTokenFixture,
  deployWithMintedTokensFixture,
  deployWithAllowanceFixture,
  deployWithUserBHoldingTokensFixture,
  assertBalance,
  assertTotalSupply,
  assertAllowance,
  assertOwner,
  assertTokenMetadata,
  captureBalances,
  assertBalanceChanges,
} from "./helpers";

/**
 * RaylsToken E2E Test Suite
 *
 * This test suite validates the complete lifecycle of the RaylsToken contract:
 * 1. Deployment & Ownership
 * 2. Access Control (Minting)
 * 3. Allowance Flow (ERC20 Standard)
 * 4. Token Destruction (Burn)
 *
 * Design Patterns Used:
 * - Fixture Pattern: Reusable test state setup via loadFixture
 * - Custom Assertions: Semantic helpers for readable tests
 * - Constants Extraction: Centralized test values
 * - AAA Pattern: Arrange-Act-Assert structure
 */
describe("RaylsToken E2E Test Suite", function () {
  // ============================================
  // Section 1: Deployment & Ownership
  // ============================================
  describe("1. Deployment & Ownership", function () {
    describe("Contract Deployment", function () {
      it("should deploy the contract successfully", async function () {
        const { raylsToken, deploymentTxHash } = await loadFixture(
          deployRaylsTokenFixture
        );

        // Verify contract is deployed (has an address)
        const contractAddress = await raylsToken.getAddress();
        expect(contractAddress).to.be.properAddress;
        expect(contractAddress).to.not.equal(ethers.ZeroAddress);

        // Verify deployment transaction exists
        expect(deploymentTxHash).to.be.a("string");
        expect(deploymentTxHash.length).to.be.greaterThan(0);

        console.log(`✅ Contract deployed at: ${contractAddress}`);
        console.log(`📝 Deployment tx: ${deploymentTxHash}`);
      });

      it("should initialize with correct token metadata", async function () {
        const { raylsToken } = await loadFixture(deployRaylsTokenFixture);

        await assertTokenMetadata(
          raylsToken,
          TEST_CONSTANTS.TOKEN_NAME,
          TEST_CONSTANTS.TOKEN_SYMBOL,
          TEST_CONSTANTS.TOKEN_DECIMALS
        );

        console.log(`✅ Token Name: ${TEST_CONSTANTS.TOKEN_NAME}`);
        console.log(`✅ Token Symbol: ${TEST_CONSTANTS.TOKEN_SYMBOL}`);
        console.log(`✅ Decimals: ${TEST_CONSTANTS.TOKEN_DECIMALS}`);
      });

      it("should start with zero total supply", async function () {
        const { raylsToken } = await loadFixture(deployRaylsTokenFixture);

        await assertTotalSupply(raylsToken, 0n);

        console.log("✅ Initial total supply: 0");
      });
    });

    describe("Ownership Verification", function () {
      it("should set deployer as the contract owner", async function () {
        const { raylsToken, owner } = await loadFixture(
          deployRaylsTokenFixture
        );

        await assertOwner(raylsToken, owner.address);

        console.log(`✅ Contract owner: ${owner.address}`);
      });

      it("should have owner() matching the deployer address", async function () {
        const { raylsToken, owner, userA, userB } = await loadFixture(
          deployRaylsTokenFixture
        );

        const contractOwner = await raylsToken.owner();

        // Positive assertion
        expect(contractOwner).to.equal(owner.address);

        // Negative assertions - owner is NOT other users
        expect(contractOwner).to.not.equal(userA.address);
        expect(contractOwner).to.not.equal(userB.address);
        expect(contractOwner).to.not.equal(ethers.ZeroAddress);

        console.log(`✅ Owner verified: ${contractOwner}`);
      });
    });
  });

  // ============================================
  // Section 2: Access Control (Minting)
  // ============================================
  describe("2. Access Control (Minting)", function () {
    describe("Owner Minting Privileges", function () {
      it("should allow owner to mint tokens to User A", async function () {
        const { raylsToken, owner, userA } = await loadFixture(
          deployRaylsTokenFixture
        );

        // Capture state before minting
        const balancesBefore = await captureBalances(raylsToken, [
          userA.address,
        ]);
        const totalSupplyBefore = await raylsToken.totalSupply();

        // Act: Owner mints tokens to User A
        const mintTx = await raylsToken
          .connect(owner)
          .mint(userA.address, TEST_CONSTANTS.MINT_AMOUNT);
        await mintTx.wait();

        // Assert: Balance increased
        await assertBalance(
          raylsToken,
          userA.address,
          TEST_CONSTANTS.MINT_AMOUNT
        );

        // Assert: Total supply increased
        await assertTotalSupply(
          raylsToken,
          totalSupplyBefore + TEST_CONSTANTS.MINT_AMOUNT
        );

        // Assert: Balance change is correct
        await assertBalanceChanges(
          raylsToken,
          balancesBefore,
          new Map([[userA.address, TEST_CONSTANTS.MINT_AMOUNT]])
        );

        console.log(
          `✅ Minted ${ethers.formatEther(TEST_CONSTANTS.MINT_AMOUNT)} tokens to User A`
        );
      });

      it("should emit Transfer event when minting", async function () {
        const { raylsToken, owner, userA } = await loadFixture(
          deployRaylsTokenFixture
        );

        // Mint and verify event emission
        await expect(
          raylsToken
            .connect(owner)
            .mint(userA.address, TEST_CONSTANTS.MINT_AMOUNT)
        )
          .to.emit(raylsToken, "Transfer")
          .withArgs(
            ethers.ZeroAddress,
            userA.address,
            TEST_CONSTANTS.MINT_AMOUNT
          );

        console.log("✅ Transfer event emitted correctly for mint operation");
      });

      it("should allow owner to mint tokens multiple times", async function () {
        const { raylsToken, owner, userA, userB } = await loadFixture(
          deployRaylsTokenFixture
        );

        const firstMintAmount = ethers.parseEther("100");
        const secondMintAmount = ethers.parseEther("200");

        // First mint to User A
        await raylsToken.connect(owner).mint(userA.address, firstMintAmount);

        // Second mint to User B
        await raylsToken.connect(owner).mint(userB.address, secondMintAmount);

        // Verify balances
        await assertBalance(raylsToken, userA.address, firstMintAmount);
        await assertBalance(raylsToken, userB.address, secondMintAmount);

        // Verify total supply
        await assertTotalSupply(
          raylsToken,
          firstMintAmount + secondMintAmount
        );

        console.log("✅ Multiple mints executed successfully");
      });
    });

    describe("Non-Owner Access Control", function () {
      it("should REVERT when non-owner (User B) tries to mint tokens", async function () {
        const { raylsToken, userA, userB } = await loadFixture(
          deployRaylsTokenFixture
        );

        // Act & Assert: User B (non-owner) attempting to mint should revert
        await expect(
          raylsToken
            .connect(userB)
            .mint(userA.address, TEST_CONSTANTS.MINT_AMOUNT)
        )
          .to.be.revertedWithCustomError(
            raylsToken,
            ERROR_MESSAGES.OWNABLE_UNAUTHORIZED
          )
          .withArgs(userB.address);

        console.log(
          "✅ Non-owner mint correctly reverted with OwnableUnauthorizedAccount"
        );
      });

      it("should REVERT when User A (non-owner) tries to mint tokens", async function () {
        const { raylsToken, userA, userB } = await loadFixture(
          deployRaylsTokenFixture
        );

        // User A should also not be able to mint
        await expect(
          raylsToken
            .connect(userA)
            .mint(userB.address, TEST_CONSTANTS.MINT_AMOUNT)
        )
          .to.be.revertedWithCustomError(
            raylsToken,
            ERROR_MESSAGES.OWNABLE_UNAUTHORIZED
          )
          .withArgs(userA.address);

        console.log("✅ User A mint attempt correctly reverted");
      });

      it("should not change any balances when non-owner mint reverts", async function () {
        const { raylsToken, userA, userB } = await loadFixture(
          deployRaylsTokenFixture
        );

        // Capture balances before
        const balanceABefore = await raylsToken.balanceOf(userA.address);
        const balanceBBefore = await raylsToken.balanceOf(userB.address);
        const totalSupplyBefore = await raylsToken.totalSupply();

        // Attempt mint (should revert)
        try {
          await raylsToken
            .connect(userB)
            .mint(userA.address, TEST_CONSTANTS.MINT_AMOUNT);
        } catch {
          // Expected to revert
        }

        // Verify no state changes
        const balanceAAfter = await raylsToken.balanceOf(userA.address);
        const balanceBAfter = await raylsToken.balanceOf(userB.address);
        const totalSupplyAfter = await raylsToken.totalSupply();

        expect(balanceAAfter).to.equal(balanceABefore);
        expect(balanceBAfter).to.equal(balanceBBefore);
        expect(totalSupplyAfter).to.equal(totalSupplyBefore);

        console.log("✅ No state changes after reverted mint attempt");
      });
    });
  });

  // ============================================
  // Section 3: Allowance Flow (ERC20 Standard)
  // ============================================
  describe("3. Allowance Flow (ERC20 Standard)", function () {
    describe("Approval Process", function () {
      it("should allow User A to approve User B for a specific amount", async function () {
        const { raylsToken, userA, userB } = await loadFixture(
          deployWithMintedTokensFixture
        );

        // Verify initial allowance is zero
        await assertAllowance(raylsToken, userA.address, userB.address, 0n);

        // Act: User A approves User B
        const approveTx = await raylsToken
          .connect(userA)
          .approve(userB.address, TEST_CONSTANTS.APPROVE_AMOUNT);
        await approveTx.wait();

        // Assert: Allowance is set correctly
        await assertAllowance(
          raylsToken,
          userA.address,
          userB.address,
          TEST_CONSTANTS.APPROVE_AMOUNT
        );

        console.log(
          `✅ User A approved User B for ${ethers.formatEther(TEST_CONSTANTS.APPROVE_AMOUNT)} tokens`
        );
      });

      it("should emit Approval event", async function () {
        const { raylsToken, userA, userB } = await loadFixture(
          deployWithMintedTokensFixture
        );

        await expect(
          raylsToken
            .connect(userA)
            .approve(userB.address, TEST_CONSTANTS.APPROVE_AMOUNT)
        )
          .to.emit(raylsToken, "Approval")
          .withArgs(
            userA.address,
            userB.address,
            TEST_CONSTANTS.APPROVE_AMOUNT
          );

        console.log("✅ Approval event emitted correctly");
      });
    });

    describe("TransferFrom Execution", function () {
      it("should allow User B to call transferFrom to move tokens from User A", async function () {
        const { raylsToken, userA, userB, initialBalances } = await loadFixture(
          deployWithAllowanceFixture
        );

        // Verify initial state
        expect(initialBalances.userA).to.equal(TEST_CONSTANTS.MINT_AMOUNT);
        expect(initialBalances.userB).to.equal(0n);

        // Act: User B transfers tokens from User A to User B
        const transferTx = await raylsToken
          .connect(userB)
          .transferFrom(
            userA.address,
            userB.address,
            TEST_CONSTANTS.TRANSFER_AMOUNT
          );
        await transferTx.wait();

        // Assert: Balances changed correctly
        const expectedUserABalance =
          initialBalances.userA - TEST_CONSTANTS.TRANSFER_AMOUNT;
        const expectedUserBBalance =
          initialBalances.userB + TEST_CONSTANTS.TRANSFER_AMOUNT;

        await assertBalance(raylsToken, userA.address, expectedUserABalance);
        await assertBalance(raylsToken, userB.address, expectedUserBBalance);

        console.log(
          `✅ User B transferred ${ethers.formatEther(TEST_CONSTANTS.TRANSFER_AMOUNT)} tokens from User A`
        );
      });

      it("should emit Transfer event on transferFrom", async function () {
        const { raylsToken, userA, userB } = await loadFixture(
          deployWithAllowanceFixture
        );

        await expect(
          raylsToken
            .connect(userB)
            .transferFrom(
              userA.address,
              userB.address,
              TEST_CONSTANTS.TRANSFER_AMOUNT
            )
        )
          .to.emit(raylsToken, "Transfer")
          .withArgs(
            userA.address,
            userB.address,
            TEST_CONSTANTS.TRANSFER_AMOUNT
          );

        console.log("✅ Transfer event emitted correctly for transferFrom");
      });

      it("should decrease allowance after transferFrom", async function () {
        const { raylsToken, userA, userB } = await loadFixture(
          deployWithAllowanceFixture
        );

        // Check initial allowance
        const initialAllowance = await raylsToken.allowance(
          userA.address,
          userB.address
        );
        expect(initialAllowance).to.equal(TEST_CONSTANTS.APPROVE_AMOUNT);

        // Execute transferFrom
        await raylsToken
          .connect(userB)
          .transferFrom(
            userA.address,
            userB.address,
            TEST_CONSTANTS.TRANSFER_AMOUNT
          );

        // Assert: Remaining allowance
        const expectedRemainingAllowance =
          TEST_CONSTANTS.APPROVE_AMOUNT - TEST_CONSTANTS.TRANSFER_AMOUNT;
        await assertAllowance(
          raylsToken,
          userA.address,
          userB.address,
          expectedRemainingAllowance
        );

        console.log(
          `✅ Remaining allowance: ${ethers.formatEther(expectedRemainingAllowance)} tokens`
        );
      });
    });

    describe("Final Balance Validation", function () {
      it("should have correct final balances for User A and User B", async function () {
        const { raylsToken, userA, userB, initialBalances } = await loadFixture(
          deployWithAllowanceFixture
        );

        // Execute transferFrom
        await raylsToken
          .connect(userB)
          .transferFrom(
            userA.address,
            userB.address,
            TEST_CONSTANTS.TRANSFER_AMOUNT
          );

        // Calculate expected balances
        const expectedUserABalance =
          initialBalances.userA - TEST_CONSTANTS.TRANSFER_AMOUNT;
        const expectedUserBBalance =
          initialBalances.userB + TEST_CONSTANTS.TRANSFER_AMOUNT;

        // Verify final balances
        const finalUserABalance = await raylsToken.balanceOf(userA.address);
        const finalUserBBalance = await raylsToken.balanceOf(userB.address);

        expect(finalUserABalance).to.equal(expectedUserABalance);
        expect(finalUserBBalance).to.equal(expectedUserBBalance);

        console.log("\n📊 Final Balance Summary:");
        console.log(
          `   User A: ${ethers.formatEther(finalUserABalance)} tokens`
        );
        console.log(
          `   User B: ${ethers.formatEther(finalUserBBalance)} tokens`
        );
        console.log(
          `   Remaining Allowance: ${ethers.formatEther(await raylsToken.allowance(userA.address, userB.address))} tokens`
        );
      });

      it("should REVERT if User B tries to transfer more than allowance", async function () {
        const { raylsToken, userA, userB } = await loadFixture(
          deployWithAllowanceFixture
        );

        // Try to transfer more than approved
        const excessAmount = TEST_CONSTANTS.APPROVE_AMOUNT + 1n;

        await expect(
          raylsToken
            .connect(userB)
            .transferFrom(userA.address, userB.address, excessAmount)
        ).to.be.revertedWithCustomError(
          raylsToken,
          ERROR_MESSAGES.ERC20_INSUFFICIENT_ALLOWANCE
        );

        console.log(
          "✅ TransferFrom correctly reverted for insufficient allowance"
        );
      });
    });
  });

  // ============================================
  // Section 4: Token Destruction (Burn)
  // ============================================
  describe("4. Token Destruction (Burn)", function () {
    describe("Burn Functionality", function () {
      it("should allow User B to burn their own tokens", async function () {
        const { raylsToken, userB, initialBalances, initialTotalSupply } =
          await loadFixture(deployWithUserBHoldingTokensFixture);

        // Verify User B has tokens to burn
        expect(initialBalances.userB).to.be.greaterThan(0n);
        expect(initialBalances.userB).to.be.greaterThanOrEqual(
          TEST_CONSTANTS.BURN_AMOUNT
        );

        // Act: User B burns tokens
        const burnTx = await raylsToken
          .connect(userB)
          .burn(TEST_CONSTANTS.BURN_AMOUNT);
        await burnTx.wait();

        // Assert: User B's balance decreased
        const expectedBalance =
          initialBalances.userB - TEST_CONSTANTS.BURN_AMOUNT;
        await assertBalance(raylsToken, userB.address, expectedBalance);

        console.log(
          `✅ User B burned ${ethers.formatEther(TEST_CONSTANTS.BURN_AMOUNT)} tokens`
        );
      });

      it("should emit Transfer event to zero address when burning", async function () {
        const { raylsToken, userB } = await loadFixture(
          deployWithUserBHoldingTokensFixture
        );

        await expect(raylsToken.connect(userB).burn(TEST_CONSTANTS.BURN_AMOUNT))
          .to.emit(raylsToken, "Transfer")
          .withArgs(userB.address, ethers.ZeroAddress, TEST_CONSTANTS.BURN_AMOUNT);

        console.log("✅ Burn Transfer event emitted to zero address");
      });
    });

    describe("Total Supply Verification", function () {
      it("should decrease totalSupply by exact burned amount", async function () {
        const { raylsToken, userB, initialTotalSupply } = await loadFixture(
          deployWithUserBHoldingTokensFixture
        );

        // Verify initial total supply
        const totalSupplyBefore = await raylsToken.totalSupply();
        expect(totalSupplyBefore).to.equal(initialTotalSupply);

        // Act: Burn tokens
        await raylsToken.connect(userB).burn(TEST_CONSTANTS.BURN_AMOUNT);

        // Assert: Total supply decreased by exact amount
        const expectedTotalSupply =
          initialTotalSupply - TEST_CONSTANTS.BURN_AMOUNT;
        await assertTotalSupply(raylsToken, expectedTotalSupply);

        console.log("\n📊 Total Supply Summary:");
        console.log(
          `   Before Burn: ${ethers.formatEther(totalSupplyBefore)} tokens`
        );
        console.log(
          `   Burned: ${ethers.formatEther(TEST_CONSTANTS.BURN_AMOUNT)} tokens`
        );
        console.log(
          `   After Burn: ${ethers.formatEther(expectedTotalSupply)} tokens`
        );
      });

      it("should correctly track total supply after multiple burns", async function () {
        const { raylsToken, userB, initialTotalSupply } = await loadFixture(
          deployWithUserBHoldingTokensFixture
        );

        const firstBurn = ethers.parseEther("50");
        const secondBurn = ethers.parseEther("30");

        // First burn
        await raylsToken.connect(userB).burn(firstBurn);

        // Second burn
        await raylsToken.connect(userB).burn(secondBurn);

        // Verify total supply
        const expectedTotalSupply = initialTotalSupply - firstBurn - secondBurn;
        await assertTotalSupply(raylsToken, expectedTotalSupply);

        console.log("✅ Total supply correctly tracked after multiple burns");
      });

      it("should REVERT if burning more than balance", async function () {
        const { raylsToken, userB, initialBalances } = await loadFixture(
          deployWithUserBHoldingTokensFixture
        );

        // Try to burn more than balance
        const excessAmount = initialBalances.userB + 1n;

        await expect(
          raylsToken.connect(userB).burn(excessAmount)
        ).to.be.revertedWithCustomError(
          raylsToken,
          ERROR_MESSAGES.ERC20_INSUFFICIENT_BALANCE
        );

        console.log("✅ Burn correctly reverted for insufficient balance");
      });
    });
  });

  // ============================================
  // Section 5: Full E2E Flow Integration
  // ============================================
  describe("5. Full E2E Flow Integration", function () {
    it("should execute complete token lifecycle successfully", async function () {
      // This test validates the entire flow in a single test

      // Step 1: Deploy
      const [owner, userA, userB] = await ethers.getSigners();
      const RaylsTokenFactory = await ethers.getContractFactory("RaylsToken");
      const raylsToken = await RaylsTokenFactory.deploy(owner.address);
      await raylsToken.waitForDeployment();

      console.log("\n🚀 Starting Full E2E Flow...\n");
      console.log(
        `📍 Step 1: Contract deployed at ${await raylsToken.getAddress()}`
      );

      // Verify deployment
      expect(await raylsToken.owner()).to.equal(owner.address);
      expect(await raylsToken.totalSupply()).to.equal(0n);

      // Step 2: Owner mints to User A
      const mintAmount = ethers.parseEther("1000");
      await raylsToken.connect(owner).mint(userA.address, mintAmount);
      console.log(
        `📍 Step 2: Minted ${ethers.formatEther(mintAmount)} tokens to User A`
      );

      expect(await raylsToken.balanceOf(userA.address)).to.equal(mintAmount);
      expect(await raylsToken.totalSupply()).to.equal(mintAmount);

      // Verify non-owner cannot mint
      await expect(
        raylsToken.connect(userB).mint(userB.address, mintAmount)
      ).to.be.reverted;
      console.log(`📍 Step 2b: Non-owner mint correctly reverted`);

      // Step 3: User A approves User B
      const approveAmount = ethers.parseEther("500");
      await raylsToken.connect(userA).approve(userB.address, approveAmount);
      console.log(
        `📍 Step 3: User A approved User B for ${ethers.formatEther(approveAmount)} tokens`
      );

      expect(await raylsToken.allowance(userA.address, userB.address)).to.equal(
        approveAmount
      );

      // Step 4: User B transfers from User A
      const transferAmount = ethers.parseEther("200");
      await raylsToken
        .connect(userB)
        .transferFrom(userA.address, userB.address, transferAmount);
      console.log(
        `📍 Step 4: User B transferred ${ethers.formatEther(transferAmount)} tokens from User A`
      );

      // Verify balances
      expect(await raylsToken.balanceOf(userA.address)).to.equal(
        mintAmount - transferAmount
      );
      expect(await raylsToken.balanceOf(userB.address)).to.equal(transferAmount);
      expect(await raylsToken.allowance(userA.address, userB.address)).to.equal(
        approveAmount - transferAmount
      );

      // Step 5: User B burns tokens
      const burnAmount = ethers.parseEther("100");
      const totalSupplyBefore = await raylsToken.totalSupply();
      await raylsToken.connect(userB).burn(burnAmount);
      console.log(
        `📍 Step 5: User B burned ${ethers.formatEther(burnAmount)} tokens`
      );

      // Verify burn
      expect(await raylsToken.balanceOf(userB.address)).to.equal(
        transferAmount - burnAmount
      );
      expect(await raylsToken.totalSupply()).to.equal(
        totalSupplyBefore - burnAmount
      );

      // Final summary
      console.log("\n✅ Full E2E Flow Completed Successfully!");
      console.log("\n📊 Final State:");
      console.log(
        `   Total Supply: ${ethers.formatEther(await raylsToken.totalSupply())} tokens`
      );
      console.log(
        `   User A Balance: ${ethers.formatEther(await raylsToken.balanceOf(userA.address))} tokens`
      );
      console.log(
        `   User B Balance: ${ethers.formatEther(await raylsToken.balanceOf(userB.address))} tokens`
      );
      console.log(
        `   Remaining Allowance: ${ethers.formatEther(await raylsToken.allowance(userA.address, userB.address))} tokens`
      );
    });
  });
});
