import { useState, useEffect, useRef } from "react";
import { 
  ShieldCheck, MessageCircle, Users, Send, ArrowLeft, Plus, X, Fingerprint, CheckCircle2, Clock3
} from "lucide-react";
import "./App.css";

export default function App() {
  const [activeTab, setActiveTab] = useState("chat"); 
  
  const [identity, setIdentity] = useState(() => {
    try { return JSON.parse(localStorage.getItem("zt_identity")) || null; } catch { return null; }
  });

  const [contacts, setContacts] = useState(() => {
    try { return JSON.parse(localStorage.getItem("zt_contacts")) || []; } catch { return []; }
  });

  const [selectedContact, setSelectedContact] = useState(null);
  const [messages, setMessages] = useState([]);
  const [input, setInput] = useState("");
  
  const [newContactId, setNewContactId] = useState("");
  const [newContactName, setNewContactName] = useState("");
  const [showAddModal, setShowAddModal] = useState(false);
  const [setupName, setSetupName] = useState("");

  const [autoDeleteTime, setAutoDeleteTime] = useState(30000); // Default 30s

  const messagesEndRef = useRef(null);
  const socketRef = useRef(null); 

  useEffect(() => {
    if (!identity) return;

    const ws = new WebSocket(`wss://zerotrace-backend.codeorbits.workers.dev/api/chat?userId=${identity.id}`);

    ws.onopen = () => console.log("✅ WebSocket Connected!");

    ws.onmessage = (event) => {
      const data = JSON.parse(event.data);
      console.log("📥 Message Received:", data);

      if (data.type === "private-message") {
        // Alert hata diya gaya hai. Ab seedha message UI mein aayega.
        const newMsg = { ...data, isSelf: false, timestamp: Date.now() };
        setMessages((prev) => [...prev, newMsg]);
        
        setTimeout(() => { 
          setMessages((prev) => prev.filter(m => m.timestamp !== newMsg.timestamp)); 
        }, autoDeleteTime);
      } 
      else if (data.type === "info") {
        alert(data.message); // Ye offline message ka alert hai (zaroori hai)
      }
    };

    ws.onerror = (error) => console.error("❌ WebSocket Error:", error);
    ws.onclose = () => console.log("🔌 WebSocket Disconnected");

    socketRef.current = ws;

    return () => {
      if (ws.readyState === 1) ws.close();
    };
  }, [identity, autoDeleteTime]);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  const handleCreateIdentity = (e) => {
    e.preventDefault();
    if(!setupName.trim()) return;
    const newId = `zt_${Math.random().toString(36).substring(2, 8)}`;
    const newIdentity = { id: newId, name: setupName.trim() };
    setIdentity(newIdentity);
    localStorage.setItem("zt_identity", JSON.stringify(newIdentity));
  };

  const handleAddContact = (e) => {
    e.preventDefault();
    if (!newContactId || newContactId === identity.id) return alert("Invalid ID");
    if (contacts.find(c => c.id === newContactId)) return alert("Contact already exists");
    
    const newContacts = [...contacts, { id: newContactId, name: newContactName || newContactId }];
    setContacts(newContacts);
    localStorage.setItem("zt_contacts", JSON.stringify(newContacts));
    setNewContactId("");
    setNewContactName("");
    setShowAddModal(false);
  };

  const sendMessage = () => {
    if (!input.trim() || !selectedContact) return;
    
    const msgId = crypto.randomUUID();
    const msgData = { 
      type: "private-message", 
      to: selectedContact.id, 
      text: input, 
      id: msgId, 
      time: new Date().toLocaleTimeString() 
    };

    if (socketRef.current && socketRef.current.readyState === 1) {
      socketRef.current.send(JSON.stringify(msgData));
      console.log("📤 Message Sent:", msgData);
      
      const newMsg = { ...msgData, from: identity.id, isSelf: true, timestamp: Date.now() };
      setMessages((prev) => [...prev, newMsg]);
      setInput("");
      
      setTimeout(() => { 
        setMessages((prev) => prev.filter(m => m.timestamp !== newMsg.timestamp)); 
      }, autoDeleteTime);
    } else {
      alert("Server se connect nahi ho paya.");
    }
  };

  const filteredMessages = messages.filter(msg => {
    if (!selectedContact) return false;
    return (msg.isSelf && msg.to === selectedContact.id) || 
           (!msg.isSelf && msg.from === selectedContact.id);
  });

  if (!identity) {
    return (
      <div className="setup-screen">
        <div className="setup-box">
          <Fingerprint size={48} className="teal-icon" style={{ margin: "0 auto 15px" }} />
          <h2>Welcome to ZeroTrace</h2>
          <p>Create your private identity to start.</p>
          <form onSubmit={handleCreateIdentity}>
            <input type="text" placeholder="Enter your display name" value={setupName} onChange={e => setSetupName(e.target.value)} required />
            <button type="submit" className="primary-btn">Create Identity</button>
          </form>
        </div>
      </div>
    );
  }

  return (
    <div className="app-container">
      <aside className="sidebar">
        <div className="brand"><ShieldCheck size={28} className="teal-icon" /><h2>ZeroTrace</h2></div>
        <nav className="nav-menu">
          <button className={`nav-btn ${activeTab === 'chat' ? 'active' : ''}`} onClick={() => setActiveTab('chat')}><MessageCircle size={18} /> Chat</button>
          <button className={`nav-btn ${activeTab === 'contacts' ? 'active' : ''}`} onClick={() => setActiveTab('contacts')}><Users size={18} /> Contacts</button>
        </nav>
        <div className="identity-box">
          <p>Your Identity</p>
          <h4 style={{color: 'white', marginBottom: '5px'}}>{identity.name}</h4>
          <span className="id-badge">{identity.id}</span>
        </div>
      </aside>

      <main className="main-area">
        {activeTab === 'contacts' && (
          <div className="contacts-view">
            <div className="header"><h2>Contacts</h2><button className="primary-btn" onClick={() => setShowAddModal(true)}><Plus size={16} /> Add Contact</button></div>
            <div className="contact-grid">
              {contacts.length === 0 && <p className="muted-text">No contacts yet. Add someone to chat.</p>}
              {contacts.map(c => (
                <div key={c.id} className="contact-card">
                  <div className="avatar">{c.name.charAt(0).toUpperCase()}</div>
                  <h4>{c.name}</h4>
                  <p>{c.id}</p>
                </div>
              ))}
            </div>
          </div>
        )}

        {activeTab === 'chat' && (
          <div className="chat-view">
            {!selectedContact ? (
              <div className="chat-sidebar">
                <div className="header"><h2>Recent Chats</h2></div>
                <div className="chat-list">
                  {contacts.length === 0 && <p className="muted-text" style={{padding: '20px'}}>Add a contact to start chatting.</p>}
                  {contacts.map(c => (
                    <button key={c.id} className="chat-list-item" onClick={() => setSelectedContact(c)}>
                      <div className="avatar small">{c.name.charAt(0).toUpperCase()}</div>
                      <div><h4>{c.name}</h4><p>{c.id}</p></div>
                    </button>
                  ))}
                </div>
              </div>
            ) : (
              <div className="chat-window">
                <div className="chat-header" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                    <button className="back-btn" onClick={() => setSelectedContact(null)}><ArrowLeft size={18}/></button>
                    <div>
                      <h3>{selectedContact.name}</h3>
                      <p>Auto-delete active</p>
                    </div>
                  </div>
                  
                  {/* ⏱️ TIMER SELECTOR */}
                  <div className="timer-selector">
                    <Clock3 size={14} className="teal-icon" />
                    <select value={autoDeleteTime} onChange={(e) => setAutoDeleteTime(Number(e.target.value))}>
                      <option value={10000}>10s</option>
                      <option value={30000}>30s</option>
                      <option value={60000}>1m</option>
                      <option value={300000}>5m</option>
                    </select>
                  </div>
                </div>

                <div className="messages-area">
                  {filteredMessages.map((msg, i) => (
                    <div key={i} className={`bubble ${msg.isSelf ? 'sent' : 'received'}`}>
                      <p>{msg.text}</p>
                    </div>
                  ))}
                  <div ref={messagesEndRef} />
                </div>
                <div className="input-area">
                  <input type="text" value={input} onChange={e => setInput(e.target.value)} onKeyPress={e => e.key === 'Enter' && sendMessage()} placeholder="Type a secure message..." />
                  <button onClick={sendMessage}><Send size={18} /></button>
                </div>
              </div>
            )}
          </div>
        )}
      </main>

      {showAddModal && (
        <div className="modal-overlay">
          <div className="modal">
            <button className="close-btn" onClick={() => setShowAddModal(false)}><X size={20}/></button>
            <h3>Add New Contact</h3>
            <form onSubmit={handleAddContact}>
              <input type="text" placeholder="Friend's ID (e.g. zt_abc123)" value={newContactId} onChange={e => setNewContactId(e.target.value)} required style={{ marginBottom: '10px' }} />
              <input type="text" placeholder="Friend's Name (optional)" value={newContactName} onChange={e => setNewContactName(e.target.value)} style={{ marginBottom: '15px' }} />
              <button type="submit" className="primary-btn" style={{width: '100%'}}><CheckCircle2 size={16} /> Save Contact</button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}