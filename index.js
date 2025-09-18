require('dotenv').config();
const express = require('express');
const bodyParser = require('body-parser');
const cors = require('cors');
const QRCode = require('qrcode');

const app = express();
app.use(cors());
app.use(bodyParser.json());

const PORT = process.env.PORT || 3001;
const BASE_VERIFY_URL = process.env.BASE_VERIFY_URL || 'https://blockauthentic.com/verify';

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

// Route: verify product by PID
app.get('/verify/:pid', async (req, res) => {
  try {
    const pid = req.params.pid;
    if (!pid) return res.status(400).json({ success: false, error: 'pid required' });

    return res.json({
      success: true,
      found: true,
      pid: pid,
      message: 'Product verification endpoint ready'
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

app.listen(PORT, () => {
  console.log(`BlockAuthentic backend running on http://localhost:${PORT}`);
});