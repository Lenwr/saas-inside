import React, { useState } from "react";
import { createUserWithEmailAndPassword } from "firebase/auth";
import { useNavigate } from "react-router-dom";
import { auth, db } from "../firebase/config"; // ⬅️ storage retiré
import {
  addDoc,
  collection,
  setDoc,
  doc,
  serverTimestamp,
} from "firebase/firestore";

function AdminSignup() {
  const [companyName, setCompanyName] = useState("");
  const [prenom, setPrenom] = useState("");
  const [nom, setNom] = useState("");
  const [telephone, setTelephone] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);

  const navigate = useNavigate();

  const toggleShowPassword = () => setShowPassword((prev) => !prev);

  const isValidPhone = (phone) => /^(\+?\d{10,15}|0\d{9})$/.test(phone);

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (password !== confirmPassword) {
      setError("Les mots de passe ne correspondent pas");
      return;
    }

    if (!prenom || !nom || !telephone || !companyName || !email) {
      setError("Tous les champs sont requis");
      return;
    }

    if (!isValidPhone(telephone)) {
      setError("Numéro de téléphone invalide");
      return;
    }

    setError("");
    setLoading(true);

    try {
      // 1. Créer utilisateur
      const userCredential = await createUserWithEmailAndPassword(
        auth,
        email,
        password
      );
      const user = userCredential.user;

      // 2. Créer tenant (sans logo)
      const tenantRef = await addDoc(collection(db, "tenants"), {
        name: companyName,
        ownerId: user.uid,
        createdAt: serverTimestamp(),
      });
      const tenantId = tenantRef.id;

      // 3. Créer document utilisateur
      await setDoc(doc(db, "users", user.uid), {
        email: user.email,
        tenantId,
        role: "admin",
        nom,
        prenom,
        telephone,
        createdAt: serverTimestamp(),
      });

      navigate("/dashboard");
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gray-50 flex flex-col justify-center py-12 sm:px-6 lg:px-8">
      <div className="sm:mx-auto sm:w-full sm:max-w-md">
        <h2 className="text-center text-3xl font-extrabold text-gray-900">
          Créer un compte entreprise
        </h2>
      </div>

      <div className="mt-8 sm:mx-auto sm:w-full sm:max-w-md">
        <div className="bg-white py-8 px-6 shadow rounded-lg sm:px-10">
          <form className="space-y-5" onSubmit={handleSubmit}>
            {error && <div className="text-red-600 text-sm mb-2">{error}</div>}

            <input
              type="text"
              placeholder="Nom de l'entreprise"
              value={companyName}
              onChange={(e) => setCompanyName(e.target.value)}
              required
              className="w-full border px-3 py-2 rounded"
            />

            <input
              type="text"
              placeholder="Prénom"
              value={prenom}
              onChange={(e) => setPrenom(e.target.value)}
              required
              className="w-full border px-3 py-2 rounded"
            />

            <input
              type="text"
              placeholder="Nom"
              value={nom}
              onChange={(e) => setNom(e.target.value)}
              required
              className="w-full border px-3 py-2 rounded"
            />

            <input
              type="tel"
              placeholder="Téléphone"
              value={telephone}
              onChange={(e) => setTelephone(e.target.value)}
              required
              className="w-full border px-3 py-2 rounded"
            />

            <input
              type="email"
              placeholder="Adresse email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
              className="w-full border px-3 py-2 rounded"
            />

            <div className="relative">
              <input
                type={showPassword ? "text" : "password"}
                placeholder="Mot de passe"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
                className="w-full border px-3 py-2 rounded"
              />
              <button
                type="button"
                onClick={toggleShowPassword}
                className="absolute right-3 top-2 text-sm text-indigo-600"
              >
                {showPassword ? "Cacher" : "Voir"}
              </button>
            </div>

            <div className="relative">
              <input
                type={showPassword ? "text" : "password"}
                placeholder="Confirmer le mot de passe"
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                required
                className="w-full border px-3 py-2 rounded"
              />
            </div>

            {/* Champ logo retiré */}

            <button
              type="submit"
              disabled={loading}
              className="w-full bg-indigo-600 text-white px-4 py-2 rounded hover:bg-indigo-700"
            >
              {loading ? "Création en cours..." : "Créer mon compte"}
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}

export default AdminSignup;
