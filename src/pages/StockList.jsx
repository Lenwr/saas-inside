import { useState, useEffect } from "react";
import { auth, db } from "../firebase/config";
import {
  doc,
  getDoc,
  collection,
  query,
  where,
  onSnapshot,
  deleteDoc,
  updateDoc,
} from "firebase/firestore";
import { onAuthStateChanged } from "firebase/auth"; // ✅ important
import AddProductForm from "../components/addProductForm";
import { FiPlus } from "react-icons/fi";
import { Trash2, Pencil, Plus, Coins } from "lucide-react";
import ProductDetailsModal from "../components/productDetailsModal";
import SellProductPanel from "../components/SellProductPanel";
import SalesPanel from "../pages/SalesPanel";
import TopSellingProducts from "../components/TopSellingProducts";

function Stock() {
  const [tenantId, setTenantId] = useState("");
  const [products, setProducts] = useState([]);
  const [showAddForm, setShowAddForm] = useState(false);
  const [editProduct, setEditProduct] = useState(null);
  const [search, setSearch] = useState("");
  const [filterCategory, setFilterCategory] = useState("");
  const [filterNutriscore, setFilterNutriscore] = useState("");
  const [lowStockOnly, setLowStockOnly] = useState(false);
  const [showQuantityModal, setShowQuantityModal] = useState(false);
  const [selectedProduct, setSelectedProduct] = useState(null);
  const [addedQuantity, setAddedQuantity] = useState("");
  const [selectedDetailsProduct, setSelectedDetailsProduct] = useState(null);
  const [showSellPanel, setShowSellPanel] = useState(false);
  const [productToSell, setProductToSell] = useState(null);
  const [showSalesPanel, setShowSalesPanel] = useState(false);

  // 1) Suivre l’auth proprement
  useEffect(() => {
    const unsubAuth = onAuthStateChanged(auth, async (user) => {
      try {
        if (!user) {
          setTenantId("");
          setProducts([]);
          return;
        }
        const userSnap = await getDoc(doc(db, "users", user.uid));
        const tId = userSnap.exists() ? userSnap.data().tenantId || "" : "";
        setTenantId(tId);
      } catch (e) {
        console.error("Erreur chargement tenantId:", e);
        setTenantId("");
      }
    });
    return () => unsubAuth();
  }, []);

  // 2) Charger les stocks du tenant connecté
  useEffect(() => {
    if (!tenantId) {
      setProducts([]);
      return;
    }
    const qStocks = query(
      collection(db, "stocks"),
      where("tenantId", "==", tenantId) // ✅ scoping strict
    );
    const unsub = onSnapshot(
      qStocks,
      (snapshot) => {
        setProducts(snapshot.docs.map((d) => ({ id: d.id, ...d.data() })));
      },
      (err) => {
        console.error("Erreur snapshot stocks:", err);
      }
    );
    return () => unsub();
  }, [tenantId]);

  const handleDelete = async (id) => {
    if (!window.confirm("Supprimer ce produit ?")) return;
    try {
      await deleteDoc(doc(db, "stocks", id));
      setProducts((prev) => prev.filter((p) => p.id !== id));
    } catch (err) {
      console.error("Erreur suppression:", err);
    }
  };

  const handleAddQuantity = (product) => {
    setSelectedProduct(product);
    setAddedQuantity("");
    setShowQuantityModal(true);
  };

  const confirmAddQuantity = async () => {
    const qty = parseFloat(addedQuantity);
    if (isNaN(qty)) return alert("Quantité invalide.");
    const updatedQuantity = (parseFloat(selectedProduct.quantity) || 0) + qty;
    try {
      await updateDoc(doc(db, "stocks", selectedProduct.id), {
        quantity: updatedQuantity,
      });
      setProducts((prev) =>
        prev.map((p) =>
          p.id === selectedProduct.id ? { ...p, quantity: updatedQuantity } : p
        )
      );
      setShowQuantityModal(false);
    } catch (err) {
      console.error("Erreur ajout quantité:", err);
    }
  };

  const getNutriColor = (score) =>
    ({
      A: "bg-green-500",
      B: "bg-lime-400",
      C: "bg-yellow-400",
      D: "bg-orange-400",
      E: "bg-red-500",
    }[score] || "bg-gray-300");

  const filteredProducts = products.filter(
    (p) =>
      (p.name || "").toLowerCase().includes(search.toLowerCase()) &&
      (filterCategory === "" || p.category === filterCategory) &&
      (filterNutriscore === "" || p.nutriscore === filterNutriscore) &&
      (!lowStockOnly || (Number(p.quantity) || 0) < 10)
  );

  const uniqueCategories = Array.from(
    new Set(products.map((p) => p.category).filter(Boolean))
  );
  const uniqueNutriscores = Array.from(
    new Set(products.map((p) => p.nutriscore).filter(Boolean))
  );

  return (
    <div className="bg-white rounded-2xl shadow-md overflow-hidden p-4">
      <div className="mb-4">
        <div className="grid grid-cols-2 md:grid-cols-3 gap-4 mb-4">
          <div className="bg-gray-100 rounded p-4">
            <p className="text-sm text-gray-600">Produits dans le stock</p>
            <p className="text-xl font-semibold">{filteredProducts.length}</p>
          </div>
          <div className="bg-gray-100 rounded p-4">
            <p className="text-sm text-gray-600">Quantité totale</p>
            <p className="text-xl font-semibold">
              {filteredProducts.reduce(
                (sum, p) => sum + Number(p.quantity || 0),
                0
              )}
            </p>
          </div>
        </div>
        <div>
          <TopSellingProducts tenantId={tenantId} />
        </div>

        <div className="flex flex-wrap gap-3 items-center mb-4">
          <input
            type="text"
            placeholder="🔍 Rechercher un produit"
            className="border rounded px-3 py-2 w-full md:w-1/3"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
          <select
            value={filterCategory}
            onChange={(e) => setFilterCategory(e.target.value)}
            className="border rounded px-3 py-2"
          >
            <option value="">Toutes les catégories</option>
            {uniqueCategories.map((cat) => (
              <option key={cat} value={cat}>
                {cat}
              </option>
            ))}
          </select>
          <select
            value={filterNutriscore}
            onChange={(e) => setFilterNutriscore(e.target.value)}
            className="border rounded px-3 py-2"
          >
            <option value="">Tous les Nutri-scores</option>
            {uniqueNutriscores.map((score) => (
              <option key={score} value={score}>
                {score}
              </option>
            ))}
          </select>
          <label className="flex items-center gap-2">
            <input
              type="checkbox"
              checked={lowStockOnly}
              onChange={() => setLowStockOnly((prev) => !prev)}
            />
            <span>Stock faible seulement</span>
          </label>
          <button
            onClick={() => {
              setEditProduct(null);
              setShowAddForm(true);
            }}
            className="flex items-center gap-2 bg-blue-600 text-white px-4 py-2 rounded hover:bg-blue-700 transition"
          >
            <FiPlus /> Ajouter un produit
          </button>

          {/* ✅ Bouton pour ouvrir le panneau des ventes */}
          <button
            onClick={() => setShowSalesPanel(true)}
            className="flex items-center gap-2 bg-indigo-600 text-white px-4 py-2 rounded hover:bg-indigo-700 transition"
          >
            <Coins className="w-4 h-4" /> Réaliser des ventes
          </button>
        </div>
      </div>

      {/* Tableau */}
      <div className="min-w-full overflow-x-scroll">
        <table className="min-w-full table-auto text-sm text-left">
          <thead className="bg-gray-50 text-gray-700 font-semibold">
            <tr>
              <th className="px-4 py-3">Nom</th>
              <th className="px-4 py-3">Quantité</th>
              <th className="px-4 py-3">Unité</th>
              <th className="px-4 py-3">Catégorie</th>
              <th className="px-4 py-3">Nutri-score</th>
              <th className="px-4 py-3">Prix d'achat</th>
              <th className="px-4 py-3">Prix de vente</th>
              <th className="px-4 py-3 text-center">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-100">
            {filteredProducts.length === 0 ? (
              <tr>
                <td colSpan={8} className="text-center py-6 text-gray-500">
                  Aucun produit en stock.
                </td>
              </tr>
            ) : (
              filteredProducts.map((prod) => (
                <tr key={prod.id} className="hover:bg-gray-50 transition">
                  <td
                    className="px-4 py-3 hover:underline cursor-pointer"
                    onClick={() => setSelectedDetailsProduct(prod)}
                  >
                    {prod.name}
                  </td>
                  <td className="px-4 py-3">{prod.quantity}</td>
                  <td className="px-4 py-3">{prod.unit}</td>
                  <td className="px-4 py-3">{prod.category}</td>
                  <td className="px-4 py-3">
                    <span
                      className={`inline-block px-2 py-1 rounded-full text-xs text-white ${getNutriColor(
                        prod.nutriscore
                      )}`}
                    >
                      {prod.nutriscore || "-"}
                    </span>
                  </td>
                  <td className="px-4 py-3">
                    {prod.purchasePrice !== null
                      ? `${prod.purchasePrice} €`
                      : "-"}
                  </td>
                  <td className="px-4 py-3">
                    {prod.sellingPrice !== null
                      ? `${prod.sellingPrice} €`
                      : "-"}
                  </td>
                  <td className="px-4 py-3 space-x-4 flex justify-around items-center space-y-2">
                    <button
                      onClick={() => handleAddQuantity(prod)}
                      className="text-green-800"
                    >
                      <Plus />
                    </button>
                    <button
                      onClick={() => {
                        setProductToSell(prod);
                        setShowSellPanel(true);
                      }}
                      className="text-green-800"
                    >
                      <Coins />
                    </button>
                    <button
                      onClick={() => {
                        setEditProduct(prod);
                        setShowAddForm(true);
                      }}
                      className="text-blue-800"
                    >
                      <Pencil />
                    </button>
                    <button
                      onClick={() => handleDelete(prod.id)}
                      className="text-red-800"
                    >
                      <Trash2 />
                    </button>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      {/* ✅ Modals */}
      {selectedDetailsProduct && (
        <ProductDetailsModal
          product={selectedDetailsProduct}
          onClose={() => setSelectedDetailsProduct(null)}
        />
      )}

      {showAddForm && (
        <div
          className="fixed inset-0 bg-black bg-opacity-50 flex justify-center items-center z-50"
          onClick={() => setShowAddForm(false)}
        >
          <div
            className="bg-white p-6 rounded shadow-lg w-full max-w-lg h-[80vh] overflow-y-auto relative"
            onClick={(e) => e.stopPropagation()}
          >
            <button
              className="absolute top-3 right-3 text-gray-600 hover:text-gray-900 text-2xl font-bold"
              onClick={() => setShowAddForm(false)}
              aria-label="Fermer"
            >
              &times;
            </button>
            <h2 className="text-xl font-semibold mb-4">
              {editProduct ? "Modifier le produit" : "Ajouter un produit"}
            </h2>
            <AddProductForm
              tenantId={tenantId}
              initialData={editProduct}
              onSuccess={() => {
                setShowAddForm(false);
                setEditProduct(null);
              }}
            />
          </div>
        </div>
      )}

      {showSellPanel && productToSell && (
        <SellProductPanel
          product={productToSell}
          onClose={() => setShowSellPanel(false)}
          onSold={(quantitySold) => {
            setProducts((prev) =>
              prev.map((p) =>
                p.id === productToSell.id
                  ? {
                      ...p,
                      quantity: (Number(p.quantity) || 0) - quantitySold,
                    }
                  : p
              )
            );
            setShowSellPanel(false);
          }}
        />
      )}

      {showQuantityModal && selectedProduct && (
        <div
          className="fixed inset-0 bg-black bg-opacity-50 flex justify-center items-center z-50"
          onClick={() => setShowQuantityModal(false)}
        >
          <div
            className="bg-white p-6 rounded shadow-lg w-full max-w-md h-auto relative"
            onClick={(e) => e.stopPropagation()}
          >
            <button
              className="absolute top-3 right-3 text-gray-600 hover:text-gray-900 text-2xl font-bold"
              onClick={() => setShowQuantityModal(false)}
              aria-label="Fermer"
            >
              &times;
            </button>
            <h2 className="text-xl font-semibold mb-4">
              Ajouter une quantité à{" "}
              <span className="text-blue-600">{selectedProduct.name}</span>
            </h2>
            <input
              type="number"
              placeholder="Quantité à ajouter"
              value={addedQuantity}
              onChange={(e) => setAddedQuantity(e.target.value)}
              className="border px-3 py-2 rounded w-full mb-4"
            />
            <button
              onClick={confirmAddQuantity}
              className="bg-green-600 text-white px-4 py-2 rounded hover:bg-green-700 transition"
            >
              Confirmer
            </button>
          </div>
        </div>
      )}

      {/* ✅ SalesPanel */}
      {showSalesPanel && (
        <div
          className="fixed inset-0 bg-black bg-opacity-50 flex justify-center items-center z-50"
          onClick={() => setShowSalesPanel(false)}
        >
          <div
            className="bg-white p-6 rounded shadow-lg w-full max-w-4xl h-[80vh] overflow-y-auto relative"
            onClick={(e) => e.stopPropagation()}
          >
            <button
              className="absolute top-3 right-3 text-gray-600 hover:text-gray-900 text-2xl font-bold"
              onClick={() => setShowSalesPanel(false)}
              aria-label="Fermer"
            >
              &times;
            </button>
            <SalesPanel
              tenantId={tenantId}
              products={products}
              onClose={() => setShowSalesPanel(false)}
            />
          </div>
        </div>
      )}
    </div>
  );
}

export default Stock;
