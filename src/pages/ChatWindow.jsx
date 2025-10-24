import React, { useEffect, useState, useRef } from "react";
import {
  collection,
  addDoc,
  serverTimestamp,
  onSnapshot,
  query,
  orderBy,
  doc,
  setDoc,
  getDoc,
} from "firebase/firestore";
import { db } from "../firebase/config";

// 🔁 Fonction pour générer un ID unique entre 2 utilisateurs
const getConversationId = (uid1, uid2) =>
  [uid1, uid2].sort().join("_");

const ChatWindow = ({ currentUser, otherUser }) => {
  const [messages, setMessages] = useState([]);
  const [newMsg, setNewMsg] = useState("");
  const bottomRef = useRef(null);
  const conversationId = getConversationId(currentUser.uid, otherUser.uid);

  // 🔧 Crée la conversation si elle n’existe pas encore
  useEffect(() => {
    const ensureConversationExists = async () => {
      const convRef = doc(db, "conversations", conversationId);
      const snapshot = await getDoc(convRef);

      if (!snapshot.exists()) {
        await setDoc(convRef, {
          participants: [currentUser.uid, otherUser.uid],
          lastMessage: "",
          updatedAt: serverTimestamp(),
        });
      }
    };

    ensureConversationExists();
  }, [conversationId, currentUser.uid, otherUser.uid]);

  // 🔄 Écoute des messages
  useEffect(() => {
    const q = query(
      collection(db, "conversations", conversationId, "messages"),
      orderBy("createdAt", "asc")
    );

    const unsubscribe = onSnapshot(q, (snapshot) => {
      setMessages(snapshot.docs.map((doc) => ({ id: doc.id, ...doc.data() })));
      setTimeout(() => {
        bottomRef.current?.scrollIntoView({ behavior: "smooth" });
      }, 100);
    });

    return () => unsubscribe();
  }, [conversationId]);

  // 🚀 Envoi de message
  const sendMessage = async (e) => {
    e.preventDefault();
    if (!newMsg.trim()) return;

    const text = newMsg.trim();
    setNewMsg("");

    try {
      await addDoc(
        collection(db, "conversations", conversationId, "messages"),
        {
          senderId: currentUser.uid,
          text,
          createdAt: serverTimestamp(),
        }
      );

      await setDoc(
        doc(db, "conversations", conversationId),
        {
          participants: [currentUser.uid, otherUser.uid],
          lastMessage: text,
          updatedAt: serverTimestamp(),
        },
        { merge: true }
      );
    } catch (err) {
      console.error("Erreur lors de l'envoi du message :", err);
    }
  };

  return (
    <div className="flex flex-col h-[90vh] max-w-xl mx-auto border bg-white">
      {/* Header */}
      <div className="p-4 border-b font-semibold text-gray-800 flex items-center space-x-2">
        <img
          src={otherUser.photoURL || "/avatar-placeholder.png"}
          alt="avatar"
          className="w-8 h-8 rounded-full object-cover"
        />
        <span>💬 Discussion avec {otherUser.displayName}</span>
      </div>

      {/* Messages */}
      <div className="flex-1 overflow-y-auto p-4 space-y-3 bg-gray-50">
        {messages.map((msg) => {
          const isMe = msg.senderId === currentUser.uid;
          return (
            <div
              key={msg.id}
              className={`max-w-[75%] px-4 py-2 rounded-2xl text-sm break-words whitespace-pre-wrap ${
                isMe
                  ? "ml-auto bg-blue-600 text-white"
                  : "mr-auto bg-gray-200 text-gray-800"
              }`}
            >
              <p>{msg.text}</p>
              <p className="text-[10px] opacity-70 mt-1 text-right">
                {msg.createdAt?.toDate?.().toLocaleString("fr-FR", {
                  weekday: "short",
                  day: "2-digit",
                  month: "short",
                  year: "numeric",
                  hour: "2-digit",
                  minute: "2-digit",
                })}
              </p>
            </div>
          );
        })}
        <div ref={bottomRef} />
      </div>

      {/* Champ de saisie */}
      <form
        onSubmit={sendMessage}
        className="p-3 border-t flex items-center space-x-2"
      >
        <input
          type="text"
          value={newMsg}
          onChange={(e) => setNewMsg(e.target.value)}
          placeholder="Écrire un message..."
          className="flex-1 p-2 rounded-full border border-gray-300 focus:outline-none focus:ring-2 focus:ring-blue-500"
        />
        <button
          type="submit"
          disabled={!newMsg.trim()}
          className="bg-blue-600 text-white px-4 py-2 rounded-full hover:bg-blue-700 transition disabled:opacity-50"
        >
          Envoyer
        </button>
      </form>
    </div>
  );
};

export default ChatWindow;
