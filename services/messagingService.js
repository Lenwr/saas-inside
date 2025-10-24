import { doc, getDoc, setDoc, serverTimestamp } from "firebase/firestore";
import { db } from "../src/firebase/config";

export const getConversationId = (uid1, uid2) => [uid1, uid2].sort().join("_");

export const getOrCreateConversation = async (uid1, uid2) => {
  const conversationId = getConversationId(uid1, uid2);
  const convRef = doc(db, "conversations", conversationId);
  const snapshot = await getDoc(convRef);

  if (!snapshot.exists()) {
    await setDoc(convRef, {
      participants: [uid1, uid2],
      lastMessage: "",
      updatedAt: serverTimestamp(),
    });
  }

  return { id: conversationId };
};
