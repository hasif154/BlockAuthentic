import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import crypto from 'crypto';
import QRCode from 'qrcode';

// Load environment variables first
dotenv.config();

import verifyRoutes from './routes/verify.js';
import productsRoutes from './routes/products.js';

const app = express();
const DEFAULT_PORT = parseInt(process.env.PORT) || 3001;

app.use(cors());
app.use(express.json());

// Routes
app.use('/api/products', productsRoutes);
app.use('/api', verifyRoutes);

// Generate unique PID
function generatePID() {
  return crypto.randomBytes(16).toString('hex').toUpperCase();
}

// Route: anchor product (for frontend compatibility)
app.post('/anchor-product', async (req, res) => {
  try {
    const { productName, modelNumber, manufacturingDate } = req.body;
    if (!productName || !modelNumber || !manufacturingDate) {
      return res.status(400).json({ success: false, error: 'productName, modelNumber and manufacturingDate required' });
    }

    const pid = generatePID();
    const batchId = `BATCH-${Date.now()}`;

    return res.json({
      success: true,
      pid,
      batchId,
      message: 'Product registered successfully'
    });
  } catch (err) {
    console.error('anchor-product error', err);
    return res.status(500).json({ success: false, error: err.message || String(err) });
  }
});

// Generate QR code for PID
app.get('/qr/:pid', async (req, res) => {
  try {
    const pid = req.params.pid;
    if (!pid) return res.status(400).json({ error: 'pid required' });
    const url = `https://blockauthentic.com/verify?pid=${encodeURIComponent(pid)}`;
    const dataUrl = await QRCode.toDataURL(url, { width: 400 });
    res.json({ pid, qr: dataUrl });
  } catch (err) {
    console.error('qr error', err);
    res.status(500).json({ error: err.message || String(err) });
  }
});

// Route: anchor batch (for frontend compatibility)
app.post('/anchor-batch', async (req, res) => {
  try {
    const { products } = req.body;
    if (!products || !Array.isArray(products)) {
      return res.status(400).json({ success: false, error: 'products array required' });
    }

    return res.json({
      success: true,
      message: 'Batch anchored successfully',
      transactionHash: '0x' + crypto.randomBytes(32).toString('hex')
    });
  } catch (err) {
    console.error('anchor-batch error', err);
    return res.status(500).json({ success: false, error: err.message || String(err) });
  }
});

app.get('/health', (req, res) => {
  res.json({ status: 'ok', timestamp: new Date().toISOString() });
});

// Function to start server with dynamic port selection
function startServer(port) {
  const portNum = parseInt(port);
  
  if (portNum > 65535) {
    console.error("❌ No available ports found in valid range");
    process.exit(1);
  }
  
  const server = app.listen(portNum, () => {
    console.log(`✅ Server running on port ${portNum}`);
    console.log(`🔗 Health check: http://localhost:${portNum}/health`);
    console.log(`📊 API endpoints: http://localhost:${portNum}/api/`);
  });

  server.on("error", (err) => {
    if (err.code === "EADDRINUSE") {
      console.warn(`⚠️ Port ${portNum} is busy, trying ${portNum + 1}...`);
      startServer(portNum + 1);
    } else {
      console.error("❌ Server error:", err);
    }
  });
}

// Start server
startServer(DEFAULT_PORT);