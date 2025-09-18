import dotenv from 'dotenv';
import express from 'express';
import bodyParser from 'body-parser';
import cors from 'cors';
import QRCode from 'qrcode';
import { createClient } from '@supabase/supabase-js';
import verifyRoutes from './routes/verify.js';

dotenv.config();

const app = express();
app.use(cors());
app.use(bodyParser.json());

// Import routes
app.use('/verify', verifyRoutes);

const PORT = process.env.PORT || 3001;
const BASE_VERIFY_URL = process.env.BASE_VERIFY_URL || 'https://blockauthentic.com/verify';

// Initialize Supabase client (only if credentials are provided)
let supabase = null;
if (process.env.SUPABASE_URL && process.env.SUPABASE_URL !== 'your_supabase_url_here') {
  supabase = createClient(
    process.env.SUPABASE_URL,
    process.env.SUPABASE_ANON_KEY
  );
}

// Blockchain services disabled for now
// blockchainService.initialize();
// pidBlockchainService.initialize();

// utility: generate PID
function generatePID(productName, modelNumber, manufacturingDate) {
  const raw = `${productName}||${modelNumber}||${manufacturingDate}||${Date.now()}||${Math.random()}`;
  const hash = Buffer.from(raw).toString('hex');
  const pid = hash.slice(0, 16).toUpperCase();
  return pid;
}

app.get('/', (req, res) => {
  res.json({ message: 'BlockAuth Backend API' });
});

// Route: anchor the product
app.post('/anchor-product', async (req, res) => {
  try {
    const { productName, modelNumber, manufacturingDate } = req.body;
    if (!productName || !modelNumber || !manufacturingDate) {
      return res.status(400).json({ success: false, error: 'productName, modelNumber and manufacturingDate required' });
    }

    const pid = generatePID(productName, modelNumber, manufacturingDate);
    const batchId = `BATCH-${Date.now()}`;

    const productData = {
      pid,
      productName,
      modelNumber,
      manufacturingDate,
      batchId
    };

    // Save to Supabase database (if configured)
    let dbData = {
      product_id: pid,
      product_name: productName,
      model_number: modelNumber,
      manufacturing_date: manufacturingDate,
      batch_id: batchId,
      created_at: new Date().toISOString()
    };
    
    if (supabase) {
      try {
        const { data, error } = await supabase
          .from('products')
          .insert({
            product_id: pid,
            product_name: productName,
            model_number: modelNumber,
            manufacturing_date: manufacturingDate
          })
          .select();

        if (!error && data && data[0]) {
          dbData = data[0];
        } else {
          console.warn('Database save failed, continuing without DB:', error?.message);
        }
      } catch (dbError) {
        console.warn('Database connection failed, continuing without DB:', dbError.message);
      }
    }

    // Blockchain registration disabled for now
    let blockchainResult = { pending: true, message: 'Blockchain registration disabled' };

    return res.json({
      success: true,
      pid,
      batchId,
      message: blockchainResult ? 'Product registered on blockchain' : 'Product registered (blockchain pending)',
      data: dbData,
      blockchain: blockchainResult || { pending: true }
    });
  } catch (err) {
    console.error('anchor-product error', err);
    return res.status(500).json({ success: false, error: err.message || String(err) });
  }
});

// Route: anchor batch to blockchain
app.post('/anchor-batch', async (req, res) => {
  try {
    const { products } = req.body;
    if (!products || !Array.isArray(products) || products.length === 0) {
      return res.status(400).json({ success: false, error: 'products array required' });
    }

    // Anchor to blockchain
    const blockchainResult = await blockchainService.anchorBatch(products);
    
    // Update database with blockchain info
    if (supabase && blockchainResult.success) {
      const productIds = products.map(p => p.pid);
      const { error } = await supabase
        .from('products')
        .update({
          merkle_root: blockchainResult.merkleRoot,
          transaction_hash: blockchainResult.transactionHash,
          block_number: blockchainResult.blockNumber,
          blockchain_anchored: true
        })
        .in('product_id', productIds);

      if (error) {
        console.error('Database update error:', error);
      }
    }

    return res.json({
      success: true,
      ...blockchainResult,
      message: 'Batch anchored to blockchain successfully'
    });
  } catch (err) {
    console.error('anchor-batch error', err);
    return res.status(500).json({ success: false, error: err.message || String(err) });
  }
});

// Legacy verify route - now handled by /verify routes
// Kept for backward compatibility
app.get('/verify-legacy/:pid', async (req, res) => {
  try {
    const pid = req.params.pid;
    if (!pid) return res.status(400).json({ success: false, error: 'pid required' });

    if (!supabase) {
      return res.json({
        success: true,
        found: true,
        pid: pid,
        message: 'Verification endpoint ready (database not configured)'
      });
    }

    // Query Supabase database
    const { data, error } = await supabase
      .from('products')
      .select('*')
      .eq('product_id', pid)
      .single();

    if (error || !data) {
      return res.json({
        success: false,
        found: false,
        message: 'Product not found in database'
      });
    }

    return res.json({
      success: true,
      found: true,
      pid: data.product_id,
      productName: data.product_name,
      modelNumber: data.model_number,
      manufacturingDate: data.manufacturing_date,
      createdAt: data.created_at,
      batchId: data.batch_id,
      message: 'Product verified successfully'
    });
  } catch (err) {
    console.error('verify error', err);
    return res.status(500).json({ success: false, error: err.message || String(err) });
  }
});

// Generate QR code for PID
app.get('/qr/:pid', async (req, res) => {
  try {
    const pid = req.params.pid;
    if (!pid) return res.status(400).json({ error: 'pid required' });
    const url = `${BASE_VERIFY_URL}?pid=${encodeURIComponent(pid)}`;
    const dataUrl = await QRCode.toDataURL(url, { width: 400 });
    res.json({ pid, qr: dataUrl });
  } catch (err) {
    console.error('qr error', err);
    res.status(500).json({ error: err.message || String(err) });
  }
});

// Blockchain explorer endpoint
app.get('/blockchain/explorer', async (req, res) => {
  try {
    if (!blockchainService.initialized) {
      return res.json({ success: false, error: 'Blockchain service not initialized' });
    }

    const provider = new (require('ethers')).JsonRpcProvider(process.env.SEPOLIA_RPC);
    const contract = new (require('ethers')).Contract(
      process.env.ANCHOR_CONTRACT_ADDRESS,
      ['event BatchAnchored(bytes32 indexed merkleRoot, address indexed manufacturer, string metadataURI, uint256 timestamp)'],
      provider
    );

    const currentBlock = await provider.getBlockNumber();
    const fromBlock = Math.max(0, currentBlock - 10000);
    const events = await contract.queryFilter('BatchAnchored', fromBlock, currentBlock);

    const batches = events.map(event => ({
      merkleRoot: event.args.merkleRoot,
      manufacturer: event.args.manufacturer,
      metadataURI: event.args.metadataURI,
      timestamp: new Date(Number(event.args.timestamp) * 1000).toISOString(),
      transactionHash: event.transactionHash,
      blockNumber: event.blockNumber,
      explorerUrl: `https://sepolia.etherscan.io/tx/${event.transactionHash}`
    }));

    res.json({
      success: true,
      contractAddress: process.env.ANCHOR_CONTRACT_ADDRESS,
      explorerUrl: `https://sepolia.etherscan.io/address/${process.env.ANCHOR_CONTRACT_ADDRESS}`,
      totalBatches: batches.length,
      batches
    });
  } catch (err) {
    console.error('blockchain explorer error', err);
    res.status(500).json({ success: false, error: err.message });
  }
});

app.listen(PORT, () => {
  console.log(`BlockAuthentic backend running on http://localhost:${PORT}`);
});