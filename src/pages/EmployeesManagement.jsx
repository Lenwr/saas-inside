import React, { useEffect, useState } from "react";
import { db } from "../firebase/config";
import {
  collection,
  query,
  where,
  getDocs,
  deleteDoc,
  doc,
  addDoc,
} from "firebase/firestore";
import { useAuth } from "../context/AuthContext";
import emailjs from "@emailjs/browser";
import { getToken, onMessage } from "firebase/messaging";





function EmployeesManagement() {
  const { userData, loading } = useAuth();

  const [employees, setEmployees] = useState([]);
  const [inviteEmail, setInviteEmail] = useState("");
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [fetchingEmployees, setFetchingEmployees] = useState(true);

  useEffect(() => {
    if (!userData?.tenantId || userData?.role !== "admin") return;

    

    const fetchEmployees = async () => {
      setFetchingEmployees(true);
      try {
        const q = query(
          collection(db, "users"),
          where("tenantId", "==", userData.tenantId)
        );
        const querySnapshot = await getDocs(q);
        const employeesList = [];
        querySnapshot.forEach((doc) => {
          employeesList.push({ id: doc.id, ...doc.data() });
        });
        setEmployees(employeesList);
      } catch (err) {
        console.error("Erreur fetch employés:", err);
        setError("Erreur lors du chargement des employés.");
      } finally {
        setFetchingEmployees(false);
      }
    };

    fetchEmployees();
  }, [userData]);

  // Nettoyer messages error/success après 4s
  useEffect(() => {
    if (error || success) {
      const timer = setTimeout(() => {
        setError("");
        setSuccess("");
      }, 4000);
      return () => clearTimeout(timer);
    }
  }, [error, success]);

  const validateEmail = (email) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);

  const handleInvite = async (e) => {
    e.preventDefault();
    setError("");
    setSuccess("");
  
    if (!inviteEmail) {
      setError("Veuillez saisir un email.");
      return;
    }
  
    if (!validateEmail(inviteEmail)) {
      setError("Adresse email invalide.");
      return;
    }
  
    try {
      // 🔹 Enregistrer dans Firestore
      await addDoc(collection(db, "invitations"), {
        email: inviteEmail.toLowerCase(),
        tenantId: userData.tenantId,
        role: "employe",
        invitedBy: userData.email,
        createdAt: new Date(),
      });
  
      // 🔹 Envoyer l'email via EmailJS
      await emailjs.send(
        "inside_2025",      // <- à remplacer
        "template_jtvuhye",     // <- à remplacer
        {
          to_email: inviteEmail,
          signup_link: `https://inside-akatsuki.vercel.app/signup?tenantId=${userData.tenantId}`, // <- personnalise
          invited_by: userData.email,
        },
        "dnBjox8ayfiBML1MH"         // <- à remplacer
      );
  
      setSuccess(`Invitation envoyée à ${inviteEmail}`);
      setInviteEmail("");
    } catch (err) {
      console.error(err);
      setError("Erreur lors de l’envoi de l’invitation.");
    }
  };
  const handleDelete = async (id, role) => {
    if (id === userData.id) {
      setError("Vous ne pouvez pas vous supprimer vous-même.");
      return;
    }
    if (role === "admin") {
      setError("Suppression d’un administrateur non autorisée.");
      return;
    }
    if (!window.confirm("Voulez-vous vraiment supprimer cet employé ?")) return;

    try {
      await deleteDoc(doc(db, "users", id));
      setEmployees((prev) => prev.filter((emp) => emp.id !== id));
      setSuccess("Employé supprimé avec succès.");
    } catch (err) {
      console.error(err);
      setError("Erreur lors de la suppression.");
    }
  };

  if (loading || fetchingEmployees) return <p>Chargement...</p>;

  if (userData?.role !== "admin")
    return (
      <p className="text-red-600 font-semibold">
        Accès refusé. Vous n'avez pas les droits pour accéder à cette page.
      </p>
    );

  return (
    <div className="p-6 max-w-4xl mx-auto">
      <div className="flex flex-row justify-between items-center">
      <h1 className="text-3xl font-bold mb-6">Gestion des employés</h1>
      </div>


      {/* Formulaire d'invitation */}
      <form onSubmit={handleInvite} className="mb-6 max-w-sm">
        <label className="block mb-2 font-medium" htmlFor="inviteEmail">
          Inviter un employé par email
        </label>
        <input
          type="email"
          id="inviteEmail"
          value={inviteEmail}
          onChange={(e) => setInviteEmail(e.target.value)}
          placeholder="exemple@entreprise.com"
          className="w-full p-2 border border-gray-300 rounded mb-2"
          required
        />
        <button
          type="submit"
          className="bg-indigo-600 text-white py-2 px-4 rounded hover:bg-indigo-700 transition"
        >
          Envoyer l'invitation
        </button>
      </form>

      {error && <p className="text-red-600 mb-4">{error}</p>}
      {success && <p className="text-green-600 mb-4">{success}</p>}

      {/* Liste des employés */}
      {employees.length === 0 ? (
        <p>Aucun employé trouvé.</p>
      ) : (
        <table className="w-full border-collapse border border-gray-300">
          <thead>
            <tr className="bg-indigo-100">
              <th className="p-3 border border-gray-300 text-left">Email</th>
              <th className="p-3 border border-gray-300 text-left">Rôle</th>
              <th className="p-3 border border-gray-300 text-left">Actions</th>
            </tr>
          </thead>
          <tbody>
            {employees.map((emp) => (
              <tr key={emp.id} className="hover:bg-indigo-50">
                <td className="p-3 border border-gray-300">{emp.email}</td>
                <td className="p-3 border border-gray-300 capitalize">{emp.role}</td>
                <td className="p-3 border border-gray-300">
                  {emp.id !== userData.id && emp.role !== "admin" && (
                    <button
                      onClick={() => handleDelete(emp.id, emp.role)}
                      className="text-red-600 hover:text-red-800 transition"
                    >
                      Supprimer
                    </button>
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      )}
    </div>
  );
}

export default EmployeesManagement;
