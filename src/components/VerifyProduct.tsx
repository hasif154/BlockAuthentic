import React, { useEffect, useState } from "react";
import { useSearchParams } from "react-router-dom";
import { motion, AnimatePresence } from "framer-motion";
import axios from "axios";

interface VerificationResult {
  success: boolean;
  verified: boolean;
  blockchainVerified: boolean;
  productId: string;
  supabase: {
    found: boolean;
    product_id?: string;
    product_name?: string;
    manufacturer?: string;
    manufacturing_date?: string;
    txHash?: string;
    error?: string;
  };
  blockchain: {
    found?: boolean;
    exists?: boolean;
    transactionHash?: string;
    blockNumber?: number;
    etherscanUrl?: string;
    error?: string;
  };
  status: string;
}

export default function VerifyProduct() {
  const [searchParams] = useSearchParams();
  const [status, setStatus] = useState("🔍 Checking authenticity...");
  const [details, setDetails] = useState<VerificationResult | null>(null);
  const [loading, setLoading] = useState(true);

  const pid = searchParams.get("pid");

  useEffect(() => {
    async function verify() {
      if (!pid) {
        setStatus("❌ No Product ID provided");
        setLoading(false);
        return;
      }

      try {
        console.log("🔍 Verifying product:", pid);
        const backendUrl = import.meta.env.VITE_BACKEND_URL || "http://localhost:3001";
        const res = await axios.get(`${backendUrl}/api/verify/${pid}`);
        
        console.log("📊 Verification result:", res.data);
        setDetails(res.data);

        // Determine status based on verification results
        if (res.data.verified && res.data.blockchainVerified) {
          setStatus("✅ Fully Verified Product");
        } else if (res.data.verified) {
          setStatus("⚠️ Database Verified (Blockchain Pending)");
        } else if (res.data.blockchainVerified) {
          setStatus("⚠️ Blockchain Verified (Database Missing)");
        } else {
          setStatus("❌ Product Not Authentic");
        }
      } catch (err) {
        console.error("Verification error:", err);
        setStatus("❌ Error during verification");
        setDetails(null);
      } finally {
        setLoading(false);
      }
    }

    verify();
  }, [pid]);

  const isVerified = details?.verified && details?.blockchainVerified;
  const isPartiallyVerified = details?.verified || details?.blockchainVerified;

  // Loading Animation
  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-gray-900 via-gray-800 to-black flex items-center justify-center p-4">
        <motion.div
          initial={{ opacity: 0, scale: 0.8 }}
          animate={{ opacity: 1, scale: 1 }}
          className="text-center space-y-6"
        >
          {/* Animated Scanner */}
          <div className="relative">
            <motion.div
              className="w-24 h-24 border-4 border-blue-500 rounded-full mx-auto"
              animate={{ rotate: 360 }}
              transition={{ duration: 2, repeat: Infinity, ease: "linear" }}
            />
            <motion.div
              className="absolute inset-0 w-24 h-24 border-4 border-transparent border-t-cyan-400 rounded-full mx-auto"
              animate={{ rotate: -360 }}
              transition={{ duration: 1.5, repeat: Infinity, ease: "linear" }}
            />
            <div className="absolute inset-0 flex items-center justify-center">
              <motion.div
                animate={{ scale: [1, 1.2, 1] }}
                transition={{ duration: 2, repeat: Infinity }}
                className="text-2xl"
              >
                🔍
              </motion.div>
            </div>
          </div>
          
          <motion.div
            initial={{ y: 20, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            transition={{ delay: 0.3 }}
          >
            <h1 className="text-3xl font-bold text-white mb-2">Verifying Product</h1>
            <p className="text-gray-400 text-lg">Checking database and blockchain records...</p>
            <motion.div
              className="mt-4 flex justify-center space-x-1"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: 0.6 }}
            >
              {[0, 1, 2].map((i) => (
                <motion.div
                  key={i}
                  className="w-2 h-2 bg-blue-500 rounded-full"
                  animate={{ y: [0, -10, 0] }}
                  transition={{
                    duration: 0.8,
                    repeat: Infinity,
                    delay: i * 0.2
                  }}
                />
              ))}
            </motion.div>
          </motion.div>
        </motion.div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-900 via-gray-800 to-black p-4">
      <div className="max-w-4xl mx-auto">
        <AnimatePresence>
          <motion.div
            initial={{ opacity: 0, y: 50 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6 }}
            className="bg-gray-800/90 backdrop-blur-xl border border-gray-700/50 rounded-3xl shadow-2xl overflow-hidden"
          >
            {/* Animated Header */}
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ delay: 0.2, duration: 0.5 }}
              className={`relative p-8 ${
                isVerified 
                  ? 'bg-gradient-to-r from-green-600 to-emerald-600' 
                  : isPartiallyVerified 
                  ? 'bg-gradient-to-r from-yellow-600 to-orange-600'
                  : 'bg-gradient-to-r from-red-600 to-pink-600'
              }`}
            >
              {/* Background Pattern */}
              <div className="absolute inset-0 opacity-10">
                <div className="absolute top-0 right-0 w-32 h-32 bg-white rounded-full -translate-y-16 translate-x-16"></div>
                <div className="absolute bottom-0 left-0 w-24 h-24 bg-white rounded-full translate-y-12 -translate-x-12"></div>
              </div>
              
              <div className="relative flex items-center space-x-6">
                <motion.div
                  initial={{ scale: 0, rotate: -180 }}
                  animate={{ scale: 1, rotate: 0 }}
                  transition={{ delay: 0.4, duration: 0.6, type: "spring" }}
                  className="w-20 h-20 bg-white/20 rounded-full flex items-center justify-center backdrop-blur-sm"
                >
                  {isVerified ? (
                    <motion.svg
                      initial={{ pathLength: 0 }}
                      animate={{ pathLength: 1 }}
                      transition={{ delay: 0.8, duration: 0.8 }}
                      className="w-10 h-10 text-white"
                      fill="none"
                      stroke="currentColor"
                      viewBox="0 0 24 24"
                    >
                      <motion.path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        strokeWidth={3}
                        d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z"
                      />
                    </motion.svg>
                  ) : (
                    <motion.svg
                      initial={{ pathLength: 0 }}
                      animate={{ pathLength: 1 }}
                      transition={{ delay: 0.8, duration: 0.8 }}
                      className="w-10 h-10 text-white"
                      fill="none"
                      stroke="currentColor"
                      viewBox="0 0 24 24"
                    >
                      <motion.path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        strokeWidth={3}
                        d="M10 14l2-2m0 0l2-2m-2 2l-2-2m2 2l2 2m7-2a9 9 0 11-18 0 9 9 0 0118 0z"
                      />
                    </motion.svg>
                  )}
                </motion.div>
                
                <motion.div
                  initial={{ x: -30, opacity: 0 }}
                  animate={{ x: 0, opacity: 1 }}
                  transition={{ delay: 0.5, duration: 0.5 }}
                >
                  <h1 className="text-4xl font-bold text-white mb-2">
                    Product Verification
                  </h1>
                  <motion.p
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    transition={{ delay: 0.7 }}
                    className="text-xl text-white/90"
                  >
                    {status}
                  </motion.p>
                </motion.div>
              </div>
            </motion.div>

            {/* Product ID Section */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.3, duration: 0.5 }}
              className="p-6 border-b border-gray-700/50"
            >
              <div className="flex items-center space-x-3 mb-4">
                <div className="w-8 h-8 bg-blue-500/20 rounded-lg flex items-center justify-center">
                  <span className="text-blue-400 text-lg">📋</span>
                </div>
                <h2 className="text-xl font-semibold text-white">Product Information</h2>
              </div>
              <motion.div
                whileHover={{ scale: 1.02 }}
                className="bg-gray-700/50 backdrop-blur-sm rounded-xl p-4 border border-gray-600/30"
              >
                <p className="text-sm text-gray-400 mb-1">Product ID</p>
                <p className="text-lg font-mono text-blue-400 break-all">{pid}</p>
              </motion.div>
            </motion.div>

            {details && (
              <>
                {/* Database Section */}
                <motion.div
                  initial={{ opacity: 0, x: -20 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: 0.4, duration: 0.5 }}
                  className="p-6 border-b border-gray-700/50"
                >
                  <div className="flex items-center justify-between mb-4">
                    <div className="flex items-center space-x-3">
                      <div className="w-8 h-8 bg-purple-500/20 rounded-lg flex items-center justify-center">
                        <span className="text-purple-400 text-lg">🗄️</span>
                      </div>
                      <h3 className="text-xl font-semibold text-white">Database Record</h3>
                    </div>
                    <motion.div
                      initial={{ scale: 0 }}
                      animate={{ scale: 1 }}
                      transition={{ delay: 0.6, type: "spring" }}
                      className={`px-3 py-1 rounded-full text-xs font-medium ${
                        details.supabase.found
                          ? 'bg-green-500/20 text-green-400 border border-green-500/30'
                          : 'bg-red-500/20 text-red-400 border border-red-500/30'
                      }`}
                    >
                      {details.supabase.found ? '✅ Found' : '❌ Not Found'}
                    </motion.div>
                  </div>
                  
                  <motion.div
                    whileHover={{ scale: 1.01 }}
                    className={`rounded-xl p-4 border ${
                      details.supabase.found
                        ? 'bg-green-500/10 border-green-500/30'
                        : 'bg-red-500/10 border-red-500/30'
                    }`}
                  >
                    {details.supabase.found ? (
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-sm">
                        <motion.div
                          initial={{ opacity: 0, y: 10 }}
                          animate={{ opacity: 1, y: 0 }}
                          transition={{ delay: 0.7 }}
                        >
                          <span className="text-gray-400">Product Name:</span>
                          <p className="font-medium text-white mt-1">{details.supabase.product_name}</p>
                        </motion.div>
                        <motion.div
                          initial={{ opacity: 0, y: 10 }}
                          animate={{ opacity: 1, y: 0 }}
                          transition={{ delay: 0.8 }}
                        >
                          <span className="text-gray-400">Manufacturing Date:</span>
                          <p className="font-medium text-white mt-1">{details.supabase.manufacturing_date}</p>
                        </motion.div>
                        {details.supabase.manufacturer && (
                          <motion.div
                            initial={{ opacity: 0, y: 10 }}
                            animate={{ opacity: 1, y: 0 }}
                            transition={{ delay: 0.9 }}
                            className="md:col-span-2"
                          >
                            <span className="text-gray-400">Manufacturer:</span>
                            <p className="font-mono text-xs text-gray-300 mt-1 break-all">{details.supabase.manufacturer}</p>
                          </motion.div>
                        )}
                      </div>
                    ) : (
                      <p className="text-red-400 text-sm">{details.supabase.error}</p>
                    )}
                  </motion.div>
                </motion.div>

                {/* Blockchain Section */}
                <motion.div
                  initial={{ opacity: 0, x: 20 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: 0.5, duration: 0.5 }}
                  className="p-6 border-b border-gray-700/50"
                >
                  <div className="flex items-center justify-between mb-4">
                    <div className="flex items-center space-x-3">
                      <div className="w-8 h-8 bg-orange-500/20 rounded-lg flex items-center justify-center">
                        <span className="text-orange-400 text-lg">⛓️</span>
                      </div>
                      <h3 className="text-xl font-semibold text-white">Blockchain Record</h3>
                    </div>
                    <motion.div
                      initial={{ scale: 0 }}
                      animate={{ scale: 1 }}
                      transition={{ delay: 0.7, type: "spring" }}
                      className={`px-3 py-1 rounded-full text-xs font-medium ${
                        details.blockchainVerified
                          ? 'bg-green-500/20 text-green-400 border border-green-500/30'
                          : 'bg-red-500/20 text-red-400 border border-red-500/30'
                      }`}
                    >
                      {details.blockchainVerified ? '✅ Verified' : '❌ Not Found'}
                    </motion.div>
                  </div>
                  
                  <motion.div
                    whileHover={{ scale: 1.01 }}
                    className={`rounded-xl p-4 border ${
                      details.blockchainVerified
                        ? 'bg-orange-500/10 border-orange-500/30'
                        : 'bg-red-500/10 border-red-500/30'
                    }`}
                  >
                    {details.blockchainVerified && details.blockchain.transactionHash ? (
                      <div className="space-y-3 text-sm">
                        <motion.div
                          initial={{ opacity: 0, y: 10 }}
                          animate={{ opacity: 1, y: 0 }}
                          transition={{ delay: 0.8 }}
                        >
                          <span className="text-gray-400">Transaction Hash:</span>
                          <motion.a
                            whileHover={{ scale: 1.05 }}
                            whileTap={{ scale: 0.95 }}
                            href={details.blockchain.etherscanUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="block text-blue-400 hover:text-blue-300 underline font-mono text-xs break-all mt-1 p-2 bg-gray-800/50 rounded-lg transition-colors"
                          >
                            {details.blockchain.transactionHash}
                          </motion.a>
                        </motion.div>
                        {details.blockchain.blockNumber && (
                          <motion.div
                            initial={{ opacity: 0, y: 10 }}
                            animate={{ opacity: 1, y: 0 }}
                            transition={{ delay: 0.9 }}
                          >
                            <span className="text-gray-400">Block Number:</span>
                            <p className="font-medium text-white mt-1">{details.blockchain.blockNumber}</p>
                          </motion.div>
                        )}
                      </div>
                    ) : (
                      <p className="text-red-400 text-sm">
                        {details.blockchain.error || "No blockchain record found"}
                      </p>
                    )}
                  </motion.div>
                </motion.div>

                {/* Status Summary */}
                <motion.div
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.6, duration: 0.5 }}
                  className="p-6"
                >
                  <div className="flex items-center space-x-3 mb-4">
                    <div className="w-8 h-8 bg-cyan-500/20 rounded-lg flex items-center justify-center">
                      <span className="text-cyan-400 text-lg">🎯</span>
                    </div>
                    <h3 className="text-xl font-semibold text-white">Verification Summary</h3>
                  </div>
                  
                  <motion.div
                    whileHover={{ scale: 1.01 }}
                    className={`rounded-xl p-6 border ${
                      isVerified
                        ? 'bg-green-500/10 border-green-500/30'
                        : isPartiallyVerified
                        ? 'bg-yellow-500/10 border-yellow-500/30'
                        : 'bg-red-500/10 border-red-500/30'
                    }`}
                  >
                    <div className="space-y-3">
                      <motion.div
                        initial={{ opacity: 0, x: -10 }}
                        animate={{ opacity: 1, x: 0 }}
                        transition={{ delay: 0.8 }}
                        className="flex items-center justify-between"
                      >
                        <span className="text-gray-300">Database Verification:</span>
                        <span className={details.verified ? 'text-green-400' : 'text-red-400'}>
                          {details.verified ? '✅ Verified' : '❌ Not Found'}
                        </span>
                      </motion.div>
                      <motion.div
                        initial={{ opacity: 0, x: -10 }}
                        animate={{ opacity: 1, x: 0 }}
                        transition={{ delay: 0.9 }}
                        className="flex items-center justify-between"
                      >
                        <span className="text-gray-300">Blockchain Verification:</span>
                        <span className={details.blockchainVerified ? 'text-green-400' : 'text-red-400'}>
                          {details.blockchainVerified ? '✅ Verified' : '❌ Not Found'}
                        </span>
                      </motion.div>
                      <motion.div
                        initial={{ opacity: 0, y: 10 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: 1.0 }}
                        className="pt-3 border-t border-gray-600/30"
                      >
                        <div className="flex items-center justify-between">
                          <span className="font-semibold text-white">Final Status:</span>
                          <motion.span
                            initial={{ scale: 0 }}
                            animate={{ scale: 1 }}
                            transition={{ delay: 1.1, type: "spring" }}
                            className={`px-3 py-1 rounded-full text-sm font-medium ${
                              isVerified
                                ? 'bg-green-500/20 text-green-400'
                                : isPartiallyVerified
                                ? 'bg-yellow-500/20 text-yellow-400'
                                : 'bg-red-500/20 text-red-400'
                            }`}
                          >
                            {details.status.replace('_', ' ').toUpperCase()}
                          </motion.span>
                        </div>
                      </motion.div>
                    </div>
                  </motion.div>
                </motion.div>
              </>
            )}

            {/* Etherscan Link Section */}
            {details && details.blockchainVerified && details.blockchain && (details.blockchain.transactionHash || details.blockchain.etherscanUrl) && (
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.7, duration: 0.5 }}
                className="p-6 border-b border-gray-700/50"
              >
                <div className="flex items-center space-x-3 mb-4">
                  <div className="w-8 h-8 bg-blue-500/20 rounded-lg flex items-center justify-center">
                    <span className="text-blue-400 text-lg">🔗</span>
                  </div>
                  <h3 className="text-xl font-semibold text-white">Blockchain Explorer</h3>
                </div>
                
                <motion.div
                  whileHover={{ scale: 1.02 }}
                  className="bg-gradient-to-r from-blue-500/10 to-purple-500/10 border border-blue-500/30 rounded-xl p-4"
                >
                  <p className="text-gray-300 text-sm mb-3">
                    View this transaction on the Ethereum Sepolia network for complete transparency and immutable proof.
                  </p>
                  <motion.a
                    whileHover={{ scale: 1.05 }}
                    whileTap={{ scale: 0.95 }}
                    href={details.blockchain.etherscanUrl || `https://sepolia.etherscan.io/tx/${details.blockchain.transactionHash}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center space-x-2 bg-blue-600 hover:bg-blue-700 text-white font-medium py-3 px-6 rounded-lg transition-colors"
                  >
                    <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 6H6a2 2 0 00-2 2v10a2 2 0 002 2h10a2 2 0 002-2v-4M14 4h6m0 0v6m0-6L10 14" />
                    </svg>
                    <span>View on Etherscan</span>
                  </motion.a>
                  {details.blockchain.transactionHash && (
                    <p className="text-xs text-gray-400 mt-2 font-mono break-all">
                      TX: {details.blockchain.transactionHash}
                    </p>
                  )}
                </motion.div>
              </motion.div>
            )}

            {/* Footer */}
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: 0.8, duration: 0.5 }}
              className="p-6 bg-gray-800/50 border-t border-gray-700/50"
            >
              <div className="flex justify-between items-center text-sm text-gray-400">
                <motion.p
                  whileHover={{ scale: 1.05 }}
                  className="flex items-center space-x-2"
                >
                  <span className="text-blue-400">🛡️</span>
                  <span>Verified by BlockAuthentic</span>
                </motion.p>
                <p>Powered by Blockchain Technology</p>
              </div>
            </motion.div>
          </motion.div>
        </AnimatePresence>
      </div>
    </div>
  );
}