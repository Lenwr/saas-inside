import React, { useEffect, useState } from "react";
import { db } from "../firebase/config";
import {
  collection,
  addDoc,
  updateDoc,
  doc,
  Timestamp,
  getDocs,
  where,
  query,
} from "firebase/firestore";
import { useAuth } from "../context/AuthContext";
import toast from "react-hot-toast";

function CreateTaskModal({ onClose, task = null, mode = "create" }) {
  const { userData } = useAuth();
  const [badges, setBadges] = useState(task?.badges || []);
  const [newBadge, setNewBadge] = useState("");
  const [title, setTitle] = useState(task?.title || "");
  const [description, setDescription] = useState(task?.description || "");
  const [dueDate, setDueDate] = useState(
    task?.dueDate
      ? new Date(task.dueDate.toDate?.() || task.dueDate)
          .toISOString()
          .slice(0, 16)
      : ""
  );
  const [nextReminderInput, setNextReminderInput] = useState(
    task?.nextReminderAt
      ? new Date(task.nextReminderAt.toDate?.() || task.nextReminderAt)
          .toISOString()
          .slice(0, 16)
      : ""
  );

  const [reminderHours, setReminderHours] = useState(
    task?.reminderFrequency ? Math.floor(task.reminderFrequency / 60) : 0
  );
  const [reminderMinutes, setReminderMinutes] = useState(
    task?.reminderFrequency ? task.reminderFrequency % 60 : 0
  );
  const [modeNotif, setModeNotif] = useState(task?.reminderMode || "mobile");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [category, setCategory] = useState(task?.category || "");
  const [categories, setCategories] = useState([]);
  const [newCategory, setNewCategory] = useState("");

  useEffect(() => {
    const fetchCategories = async () => {
      if (!userData?.tenantId) return;
      const q = query(
        collection(db, "categories"),
        where("tenantId", "==", userData.tenantId)
      );
      const snapshot = await getDocs(q);
      setCategories(snapshot.docs.map((doc) => doc.data().name));
    };

    fetchCategories();
  }, [userData]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");

    const totalFrequencyMinutes =
      parseInt(reminderHours || 0) * 60 + parseInt(reminderMinutes || 0);

    if (!title || !description || !dueDate || totalFrequencyMinutes <= 0) {
      setError(
        "Tous les champs sont requis et la fréquence doit être supérieure à 0."
      );
      return;
    }

    try {
      setLoading(true);

      const due = new Date(dueDate);
      const nextReminder = nextReminderInput
        ? new Date(nextReminderInput)
        : new Date();

      const categoryToUse = newCategory.trim() || category;

      if (newCategory.trim()) {
        await addDoc(collection(db, "categories"), {
          name: newCategory.trim(),
          tenantId: userData.tenantId,
          createdAt: Timestamp.now(),
        });
      }

      const taskData = {
        title,
        description,
        dueDate: due,
        reminderFrequency: totalFrequencyMinutes,
        reminderMode: modeNotif,
        reminderActive: true,
        badges,
        nextReminderAt: Timestamp.fromDate(nextReminder),
        tenantId: userData.tenantId,
        category: categoryToUse,
        updatedAt: Timestamp.now(),
      };

      if (mode === "edit" && task?.id) {
        await updateDoc(doc(db, "tasks", task.id), taskData);
        toast.success("Tâche mise à jour !");
      } else {
        await addDoc(collection(db, "tasks"), {
          ...taskData,
          createdAt: Timestamp.now(),
          createdBy: userData.email,
          doneBy: null,
          timesReminded: 0,
        });
        toast.success("Tâche créée notification envoyée !!");
      }

      onClose();
    } catch (err) {
      console.error(err);
      toast.error("Erreur lors de l'enregistrement de la tâche.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div
      className="fixed inset-0 bg-black bg-opacity-30 flex justify-center items-center z-50"
      onClick={onClose}
    >
      <div
        className="bg-white rounded-lg shadow-xl w-full max-w-md relative"
        onClick={(e) => e.stopPropagation()}
      >
        <button
          className="absolute top-3 right-3 text-gray-500 hover:text-gray-700"
          onClick={onClose}
        >
          ✕
        </button>

        {/* Scrollable content wrapper */}
        <div className="p-6 pt-10 max-h-[90vh] overflow-y-auto">
          <h2 className="text-xl font-bold mb-4">
            {mode === "edit" ? "Modifier la tâche" : "Créer une tâche"}
          </h2>

          {error && <p className="text-red-500 text-sm mb-2">{error}</p>}

          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="block text-sm font-medium">Titre</label>
              <input
                type="text"
                className="w-full border rounded px-3 py-2"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                required
              />
            </div>

            <div>
              <label className="block text-sm font-medium">Description</label>
              <textarea
                className="w-full border rounded px-3 py-2"
                rows="3"
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                required
              ></textarea>
            </div>

            <div>
              <label className="block text-sm font-medium">
                Date d'échéance
              </label>
              <input
                type="datetime-local"
                className="w-full border rounded px-3 py-2"
                value={dueDate}
                onChange={(e) => setDueDate(e.target.value)}
                required
              />
            </div>

            <div>
              <label className="block text-sm font-medium">
                Heure du premier rappel
              </label>
              <input
                type="datetime-local"
                className="w-full border rounded px-3 py-2"
                value={nextReminderInput}
                onChange={(e) => setNextReminderInput(e.target.value)}
                required
              />
            </div>

            <div>
              <label className="block text-sm font-medium mb-1">
                Rappel toutes les...
              </label>
              <div className="flex space-x-2">
                <input
                  type="number"
                  min="0"
                  className="w-1/2 border rounded px-3 py-2"
                  value={reminderHours}
                  onChange={(e) => setReminderHours(e.target.value)}
                  placeholder="Heures"
                />
                <input
                  type="number"
                  min="0"
                  className="w-1/2 border rounded px-3 py-2"
                  value={reminderMinutes}
                  onChange={(e) => setReminderMinutes(e.target.value)}
                  placeholder="Minutes"
                />
              </div>
              <p className="text-xs text-gray-500 mt-1">
                Ex : 1h 30min → toutes les 90 minutes
              </p>
            </div>

            <div>
              <label className="block text-sm font-medium">
                Mode de rappel
              </label>
              <select
                className="w-full border rounded px-3 py-2"
                value={modeNotif}
                onChange={(e) => setModeNotif(e.target.value)}
              >
                <option value="mobile">Notification mobile</option>
                <option value="email" disabled>
                  Notification email (à venir)
                </option>
              </select>
            </div>

            <div>
              <label className="block text-sm font-medium">Catégorie</label>
              <select
                className="w-full border rounded px-3 py-2 mb-2"
                value={category}
                onChange={(e) => setCategory(e.target.value)}
                disabled={!!newCategory.trim()}
              >
                <option value="">-- Choisir une catégorie --</option>
                {categories.map((cat, idx) => (
                  <option key={idx} value={cat}>
                    {cat}
                  </option>
                ))}
              </select>

              <input
                type="text"
                className="w-full border rounded px-3 py-2"
                placeholder="Ou ajouter une nouvelle catégorie"
                value={newCategory}
                onChange={(e) => setNewCategory(e.target.value)}
              />
            </div>

            <div>
              <label className="block text-sm font-medium">Badges</label>
              <div className="flex gap-2 mb-2">
                <input
                  type="text"
                  className="w-full border rounded px-3 py-2"
                  placeholder="Ajouter un badge (ex: Urgent, Important...)"
                  value={newBadge}
                  onChange={(e) => setNewBadge(e.target.value)}
                />
                <button
                  type="button"
                  onClick={() => {
                    if (
                      newBadge.trim() &&
                      !badges.includes(newBadge.trim())
                    ) {
                      setBadges([...badges, newBadge.trim()]);
                      setNewBadge("");
                    }
                  }}
                  className="bg-indigo-600 text-white px-3 py-2 rounded hover:bg-indigo-700"
                >
                  Ajouter
                </button>
              </div>
              <div className="flex flex-wrap gap-2">
                {badges.map((badge, idx) => (
                  <span
                    key={idx}
                    className="bg-purple-100 text-purple-800 text-xs font-medium px-2 py-1 rounded-full"
                  >
                    {badge}
                    <button
                      type="button"
                      className="ml-1 text-xs text-red-500"
                      onClick={() =>
                        setBadges(badges.filter((b) => b !== badge))
                      }
                    >
                      ✕
                    </button>
                  </span>
                ))}
              </div>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full bg-indigo-600 text-white py-2 rounded hover:bg-indigo-700 transition-all"
            >
              {loading
                ? mode === "edit"
                  ? "Mise à jour..."
                  : "Création..."
                : mode === "edit"
                ? "Mettre à jour la tâche"
                : "Créer la tâche"}
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}

export default CreateTaskModal;
