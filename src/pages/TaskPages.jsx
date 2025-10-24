import React, { useState, useEffect } from "react";
import dayjs from "dayjs";
import CreateTaskModal from "./CreateTaskModal";
import ConfirmDeleteModal from "./ConfirmDeleteModal";
import toast from "react-hot-toast";
import { useAuth } from "../context/AuthContext";
import {
  collection,
  query,
  where,
  getDocs,
  updateDoc,
  doc,
  deleteDoc,
  arrayUnion,
  arrayRemove,
} from "firebase/firestore";
import { db } from "../firebase/config";
import {
  ChevronDownIcon,
  ChevronUpIcon,
  PencilSquareIcon,
  TrashIcon,
} from "@heroicons/react/24/outline";

function TasksPage() {
  const { userData } = useAuth();

  const [tasks, setTasks] = useState([]);
  const [categories, setCategories] = useState([]);
  const [selectedCategory, setSelectedCategory] = useState("all");
  const [activeTab, setActiveTab] = useState("all");
  const [showModal, setShowModal] = useState(false);
  const [showEditModal, setShowEditModal] = useState(false);
  const [taskToEdit, setTaskToEdit] = useState(null);
  const [taskToDelete, setTaskToDelete] = useState(null);
  const [expandedTasks, setExpandedTasks] = useState([]);
  const [loading, setLoading] = useState(false);
  const [deletingId, setDeletingId] = useState(null);

  useEffect(() => {
    fetchTasks();
    fetchCategories();
  }, [userData]);

  const fetchTasks = async () => {
    if (!userData?.tenantId) return;
    setLoading(true);
    try {
      const q = query(
        collection(db, "tasks"),
        where("tenantId", "==", userData.tenantId)
      );
      const snapshot = await getDocs(q);
      const fetched = snapshot.docs.map((doc) => ({
        id: doc.id,
        ...doc.data(),
      }));
      setTasks(fetched);
    } catch (error) {
      console.error("Erreur de chargement des tâches :", error);
    } finally {
      setLoading(false);
    }
  };

  const fetchCategories = async () => {
    if (!userData?.tenantId) return;
    try {
      const q = query(
        collection(db, "categories"),
        where("tenantId", "==", userData.tenantId)
      );
      const snapshot = await getDocs(q);
      setCategories(snapshot.docs.map((doc) => doc.data().name));
    } catch (error) {
      console.error("Erreur de chargement des catégories :", error);
    }
  };

  const handleMarkAsDone = async (taskId) => {
    try {
      await updateDoc(doc(db, "tasks", taskId), {
        doneBy: userData.prenom,
      });
      fetchTasks();
    } catch (err) {
      console.error("Erreur lors de la mise à jour :", err);
    }
  };

  const handleDelete = async (taskId) => {
    setDeletingId(taskId);
    await new Promise((res) => setTimeout(res, 400));
    try {
      await deleteDoc(doc(db, "tasks", taskId));
      toast.success("Tâche supprimée !");
      setTaskToDelete(null);
      fetchTasks();
    } catch (err) {
      toast.error("Erreur lors de la suppression.");
      console.error(err);
    } finally {
      setDeletingId(null);
    }
  };

  const filteredTasks = tasks
    .filter((task) => {
      if (activeTab === "pending") return !task.doneBy;
      if (activeTab === "done") return !!task.doneBy;
      return true;
    })
    .filter((task) =>
      selectedCategory === "all" ? true : task.category === selectedCategory
    )
    .sort((a, b) => {
      const dateA = dayjs(a.dueDate?.toDate?.() || a.dueDate || 0);
      const dateB = dayjs(b.dueDate?.toDate?.() || b.dueDate || 0);
      return dateA.isAfter(dateB) ? 1 : -1;
    });

  const toggleExpand = (taskId) => {
    setExpandedTasks((prev) =>
      prev.includes(taskId)
        ? prev.filter((id) => id !== taskId)
        : [...prev, taskId]
    );
  };

  const tabClass = (tab) =>
    `cursor-pointer px-4 py-2 border-b-2 ${
      activeTab === tab
        ? "border-indigo-600 font-semibold text-indigo-600"
        : "border-transparent text-gray-500 hover:text-gray-700"
    }`;

    const toggleReaction = async (taskId, emoji, userId, alreadyReacted) => {
      const taskRef = doc(db, "tasks", taskId);
      const reactionPath = `reactions.${emoji}`;
      try {
        await updateDoc(taskRef, {
          [reactionPath]: alreadyReacted
            ? arrayRemove(userId)
            : arrayUnion(userId),
        });
        fetchTasks();
      } catch (err) {
        console.error("Erreur lors du toggle de réaction :", err);
      }
    };
  

  return (
    <div className="max-w-5xl mx-auto mt-6">
      <div className="flex justify-between items-center mb-6">
        <h1 className="text-2xl font-bold">Tâches</h1>
        {userData?.role === "admin" && (
          <button
            onClick={() => setShowModal(true)}
            className="bg-indigo-600 text-white px-4 py-2 rounded hover:bg-indigo-700"
          >
            + Créer une tâche
          </button>
        )}
      </div>

      <div className="flex flex-wrap gap-3 mb-4">
        <span className="text-sm font-medium pt-1">
          Filtrer par catégorie :
        </span>
        <select
          className="border px-2 py-1 rounded"
          value={selectedCategory}
          onChange={(e) => setSelectedCategory(e.target.value)}
        >
          <option value="all">Toutes</option>
          {categories.map((cat, i) => (
            <option key={i} value={cat}>
              {cat}
            </option>
          ))}
        </select>
      </div>

      <div className="flex text-sm sm:text-md space-x-8 border-b mb-6">
        <div
          className={tabClass("pending")}
          onClick={() => setActiveTab("pending")}
        >
          En cours
        </div>
        <div className={tabClass("done")} onClick={() => setActiveTab("done")}>
          Effectuées
        </div>
        <div className={tabClass("all")} onClick={() => setActiveTab("all")}>
          Toutes
        </div>
      </div>

      {loading ? (
        <p className="text-gray-500">Chargement...</p>
      ) : filteredTasks.length === 0 ? (
        <p className="text-gray-500">Aucune tâche trouvée.</p>
      ) : (
        <ul className="space-y-4">
          {filteredTasks.map((task) => {
            const isLate = dayjs().isAfter(
              dayjs(task.dueDate?.toDate?.() || task.dueDate)
            );
            const formattedDate = dayjs(
              task.dueDate?.toDate?.() || task.dueDate
            ).format("DD/MM/YYYY HH:mm");
            const expanded = expandedTasks.includes(task.id);

            return (
              <li
                key={task.id}
                className={`
                  border rounded-lg shadow hover:shadow-md transition-all p-4
                  ${
                    deletingId === task.id
                      ? "opacity-0 pointer-events-none"
                      : ""
                  }
                  ${
                    isLate && !task.doneBy
                      ? "bg-red-50 border-red-400"
                      : "bg-white border-gray-200"
                  }
                `}
              >
                <div className="flex flex-col-reverse sm:flex-row justify-between items-start">
                  <div className="flex-1">
                    <div className="flex justify-between items-center">
                      <h3
                        className={`text-lg font-semibold ${
                          task.doneBy ? "text-gray-500 line-through" : ""
                        }`}
                      >
                        {task.title}
                      </h3>
                      <button
                        onClick={() => toggleExpand(task.id)}
                        className="text-gray-500 hover:text-gray-700"
                      >
                        {expanded ? (
                          <ChevronUpIcon className="h-5 w-5" />
                        ) : (
                          <ChevronDownIcon className="h-5 w-5" />
                        )}
                      </button>
                    </div>

                    <p className="text-sm text-gray-500 mt-1">
                      Échéance :{" "}
                      <span
                        className={
                          isLate && !task.doneBy
                            ? "text-red-600 font-semibold"
                            : ""
                        }
                      >
                        {formattedDate}
                      </span>
                    </p>

                    <div
                      className={`overflow-hidden transition-all duration-300 ${
                        expanded ? "max-h-40 mt-3" : "max-h-0"
                      }`}
                    >
                      <p className="text-gray-700 text-sm">
                        {task.description}
                      </p>
                    </div>
                  </div>

                  {task.badges?.length > 0 && (
                    <div className="flex flex-wrap sm:flex-col w-full sm:w-fit py-2 justify-around sm:items-end sm:space-y-2 sm:ml-4">
                      <div className="flex flex-wrap gap-2">
                        {task.badges.map((badge, idx) => (
                          <span
                            key={idx}
                            className="bg-purple-100 text-purple-800 text-xs font-medium px-2 py-1 rounded-full"
                          >
                            🏷️ {badge}
                          </span>
                        ))}
                      </div>
                    </div>
                  )}

                  <div className="flex flex-wrap sm:flex-col w-full sm:w-fit py-2 justify-around sm:items-end sm:space-y-2 sm:ml-4">
                    {task.category && (
                      <span className="text-xs font-medium px-2 py-1 bg-indigo-100 text-indigo-800 rounded-full">
                        📁 {task.category}
                      </span>
                    )}
                    <span
                      className={`text-xs font-medium px-2 py-1 rounded-full ${
                        task.doneBy
                          ? "bg-green-100 text-green-800"
                          : "bg-yellow-100 text-yellow-800"
                      }`}
                    >
                      {task.doneBy ? "✅ Effectuée" : "⏳ En attente"}
                    </span>

                    {task.doneBy && (
                      <span className="text-xs font-medium bg-blue-100 text-gray-700 px-2 py-1 rounded-full">
                        {task.doneBy}
                      </span>
                    )}

                    {userData.role === "admin" && (
                      <div className="flex space-x-2">
                        <PencilSquareIcon
                          onClick={() => {
                            setTaskToEdit(task);
                            setShowEditModal(true);
                          }}
                          className="h-5 w-5 text-blue-600 hover:text-blue-800 cursor-pointer"
                          title="Modifier"
                        />
                        <TrashIcon
                          onClick={() => setTaskToDelete(task)}
                          className="h-5 w-5 text-red-600 hover:text-red-800 cursor-pointer"
                          title="Supprimer"
                        />
                      </div>
                    )}
                  </div>
                </div>

                {!task.doneBy && (
                  <div className="mt-4">
                    <button
                      onClick={() => handleMarkAsDone(task.id)}
                      className="text-sm bg-green-600 text-white px-3 py-1 rounded hover:bg-green-700"
                    >
                      Marquer comme effectuée
                    </button>
                  </div>
                )}
              </li>
            );
          })}
        </ul>
      )}

      {showModal && (
        <CreateTaskModal
          onClose={() => {
            setShowModal(false);
            fetchTasks();
          }}
        />
      )}

      {showEditModal && taskToEdit && (
        <CreateTaskModal
          task={taskToEdit}
          mode="edit"
          onClose={() => {
            setShowEditModal(false);
            setTaskToEdit(null);
            fetchTasks();
          }}
        />
      )}

      {taskToDelete && (
        <ConfirmDeleteModal
          taskTitle={taskToDelete.title}
          onClose={() => setTaskToDelete(null)}
          onConfirm={() => handleDelete(taskToDelete.id)}
        />
      )}
    </div>
  );
}

export default TasksPage;
