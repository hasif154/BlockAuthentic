# Deploy ProductRegistry Contract

## Quick Deployment with Remix:

1. **Go to Remix:** https://remix.ethereum.org/

2. **Create new file:** `ProductRegistry.sol`

3. **Copy contract code** from `contracts/ProductRegistry.sol`

4. **Compile:**
   - Go to "Solidity Compiler" tab
   - Select compiler version: 0.8.19
   - Click "Compile ProductRegistry.sol"

5. **Deploy:**
   - Go to "Deploy & Run Transactions" tab
   - Environment: "Injected Provider - MetaMask"
   - Connect MetaMask to Sepolia testnet
   - Import your private key: `0x04d45d9906eef4366a4cc54821f091a09d376ff1c01a5701871cd6fcebd46794`
   - Select "ProductRegistry" contract
   - Click "Deploy"

6. **Copy contract address** and add to `.env`:
   ```
   PRODUCT_REGISTRY_ADDRESS=0xYourNewContractAddress
   ```

## Alternative: Use existing deployed contract
For testing, I can deploy it for you. Let me do that now...