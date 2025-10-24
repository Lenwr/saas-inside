import React, { useState, useEffect } from "react";
import CommentSection from "./CommentSection";
import { collection, onSnapshot } from "firebase/firestore";
import { db } from "../firebase/config";

const NewsPost = ({ post, currentUser }) => {
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [commentCount, setCommentCount] = useState(0);

  useEffect(() => {
    const unsubscribe = onSnapshot(
      collection(db, "news", post.id, "comments"),
      (snapshot) => setCommentCount(snapshot.size)
    );

    return () => unsubscribe();
  }, [post.id]);

  return (
    <>
      <div className="bg-white p-4 rounded-md shadow hover:shadow-md transition">
        {/* Auteur + date */}
        <div className="flex items-center justify-between mb-2">
          <p className="text-sm text-gray-600">
            <span className="font-semibold text-gray-800">{post.authorName}</span>
            {" • "}
            {new Date(post.createdAt?.toDate?.() || post.createdAt).toLocaleString()}
          </p>
        </div>

        {/* Texte */}
        <p className="text-gray-800 whitespace-pre-line mb-3">{post.text}</p>

        {/* Image */}
        {post.imageUrl && (
          <div className="mb-3">
            <img
              src={post.imageUrl}
              alt="Post"
              className="w-full max-h-96 object-cover rounded-lg border"
            />
          </div>
        )}

        {/* Bouton Commentaires */}
        <div className="text-sm text-gray-600 mt-2 flex justify-end">
          <button
            onClick={() => setIsModalOpen(true)}
            className="text-blue-600 hover:underline font-medium"
          >
            💬 {commentCount} commentaire{commentCount > 1 ? "s" : ""}
          </button>
        </div>
      </div>

      {/* 🔲 Modal commentaire */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 bg-black bg-opacity-40 flex items-center justify-center">
          <div className="bg-white w-full max-w-2xl mx-4 rounded-xl shadow-xl relative p-6 max-h-[90vh] overflow-y-auto">
            {/* Fermer le modal */}
            <button
              onClick={() => setIsModalOpen(false)}
              className="absolute top-3 right-3 text-gray-500 hover:text-gray-700"
            >
              ✖
            </button>

            {/* Post complet */}
            <div className="mb-4">
              <p className="text-sm text-gray-600 mb-1">
                <span className="font-semibold text-gray-800">{post.authorName}</span>
                {" • "}
                {new Date(post.createdAt?.toDate?.() || post.createdAt).toLocaleString()}
              </p>
              <p className="text-gray-800 whitespace-pre-line mb-3">{post.text}</p>
              {post.imageUrl && (
                <img
                  src={post.imageUrl}
                  alt="Post"
                  className="w-full rounded-md border"
                />
              )}
            </div>

            {/* Commentaires */}
            <CommentSection postId={post.id} user={currentUser} />
          </div>
        </div>
      )}
    </>
  );
};

export default NewsPost;
