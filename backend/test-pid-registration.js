import dotenv from 'dotenv';
import pidBlockchainService from './blockchain-pid.js';

dotenv.config();

async function testPIDRegistration() {
  console.log('🧪 Testing PID Registration on Blockchain...\n');
  
  await pidBlockchainService.initialize();
  
  const testPID = 'TEST' + Date.now();
  
  try {
    console.log('📝 Registering PID:', testPID);
    
    const result = await pidBlockchainService.registerProduct(
      testPID,
      'Test iPhone',
      'IP-15-PRO',
      '2024-01-15'
    );
    
    console.log('✅ Registration successful!');
    console.log('📊 Result:', result);
    console.log('🔗 Etherscan:', `https://sepolia.etherscan.io/tx/${result.transactionHash}`);
    
    // Wait a moment for transaction to be indexed
    console.log('\n⏳ Waiting for transaction to be indexed...');
    await new Promise(resolve => setTimeout(resolve, 3000));
    
    // Test verification
    console.log('🔍 Testing verification...');
    const verification = await pidBlockchainService.verifyProduct(testPID);
    console.log('✅ Verification result:', verification);
    
  } catch (error) {
    console.error('❌ Test failed:', error.message);
  }
}

testPIDRegistration();