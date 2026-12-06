const DB_NAME = "ZeroTraceDB";
const STORE_NAME = "messages";
const MESSAGE_TTL = 10000; // 10 seconds

export function initDB() {
  return new Promise((resolve, reject) => {
    const request = indexedDB.open(DB_NAME, 1);
    request.onerror = () => reject(request.error);
    request.onsuccess = () => resolve(request.result);
    request.onupgradeneeded = (event) => {
      const db = event.target.result;
      if (!db.objectStoreNames.contains(STORE_NAME)) {
        db.createObjectStore(STORE_NAME, { keyPath: "id" });
      }
    };
  });
}

export async function saveMessage(msg) {
  const db = await initDB();
  const msgWithExpiry = { ...msg, expiresAt: Date.now() + MESSAGE_TTL };
  return new Promise((resolve, reject) => {
    const tx = db.transaction(STORE_NAME, "readwrite");
    const store = tx.objectStore(STORE_NAME);
    const request = store.put(msgWithExpiry);
    request.onsuccess = () => {
      setTimeout(() => deleteMessage(msg.id), MESSAGE_TTL);
      resolve();
    };
    request.onerror = () => reject(request.error);
  });
}

export async function deleteMessage(id) {
  const db = await initDB();
  return new Promise((resolve, reject) => {
    const tx = db.transaction(STORE_NAME, "readwrite");
    const store = tx.objectStore(STORE_NAME);
    const request = store.delete(id);
    request.onsuccess = () => resolve();
    request.onerror = () => reject(request.error);
  });
}

export async function getMessages(user1, user2) {
  const db = await initDB();
  return new Promise((resolve, reject) => {
    const tx = db.transaction(STORE_NAME, "readonly");
    const store = tx.objectStore(STORE_NAME);
    const request = store.getAll();
    request.onsuccess = () => {
      const now = Date.now();
      const filtered = request.result.filter(
        (msg) =>
          msg.expiresAt > now &&
          ((msg.from === user1 && msg.to === user2) ||
            (msg.from === user2 && msg.to === user1))
      );
      resolve(filtered.sort((a, b) => a.timestamp - b.timestamp));
    };
    request.onerror = () => reject(request.error);
  });
}

export async function cleanExpiredMessages() {
  const db = await initDB();
  const tx = db.transaction(STORE_NAME, "readwrite");
  const store = tx.objectStore(STORE_NAME);
  const request = store.getAll();
  request.onsuccess = () => {
    const now = Date.now();
    request.result.forEach((msg) => {
      if (msg.expiresAt <= now) store.delete(msg.id);
    });
  };
}