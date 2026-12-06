import React, { useState, useEffect, useRef } from "react";
import { Send, LockKeyhole, Clock3, ArrowLeft, UserPlus } from "lucide-react";
import useWebSocket from "partysocket/react";
import { saveMessage, getMessages, cleanExpiredMessages } from "../db";

function Chat({ identity, contacts }) {
  const [selectedUser, setSelectedUser] = useState(null);
  const [messages, setMessages] = useState([]);
  const [input, setInput] = useState("");
  const messagesEndRef = useRef(null);

  const myId = identity?.id || "guest_123"; 
  
  // Backend URL (Yahan apna URL daalna agar alag hai)
  const wsUrl = identity ? `wss://zerotrace-backend.codeorbits.workers.dev/api/chat?userId=${encodeURIComponent(myId)}` : null;
  const [socket] = useWebSocket(wsUrl);

  useEffect(() => { cleanExpiredMessages(); }, []);

  // Messages Load karna
  useEffect(() => {
    if (selectedUser && myId) {
      getMessages(myId, selectedUser.id).then((msgs) => {
        setMessages(msgs);
      });
    }
  }, [selectedUser, myId]);

  // WebSocket Connection
  useEffect(() => {
    if (!socket) return;
    socket.onopen = () => { socket.send(JSON.stringify({ type: "get-users" })); };
    
    socket.onmessage = async (event) => {
      const data = JSON.parse(event.data);
      if (data.type === "private-message") {
        const newMsg = { id: data.id, from: data.from, to: myId, text: data.text, timestamp: Date.now(), isSelf: false };
        await saveMessage(newMsg);
        if (data.from === selectedUser?.id) {
          setMessages((prev) => [...prev, newMsg]);
          setTimeout(() => { setMessages((prev) => prev.filter((m) => m.id !== newMsg.id)); }, 10000);
        }
      } else if (data.type === "info") { alert(data.message); }
    };
  }, [socket, selectedUser, myId]);

  useEffect(() => { messagesEndRef.current?.scrollIntoView({ behavior: "smooth" }); }, [messages]);

  const sendMessage = async () => {
    if (!input.trim() || !socket || !selectedUser) return;
    const msgData = { type: "private-message", to: selectedUser.id, text: input, id: crypto.randomUUID(), time: new Date().toLocaleTimeString() };
    socket.send(JSON.stringify(msgData));
    setInput("");
    const newMsg = { id: msgData.id, from: myId, to: selectedUser.id, text: input, timestamp: Date.now(), isSelf: true };
    await saveMessage(newMsg);
    setMessages((prev) => [...prev, newMsg]);
    setTimeout(() => { setMessages((prev) => prev.filter((m) => m.id !== newMsg.id)); }, 10000);
  };

  // 1. AGAR KOI CONTACT SELECT NAHI HAI
  if (!selectedUser) {
    return (
      <div className="chat-layout">
        <div className="chat-sidebar">
          <div className="chat-sidebar-header">
            <h3>Contacts</h3>
            <span>{contacts.length} contacts</span>
          </div>
          <div className="contact-list">
            {contacts.length === 0 ? (
              <div style={{ padding: '20px', textAlign: 'center' }}>
                <p style={{ color: '#82939b', fontSize: '12px', marginBottom: '15px' }}>No contacts yet.</p>
                <p style={{ color: '#45d9c1', fontSize: '11px' }}>Go to "Contacts" tab to add a friend via ID or QR.</p>
              </div>
            ) : (
              contacts.map((contact) => (
                <button key={contact.id} className="contact-item" onClick={() => setSelectedUser(contact)}>
                  <div className="contact-avatar">{contact.name?.charAt(0).toUpperCase() || "?"}</div>
                  <div className="contact-info"><strong>{contact.name}</strong><span>{contact.id}</span></div>
                </button>
              ))
            )}
          </div>
        </div>
        <div className="chat-empty">
          <LockKeyhole size={48} />
          <h2>Select a contact</h2>
          <p>Your conversations are private and auto-delete after 10 seconds.</p>
        </div>
      </div>
    );
  }

  // 2. AGAR CONTACT SELECT HAI (CHAT UI)
  return (
    <div className="chat-layout">
      <div className="chat-sidebar">
        <div className="chat-sidebar-header"><h3>Contacts</h3><span>{contacts.length} contacts</span></div>
        <div className="contact-list">
          {contacts.map((contact) => (
            <button key={contact.id} className={`contact-item ${selectedUser.id === contact.id ? "active" : ""}`} onClick={() => setSelectedUser(contact)}>
              <div className="contact-avatar">{contact.name?.charAt(0).toUpperCase() || "?"}</div>
              <div className="contact-info"><strong>{contact.name}</strong><span>{contact.id}</span></div>
            </button>
          ))}
        </div>
      </div>

      <div className="chat-main">
        <div className="chat-header">
          <button className="back-button" onClick={() => setSelectedUser(null)}><ArrowLeft size={18} /></button>
          <div className="chat-header-info">
            <strong>{selectedUser.name}</strong>
            <span>{selectedUser.id}</span>
          </div>
          <div className="chat-header-badge"><Clock3 size={14} /> 10s auto-delete</div>
        </div>

        <div className="chat-messages">
          {messages.length === 0 && <p className="empty-text">No messages yet. Say hi!</p>}
          {messages.map((msg) => (
            <div key={msg.id} className={`message-bubble ${msg.isSelf ? "sent" : "received"}`}>
              <div className="message-meta"><strong>{msg.isSelf ? "You" : msg.from}</strong></div>
              <p>{msg.text}</p>
              <small className="message-warning">Self-destructs in 10s</small>
            </div>
          ))}
          <div ref={messagesEndRef} />
        </div>

        <div className="chat-input-area">
          <input type="text" value={input} onChange={(e) => setInput(e.target.value)} onKeyPress={(e) => e.key === "Enter" && sendMessage()} placeholder={`Message ${selectedUser.name}...`} />
          <button onClick={sendMessage}><Send size={18} /></button>
        </div>
      </div>
    </div>
  );
}

export default Chat;