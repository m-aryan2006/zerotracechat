import React, { useRef, useState } from "react";
import decodeQR from "qr/decode.js";
import { Camera } from "lucide-react";

function QRScanner({ onContactAdded }) {
  const videoRef = useRef(null);
  const [scanning, setScanning] = useState(false);
  const [error, setError] = useState("");

  const startScanning = async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        video: { facingMode: "environment" },
      });
      videoRef.current.srcObject = stream;
      videoRef.current.play();
      setScanning(true);
      scanFrame();
    } catch (err) {
      setError("Camera access denied. Please allow camera permission.");
    }
  };

  const scanFrame = () => {
    if (!scanning || !videoRef.current) return;
    const canvas = document.createElement("canvas");
    const video = videoRef.current;
    canvas.width = video.videoWidth;
    canvas.height = video.videoHeight;
    canvas.getContext("2d").drawImage(video, 0, 0);
    try {
      const imageData = canvas
        .getContext("2d")
        .getImageData(0, 0, canvas.width, canvas.height);
      const decoded = decodeQR(imageData);
      if (decoded && decoded.startsWith("zerotrace://contact/")) {
        onContactAdded(decoded.replace("zerotrace://contact/", ""));
        setScanning(false);
        video.srcObject.getTracks().forEach((track) => track.stop());
        return;
      }
    } catch (err) {}
    requestAnimationFrame(scanFrame);
  };

  return (
    <div className="scanner-container">
      {!scanning ? (
        <button className="scan-button" onClick={startScanning}>
          <Camera size={18} /> Scan QR Code
        </button>
      ) : (
        <video ref={videoRef} style={{ width: "100%", maxWidth: 400 }} />
      )}
      {error && <p className="error">{error}</p>}
    </div>
  );
}

export default QRScanner;