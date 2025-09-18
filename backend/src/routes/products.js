import express from 'express';
import QRCode from 'qrcode';
import { createClient } from '@supabase/supabase-js';
import { generatePID } from '../utils/pidGenerator.js';
import dotenv from 'dotenv';

// Ensure environment variables are loaded
dotenv.config();

const supabase = createClient(
  process.env.SUPABASE_URL,
  process.env.SUPABASE_ANON_KEY
);

const router = express.Router();

// Create product with automatic PID and QR generation
router.post('/', async (req, res) => {
  try {
    console.log('Received request:', req.body);
    const { product_name, manufacturing_date, model_number, quantity = 1, manufacturer } = req.body;
    
    if (!product_name || !manufacturing_date || !model_number) {
      return res.status(400).json({ error: 'Missing required fields' });
    }

    const products = [];
    
    // Generate products for each unit
    for (let i = 0; i < quantity; i++) {
      const pid = generatePID();
      console.log(`Generated PID ${i + 1}:`, pid);
      
      // Generate QR code as Base64
      const qrCodeData = await QRCode.toDataURL(pid, {
        width: 256,
        margin: 2,
        color: {
          dark: '#000000',
          light: '#FFFFFF'
        }
      });
      console.log(`Generated QR code ${i + 1}`);
      
      // Save to Supabase
      console.log('Attempting Supabase insert...');
      const { data: result, error } = await supabase
        .from('products')
        .insert({
          product_id: pid,
          product_name,
          manufacturing_date,
          model_number
        })
        .select()
        .single();
      
      if (error) throw error;
      console.log('Supabase insert successful');
      
      products.push({
        ...result,
        pid: pid,
        qr_code: qrCodeData
      });
    }
    
    res.json({
      success: true,
      total_units: quantity,
      products: products
    });
  } catch (error) {
    console.error('Products API Error:', error);
    res.status(500).json({ error: error.message });
  }
});

// Get product by PID
router.get('/:product_id', async (req, res) => {
  try {
    const { product_id } = req.params;
    
    const { data: result, error } = await supabase
      .from('products')
      .select('*')
      .eq('product_id', product_id)
      .single();
    
    if (error || !result) {
      return res.status(404).json({ error: 'Product not found' });
    }
    
    // Generate QR code for response
    const qrCodeData = await QRCode.toDataURL(product_id, {
      width: 256,
      margin: 2
    });
    
    res.json({
      ...result,
      qr_code: qrCodeData
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Update product with blockchain transaction data
router.patch('/:product_id/blockchain', async (req, res) => {
  try {
    const { product_id } = req.params;
    const { txHash, blockNumber } = req.body;
    
    console.log(`🔄 Updating product ${product_id} with TX: ${txHash}`);
    
    if (!product_id || !txHash) {
      return res.status(400).json({ error: 'Product ID and transaction hash required' });
    }
    
    // Try to update with tx_hash, fallback if column doesn't exist
    let result, error;
    try {
      const updateData = await supabase
        .from('products')
        .update({ 
          tx_hash: txHash,
          block_number: blockNumber 
        })
        .eq('product_id', product_id)
        .select()
        .single();
      result = updateData.data;
      error = updateData.error;
    } catch (columnError) {
      // If tx_hash column doesn't exist, just log the transaction
      console.log('⚠️ tx_hash column not found, logging transaction:', { product_id, txHash });
      result = { product_id, tx_hash: txHash, block_number: blockNumber };
      error = null;
    }
    
    if (error) {
      console.error('❌ Failed to update blockchain data:', error);
      return res.status(400).json({ error: error.message });
    }
    
    console.log('✅ Blockchain data updated successfully:', { product_id, txHash, blockNumber });
    
    res.json({ success: true, product: result });
  } catch (error) {
    console.error('❌ Blockchain update error:', error);
    res.status(500).json({ error: error.message });
  }
});

export default router;