import React from "react";

export default function ConfirmDeleteModal({ onClose, onConfirm, taskTitle }) {
  return (
    <div className="fixed inset-0 bg-black bg-opacity-30 flex items-center justify-center z-50">
      <div className="bg-white rounded-lg shadow-lg p-6 w-full max-w-md animate-fade-in">
        <h2 className="text-lg font-semibold text-gray-800 mb-4">
          Supprimer la tâche ?
        </h2>
        <p className="text-sm text-gray-600 mb-6">
          Êtes-vous sûr de vouloir supprimer la tâche <span className="font-medium">"{taskTitle}"</span> ? Cette action est irréversible.
        </p>
        <div className="flex justify-end space-x-3">
          <button
            onClick={onClose}
            className="px-4 py-2 rounded bg-gray-200 hover:bg-gray-300 text-gray-700 text-sm"
          >
            Annuler
          </button>
          <button
            onClick={onConfirm}
            className="px-4 py-2 rounded bg-red-600 hover:bg-red-700 text-white text-sm"
          >
            Supprimer
          </button>
        </div>
      </div>
    </div>
  );
}
