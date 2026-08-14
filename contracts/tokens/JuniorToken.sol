// SPDX-License-Identifier: MIT
pragma solidity ^0.8.24;

import {ERC20} from "@openzeppelin/contracts/token/ERC20/ERC20.sol";
import {Ownable} from "@openzeppelin/contracts/access/Ownable.sol";

contract JuniorToken is ERC20, Ownable {
    constructor() ERC20("JUNIOR", "JNR") Ownable(msg.sender) {}

    function mint(address to, uint256 amount) external onlyOwner {
        require(to != address(0), "mint to zero address");
        require(amount > 0, "mint amount must be > 0");
        _mint(to, amount);
    }
}