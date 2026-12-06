import React, { useState } from "react";
import { Fingerprint, Check } from "lucide-react";
import { generateIdentity, saveIdentity } from "../identity";

function IdentitySetup({ onBack, existingIdentity, onCreated }) {
  const [name, setName] = useState(existingIdentity?.name || "");
  const [created, setCreated] = useState(false);

  const handleCreate = () => {
    if (!name.trim()) return;
    const identity = existingIdentity || generateIdentity();
    identity.name = name.trim();
    saveIdentity(identity);
    onCreated(identity);
    setCreated(true);
    setTimeout(() => onBack(), 1500);
  };

  return (
    <div className="placeholder-panel">
      <div className="large-icon">
        <Fingerprint size={30} />
      </div>
      <h2>Set up your identity</h2>
      <p>Create a private identity to start using ZeroTrace.</p>
      
      {created ? (
        <div className="identity-success" style={{ color: '#45d9c1', marginTop: '20px', display: 'flex', alignItems: 'center', gap: '8px', fontWeight: 'bold' }}>
          <Check size={20} /> Identity created successfully!
        </div>
      ) : (
        <div className="identity-form" style={{ marginTop: '20px', display: 'flex', flexDirection: 'column', gap: '10px', alignItems: 'center' }}>
          <input 
            type="text" 
            placeholder="Enter your display name" 
            value={name} 
            onChange={(e) => setName(e.target.value)} 
            onKeyPress={(e) => e.key === "Enter" && handleCreate()} 
            style={{ padding: '12px', borderRadius: '8px', border: '1px solid var(--border)', background: 'var(--bg)', color: 'white', width: '100%', maxWidth: '300px', outline: 'none' }} 
          />
          <button className="primary-button" onClick={handleCreate}>
            Create Identity
          </button>
        </div>
      )}
    </div>
  );
}

export default IdentitySetup;