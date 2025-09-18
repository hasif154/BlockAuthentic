// SPDX-License-Identifier: MIT
pragma solidity ^0.8.19;

contract ProductRegistry {
    struct Product {
        string pid;
        string productName;
        string modelNumber;
        string manufacturingDate;
        address manufacturer;
        uint256 timestamp;
        bool exists;
    }
    
    mapping(string => Product) public products;
    mapping(address => string[]) public manufacturerProducts;
    
    event ProductRegistered(
        string indexed pid,
        address indexed manufacturer,
        string productName,
        string modelNumber,
        string manufacturingDate,
        uint256 timestamp
    );
    
    function registerProduct(
        string memory pid,
        string memory productName,
        string memory modelNumber,
        string memory manufacturingDate
    ) external {
        require(bytes(pid).length > 0, "Invalid PID");
        require(!products[pid].exists, "Product already registered");
        
        products[pid] = Product({
            pid: pid,
            productName: productName,
            modelNumber: modelNumber,
            manufacturingDate: manufacturingDate,
            manufacturer: msg.sender,
            timestamp: block.timestamp,
            exists: true
        });
        
        manufacturerProducts[msg.sender].push(pid);
        
        emit ProductRegistered(
            pid,
            msg.sender,
            productName,
            modelNumber,
            manufacturingDate,
            block.timestamp
        );
    }
    
    function getProduct(string memory pid) external view returns (
        string memory productName,
        string memory modelNumber,
        string memory manufacturingDate,
        address manufacturer,
        uint256 timestamp
    ) {
        require(products[pid].exists, "Product not found");
        Product memory product = products[pid];
        
        return (
            product.productName,
            product.modelNumber,
            product.manufacturingDate,
            product.manufacturer,
            product.timestamp
        );
    }
    
    function verifyProduct(string memory pid) external view returns (bool) {
        return products[pid].exists;
    }
    
    function getManufacturerProducts(address manufacturer) external view returns (string[] memory) {
        return manufacturerProducts[manufacturer];
    }
}