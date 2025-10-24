import { useState } from "react";
import { doc, updateDoc, addDoc, collection, Timestamp } from "firebase/firestore";
import { db } from "../firebase/config";

function SalesPanel({ products = [], tenantId, onClose }) {
  const [selectedItems, setSelectedItems] = useState([]);
  const [selectedProductId, setSelectedProductId] = useState("");
  const [quantity, setQuantity] = useState("");
  const [paymentMethod, setPaymentMethod] = useState("Espèces");
  const [message, setMessage] = useState(null);

  const addItemToSale = () => {
    const product = products.find((p) => p.id === selectedProductId);
    const qty = parseFloat(quantity);

    if (!product || isNaN(qty) || qty <= 0 || qty > product.quantity) {
      setMessage({ type: "error", text: "Quantité invalide ou produit indisponible." });
      return;
    }

    const existing = selectedItems.find((item) => item.productId === product.id);
    if (existing) {
      setSelectedItems((prev) =>
        prev.map((item) =>
          item.productId === product.id
            ? {
                ...item,
                quantity: item.quantity + qty,
                total: (item.quantity + qty) * product.sellingPrice,
              }
            : item
        )
      );
    } else {
      setSelectedItems((prev) => [
        ...prev,
        {
          productId: product.id,
          name: product.name,
          quantity: qty,
          unitPrice: product.sellingPrice,
          total: qty * product.sellingPrice,
        },
      ]);
    }

    setSelectedProductId("");
    setQuantity("");
  };

  const removeItem = (index) => {
    setSelectedItems((prev) => prev.filter((_, i) => i !== index));
  };

  const total = selectedItems.reduce((sum, item) => sum + item.total, 0);

  const confirmSale = async () => {
    if (selectedItems.length === 0) {
      setMessage({ type: "error", text: "Aucun article sélectionné." });
      return;
    }

    try {
      await addDoc(collection(db, "sales"), {
        tenantId,
        createdAt: Timestamp.now(),
        items: selectedItems,
        total,
        paymentMethod,
      });

      for (const item of selectedItems) {
        const productRef = doc(db, "stocks", item.productId);
        const original = products.find((p) => p.id === item.productId);
        const newQty = parseFloat(original.quantity || 0) - item.quantity;
        await updateDoc(productRef, { quantity: newQty });
      }

      setMessage({ type: "success", text: "Vente enregistrée avec succès !" });

      setTimeout(() => {
        setMessage(null);
        onClose();
      }, 1500);
    } catch (err) {
      console.error(err);
      setMessage({ type: "error", text: "Erreur lors de l'enregistrement de la vente." });
    }
  };

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex justify-center items-center z-50" onClick={onClose}>
      <div className="bg-white p-6 rounded shadow-lg w-full max-w-xl" onClick={(e) => e.stopPropagation()}>
        <h2 className="text-xl font-bold mb-4">Nouvelle vente</h2>

        <div className="flex gap-2 mb-2">
          <select
            value={selectedProductId}
            onChange={(e) => setSelectedProductId(e.target.value)}
            className="border rounded px-3 py-2 w-1/2"
          >
            <option value="">Sélectionner un produit</option>
            {Array.isArray(products) && products.map((p) => (
              <option
                key={p.id}
                value={p.id}
                disabled={selectedItems.some((item) => item.productId === p.id)}
              >
                {p.name} ({p.quantity} {p.unit})
              </option>
            ))}
          </select>

          <input
            type="number"
            value={quantity}
            onChange={(e) => setQuantity(e.target.value)}
            placeholder="Quantité"
            className="border rounded px-3 py-2 w-1/3"
          />

          <button onClick={addItemToSale} className="bg-green-600 text-white px-4 py-2 rounded">
            Ajouter
          </button>
        </div>

        {selectedProductId && (
          <p className="text-sm text-gray-500 mb-3">
            Stock disponible : {products.find((p) => p.id === selectedProductId)?.quantity}
          </p>
        )}

        <div className="mb-4">
          <h3 className="font-semibold mb-2">Articles sélectionnés</h3>
          {selectedItems.length === 0 ? (
            <p className="text-gray-500">Aucun article ajouté.</p>
          ) : (
            <ul className="divide-y">
              {selectedItems.map((item, i) => (
                <li key={i} className="py-2 flex justify-between items-center">
                  <span>
                    {item.name} - {item.quantity} × {item.unitPrice} €
                  </span>
                  <div className="flex items-center gap-2">
                    <span>{item.total.toFixed(2)} €</span>
                    <button
                      onClick={() => removeItem(i)}
                      className="text-red-500 hover:underline text-sm"
                    >
                      Supprimer
                    </button>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </div>

        <div className="mb-4">
          <label className="block font-medium mb-1">Méthode de paiement :</label>
          <select
            value={paymentMethod}
            onChange={(e) => setPaymentMethod(e.target.value)}
            className="border rounded px-3 py-2 w-full"
          >
            <option>Espèces</option>
            <option>Carte</option>
            <option>Mobile Money</option>
          </select>
        </div>

        <div className="flex justify-between font-semibold text-lg mb-4">
          <span>Total</span>
          <span>{total.toFixed(2)} €</span>
        </div>

        <div className="flex justify-end gap-3">
          <button onClick={onClose} className="px-4 py-2 bg-gray-300 rounded">
            Annuler
          </button>
          <button
            onClick={confirmSale}
            className="px-4 py-2 bg-blue-600 text-white rounded hover:bg-blue-700"
          >
            Valider la vente
          </button>
        </div>

        {message && (
          <div
            className={`mt-4 p-3 rounded ${
              message.type === "success" ? "bg-green-100 text-green-700" : "bg-red-100 text-red-700"
            }`}
          >
            {message.text}
          </div>
        )}
      </div>
    </div>
  );
}

export default SalesPanel;
