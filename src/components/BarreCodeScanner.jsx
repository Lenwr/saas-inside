import { useEffect, useRef } from "react";
import Quagga from "quagga";

export default function BarcodeScanner({ onDetected, onClose }) {
  const scannerRef = useRef(null);

  useEffect(() => {
    if (!scannerRef.current) return;

    Quagga.init({
      inputStream: {
        type: "LiveStream",
        target: scannerRef.current,
        constraints: {
          facingMode: "environment", // caméra arrière si dispo
        },
      },
      decoder: {
        readers: ["ean_reader", "ean_8_reader", "upc_reader", "code_128_reader"],
      },
    }, (err) => {
      if (err) {
        console.error(err);
        return;
      }
      Quagga.start();
    });

    Quagga.onDetected(handleDetected);

    return () => {
      Quagga.offDetected(handleDetected);
      Quagga.stop();
    };
  }, []);

  const handleDetected = (result) => {
    if (result && result.codeResult && result.codeResult.code) {
      onDetected(result.codeResult.code);
    }
  };

  return (
    <div style={{ position: "relative", width: "100%", height: "300px" }}>
      <div ref={scannerRef} style={{ width: "100%", height: "100%" }} />
      <button
        onClick={onClose}
        style={{ position: "absolute", top: 10, right: 10, zIndex: 10 }}
      >
        Fermer
      </button>
    </div>
  );
}
