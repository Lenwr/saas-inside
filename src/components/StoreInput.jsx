import { useState } from "react";

function StoresInput({ stores, setStores }) {
  const [input, setInput] = useState("");

  const addStore = () => {
    const trimmed = input.trim();
    if (trimmed && !stores.includes(trimmed)) {
      setStores([...stores, trimmed]);
      setInput("");
    }
  };

  const removeStore = (storeToRemove) => {
    setStores(stores.filter((s) => s !== storeToRemove));
  };

  return (
    <div>
      <div className="flex mb-2">
        <input
          type="text"
          placeholder="Ajouter un magasin"
          value={input}
          onChange={(e) => setInput(e.target.value)}
          className="flex-grow p-2 border rounded"
          onKeyDown={(e) => {
            if (e.key === "Enter") {
              e.preventDefault();
              addStore();
            }
          }}
        />
        <button
          type="button"
          onClick={addStore}
          className="ml-2 bg-blue-600 text-white px-4 rounded"
        >
          Ajouter
        </button>
      </div>
      <div className="flex flex-wrap gap-2">
        {stores.map((store) => (
          <span
            key={store}
            className="inline-flex items-center bg-gray-200 px-3 py-1 rounded-full text-sm"
          >
            {store}
            <button
              type="button"
              onClick={() => removeStore(store)}
              className="ml-2 text-red-600 font-bold"
            >
              ×
            </button>
          </span>
        ))}
      </div>
    </div>
  );
}

export default StoresInput