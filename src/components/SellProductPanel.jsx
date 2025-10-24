import { useState } from "react";
import { doc, updateDoc, addDoc, collection, serverTimestamp } from "firebase/firestore";
import { db } from "../firebase/config";

export default function SellProductPanel({ product, onClose, onSold }) {
  const [quantitySold, setQuantitySold] = useState("");
  const [error, setError] = useState("");

  const handleSell = async () => {
    const qty = parseFloat(quantitySold);
    if (isNaN(qty) || qty <= 0) return setError("Quantité invalide.");
    if (qty > product.quantity) return setError("Stock insuffisant.");

    const total = qty * (parseFloat(product.salePrice) || 0);

    try {
      // 1. Mise à jour du stock
      const newStock = parseFloat(product.quantity) - qty;
      const productRef = doc(db, "stocks", product.id);
      await updateDoc(productRef, { quantity: newStock });

      // 2. Enregistrement de la vente
      await addDoc(collection(db, "sales"), {
        productId: product.id,
        name: product.name,
        quantity: qty,
        unit: product.unit,
        unitPrice: parseFloat(product.salePrice),
        total,
        timestamp: serverTimestamp(),
        tenantId: product.tenantId,
      });

      // 3. Callback avec la quantité vendue
      onSold && onSold(qty);
      onClose();
    } catch (err) {
      console.error("Erreur de vente :", err);
      setError("Erreur lors de la vente.");
    }
  };

  return (
    <div
      className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50"
      onClick={onClose}
    >
      <div
        className="bg-white p-6 rounded-xl w-full max-w-md shadow-xl relative"
        onClick={(e) => e.stopPropagation()}
      >
        <button
          className="absolute top-3 right-4 text-gray-600 text-2xl"
          onClick={onClose}
        >
          &times;
        </button>
        <h2 className="text-xl font-bold mb-4">Vendre : {product.name}</h2>

        <div className="space-y-3">
          <p>Stock disponible : {product.quantity} {product.unit}</p>
          <p>Prix unitaire : {product.salePrice} €</p>
          <input
            type="number"
            placeholder="Quantité vendue"
            value={quantitySold}
            onChange={(e) => {
              setQuantitySold(e.target.value);
              setError("");
            }}
            className="border rounded w-full px-3 py-2"
          />
          <p className="font-semibold">
            Total : {(parseFloat(quantitySold) * parseFloat(product.salePrice) || 0).toFixed(2)} €
          </p>
          {error && <p className="text-red-500 text-sm">{error}</p>}
          <div className="flex justify-end gap-2 pt-4">
            <button
              onClick={onClose}
              className="bg-gray-300 hover:bg-gray-400 px-4 py-2 rounded"
            >
              Annuler
            </button>
            <button
              onClick={handleSell}
              className="bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded"
            >
              Vendre
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
