const API_URL = import.meta.env.VITE_API_URL;

const getAuthHeaders = () => {
  const token = localStorage.getItem("mentor_search_token");

  return {
    "Content-Type": "application/json; charset=utf-8",
    Authorization: `Bearer ${token}`,
  };
};

export const getMessageContacts = async () => {
  const response = await fetch(`${API_URL}/messages/contacts`, {
    method: "GET",
    headers: getAuthHeaders(),
  });

  const data = await response.json();

  if (!response.ok) {
    throw new Error(data.message || "Не вдалося отримати контакти.");
  }

  return data;
};

export const getConversation = async (userId) => {
  const response = await fetch(`${API_URL}/messages/conversation/${userId}`, {
    method: "GET",
    headers: getAuthHeaders(),
  });

  const data = await response.json();

  if (!response.ok) {
    throw new Error(data.message || "Не вдалося отримати повідомлення.");
  }

  return data;
};

export const sendMessage = async ({ receiverUserId, text }) => {
  const response = await fetch(`${API_URL}/messages`, {
    method: "POST",
    headers: getAuthHeaders(),
    body: JSON.stringify({
      receiverUserId,
      text,
    }),
  });

  const data = await response.json();

  if (!response.ok) {
    throw new Error(data.message || "Не вдалося надіслати повідомлення.");
  }

  return data;
};