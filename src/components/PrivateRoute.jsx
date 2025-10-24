// src/components/PrivateRoute.js
import React from "react";
import { Navigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

export default function PrivateRoute({ children }) {
  const { currentUser } = useAuth();

  if (!currentUser) {
    // Erreur de syntaxe inattendue : il semble que ce code JSX soit utilisé dans un contexte non supporté.
    // Si ce fichier est bien un composant React, cette ligne est correcte.
    // Sinon, il faut retourner une chaîne ou utiliser une redirection différemment.
    // Exemple alternatif en JS pur (hors React) :
    // window.location.replace("/login");
    // return null;

    // Mais si c'est bien un composant React, la ligne suivante est correcte :
    return <Navigate to="/login" replace />;
  }
  return children;
}
