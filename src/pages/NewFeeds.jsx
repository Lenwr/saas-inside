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
import { auth, db } from "../firebase/config";
import NewsPost from "./NewPost";
import NewPostForm from "./NewPostForm";

const NewsFeed = () => {
  const [posts, setPosts] = useState([]);
  const [userDoc, setUserDoc] = useState(null);
  const [loading, setLoading] = useState(true);

  // 🔍 Charger l'utilisateur Firestore
  useEffect(() => {
    const fetchUserDoc = async () => {
      const currentUser = auth.currentUser;
      if (!currentUser) return;

      const docRef = doc(db, "users", currentUser.uid);
      const docSnap = await getDoc(docRef);

      if (docSnap.exists()) {
        setUserDoc({ id: docSnap.id, ...docSnap.data() });
      }

      setLoading(false);
    };

    fetchUserDoc();
  }, []);

  // 🔄 Écouter les publications
  useEffect(() => {
    if (!userDoc?.tenantId) return;

    const q = query(
      collection(db, "news"),
      where("tenantId", "==", userDoc.tenantId),
      orderBy("createdAt", "desc")
    );

    const unsubscribe = onSnapshot(q, (snapshot) => {
      setPosts(snapshot.docs.map((doc) => ({ id: doc.id, ...doc.data() })));
    });

    return () => unsubscribe();
  }, [userDoc]);

  if (loading) return <p className="text-center text-gray-500">Chargement...</p>;
  if (!userDoc) return <p className="text-center text-red-500">Utilisateur non connecté</p>;

  return (
    <div className="max-w-2xl px-4 pb-10 mx-auto">
    <h2 className="text-3xl font-bold my-4  text-center text-gray-800">
    </h2>
  
    {/* 📝 Formulaire de publication */}
    <div className=" mb-2">
      <NewPostForm user={userDoc} />
    </div>
  
    {/* 📬 Affichage conditionnel */}
    {posts.length === 0 ? (
      <div className="text-center text-gray-400 text-sm">
        📭 Aucun post pour le moment.
      </div>
    ) : (
      <div className="space-y-2">
        {posts.map((post) => (
          <div
            key={post.id}
            className=""
          >
            <NewsPost post={post} currentUser={userDoc} />
          </div>
        ))}
      </div>
    )}
  </div>
  
  );
};

export default NewsFeed;
