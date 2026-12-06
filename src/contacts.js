export function saveContact(contact) {
  const contacts = getContacts();
  if (contact && contact.id && !contacts.find((c) => c.id === contact.id)) {
    contacts.push(contact);
    localStorage.setItem("zerotrace_contacts_v1", JSON.stringify(contacts));
    return true;
  }
  return false;
}

export function getContacts() {
  try {
    return JSON.parse(localStorage.getItem("zerotrace_contacts_v1")) || [];
  } catch {
    return [];
  }
}

export function removeContact(contactId) {
  const contacts = getContacts().filter((c) => c.id !== contactId);
  localStorage.setItem("zerotrace_contacts_v1", JSON.stringify(contacts));
}