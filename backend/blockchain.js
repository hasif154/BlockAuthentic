const { ethers } = require('ethers');
const crypto = require('crypto-js');

// Smart contract ABI (minimal for our functions)
const ANCHOR_ABI = [
  "function anchorBatch(bytes32 merkleRoot, string memory metadataURI) external",
  "function getBatch(bytes32 merkleRoot) external view returns (string memory metadataURI, address manufacturer, uint256 timestamp)",
  "event BatchAnchored(bytes32 indexed merkleRoot, address indexed manufacturer, string metadataURI, uint256 timestamp)"
];

class BlockchainService {
  constructor() {
    this.provider = null;
    this.signer = null;
    this.contract = null;
    this.initialized = false;
  }

  async initialize() {
    try {
      // Connect to Sepolia testnet
      this.provider = new ethers.JsonRpcProvider(process.env.SEPOLIA_RPC);
      
      // Create signer from private key
      const privateKey = process.env.PRIVATE_KEY;
      if (!privateKey) {
        throw new Error('PRIVATE_KEY not found in environment');
      }
      this.signer = new ethers.Wallet(privateKey, this.provider);
      
      // Connect to contract
      this.contract = new ethers.Contract(
        process.env.ANCHOR_CONTRACT_ADDRESS,
        ANCHOR_ABI,
        this.signer
      );
      
      this.initialized = true;
      console.log('✅ Blockchain service initialized');
      return true;
    } catch (error) {
      console.error('❌ Blockchain initialization failed:', error.message);
      return false;
    }
  }

  // Generate merkle root from product data
  generateMerkleRoot(products) {
    const productHashes = products.map(product => {
      const data = `${product.pid}|${product.productName}|${product.modelNumber}|${product.manufacturingDate}`;
      return crypto.SHA256(data).toString();
    });
    
    // Simple merkle root (for production, use proper merkle tree)
    const combined = productHashes.join('');
    return '0x' + crypto.SHA256(combined).toString();
  }

  // Anchor batch to blockchain
  async anchorBatch(products, metadataURI = '') {
    if (!this.initialized) {
      throw new Error('Blockchain service not initialized');
    }

    try {
      const merkleRoot = this.generateMerkleRoot(products);
      
      console.log('📝 Anchoring batch to blockchain...');
      const tx = await this.contract.anchorBatch(merkleRoot, metadataURI);
      
      console.log('⏳ Waiting for transaction confirmation...');
      const receipt = await tx.wait();
      
      console.log('✅ Batch anchored! TX:', receipt.hash);
      
      return {
        success: true,
        merkleRoot,
        transactionHash: receipt.hash,
        blockNumber: receipt.blockNumber
      };
    } catch (error) {
      console.error('❌ Blockchain anchoring failed:', error.message);
      throw error;
    }
  }

  // Verify batch on blockchain
  async verifyBatch(merkleRoot) {
    if (!this.initialized) {
      throw new Error('Blockchain service not initialized');
    }

    try {
      const [metadataURI, manufacturer, timestamp] = await this.contract.getBatch(merkleRoot);
      
      return {
        found: true,
        metadataURI,
        manufacturer,
        timestamp: timestamp.toString(),
        blockchainVerified: true
      };
    } catch (error) {
      return {
        found: false,
        blockchainVerified: false,
        error: error.message
      };
    }
  }
}

module.exports = new BlockchainService();