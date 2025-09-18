import React from "react";
import QRCode from "react-qr-code";

interface QRCodeGeneratorProps {
  pid: string;
}

const QRCodeGenerator: React.FC<QRCodeGeneratorProps> = ({ pid }) => {
  // Use ngrok URL for QR codes (replace with your ngrok URL)
  const ngrokUrl = import.meta.env.VITE_FRONTEND_URL || window.location.origin;
  const qrUrl = `${ngrokUrl}/verify?pid=${pid}`;
  
  console.log('QR URL generated:', qrUrl);

  return (
    <div className="w-full h-full flex items-center justify-center">
      <div className="bg-white p-2 rounded-lg">
        <QRCode 
          value={qrUrl} 
          size={120}
          level="M"
          includeMargin={false}
        />
      </div>
    </div>
  );
};

export default QRCodeGenerator;