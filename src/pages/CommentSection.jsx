import React, { useEffect, useState } from "react";
import {
  addDoc,
  collection,
  onSnapshot,
  orderBy,
  query,
  serverTimestamp,
} from "firebase/firestore";
import { db } from "../firebase/config";

const CommentSection = ({ postId, user }) => {
  const [comments, setComments] = useState([]);
  const [newComment, setNewComment] = useState("");

  useEffect(() => {
    if (!postId) return;

    const q = query(
      collection(db, "news", postId, "comments"),
      orderBy("createdAt", "asc")
    );

    const unsubscribe = onSnapshot(q, (snapshot) => {
      setComments(snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() })));
    });

    return () => unsubscribe();
  }, [postId]);

  const handleCommentSubmit = async (e) => {
    e.preventDefault();
    if (!newComment.trim() || !user) return;

    await addDoc(collection(db, "news", postId, "comments"), {
      text: newComment,
      userId: user.id,             // user.id et non user.uid pour garder cohérence
      userName: user.prenom || user.nom,
      createdAt: serverTimestamp(),
    });

    setNewComment("");
  };

  return (
<div className="mt-4 space-y-3">
  {comments.map((c) => (
    <div key={c.id} className="flex items-start gap-3">
      <div className="w-8 h-8 bg-gray-200 rounded-full" />
      <div className="bg-gray-100 p-3 rounded-xl">
        <p className="text-sm font-medium text-gray-800">{c.userName}</p>
        <p className="text-sm text-gray-700">{c.text}</p>
      </div>
    </div>
  ))}

  <form onSubmit={handleCommentSubmit} className="flex items-center gap-2 mt-2">
    <div className="w-8 h-8 bg-gray-200 rounded-full" />
    <input
      type="text"
      placeholder="Écrire un commentaire..."
      value={newComment}
      onChange={(e) => setNewComment(e.target.value)}
      className="flex-1 rounded-full px-4 py-2 bg-gray-100 text-sm focus:outline-none"
    />
    <button
      type="submit"
      disabled={!user}
      className="text-blue-600 text-sm font-medium hover:underline"
    >
      Envoyer
    </button>
  </form>
</div>

  
  );
};

export default CommentSection;
