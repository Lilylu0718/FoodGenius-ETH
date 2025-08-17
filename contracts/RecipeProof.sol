// SPDX-License-Identifier: MIT
pragma solidity ^0.8.20;

/// @title RecipeProof - lightweight attestations for FoodGenius
/// @notice Emits an event anchoring a recipe hash, optional IPFS CID, and rating.
contract RecipeProof {
    address public owner;

    event OwnershipTransferred(address indexed previousOwner, address indexed newOwner);
    event RecipeCooked(
        address indexed attester,
        address indexed user,
        string recipeId,
        bytes32 contentHash,
        uint8 rating,
        string ipfsCid,
        uint256 timestamp
    );

    constructor() {
        owner = msg.sender;
        emit OwnershipTransferred(address(0), msg.sender);
    }

    modifier onlyOwner() {
        require(msg.sender == owner, "not owner");
        _;
    }

    function transferOwnership(address newOwner) external onlyOwner {
        require(newOwner != address(0), "zero addr");
        emit OwnershipTransferred(owner, newOwner);
        owner = newOwner;
    }

    /// @notice User calls this themselves (post-hackathon when wallet connect is integrated).
    function attestSelf(
        string calldata recipeId,
        bytes32 contentHash,
        uint8 rating,
        string calldata ipfsCid
    ) external {
        require(rating <= 5, "rating 0-5");
        emit RecipeCooked(msg.sender, msg.sender, recipeId, contentHash, rating, ipfsCid, block.timestamp);
    }

    /// @notice Server relay calls this on behalf of `user` (owner-only).
    function attestAs(
        address user,
        string calldata recipeId,
        bytes32 contentHash,
        uint8 rating,
        string calldata ipfsCid
    ) external onlyOwner {
        require(user != address(0), "zero user");
        require(rating <= 5, "rating 0-5");
        emit RecipeCooked(msg.sender, user, recipeId, contentHash, rating, ipfsCid, block.timestamp);
    }
}
