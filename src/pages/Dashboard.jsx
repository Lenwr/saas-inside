import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { collection, query, where, getDocs } from "firebase/firestore";
import { db } from "../firebase/config";
import dayjs from "dayjs";
import { useAuth } from "../context/AuthContext";

function Dashboard() {
  const { userData } = useAuth();
  const [overdueCount, setOverdueCount] = useState(0);
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();

  useEffect(() => {
    // Si l'utilisateur n'est pas connecté, redirection
    if (!userData) {
      navigate("/login");
    } else {
      setLoading(false);
    }
  }, [userData, navigate]);

  useEffect(() => {
    const fetchOverdueTasks = async () => {
      if (!userData?.tenantId) return;

      try {
        const q = query(
          collection(db, "tasks"),
          where("tenantId", "==", userData.tenantId)
        );
        const snapshot = await getDocs(q);

        const now = dayjs();

        const overdueTasks = snapshot.docs.filter((doc) => {
          const data = doc.data();
          const dueDate = dayjs(data.dueDate?.toDate?.() || data.dueDate);
          return !data.doneBy && dueDate.isBefore(now);
        });

        setOverdueCount(overdueTasks.length);
      } catch (err) {
        console.error("Erreur chargement des tâches en retard :", err);
      }
    };

    fetchOverdueTasks();
  }, [userData]);

  return (
    <div className="min-h-screen flex bg-gray-100">
      <div className="flex-1 flex flex-col">
        <main className="flex-1 overflow-auto">
          {loading ? (
            <p className="text-gray-600 text-center mt-20">
              Chargement des données...
            </p>
          ) : (
            <div className="max-w-4xl mx-auto bg-white rounded-lg shadow p-8">
              <h1 className="text-3xl font-bold text-gray-900 mb-4">
                Tableau de bord
              </h1>
              <h2 className="text-2xl mb-6 text-indigo-600">
                Bienvenue chez {userData?.companyName || "votre entreprise"}
              </h2>
              <p className="text-gray-700">
                Voici votre espace de gestion interne. Utilisez la barre de
                navigation à gauche pour accéder aux différentes sections
                comme le planning des congés, la gestion de stock ou les
                prévisions.
              </p>

              <section className="mt-10 grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="bg-indigo-50 rounded-md p-4 shadow">
                  <h3 className="text-lg font-semibold text-indigo-700 mb-2">
                    Planning des congés
                  </h3>
                  <p className="text-indigo-900">Pas de congés à venir.</p>
                </div>

                <div className="bg-indigo-50 rounded-md p-4 shadow">
                  <h3 className="text-lg font-semibold text-indigo-700 mb-2">
                    Gestion de stock
                  </h3>
                  <p className="text-indigo-900">Stock à jour.</p>
                </div>

                <div className="bg-indigo-50 rounded-md p-4 shadow">
                  <h3 className="text-lg font-semibold text-indigo-700 mb-2">
                    Prévisions de tâches
                  </h3>
                  <p className="text-indigo-900">
                    Tâches en retard :{" "}
                    <span className="font-bold text-red-600">{overdueCount}</span>
                  </p>
                </div>

                <div className="bg-indigo-50 rounded-md p-4 shadow">
                  <h3 className="text-lg font-semibold text-indigo-700 mb-2">
                    Notifications
                  </h3>
                  <p className="text-indigo-900">Aucune notification en attente.</p>
                </div>
              </section>
            </div>
          )}
        </main>
      </div>
    </div>
  );
}

export default Dashboard;
