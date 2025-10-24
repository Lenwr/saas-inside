import React, { useState } from "react";
import { doc, updateDoc } from "firebase/firestore";
import { ref, uploadBytes, getDownloadURL } from "firebase/storage";
import { db, storage } from "../firebase/config";

const EditProfileModal = ({ userDoc, onClose, onSave }) => {
  const [name, setName] = useState(userDoc.name || "");
  const [photo, setPhoto] = useState(null);
  const [loading, setLoading] = useState(false);

  const handleSave = async () => {
    setLoading(true);
    try {
      let photoURL = userDoc.photoURL;

      if (photo) {
        const storageRef = ref(storage, `avatars/${userDoc.id}`);
        await uploadBytes(storageRef, photo);
        photoURL = await getDownloadURL(storageRef);
      }

      const userRef = doc(db, "users", userDoc.id);
      await updateDoc(userRef, {
        name,
        photoURL,
      });

      onSave(); // 🔁 Rafraîchir le profil
      onClose();
    } catch (error) {
      console.error("Erreur lors de la mise à jour :", error);
      alert("Erreur lors de la mise à jour du profil.");
    }
    setLoading(false);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black bg-opacity-50">
      <div className="bg-white p-6 rounded-lg shadow-lg w-full max-w-md relative">
        <h2 className="text-lg font-semibold mb-4">✏️ Modifier le profil</h2>
        
        <label className="block mb-2 text-sm font-medium">Nom</label>
        <input
          type="text"
          className="w-full px-3 py-2 border rounded mb-4"
          value={name}
          onChange={(e) => setName(e.target.value)}
        />

        <label className="block mb-2 text-sm font-medium">Photo de profil</label>
        <input
          type="file"
          accept="image/*"
          className="mb-4"
          onChange={(e) => setPhoto(e.target.files[0])}
        />

        <div className="flex justify-end space-x-2">
          <button
            onClick={onClose}
            className="px-4 py-2 bg-gray-300 text-gray-700 rounded"
          >
            Annuler
          </button>
          <button
            onClick={handleSave}
            disabled={loading}
            className="px-4 py-2 bg-blue-600 text-white rounded hover:bg-blue-700"
          >
            {loading ? "Enregistrement..." : "Enregistrer"}
          </button>
        </div>
      </div>
    </div>
  );
};

export default EditProfileModal;
