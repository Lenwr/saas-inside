import React, { useEffect, useState } from "react";
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
  CartesianGrid,
} from "recharts";
import { collection, query, where, getDocs } from "firebase/firestore";
import { db } from "../firebase/config";

function TopSellingProducts({ tenantId }) {
  const [topProducts, setTopProducts] = useState([]);

  useEffect(() => {
    const fetchTopSellingProducts = async () => {
      try {
        const q = query(collection(db, "sales"), where("tenantId", "==", tenantId));
        const snapshot = await getDocs(q);

        const salesData = {};

        snapshot.forEach((doc) => {
          const sale = doc.data();

          // 🔹 Cas 1 : vente avec plusieurs articles (items[])
          if (Array.isArray(sale.items)) {
            sale.items.forEach((item) => {
              const productId = item.productId;
              const name = item.name || `Produit ${productId}`;
              const quantity = Number(item.quantity) || 0;

              if (!salesData[productId]) {
                salesData[productId] = { name, quantity: 0 };
              }

              salesData[productId].quantity += quantity;
            });
          }
          // 🔹 Cas 2 : vente directe (pas de tableau items)
          else if (sale.productId && sale.name && sale.quantity) {
            const productId = sale.productId;
            const name = sale.name;
            const quantity = Number(sale.quantity) || 0;

            if (!salesData[productId]) {
              salesData[productId] = { name, quantity: 0 };
            }

            salesData[productId].quantity += quantity;
          }
        });

        const sorted = Object.entries(salesData)
          .map(([_, data]) => ({
            name: data.name,
            quantitySold: data.quantity,
          }))
          .sort((a, b) => b.quantitySold - a.quantitySold);

        setTopProducts(sorted);
      } catch (err) {
        console.error("Erreur chargement ventes :", err);
      }
    };

    if (tenantId) {
      fetchTopSellingProducts();
    }
  }, [tenantId]);

  return (
    <div className="bg-white p-6 rounded-lg shadow mt-8">
      <h2 className="text-xl font-bold mb-4 text-gray-800">Produits les plus vendus</h2>

      {topProducts.length === 0 ? (
        <p className="text-gray-500">Pas encore de ventes enregistrées.</p>
      ) : (
        <div className="grid md:grid-cols-2 gap-6">
          {/* Diagramme en barres */}
          <div className="h-72">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={topProducts.slice(0, 5)}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="name" />
                <YAxis />
                <Tooltip />
                <Bar dataKey="quantitySold" fill="#6366F1" />
              </BarChart>
            </ResponsiveContainer>
          </div>

          {/* Liste des top produits */}
          <ul className="text-sm text-gray-700 space-y-2">
            {topProducts.slice(0, 5).map((prod, i) => (
              <li key={i} className="flex justify-between">
                <span>
                  #{i + 1} – <strong>{prod.name}</strong>
                </span>
                <span>{prod.quantitySold} ventes</span>
              </li>
            ))}
          </ul>
        </div>
      )}
    </div>
  );
}

export default TopSellingProducts;
