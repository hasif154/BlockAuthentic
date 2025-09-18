# BlockAuthentic - Blockchain Product Verification System

A decentralized product authentication system using blockchain technology, MetaMask integration, and QR codes for product verification.

## 🚀 Features

- **MetaMask Integration** - Connect wallet for blockchain transactions
- **Product Registration** - Register products on Ethereum Sepolia network
- **QR Code Generation** - Generate unique QR codes for each product
- **Blockchain Verification** - Verify products using blockchain records
- **Real-time Verification** - Scan QR codes to verify product authenticity
- **Etherscan Integration** - View transactions on Ethereum explorer

## 🛠️ Tech Stack

### Frontend
- React 18 with TypeScript
- Vite for build tooling
- Tailwind CSS for styling
- Framer Motion for animations
- Ethers.js for blockchain interaction
- React Router for navigation

### Backend
- Node.js with Express
- Supabase for database
- Ethers.js for blockchain interaction
- QR Code generation

### Blockchain
- Ethereum Sepolia Testnet
- Smart contracts for product registration
- MetaMask for wallet connection

## 📦 Installation

### Prerequisites
- Node.js 18+
- MetaMask browser extension
- Supabase account

### 1. Clone Repository
```bash
git clone https://github.com/yourusername/blockauthentic.git
cd blockauthentic
```

### 2. Install Frontend Dependencies
```bash
npm install
```

### 3. Install Backend Dependencies
```bash
cd backend
npm install
cd ..
```

### 4. Environment Setup

#### Frontend (.env)
```env
VITE_BACKEND_URL=http://localhost:3001
VITE_FRONTEND_URL=http://localhost:5173
```

#### Backend (backend/.env)
```env
PORT=3001
SUPABASE_URL=your_supabase_url
SUPABASE_ANON_KEY=your_supabase_anon_key

# Blockchain Configuration
SEPOLIA_RPC=https://ethereum-sepolia-rpc.publicnode.com
PRIVATE_KEY=your_private_key
ANCHOR_CONTRACT_ADDRESS=your_contract_address
```

### 5. Database Setup

Run this SQL in your Supabase SQL editor:

```sql
CREATE TABLE IF NOT EXISTS products (
    id SERIAL PRIMARY KEY,
    product_id VARCHAR(255) UNIQUE NOT NULL,
    product_name VARCHAR(255) NOT NULL,
    manufacturing_date DATE NOT NULL,
    model_number VARCHAR(255) NOT NULL,
    block_number BIGINT,
    tx_hash TEXT,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_products_product_id ON products(product_id);
ALTER TABLE products ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Allow public read access" ON products FOR SELECT USING (true);
CREATE POLICY "Allow public insert access" ON products FOR INSERT WITH CHECK (true);
```

## 🚀 Running the Application

### Start Backend
```bash
cd backend
npm run dev
```

### Start Frontend
```bash
npm run dev
```

Visit `http://localhost:5173` to access the application.

## 📱 Usage

### For Manufacturers
1. **Connect MetaMask** - Connect your wallet to the application
2. **Register Products** - Fill in product details and generate QR codes
3. **Blockchain Transaction** - Confirm MetaMask transaction to register on blockchain
4. **Print QR Codes** - Use generated QR codes on product packaging

### For Customers
1. **Scan QR Code** - Use any QR scanner to scan product QR code
2. **Verification Page** - Automatically opens verification page
3. **View Results** - See database and blockchain verification status
4. **Etherscan Link** - Click to view blockchain transaction details

## 🔗 API Endpoints

### Products
- `POST /api/products` - Register new products
- `GET /api/products/:id` - Get product by ID
- `PATCH /api/products/:id/blockchain` - Update blockchain data

### Verification
- `GET /api/verify/:pid` - Verify product by PID

## 🌐 Deployment

### Frontend (Vercel/Netlify)
```bash
npm run build
```

### Backend (Railway/Heroku)
```bash
cd backend
npm start
```

### Environment Variables for Production
Update URLs in environment files for production deployment.

## 🔐 Security Features

- Row Level Security (RLS) on Supabase
- MetaMask wallet authentication
- Blockchain immutable records
- QR code verification system

## 🤝 Contributing

1. Fork the repository
2. Create feature branch (`git checkout -b feature/amazing-feature`)
3. Commit changes (`git commit -m 'Add amazing feature'`)
4. Push to branch (`git push origin feature/amazing-feature`)
5. Open Pull Request

## 📄 License

This project is licensed under the MIT License - see the [LICENSE](LICENSE) file for details.

## 🙏 Acknowledgments

- Ethereum Foundation for blockchain infrastructure
- Supabase for database services
- MetaMask for wallet integration
- React and Vite communities

## 📞 Support

For support, email support@blockauthentic.com or create an issue on GitHub.

---

**Built with ❤️ using React, Node.js, and Blockchain Technology**