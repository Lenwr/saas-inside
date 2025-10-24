import { useState, useEffect } from "react";
import axios from "axios";
import {
  addDoc,
  doc,
  setDoc,
  serverTimestamp,
  collection,
} from "firebase/firestore";
import { db } from "../firebase/config";
import BarcodeScanner from "../components/BarreCodeScanner";
import StoresInput from "./StoreInput";

export default function AddProductForm({ tenantId, onSuccess, initialData = null }) {
  const [barcode, setBarcode] = useState(initialData?.barcode || "");

  // 💡 -> prix par défaut = 0, pas ""
  const [formData, setFormData] = useState({
    name: initialData?.name || "",
    tenantId,
    quantity: initialData?.quantity ?? 1,
    unit: initialData?.unit || "pcs",
    alertThreshold: initialData?.alertThreshold ?? 1,
    location: initialData?.location || "",
    imageUrl: initialData?.imageUrl || "",
    category: initialData?.category || "",
    stores: initialData?.stores || [],
    nutriscore: initialData?.nutriscore || "",
    purchasePrice: initialData?.purchasePrice ?? 0,
    sellingPrice: initialData?.sellingPrice ?? 0,
  });

  const [loading, setLoading] = useState(false);
  const [scanning, setScanning] = useState(false);
  const [notFound, setNotFound] = useState(false);

  useEffect(() => {
    if (!barcode) return;

    const looksLikeBarcode = /^[0-9]{8,14}$/.test(barcode.trim());
    if (!looksLikeBarcode) return;

    const timeout = setTimeout(() => {
      fetchOpenFoodFacts(barcode.trim());
    }, 200);

    return () => clearTimeout(timeout);
  }, [barcode]);

  useEffect(() => {
    if (initialData) {
      setFormData({
        name: initialData.name || "",
        tenantId,
        quantity: initialData.quantity ?? 1,
        unit: initialData.unit || "pcs",
        alertThreshold: initialData.alertThreshold ?? 1,
        location: initialData.location || "",
        imageUrl: initialData.imageUrl || "",
        category: initialData.category || "",
        stores: initialData.stores || [],
        nutriscore: initialData.nutriscore || "",
        // encore une fois: 0 par défaut
        purchasePrice: initialData.purchasePrice ?? 0,
        sellingPrice: initialData.sellingPrice ?? 0,
      });
      setBarcode(initialData.barcode || "");
    }
  }, [initialData, tenantId]);

  const fetchOpenFoodFacts = async (code) => {
    if (!code) return;
    setLoading(true);
    try {
      const response = await axios.get(
        `https://world.openfoodfacts.org/api/v0/product/${code}.json`
      );
      const data = response.data?.product;

      if (data) {
        setFormData((prev) => ({
          ...prev,
          name: data.product_name || "",
          imageUrl: data.image_front_url || "",
          category: data.categories_tags?.[0]?.replace("en:", "") || "",
          stores: data.stores
            ? data.stores.split(",").map((s) => s.trim())
            : [],
          nutriscore: data.nutriscore_grade
            ? data.nutriscore_grade.toUpperCase()
            : "",
        }));
        setNotFound(false);
      } else {
        setNotFound(true);
      }
    } catch (err) {
      console.error(err);
      alert("Erreur lors de la récupération du produit.");
    }
    setLoading(false);
  };

  const handleScanDetected = (code) => {
    setBarcode(code);
    setScanning(false);
    fetchOpenFoodFacts(code);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    // On bosse en full number, donc ça va matcher tes rules:
    const purchasePriceNum = Number(formData.purchasePrice);
    const sellingPriceNum = Number(formData.sellingPrice);

    if (purchasePriceNum < 0 || sellingPriceNum < 0) {
      alert("Les prix ne peuvent pas être négatifs.");
      return;
    }

    const product = {
      ...formData,
      barcode: barcode || null,
      tenantId, // sécurité, pour sameTenantRequest()
      stores: formData.stores,
      purchasePrice: purchasePriceNum,
      sellingPrice: sellingPriceNum,
      updatedAt: serverTimestamp(),
    };

    setLoading(true);
    try {
      if (initialData?.id) {
        const docRef = doc(db, "stocks", initialData.id);
        await setDoc(docRef, product, { merge: true });
      } else {
        await addDoc(collection(db, "stocks"), {
          ...product,
          createdAt: serverTimestamp(),
        });
      }
      if (onSuccess) onSuccess();
    } catch (err) {
      console.error(err);
      alert("Erreur lors de l'enregistrement du produit.");
    }
    setLoading(false);
  };

  return (
    <div>
      {scanning ? (
        <BarcodeScanner
          onDetected={handleScanDetected}
          onClose={() => setScanning(false)}
        />
      ) : (
        <form
          onSubmit={handleSubmit}
          className="p-4 space-y-4 bg-white rounded shadow max-w-md mx-auto max-h-[80vh] overflow-y-auto"
        >
          <h2 className="text-xl font-bold">
            {initialData ? "Modifier un produit" : "Ajouter un produit"}
          </h2>

          <div>
            <label htmlFor="barcode" className="block mb-1 font-medium">
              Code-barres
            </label>
            <div className="flex items-center">
              <input
                id="barcode"
                type="text"
                placeholder="Code-barres"
                value={barcode}
                onChange={(e) => setBarcode(e.target.value)}
                className="w-full p-2 border rounded"
              />
              <button
                type="button"
                onClick={() => setScanning(true)}
                className="bg-purple-600 text-white px-4 py-1 rounded ml-2"
              >
                Scanner
              </button>
            </div>
          </div>

          <div>
            <label htmlFor="name" className="block mb-1 font-medium">
              Nom du produit
            </label>
            <input
              id="name"
              type="text"
              value={formData.name}
              onChange={(e) =>
                setFormData({ ...formData, name: e.target.value })
              }
              required
              className="w-full p-2 border rounded"
            />
          </div>

          <div>
            <label htmlFor="quantity" className="block mb-1 font-medium">
              Quantité
            </label>
            <input
              id="quantity"
              type="number"
              value={formData.quantity}
              onChange={(e) =>
                setFormData({
                  ...formData,
                  quantity: parseInt(e.target.value || 0),
                })
              }
              className="w-full p-2 border rounded"
            />
          </div>

          <div>
            <label htmlFor="purchasePrice" className="block mb-1 font-medium">
              Prix d'achat (€)
            </label>
            <input
              id="purchasePrice"
              type="number"
              step="0.01"
              value={formData.purchasePrice}
              onChange={(e) =>
                setFormData({
                  ...formData,
                  purchasePrice: e.target.value === "" ? 0 : Number(e.target.value),
                })
              }
              className="w-full p-2 border rounded"
            />
          </div>

          <div>
            <label htmlFor="sellingPrice" className="block mb-1 font-medium">
              Prix de vente (€)
            </label>
            <input
              id="sellingPrice"
              type="number"
              step="0.01"
              value={formData.sellingPrice}
              onChange={(e) =>
                setFormData({
                  ...formData,
                  sellingPrice: e.target.value === "" ? 0 : Number(e.target.value),
                })
              }
              className="w-full p-2 border rounded"
            />
          </div>

          <div>
            <label htmlFor="unit" className="block mb-1 font-medium">
              Unité
            </label>
            <select
              id="unit"
              value={formData.unit}
              onChange={(e) =>
                setFormData({ ...formData, unit: e.target.value })
              }
              className="w-full p-2 border rounded"
            >
              <option value="pcs">Pièces</option>
              <option value="kg">Kilogrammes</option>
              <option value="l">Litres</option>
            </select>
          </div>

          <div>
            <label htmlFor="alertThreshold" className="block mb-1 font-medium">
              Seuil d'alerte
            </label>
            <input
              id="alertThreshold"
              type="number"
              value={formData.alertThreshold}
              onChange={(e) =>
                setFormData({
                  ...formData,
                  alertThreshold: parseInt(e.target.value || 0),
                })
              }
              className="w-full p-2 border rounded"
            />
          </div>

          <div>
            <label htmlFor="location" className="block mb-1 font-medium">
              Catégorie
            </label>
            <input
              id="location"
              type="text"
              value={formData.location}
              onChange={(e) =>
                setFormData({ ...formData, location: e.target.value })
              }
              className="w-full p-2 border rounded"
            />
          </div>

          <StoresInput
            stores={formData.stores}
            setStores={(stores) => setFormData({ ...formData, stores })}
          />

          <div>
            <label htmlFor="category" className="block hidden mb-1 font-medium">
              Catégorie
            </label>
            <input
              id="category"
              type="text"
              value={formData.category}
              onChange={(e) =>
                setFormData({ ...formData, category: e.target.value })
              }
              className="w-full p-2 border rounded"
            />
          </div>

          <div>
            <label htmlFor="nutriscore" className="block mb-1 font-medium">
              Nutri-score
            </label>
            <input
              id="nutriscore"
              type="text"
              value={formData.nutriscore}
              onChange={(e) =>
                setFormData({
                  ...formData,
                  nutriscore: e.target.value.toUpperCase(),
                })
              }
              className="w-full p-2 border rounded"
            />
          </div>

          {formData.imageUrl && (
            <div className="text-center">
              <img
                src={formData.imageUrl}
                alt="Produit"
                className="mx-auto h-32 object-contain border rounded shadow"
              />
            </div>
          )}

          {notFound && (
            <div className="text-sm text-red-600">
              Produit non trouvé dans OpenFoodFacts. Vous pouvez remplir les
              informations manuellement.
            </div>
          )}

          <button
            type="submit"
            className="bg-green-600 text-white px-4 py-2 rounded w-full"
            disabled={loading}
          >
            {loading
              ? initialData
                ? "Mise à jour..."
                : "Ajout en cours..."
              : initialData
              ? "Mettre à jour le produit"
              : "Ajouter au stock"}
          </button>
        </form>
      )}
    </div>
  );
}
