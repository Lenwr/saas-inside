import React from "react";
import { useNavigate } from "react-router-dom";
import { ArrowLeft } from "lucide-react"; // optionnel : icône

function BackButton({ label = "Retour" }) {
  const navigate = useNavigate();

  return (
    <button
      onClick={() => navigate(-1)}
      className="btn bg-indigo-600 inline-flex p-2 items-center shadow-lg rounded text-white hover:text-indigo-800 font-medium transition-colors"
    >
      <ArrowLeft className="w-4 h-4 mr-1" />
      {label}
    </button>
  );
}

export default BackButton;
