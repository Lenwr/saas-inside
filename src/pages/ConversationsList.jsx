import React, { useEffect, useState } from "react";
import {
  collection,
  query,
  where,
  orderBy,
  onSnapshot,
  doc,
  getDoc,
} from "firebase/firestore";
import { db } from "../firebase/config";

const ConversationsList = ({ currentUser, onSelectConversation }) => {
  const [conversations, setConversations] = useState([]);

  useEffect(() => {
    if (!currentUser?.uid) return;

    const q = query(
      collection(db, "conversations"),
      where("participants", "array-contains", currentUser.uid),
      orderBy("updatedAt", "desc")
    );

    const unsubscribe = onSnapshot(q, async (snapshot) => {
      const data = await Promise.all(
        snapshot.docs.map(async (docSnap) => {
          const data = docSnap.data();
          const otherUserId = data.participants.find(
            (id) => id !== currentUser.uid
          );

          let otherUserData = { displayName: "Utilisateur inconnu" };
          try {
            const userDoc = await getDoc(doc(db, "users", otherUserId));
            if (userDoc.exists()) {
              otherUserData = userDoc.data();
            }
          } catch (err) {
            console.warn("Erreur de chargement utilisateur :", err);
          }

          return {
            id: docSnap.id,
            ...data,
            otherUserId,
            otherUserName: otherUserData.prenom,
            otherUserPhoto: otherUserData.photoURL,
          };
        })
      );

      setConversations(data);
    });

    return () => unsubscribe();
  }, [currentUser]);

  return (
    <div className="p-4">
      <h3 className="text-lg font-semibold mb-4">💬 Vos conversations</h3>
      {conversations.length === 0 ? (
        <p className="text-gray-500 text-center">Aucune conversation.</p>
      ) : (
        <ul className="divide-y divide-gray-200">
          {conversations.map((conv) => (
            <li
              key={conv.id}
              onClick={() =>
                onSelectConversation({
                  uid: conv.otherUserId,
                  displayName: conv.otherUserName,
                  photoURL: conv.otherUserPhoto,
                })
              }
              className="cursor-pointer p-3 hover:bg-gray-100 rounded transition  flex flex-row items-center justify-around"
            >
              <img
                src={conv.otherUserPhoto || "https://static.thenounproject.com/png/ninja-icon-7637894-512.png"}
                alt="avatar"
                className="w-6 h-6 rounded-full mr-4 object-cover"
              />
              <div className="flex-1 flex-row ">
                <p className="font-medium text-xs truncate">{conv.otherUserName}</p>
                <p className="text-xs text-gray-600 w-[8em] truncate">
                  {conv.lastMessage || "Aucun message"}
                </p>
              </div>
              <p className="text-xs text-gray-400 whitespace-nowrap">
                {conv.updatedAt?.toDate?.().toLocaleDateString("fr-FR") || ""}
              </p>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
};

export default ConversationsList;
