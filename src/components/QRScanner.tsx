import React, { useState, useRef, useEffect } from 'react';

interface QRScannerProps {
  onBack: () => void;
}

interface ProductData {
  pid: string;
  productName: string;
  manufacturingDate: string;
  modelNumber: string;
  createdAt: string;
  batchId?: string;
  blockchainAnchored?: boolean;
}

const API_BASE = 'http://localhost:3001';

export function QRScanner({ onBack }: QRScannerProps) {
  const [isScanning, setIsScanning] = useState(false);
  const [scannedData, setScannedData] = useState<ProductData | null>(null);
  const [isVerified, setIsVerified] = useState<boolean | null>(null);
  const [error, setError] = useState('');
  const [manualPid, setManualPid] = useState('');
  const videoRef = useRef<HTMLVideoElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);

  const startCamera = async () => {
    try {
      setIsScanning(true);
      setError('');
      
      const stream = await navigator.mediaDevices.getUserMedia({ 
        video: { facingMode: 'environment' } 
      });
      
      if (videoRef.current) {
        videoRef.current.srcObject = stream;
        videoRef.current.play();
      }
    } catch (err) {
      setError('Camera access denied. Please allow camera permissions or enter PID manually.');
      setIsScanning(false);
    }
  };

  const stopCamera = () => {
    if (videoRef.current?.srcObject) {
      const tracks = (videoRef.current.srcObject as MediaStream).getTracks();
      tracks.forEach(track => track.stop());
    }
    setIsScanning(false);
  };

  const verifyProduct = async (pid: string) => {
    try {
      setError('');
      const response = await fetch(`${API_BASE}/verify/${pid}`);
      const result = await response.json();
      
      if (result.verified && result.supabase) {
        setScannedData({
          pid: result.supabase.product_id,
          productName: result.supabase.product_name,
          manufacturingDate: result.supabase.manufacturing_date,
          modelNumber: result.supabase.model_number,
          createdAt: result.supabase.created_at,
          batchId: result.supabase.batch_id,
          blockchainAnchored: result.blockchain ? true : false
        });
        setIsVerified(true);
      } else {
        setIsVerified(false);
        setError('Product not verified or not found in database');
      }
    } catch (err) {
      setIsVerified(false);
      setError('Failed to verify product. Please check your connection.');
    }
    stopCamera();
  };

  const handleManualVerify = () => {
    if (manualPid.trim()) {
      verifyProduct(manualPid.trim().toUpperCase());
    }
  };

  // Simple QR detection (basic implementation)
  const scanForQR = () => {
    if (videoRef.current && canvasRef.current) {
      const canvas = canvasRef.current;
      const video = videoRef.current;
      const ctx = canvas.getContext('2d');
      
      if (ctx) {
        canvas.width = video.videoWidth;
        canvas.height = video.videoHeight;
        ctx.drawImage(video, 0, 0);
        
        // For demo purposes, simulate QR detection after 3 seconds
        // In production, use a proper QR library like jsQR
        setTimeout(() => {
          // Mock PID extraction from QR
          const mockPid = 'ABC123DEF456789A';
          verifyProduct(mockPid);
        }, 3000);
      }
    }
  };

  useEffect(() => {
    let interval: NodeJS.Timeout;
    if (isScanning && videoRef.current) {
      interval = setInterval(scanForQR, 1000);
    }
    return () => {
      if (interval) clearInterval(interval);
    };
  }, [isScanning]);

  const resetScanner = () => {
    setScannedData(null);
    setIsVerified(null);
    setManualPid('');
    setError('');
    stopCamera();
  };

  return (
    <div className="min-h-screen bg-gray-900 text-white p-4">
      <div className="max-w-2xl mx-auto">
        <div className="bg-gray-800 rounded-xl border border-gray-700 overflow-hidden">
          {/* Header */}
          <div className="p-6 border-b border-gray-700">
            <div className="flex items-center space-x-4">
              <button
                onClick={onBack}
                className="text-gray-400 hover:text-white transition-colors"
              >
                <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
                </svg>
              </button>
              <div>
                <h1 className="text-2xl font-bold">Product Verification</h1>
                <p className="text-gray-400">Scan QR code to verify product authenticity</p>
              </div>
            </div>
          </div>

          <div className="p-6">
            {!scannedData ? (
              /* Scanner Interface */
              <div className="text-center">
                <div className="w-64 h-64 mx-auto mb-6 bg-gray-700 rounded-lg border-2 border-dashed border-gray-600 flex items-center justify-center relative overflow-hidden">
                  {isScanning ? (
                    <div className="relative">
                      <svg className="w-20 h-20 text-blue-400 animate-pulse" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v1m6 11h2m-6 0h-2v4m0-11v3m0 0h.01M12 12h4.01M12 12h-4.01M12 12v4.01M12 12V7.99" />
                      </svg>
                      <div className="absolute inset-0 border-2 border-blue-400 animate-ping" />
                    </div>
                  ) : (
                    <div className="text-center">
                      <svg className="w-20 h-20 text-gray-500 mx-auto mb-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v1m6 11h2m-6 0h-2v4m0-11v3m0 0h.01M12 12h4.01M12 12h-4.01M12 12v4.01M12 12V7.99" />
                      </svg>
                      <p className="text-gray-400">Position QR code here</p>
                    </div>
                  )}
                </div>

                {error && (
                  <div className="bg-red-900/30 border border-red-500/30 rounded-lg p-3 text-red-400 text-sm mb-4">
                    {error}
                  </div>
                )}

                {isScanning ? (
                  <div className="space-y-4">
                    <p className="text-blue-400 font-medium">Scanning for QR code...</p>
                    <button
                      onClick={stopCamera}
                      className="bg-red-600 text-white font-medium py-2 px-6 rounded-lg hover:bg-red-700 transition-colors"
                    >
                      Stop Camera
                    </button>
                  </div>
                ) : (
                  <div className="space-y-6">
                    <button
                      onClick={startCamera}
                      className="bg-gradient-to-r from-green-600 to-emerald-500 text-white font-medium py-3 px-8 rounded-lg hover:shadow-lg hover:shadow-green-500/20 transition-all duration-300"
                    >
                      Start Camera Scan
                    </button>
                    
                    <div className="text-gray-400">or</div>
                    
                    <div className="space-y-3">
                      <input
                        type="text"
                        value={manualPid}
                        onChange={(e) => setManualPid(e.target.value)}
                        placeholder="Enter Product ID manually"
                        className="w-full bg-gray-700 border border-gray-600 rounded-lg px-4 py-3 text-white focus:outline-none focus:ring-2 focus:ring-blue-500"
                      />
                      <button
                        onClick={handleManualVerify}
                        disabled={!manualPid.trim()}
                        className="bg-blue-600 text-white font-medium py-2 px-6 rounded-lg hover:bg-blue-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                      >
                        Verify Product
                      </button>
                    </div>
                  </div>
                )}
              </div>
            ) : (
              /* Verification Results */
              <div className="text-center">
                <div className="mb-6">
                  {isVerified ? (
                    <div className="w-20 h-20 mx-auto bg-green-900/30 rounded-full flex items-center justify-center border border-green-500/30 mb-4">
                      <svg className="w-10 h-10 text-green-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
                      </svg>
                    </div>
                  ) : (
                    <div className="w-20 h-20 mx-auto bg-red-900/30 rounded-full flex items-center justify-center border border-red-500/30 mb-4">
                      <svg className="w-10 h-10 text-red-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 14l2-2m0 0l2-2m-2 2l-2-2m2 2l2 2m7-2a9 9 0 11-18 0 9 9 0 0118 0z" />
                      </svg>
                    </div>
                  )}
                  
                  <h3 className={`text-xl font-bold mb-2 ${isVerified ? 'text-green-400' : 'text-red-400'}`}>
                    {isVerified ? 'Product Verified!' : 'Verification Failed'}
                  </h3>
                  
                  <p className="text-gray-400">
                    {isVerified 
                      ? 'This product is authentic and registered in the database'
                      : error || 'This product could not be verified or may be counterfeit'
                    }
                  </p>
                </div>

                {isVerified && scannedData && (
                  <div className="bg-gray-700 rounded-lg p-6 mb-6 text-left">
                    <h4 className="font-semibold mb-4 text-center">Product Information</h4>
                    <div className="space-y-3">
                      <div className="flex items-center space-x-3">
                        <svg className="w-4 h-4 text-blue-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M20 7l-8-4-8 4m16 0l-8 4m8-4v10l-8 4m0-10L4 7m8 4v10M4 7v10l8 4" />
                        </svg>
                        <div>
                          <p className="text-sm text-gray-400">Product Name</p>
                          <p className="font-medium">{scannedData.productName}</p>
                        </div>
                      </div>
                      <div className="flex items-center space-x-3">
                        <svg className="w-4 h-4 text-blue-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
                        </svg>
                        <div>
                          <p className="text-sm text-gray-400">Manufacturing Date</p>
                          <p className="font-medium">{scannedData.manufacturingDate}</p>
                        </div>
                      </div>
                      <div className="flex items-center space-x-3">
                        <svg className="w-4 h-4 text-blue-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M7 20l4-16m2 16l4-16M6 9h14M4 15h14" />
                        </svg>
                        <div>
                          <p className="text-sm text-gray-400">Model Number</p>
                          <p className="font-medium">{scannedData.modelNumber}</p>
                        </div>
                      </div>
                    </div>
                  </div>
                )}

                <button
                  onClick={resetScanner}
                  className="bg-blue-600 text-white font-medium py-3 px-8 rounded-lg hover:bg-blue-700 transition-colors"
                >
                  Scan Another Product
                </button>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}