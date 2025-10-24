// src/components/ProductDetailsModal.jsx
import React from "react";

const ProductDetailsModal = ({ product, onClose }) => {
  if (!product) return null;

  const {
    name,
    barcode,
    quantity,
    unit,
    category,
    nutriscore,
    purchasePrice,
   sellingPrice,
    createdAt,
    updatedAt,
  } = product;

  const benefit = sellingPrice && purchasePrice ? sellingPrice - purchasePrice : null;
  const margin = benefit && purchasePrice ? ((benefit / purchasePrice) * 100).toFixed(1) : null;

  return (
    <div
      className="fixed inset-0 bg-black bg-opacity-50 flex justify-center items-center z-50"
      onClick={onClose}
    >
      <div
        className="bg-white rounded-lg p-6 w-full max-w-md shadow-lg"
        onClick={(e) => e.stopPropagation()}
      >
        <h2 className="text-xl font-semibold mb-4">{name}</h2>
        <ul className="space-y-2 text-sm text-gray-700">
          <li><strong>Code-barres :</strong> {barcode || "-"}</li>
          <li><strong>Quantité :</strong> {quantity} {unit}</li>
          <li><strong>Catégorie :</strong> {category || "-"}</li>
          <li><strong>Nutri-score :</strong> {nutriscore || "-"}</li>
          <li><strong>Prix d'achat :</strong> {purchasePrice ? `${purchasePrice} €` : "-"}</li>
          <li><strong>Prix de vente :</strong> {sellingPrice ? `${sellingPrice} €` : "-"}</li>
          <li><strong>Bénéfice unitaire :</strong> {benefit !== null ? `${benefit} €` : "-"}</li>
          <li><strong>Marge :</strong> {margin !== null ? `${margin} %` : "-"}</li>
          <li><strong>Créé le :</strong> {createdAt?.toDate().toLocaleString() || "-"}</li>
          <li><strong>Modifié le :</strong> {updatedAt?.toDate().toLocaleString() || "-"}</li>
        </ul>

        <div className="mt-4 text-right">
          <button
            onClick={onClose}
            className="bg-blue-600 text-white px-4 py-2 rounded hover:bg-blue-700"
          >
            Fermer
          </button>
        </div>
      </div>
    </div>
  );
};

export default ProductDetailsModal;
