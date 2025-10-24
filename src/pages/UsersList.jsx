import React, { useEffect, useState } from "react";
import { collection, getDocs } from "firebase/firestore";
import { auth, db } from "../firebase/config";

const UsersList = ({ onSelectUser }) => {
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const currentUser = auth.currentUser;

  useEffect(() => {
    const fetchUsers = async () => {
      setLoading(true);
      const usersSnapshot = await getDocs(collection(db, "users"));
      const data = usersSnapshot.docs
        .map((doc) => ({ uid: doc.id, ...doc.data() }))
        .filter((user) => user.uid !== currentUser?.uid);

      setUsers(data);
      setLoading(false);
    };

    fetchUsers();
  }, [currentUser]);

  return (
    <div className="p-4 border-b bg-white">
      <h3 className="text-lg font-semibold mb-3 text-gray-800">
        ➕ Nouvelle conversation
      </h3>

      {loading ? (
        <div className="text-sm text-gray-500">Chargement...</div>
      ) : users.length === 0 ? (
        <div className="text-sm text-gray-500">
          Aucun autre utilisateur disponible.
        </div>
      ) : (
        <ul className="space-y-2">
          {users.map((user) => (
            <li
              key={user.uid}
              onClick={() => onSelectUser(user)}
              className="cursor-pointer hover:bg-gray-50 px-3 py-2 rounded-lg flex items-center space-x-3 transition-all duration-150 group"
            >
              <img
                src={user.photoURL || "/avatar-placeholder.png"}
                alt="avatar"
                className="w-10 h-10 rounded-full object-cover border border-gray-300"
              />
              <div className="flex-1 min-w-0">
                <p className="font-medium text-gray-800 truncate group-hover:text-blue-600">
                  {user.nom || user.displayName || "Utilisateur"}
                </p>
                <p className="text-xs text-gray-500 truncate">
                  {user.email || "Aucun email"}
                </p>
              </div>
              <span className="text-sm text-blue-500 font-medium hidden group-hover:inline-block transition">
                Message →
              </span>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
};

export default UsersList;
