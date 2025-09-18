import { ethers } from 'ethers';
import dotenv from 'dotenv';

dotenv.config();

async function debugContract() {
  try {
    const provider = new ethers.JsonRpcProvider(process.env.SEPOLIA_RPC);
    const contractAddress = process.env.PRODUCT_REGISTRY_ADDRESS;
    
    console.log('🔍 Debugging contract at:', contractAddress);
    
    // Try with minimal ABI first
    const minimalABI = [
      "function verifyProduct(string) view returns (bool)",
      "function getProduct(string) view returns (string, string, string, address, uint256)"
    ];
    
    const contract = new ethers.Contract(contractAddress, minimalABI, provider);
    
    // Test with a known PID
    const testPID = 'TEST1757438522986';
    
    console.log('📝 Testing verifyProduct with PID:', testPID);
    
    try {
      const result = await contract.verifyProduct(testPID);
      console.log('✅ verifyProduct result:', result);
    } catch (error) {
      console.log('❌ verifyProduct failed:', error.message);
    }
    
    try {
      const productData = await contract.getProduct(testPID);
      console.log('✅ getProduct result:', productData);
    } catch (error) {
      console.log('❌ getProduct failed:', error.message);
    }
    
  } catch (error) {
    console.error('❌ Debug failed:', error.message);
  }
}

debugContract();