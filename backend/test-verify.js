import dotenv from 'dotenv';
import { createClient } from '@supabase/supabase-js';
import { ethers } from 'ethers';

dotenv.config();

async function testVerify() {
  console.log('🧪 Testing enhanced verify functionality...');
  
  // Test Supabase connection
  const supabase = createClient(
    process.env.SUPABASE_URL,
    process.env.SUPABASE_ANON_KEY
  );
  
  try {
    const { data, error } = await supabase
      .from('products')
      .select('product_id')
      .limit(1);
    
    if (error) {
      console.log('❌ Supabase connection failed:', error.message);
    } else {
      console.log('✅ Supabase connected successfully');
      if (data && data.length > 0) {
        console.log('📦 Sample PID found:', data[0].product_id);
      }
    }
  } catch (err) {
    console.log('❌ Supabase error:', err.message);
  }
  
  // Test blockchain connection
  try {
    const provider = new ethers.JsonRpcProvider(process.env.SEPOLIA_RPC);
    const blockNumber = await provider.getBlockNumber();
    console.log('✅ Blockchain connected, current block:', blockNumber);
  } catch (err) {
    console.log('❌ Blockchain connection failed:', err.message);
  }
  
  console.log('🔧 Environment variables:');
  console.log('- SUPABASE_URL:', process.env.SUPABASE_URL ? '✅ Set' : '❌ Missing');
  console.log('- SUPABASE_ANON_KEY:', process.env.SUPABASE_ANON_KEY ? '✅ Set' : '❌ Missing');
  console.log('- SEPOLIA_RPC:', process.env.SEPOLIA_RPC ? '✅ Set' : '❌ Missing');
  console.log('- PRIVATE_KEY:', process.env.PRIVATE_KEY ? '✅ Set' : '❌ Missing');
  console.log('- ANCHOR_CONTRACT_ADDRESS:', process.env.ANCHOR_CONTRACT_ADDRESS ? '✅ Set' : '❌ Missing');
}

testVerify();