// components/NewPostForm.js
import React, { useState } from "react";
import { addDoc, collection, serverTimestamp } from "firebase/firestore";
import { db, storage } from "../firebase/config";
import { ref, uploadBytes, getDownloadURL } from "firebase/storage";

const NewPostForm = ({ user }) => {
  const [text, setText] = useState("");
  const [imageFile, setImageFile] = useState(null);
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!text && !imageFile) return;

    setLoading(true);
    let imageUrl = "";

    if (imageFile) {
      const imageRef = ref(storage, `newsImages/${Date.now()}_${imageFile.name}`);
      await uploadBytes(imageRef, imageFile);
      imageUrl = await getDownloadURL(imageRef);
    }

    await addDoc(collection(db, "news"), {
      authorId: user.id,           // ici user.id (car userDoc a id)
      authorName: user.prenom || user.nom, // adapte selon ton schéma userDoc
      tenantId: user.tenantId,
      text,
      imageUrl,
      createdAt: serverTimestamp(),
    });

    setText("");
    setImageFile(null);
    setLoading(false);
  };

  return (
    <form onSubmit={handleSubmit} className="bg-white rounded-md shadow-md p-4 space-y-4 ">
    {/* Zone texte */}
    <textarea
      placeholder="Quoi de neuf ?"
      value={text}
      onChange={(e) => setText(e.target.value)}
      rows={3}
      className="w-full text-gray-800 placeholder-gray-500 p-3 rounded-lg border border-gray-200 bg-gray-50 focus:outline-none focus:ring-2 focus:ring-blue-500 resize-none"
    />
  
    {/* Aperçu image si sélectionnée */}
    {imageFile && (
      <div className="relative group">
        <img
          src={URL.createObjectURL(imageFile)}
          alt="preview"
          className="rounded-lg border border-gray-300 max-h-64 object-cover w-full"
        />
        <button
          type="button"
          onClick={() => setImageFile(null)}
          className="absolute top-2 right-2 bg-white bg-opacity-80 hover:bg-opacity-100 text-gray-700 rounded-full p-1 shadow-md"
          title="Supprimer l'image"
        >
          ✖
        </button>
      </div>
    )}
  
    {/* Input fichier stylisé */}
    <div className="flex items-center justify-between">
      <label className="flex items-center space-x-2 text-blue-600 cursor-pointer hover:underline text-sm">
        <input
          type="file"
          accept="image/*"
          onChange={(e) => setImageFile(e.target.files[0])}
          className="hidden"
        />
        📎 Ajouter une image
      </label>
  
      <button
        type="submit"
        disabled={loading || (!text && !imageFile)}
        className="bg-blue-600 text-white px-5 py-2 rounded-full font-medium hover:bg-blue-700 transition disabled:opacity-50 disabled:cursor-not-allowed text-sm"
      >
        {loading ? "Publication..." : "Publier"}
      </button>
    </div>
  </form>
  
  
  );
};

export default NewPostForm;
