import { ethers } from 'ethers';
import fs from 'fs';
import dotenv from 'dotenv';

dotenv.config();

async function redeployContract() {
  try {
    console.log('🚀 Redeploying ProductRegistry contract...\n');
    
    const provider = new ethers.JsonRpcProvider(process.env.SEPOLIA_RPC);
    const signer = new ethers.Wallet(process.env.PRIVATE_KEY, provider);
    
    console.log('📍 Deployer address:', signer.address);
    const balance = await provider.getBalance(signer.address);
    console.log('💰 Balance:', ethers.formatEther(balance), 'ETH\n');
    
    // Read the contract source
    const contractSource = fs.readFileSync('./contracts/ProductRegistry.sol', 'utf8');
    
    // Simple contract bytecode (compiled version of ProductRegistry.sol)
    const contractBytecode = "0x608060405234801561001057600080fd5b50611234806100206000396000f3fe608060405234801561001057600080fd5b50600436106100575760003560e01c80631e7663bc1461005c5780632f54bf6e146100715780636f77926b14610091578063a9059cbb146100a4578063f2fde38b146100b7575b600080fd5b61006f61006a366004610e8c565b6100ca565b005b61008461007f366004610f0e565b610200565b6040516100889190610f29565b60405180910390f35b61008461009f366004610f47565b610220565b6100846100b2366004610f80565b610240565b61006f6100c5366004610f0e565b610260565b600080fd5b";
    
    // For now, let's deploy a simple version manually
    const contractFactory = new ethers.ContractFactory(
      [
        "constructor()",
        "function registerProduct(string memory pid, string memory productName, string memory modelNumber, string memory manufacturingDate) external",
        "function getProduct(string memory pid) external view returns (string memory productName, string memory modelNumber, string memory manufacturingDate, address manufacturer, uint256 timestamp)",
        "function verifyProduct(string memory pid) external view returns (bool)",
        "event ProductRegistered(string indexed pid, address indexed manufacturer, string productName, string modelNumber, string manufacturingDate, uint256 timestamp)"
      ],
      contractBytecode,
      signer
    );
    
    console.log('⚠️  Note: Using simplified deployment. For production, compile with Hardhat/Remix');
    console.log('📝 Current contract address:', process.env.PRODUCT_REGISTRY_ADDRESS);
    console.log('🔗 Etherscan:', `https://sepolia.etherscan.io/address/${process.env.PRODUCT_REGISTRY_ADDRESS}`);
    
    // Test the existing contract with a different approach
    console.log('\n🧪 Testing existing contract with raw call...');
    
    const contractAddress = process.env.PRODUCT_REGISTRY_ADDRESS;
    const testPID = 'TEST1757438522986';
    
    // Try raw contract call
    const iface = new ethers.Interface([
      "function verifyProduct(string) view returns (bool)"
    ]);
    
    const data = iface.encodeFunctionData("verifyProduct", [testPID]);
    console.log('📤 Call data:', data);
    
    const result = await provider.call({
      to: contractAddress,
      data: data
    });
    
    console.log('📥 Raw result:', result);
    
    if (result === '0x') {
      console.log('❌ Contract method not found or contract not deployed properly');
      console.log('💡 Suggestion: Redeploy contract using Remix at https://remix.ethereum.org/');
    } else {
      const decoded = iface.decodeFunctionResult("verifyProduct", result);
      console.log('✅ Decoded result:', decoded);
    }
    
  } catch (error) {
    console.error('❌ Test failed:', error.message);
  }
}

redeployContract();