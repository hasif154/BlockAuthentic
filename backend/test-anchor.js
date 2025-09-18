async function testAnchoring() {
  console.log('🧪 Testing blockchain anchoring...\n');
  
  require('dotenv').config();
  const blockchainService = require('./blockchain');
  await blockchainService.initialize();
  
  // Test products
  const testProducts = [
    {
      pid: 'TEST123456789ABC',
      productName: 'Test Product',
      modelNumber: 'TP-001',
      manufacturingDate: '2024-01-15'
    }
  ];
  
  try {
    console.log('📝 Anchoring test batch...');
    const result = await blockchainService.anchorBatch(testProducts, 'Test batch metadata');
    
    console.log('✅ Success!');
    console.log('📊 Result:', result);
    console.log('🔗 View on Etherscan:', `https://sepolia.etherscan.io/tx/${result.transactionHash}`);
    
  } catch (error) {
    console.error('❌ Anchoring failed:', error.message);
  }
}

testAnchoring();