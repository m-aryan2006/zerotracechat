import React from "react";
import { QRCodeSVG } from "qrdx";
import { Copy } from "lucide-react";

function QRShare({ userId }) {
  const qrValue = `zerotrace://contact/${userId}`;

  return (
    <div className="qr-container">
      <h3>Scan to add me</h3>
      <QRCodeSVG
        value={qrValue}
        size={180}
        level="M"
        fgColor="#45d9c1"
        bgColor="#0b1117"
      />
      <p className="qr-id-text">Or share this ID:</p>
      <div className="id-copy-box">
        <span>{userId}</span>
        <button
          onClick={() => {
            navigator.clipboard.writeText(userId);
            alert("ID copied!");
          }}
        >
          <Copy size={14} /> Copy
        </button>
      </div>
    </div>
  );
}

export default QRShare;