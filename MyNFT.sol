// SPDX-License-Identifier: MIT
pragma solidity >= 0.8.20;

import "@openzeppelin/contracts/token/ERC721/extensions/ERC721URIStorage.sol";
import "@openzeppelin/contracts/access/Ownable.sol";

contract MyNFT is ERC721URIStorage, Ownable {
    uint256 private _nextTokenId;
    uint256 public constant MAX_SUPPLY = 100; // Giới hạn số lượng NFT
    uint256 public mintFee = 0.001 ether;     // Giá 0.01 ETH
    constructor() ERC721("MyNFTCollection", "MNC") Ownable(msg.sender) {}

    function safeMint(address to, string memory uri) public payable {
        require(_nextTokenId < MAX_SUPPLY, "Het NFT");
        require(msg.value >= mintFee, "Khong du tien");
        uint256 tokenId = _nextTokenId;
        _nextTokenId++;
        _safeMint(to, tokenId);
        _setTokenURI(tokenId, uri);
    }
}