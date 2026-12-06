import React, { useState } from "react";
import { UserPlus } from "lucide-react";

function AddContactById({ onContactAdded }) {
  const [inputId, setInputId] = useState("");

  const handleAdd = () => {
    if (inputId.trim()) {
      onContactAdded(inputId.trim());
      setInputId("");
    }
  };

  return (
    <div className="add-by-id-container">
      <h4>Add Contact by ID</h4>
      <div className="id-input-group">
        <input
          type="text"
          placeholder="Enter friend's ID (e.g., zt_abc123)"
          value={inputId}
          onChange={(e) => setInputId(e.target.value)}
          onKeyPress={(e) => e.key === "Enter" && handleAdd()}
        />
        <button onClick={handleAdd}>
          <UserPlus size={16} /> Add
        </button>
      </div>
    </div>
  );
}

export default AddContactById;