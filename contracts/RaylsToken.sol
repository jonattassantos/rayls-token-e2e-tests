// SPDX-License-Identifier: MIT
pragma solidity ^0.8.20;

import "@openzeppelin/contracts/token/ERC20/ERC20.sol";
import "@openzeppelin/contracts/token/ERC20/extensions/ERC20Burnable.sol";
import "@openzeppelin/contracts/access/Ownable.sol";

/**
 * @title RaylsToken
 * @dev ERC20 token with minting and burning capabilities, controlled by owner
 * @notice This token is used for the Rayls Network QA Challenge
 */
contract RaylsToken is ERC20, ERC20Burnable, Ownable {
    /**
     * @dev Constructor that sets the token name and symbol
     * @param initialOwner The address that will be set as the owner of the contract
     */
    constructor(address initialOwner)
        ERC20("Rayls Token", "RAYLS")
        Ownable(initialOwner)
    {}

    /**
     * @dev Mints new tokens to the specified address
     * @param to The address to receive the minted tokens
     * @param amount The amount of tokens to mint
     * @notice Only the owner can call this function
     */
    function mint(address to, uint256 amount) public onlyOwner {
        _mint(to, amount);
    }
}
