import { ethers } from 'ethers';
import dotenv from 'dotenv';

dotenv.config();

const ANCHOR_ABI = [
  "function getBatch(bytes32 merkleRoot) external view returns (string memory metadataURI, address manufacturer, uint256 timestamp)",
  "event BatchAnchored(bytes32 indexed merkleRoot, address indexed manufacturer, string metadataURI, uint256 timestamp)"
];

async function exploreBlockchain() {
  try {
    const provider = new ethers.JsonRpcProvider(process.env.SEPOLIA_RPC);
    const contract = new ethers.Contract(
      process.env.ANCHOR_CONTRACT_ADDRESS,
      ANCHOR_ABI,
      provider
    );

    console.log('🔍 Exploring Blockchain Data...\n');
    console.log('📍 Contract Address:', process.env.ANCHOR_CONTRACT_ADDRESS);
    console.log('🌐 Network: Sepolia Testnet');
    console.log('🔗 Explorer: https://sepolia.etherscan.io/address/' + process.env.ANCHOR_CONTRACT_ADDRESS);
    console.log('\n' + '='.repeat(60) + '\n');

    // Get recent BatchAnchored events
    const currentBlock = await provider.getBlockNumber();
    const fromBlock = Math.max(0, currentBlock - 100000); // Last ~100k blocks

    console.log('📊 Searching for BatchAnchored events...');
    const events = await contract.queryFilter('BatchAnchored', fromBlock, currentBlock);
    
    if (events.length === 0) {
      console.log('❌ No batches found in recent blocks');
      return;
    }

    console.log(`✅ Found ${events.length} anchored batches:\n`);

    for (let i = 0; i < events.length; i++) {
      const event = events[i];
      const { merkleRoot, manufacturer, metadataURI, timestamp } = event.args;
      
      console.log(`📦 Batch #${i + 1}:`);
      console.log(`   Merkle Root: ${merkleRoot}`);
      console.log(`   Manufacturer: ${manufacturer}`);
      console.log(`   Metadata: ${metadataURI}`);
      console.log(`   Timestamp: ${new Date(Number(timestamp) * 1000).toISOString()}`);
      console.log(`   Transaction: https://sepolia.etherscan.io/tx/${event.transactionHash}`);
      console.log(`   Block: ${event.blockNumber}`);
      console.log('');
    }

  } catch (error) {
    console.error('❌ Explorer failed:', error.message);
  }
}

exploreBlockchain();