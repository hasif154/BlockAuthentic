import express from "express";
import { createClient } from "@supabase/supabase-js";
import { ethers } from "ethers";
import dotenv from "dotenv";

dotenv.config();

const router = express.Router();

// Supabase setup
const supabaseUrl = process.env.SUPABASE_URL;
const supabaseKey = process.env.SUPABASE_ANON_KEY;

let supabase = null;
if (supabaseUrl && supabaseKey && supabaseUrl !== 'your_supabase_url_here') {
  supabase = createClient(supabaseUrl, supabaseKey);
}

// Blockchain setup
const provider = new ethers.JsonRpcProvider(process.env.SEPOLIA_RPC || "https://rpc.sepolia.org");
const wallet = new ethers.Wallet(process.env.PRIVATE_KEY, provider);
const contractAddress = process.env.ANCHOR_CONTRACT_ADDRESS;
const abi = [
  {
    "inputs":[{"internalType":"string","name":"pid","type":"string"}],
    "name":"verifyProduct",
    "outputs":[{"components":[{"internalType":"string","name":"pid","type":"string"},{"internalType":"string","name":"batchId","type":"string"},{"internalType":"uint256","name":"timestamp","type":"uint256"}],"internalType":"struct AnchorRegistry.Product","name":"","type":"tuple"}],
    "stateMutability":"view",
    "type":"function"
  }
];
const contract = new ethers.Contract(contractAddress, abi, wallet);

// GET /verify/:pid
router.get("/:pid", async (req, res) => {
  try {
    const { pid } = req.params;

    if (!pid) return res.status(400).json({ error: "PID is required" });

    // 1️⃣ Supabase check
    let product = null;
    if (supabase) {
      const { data, error } = await supabase
        .from("products")
        .select("*")
        .eq("product_id", pid)
        .single();

      if (error && error.code !== "PGRST116") { // PGRST116 = no rows found
        return res.status(500).json({ error: "Supabase query failed" });
      }
      product = data;
    }

    // 2️⃣ Blockchain check
    let bcData = null;
    try {
      bcData = await contract.verifyProduct(pid);
    } catch (err) {
      console.log("Blockchain verification failed:", err.message);
      bcData = null; // if not found on blockchain
    }

    // 3️⃣ Determine verification
    const verified =
      product &&
      bcData &&
      product.product_id === bcData.pid;

    // 4️⃣ Optional: txHash - for demo purposes, show timestamp as reference
    const txHash = verified ? `SepoliaTimestamp:${bcData.timestamp}` : null;

    res.json({
      supabase: product || null,
      blockchain: bcData || null,
      txHash,
      verified: Boolean(verified),
    });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Verification failed" });
  }
});

export default router;