import React, { useState, useEffect } from "react";
import { Users, QrCode, UserPlus, Copy, Github, Linkedin, Globe } from "lucide-react";
import { getContacts, saveContact } from "../contacts";
import QRShare from "../components/QRShare";
import QRScanner from "../components/QRScanner";
import AddContactById from "../components/AddContactById";

function Contacts({ identity }) {
  const [contacts, setContacts] = useState([]);
  const [showQR, setShowQR] = useState(false);
  const [showScanner, setShowScanner] = useState(false);
  const [showAddById, setShowAddById] = useState(false);

  useEffect(() => {
    setContacts(getContacts());
  }, []);

  const handleContactAdded = (contactId) => {
    if (!identity) {
      alert("Pehle apni identity banao!");
      return;
    }
    if (contactId === identity.id) {
      alert("Tum khud ko add nahi kar sakte!");
      return;
    }
    
    const newContact = { id: contactId, name: contactId, addedAt: Date.now() };
    const saved = saveContact(newContact);
    
    if (saved) {
      setContacts(getContacts());
      alert(`✅ Contact added: ${contactId}`);
    } else {
      alert("Contact already exists!");
    }
    
    setShowScanner(false);
    setShowAddById(false);
  };

  return (
    <div className="contacts-page">
      <div className="welcome-section">
        <div>
          <div className="eyebrow"><span /> YOUR CONNECTIONS</div>
          <h2>Contacts <span>({contacts.length})</span></h2>
          <p>Add people via QR code or their private ID.</p>
        </div>
      </div>

      <div className="contact-actions" style={{ display: 'flex', gap: '10px', marginBottom: '20px', flexWrap: 'wrap' }}>
        <button className="identity-button" onClick={() => setShowQR(!showQR)}>
          <QrCode size={17} /> Show My QR
        </button>
        <button className="identity-button" onClick={() => setShowScanner(!showScanner)}>
          <QrCode size={17} /> Scan QR
        </button>
        <button className="identity-button" onClick={() => setShowAddById(!showAddById)}>
          <UserPlus size={17} /> Add by ID
        </button>
      </div>

      {showQR && identity && <QRShare userId={identity.id} />}
      {showScanner && <QRScanner onContactAdded={handleContactAdded} />}
      {showAddById && <AddContactById onContactAdded={handleContactAdded} />}

      <div className="feature-grid" style={{ marginTop: "20px" }}>
        {contacts.length === 0 ? (
          <p className="empty-text" style={{ gridColumn: "1 / -1", textAlign: "center", color: "var(--muted)" }}>
            No contacts yet. Add someone to start chatting.
          </p>
        ) : (
          contacts.map((contact) => (
            <div key={contact.id} className="feature-card">
              <div className="feature-top">
                <div className="feature-icon"><Users size={21} /></div>
              </div>
              <span className="feature-label">CONTACT</span>
              <h4>{contact.name}</h4>
              <p style={{ fontSize: '10px', wordBreak: 'break-all' }}>{contact.id}</p>
              <button className="text-button" onClick={() => { navigator.clipboard.writeText(contact.id); alert("ID copied!"); }}>
                <Copy size={14} /> Copy ID
              </button>
            </div>
          ))
        )}
      </div>

      <div className="info-panel" style={{ marginTop: "20px" }}>
        <div className="panel-heading">
          <div className="panel-icon"><Globe size={19} /></div>
          <div>
            <h3>Connect with me</h3>
            <p>Find me on these platforms.</p>
          </div>
        </div>
        <div className="footer-links" style={{ padding: "10px 0", display: 'flex', gap: '20px' }}>
          <a href="https://github.com/m-aryan2006" target="_blank" rel="noreferrer"><Github size={15} /> GitHub</a>
          <a href="https://www.linkedin.com/in/aryankumarmourya" target="_blank" rel="noreferrer"><Linkedin size={15} /> LinkedIn</a>
          <a href="https://portfolio-m-aryan.vercel.app" target="_blank" rel="noreferrer"><Globe size={15} /> Portfolio</a>
        </div>
      </div>
    </div>
  );
}

export default Contacts;