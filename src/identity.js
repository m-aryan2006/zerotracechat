export function generateIdentity() {
  const random = Math.random().toString(36).substring(2, 10);
  const id = `zt_${random}`;
  return {
    id,
    name: "",
    createdAt: Date.now(),
  };
}

export function saveIdentity(identity) {
  localStorage.setItem("zerotrace_identity_v1", JSON.stringify(identity));
}

export function getIdentity() {
  try {
    return JSON.parse(localStorage.getItem("zerotrace_identity_v1")) || null;
  } catch {
    return null;
  }
}

export function clearIdentity() {
  localStorage.removeItem("zerotrace_identity_v1");
}