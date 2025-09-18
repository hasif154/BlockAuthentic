import { useEffect, useState } from "react";
import { useSearchParams } from "react-router-dom";
import { motion } from "framer-motion";

interface VerificationResult {
  success: boolean;
  verified: boolean;
  blockchainVerified: boolean;
  productId: string;
  supabase: {
    found: boolean;
    product_id?: string;
    product_name?: string;
    model_number?: string;
    manufacturing_date?: string;
    created_at?: string;
    error?: string;
  };
  blockchain: {
    found?: boolean;
    transactionHash?: string;
    blockNumber?: number;
    manufacturer?: string;
    timestamp?: number;
    etherscanUrl?: string;
    note?: string;
    error?: string;
  };
  status: string;
  timestamp: string;
}

const Verify = () => {
  const [searchParams] = useSearchParams();
  const pid = searchParams.get("pid");
  const [result, setResult] = useState<VerificationResult | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string>('');

  useEffect(() => {
    const fetchVerification = async () => {
      if (!pid) {
        setError('No Product ID provided');
        setLoading(false);
        return;
      }
      
      try {
        const backendUrl = import.meta.env.VITE_BACKEND_URL || 'http://localhost:3001';
        console.log('🔍 Fetching verification for PID:', pid);
        
        const response = await fetch(`${backendUrl}/api/verify/${pid}`);
        const data = await response.json();
        
        console.log('📊 Verification result:', data);
        setResult(data);
      } catch (err: any) {
        console.error('❌ Verification error:', err);
        setError(err.message || 'Verification failed');
      } finally {
        setLoading(false);
      }
    };
    
    fetchVerification();
  }, [pid]);

  // Loading State
  if (loading) {
    return (
      <div className="min-h-screen bg-gray-900 flex justify-center items-center">
        <motion.div
          className="text-center"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
        >
          <div className="animate-spin rounded-full h-16 w-16 border-b-2 border-blue-400 mx-auto mb-4"></div>
          <p className="text-xl text-white">Verifying Product...</p>
          <p className="text-gray-400 mt-2">Checking Supabase & Blockchain</p>
        </motion.div>
      </div>
    );
  }

  // Error State
  if (error || !pid) {
    return (
      <div className="min-h-screen bg-gray-900 flex justify-center items-center p-4">
        <motion.div
          className="bg-gray-800 border border-gray-700 text-white rounded-2xl shadow-2xl p-8 max-w-md w-full text-center"
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
        >
          <div className="w-16 h-16 mx-auto mb-4 bg-red-900/30 rounded-full flex items-center justify-center">
            <svg className="w-8 h-8 text-red-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-2.5L13.732 4c-.77-.833-1.964-.833-2.732 0L3.732 16.5c-.77.833.192 2.5 1.732 2.5z" />
            </svg>
          </div>
          <h2 className="text-xl font-bold mb-2 text-red-400">Verification Error</h2>
          <p className="text-gray-400">{error || 'No Product ID provided'}</p>
        </motion.div>
      </div>
    );
  }

  if (!result) {
    return (
      <div className="min-h-screen bg-gray-900 flex justify-center items-center">
        <p className="text-white">No verification result</p>
      </div>
    );
  }

  // Main Verification Display
  return (
    <div className="min-h-screen bg-gray-900 p-4">
      <div className="max-w-4xl mx-auto">
        <motion.div
          className="bg-gray-800 border border-gray-700 text-white rounded-2xl shadow-2xl overflow-hidden"
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
        >
          {/* Header */}
          <div className={`p-6 ${result.verified ? 'bg-green-600' : 'bg-red-600'}`}>
            <div className="flex items-center space-x-4">
              <div className="w-16 h-16 bg-white/20 rounded-full flex items-center justify-center">
                {result.verified ? (
                  <svg className="w-8 h-8 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
                  </svg>
                ) : (
                  <svg className="w-8 h-8 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 14l2-2m0 0l2-2m-2 2l-2-2m2 2l2 2m7-2a9 9 0 11-18 0 9 9 0 0118 0z" />
                  </svg>
                )}
              </div>
              <div>
                <h1 className="text-3xl font-bold">
                  {result.verified ? '✅ Product Verified' : '❌ Product Not Verified'}
                </h1>
                <p className="text-white/80 text-lg">Status: {result.status.replace('_', ' ').toUpperCase()}</p>
              </div>
            </div>
          </div>

          {/* Product ID Section */}
          <div className="p-6 border-b border-gray-700">
            <h2 className="text-xl font-semibold mb-3 text-blue-400">📋 Product Information</h2>
            <div className="bg-gray-700 rounded-lg p-4">
              <p className="text-sm text-gray-400">Product ID</p>
              <p className="text-lg font-mono text-white break-all">{result.productId}</p>
            </div>
          </div>

          {/* Supabase Section */}
          <div className="p-6 border-b border-gray-700">
            <h2 className="text-xl font-semibold mb-3 text-purple-400">🗄️ Database Record (Supabase)</h2>
            {result.supabase.found ? (
              <div className="bg-green-900/30 border border-green-500/30 rounded-lg p-4">
                <div className="flex items-center mb-3">
                  <svg className="w-5 h-5 text-green-400 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
                  </svg>
                  <span className="text-green-400 font-medium">✅ Found in Database</span>
                </div>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-sm">
                  <div>
                    <p className="text-gray-400">Product Name:</p>
                    <p className="text-white font-medium">{result.supabase.product_name}</p>
                  </div>
                  <div>
                    <p className="text-gray-400">Model Number:</p>
                    <p className="text-white font-medium">{result.supabase.model_number}</p>
                  </div>
                  <div>
                    <p className="text-gray-400">Manufacturing Date:</p>
                    <p className="text-white font-medium">{result.supabase.manufacturing_date}</p>
                  </div>
                  <div>
                    <p className="text-gray-400">Created At:</p>
                    <p className="text-white font-medium">{new Date(result.supabase.created_at || '').toLocaleDateString()}</p>
                  </div>
                </div>
              </div>
            ) : (
              <div className="bg-red-900/30 border border-red-500/30 rounded-lg p-4">
                <div className="flex items-center mb-2">
                  <svg className="w-5 h-5 text-red-400 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 14l2-2m0 0l2-2m-2 2l-2-2m2 2l2 2m7-2a9 9 0 11-18 0 9 9 0 0118 0z" />
                  </svg>
                  <span className="text-red-400 font-medium">❌ Not Found in Database</span>
                </div>
                <p className="text-gray-400 text-sm">{result.supabase.error}</p>
              </div>
            )}
          </div>

          {/* Blockchain Section */}
          <div className="p-6 border-b border-gray-700">
            <h2 className="text-xl font-semibold mb-3 text-orange-400">⛓️ Blockchain Record (Sepolia)</h2>
            {result.blockchainVerified && result.blockchain.transactionHash ? (
              <div className="bg-orange-900/30 border border-orange-500/30 rounded-lg p-4">
                <div className="flex items-center mb-3">
                  <svg className="w-5 h-5 text-orange-400 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
                  </svg>
                  <span className="text-orange-400 font-medium">✅ Found on Blockchain</span>
                </div>
                <div className="space-y-3 text-sm">
                  <div>
                    <p className="text-gray-400">Transaction Hash:</p>
                    <a 
                      href={result.blockchain.etherscanUrl}
                      target="_blank" 
                      rel="noopener noreferrer"
                      className="text-blue-400 hover:text-blue-300 underline font-mono text-xs break-all"
                    >
                      {result.blockchain.transactionHash}
                    </a>
                  </div>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div>
                      <p className="text-gray-400">Block Number:</p>
                      <p className="text-white font-medium">{result.blockchain.blockNumber}</p>
                    </div>
                    {result.blockchain.manufacturer && (
                      <div>
                        <p className="text-gray-400">Manufacturer:</p>
                        <p className="text-white font-mono text-xs break-all">{result.blockchain.manufacturer}</p>
                      </div>
                    )}
                  </div>
                  {result.blockchain.note && (
                    <div className="bg-yellow-900/30 border border-yellow-500/30 rounded p-2">
                      <p className="text-yellow-400 text-xs">ℹ️ {result.blockchain.note}</p>
                    </div>
                  )}
                </div>
              </div>
            ) : (
              <div className="bg-red-900/30 border border-red-500/30 rounded-lg p-4">
                <div className="flex items-center mb-2">
                  <svg className="w-5 h-5 text-red-400 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 14l2-2m0 0l2-2m-2 2l-2-2m2 2l2 2m7-2a9 9 0 11-18 0 9 9 0 0118 0z" />
                  </svg>
                  <span className="text-red-400 font-medium">❌ Not Found on Blockchain</span>
                </div>
                <p className="text-gray-400 text-sm">
                  {result.blockchain.error || result.blockchain.note || 'No blockchain record found'}
                </p>
              </div>
            )}
          </div>

          {/* Footer */}
          <div className="p-6 bg-gray-750">
            <div className="flex justify-between items-center text-sm text-gray-400">
              <p>Verified by BlockAuthentic</p>
              <p>Checked at: {new Date(result.timestamp).toLocaleString()}</p>
            </div>
          </div>
        </motion.div>
      </div>
    </div>
  );
};

export default Verify;