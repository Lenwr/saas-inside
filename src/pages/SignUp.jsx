import React, { useState, useEffect } from "react";
import { auth, db } from "../firebase/config";
import { createUserWithEmailAndPassword } from "firebase/auth";
import { collection, setDoc, doc } from "firebase/firestore";
import { useNavigate, useSearchParams } from "react-router-dom";

function Signup() {
  const [searchParams] = useSearchParams();
  const [tenantId, setTenantId] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [prenom, setPrenom] = useState("");
  const [nom, setNom] = useState("");
  const [telephone, setTelephone] = useState("");
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const navigate = useNavigate();

  useEffect(() => {
    const idFromUrl = searchParams.get("tenantId");
    if (!idFromUrl) {
      setError("Lien d'invitation invalide.");
      return;
    }
    setTenantId(idFromUrl);
  }, [searchParams]);

  const handleSignup = async (e) => {
    e.preventDefault();
    setError("");
    setSuccess("");

    if (!email || !password || !prenom || !nom || !telephone) {
      setError("Tous les champs sont requis.");
      return;
    }

    try {
      const userCredential = await createUserWithEmailAndPassword(auth, email, password);
      const user = userCredential.user;

      // Enregistrer l'utilisateur dans Firestore
      await setDoc(doc(db, "users", user.uid), {
        email: email.toLowerCase(),
        tenantId,
        role: "employe",
        nom,
        prenom,
        telephone,
        createdAt: new Date(),
      });

      setSuccess("Compte créé avec succès !");
      navigate("/dashboard");
    } catch (err) {
      console.error(err);
      setError("Erreur lors de l'inscription.");
    }
  };

  return (
    <div className="max-w-md mx-auto mt-12 p-6 bg-white rounded shadow">
      <h1 className="text-2xl font-bold mb-4">Créer un compte employé</h1>
      {error && <p className="text-red-600 mb-2">{error}</p>}
      {success && <p className="text-green-600 mb-2">{success}</p>}
      <form onSubmit={handleSignup}>
        <div className="mb-4">
          <label className="block font-medium">Prénom</label>
          <input
            type="text"
            className="w-full border p-2 rounded"
            value={prenom}
            onChange={(e) => setPrenom(e.target.value)}
            required
          />
        </div>
        <div className="mb-4">
          <label className="block font-medium">Nom</label>
          <input
            type="text"
            className="w-full border p-2 rounded"
            value={nom}
            onChange={(e) => setNom(e.target.value)}
            required
          />
        </div>
        <div className="mb-4">
          <label className="block font-medium">Téléphone</label>
          <input
            type="tel"
            className="w-full border p-2 rounded"
            value={telephone}
            onChange={(e) => setTelephone(e.target.value)}
            required
          />
        </div>
        <div className="mb-4">
          <label className="block font-medium">Email</label>
          <input
            type="email"
            className="w-full border p-2 rounded"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            required
          />
        </div>
        <div className="mb-4">
          <label className="block font-medium">Mot de passe</label>
          <input
            type="password"
            className="w-full border p-2 rounded"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            required
          />
        </div>
        <div className="mb-4">
          <label className="block font-medium">Entreprise (ID)</label>
          <input
            type="text"
            className="w-full border p-2 rounded bg-gray-100 cursor-not-allowed"
            value={tenantId}
            readOnly
          />
        </div>
        <button
          type="submit"
          className="bg-indigo-600 text-white px-4 py-2 rounded hover:bg-indigo-700"
        >
          S'inscrire
        </button>
      </form>
    </div>
  );
}

export default Signup;
