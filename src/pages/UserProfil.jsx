// components/UserProfile.jsx
import React, { useEffect, useState } from "react";
import { auth, db } from "../firebase/config";
import {
  doc,
  getDoc,
  collection,
  query,
  where,
  orderBy,
  onSnapshot,
} from "firebase/firestore";
import { useNavigate } from "react-router-dom";
import { getOrCreateConversation } from "../../services/messagingService";
import EditProfileModal from "../pages/EditProfileModal"; // Assure-toi que le fichier existe
import UsersList from "./UsersList";

const UserProfile = () => {
  const [userDoc, setUserDoc] = useState(null);
  const [userPosts, setUserPosts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [editing, setEditing] = useState(false);

  const navigate = useNavigate();
  const currentUser = auth.currentUser;

  // 🔍 Charger infos utilisateur
  useEffect(() => {
    const fetchUser = async () => {
      if (!currentUser) return;

      const docRef = doc(db, "users", currentUser.uid);
      const docSnap = await getDoc(docRef);

      if (docSnap.exists()) {
        setUserDoc({ id: docSnap.id, ...docSnap.data() });
      }
      setLoading(false);
    };

    fetchUser();
  }, [currentUser]);

  // 📥 Récupère les publications de l'utilisateur
  useEffect(() => {
    if (!userDoc?.id) return;

    const q = query(
      collection(db, "news"),
      where("createdBy", "==", userDoc.id),
      orderBy("createdAt", "desc")
    );

    const unsubscribe = onSnapshot(q, (snapshot) => {
      setUserPosts(snapshot.docs.map((doc) => ({ id: doc.id, ...doc.data() })));
    });

    return () => unsubscribe();
  }, [userDoc]);

  // 💬 Lancer une conversation (avec soi-même désactivé)
  const startChat = async () => {
    if (!currentUser || !userDoc) return;

    try {
      const conversation = await getOrCreateConversation(
        currentUser.uid,
        userDoc.id
      );
      navigate(`/messaging/${conversation.id}`);
    } catch (error) {
      console.error("Erreur lors de la création de la conversation :", error);
    }
  };

  if (loading) {
    return (
      <p className="text-center text-gray-500 mt-6">Chargement du profil...</p>
    );
  }

  if (!userDoc) {
    return <p className="text-center text-red-500">Utilisateur introuvable.</p>;
  }

  return (
    <div className="max-w-xl mx-auto px-4 py-6">
      <div className="bg-white rounded-md shadow p-6 text-center">
        <img
          src={userDoc.photoURL || "/default-avatar.png"}
          alt="Avatar"
          className="w-24 h-24 rounded-full mx-auto mb-4 object-cover"
        />
        <h2 className="text-xl font-bold">{userDoc.name || "Utilisateur"}</h2>
        <p className="text-sm text-gray-500">{userDoc.email}</p>
        <p className="text-sm text-gray-400 mb-2">
          {userDoc.role} — {userDoc.tenantId}
        </p>

        <div className="flex justify-center gap-3 mt-4">
          <button
            onClick={() => setEditing(true)}
            className="px-4 py-2 bg-blue-600 text-white rounded hover:bg-blue-700 transition"
          >
            Modifier profil
          </button>
        </div>
      </div>
      {/* 💬 Liste des utilisateurs  
      <div className="my-2 rounded-md shadow-lg">
        <UsersList />
      </div>
      */}

      {/* 💬 Mes publications */}
      <div className="mt-8">
        <h3 className="text-lg font-semibold mb-4">📝 Mes publications</h3>
        {userPosts.length === 0 ? (
          <p className="text-gray-500 text-center">
            Aucune publication pour l’instant.
          </p>
        ) : (
          <div className="space-y-4">
            {userPosts.map((post) => (
              <div
                key={post.id}
                className="bg-white rounded-lg shadow p-4 border"
              >
                <p className="text-sm text-gray-700">{post.content}</p>
                {post.imageUrl && (
                  <img
                    src={post.imageUrl}
                    alt="Post"
                    className="mt-2 rounded-lg max-h-64 object-cover w-full"
                  />
                )}
                <p className="text-xs text-gray-400 mt-2">
                  Posté le{" "}
                  {post.createdAt?.toDate
                    ? post.createdAt.toDate().toLocaleString()
                    : "date inconnue"}
                </p>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* ✏️ Modal édition profil */}
      {editing && (
        <EditProfileModal
          userDoc={userDoc}
          onClose={() => setEditing(false)}
          onSave={() => window.location.reload()}
        />
      )}
    </div>
  );
};

export default UserProfile;
