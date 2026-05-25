const API_URL = import.meta.env.VITE_API_URL;

const getAuthHeaders = () => {
  const token = localStorage.getItem("mentor_search_token");

  return {
    "Content-Type": "application/json; charset=utf-8",
    Authorization: `Bearer ${token}`,
  };
};

export const getMySessions = async () => {
  const response = await fetch(`${API_URL}/sessions/me`, {
    method: "GET",
    headers: getAuthHeaders(),
  });

  const data = await response.json();

  if (!response.ok) {
    throw new Error(data.message || "Не вдалося отримати консультації.");
  }

  return data;
};

export const completeSession = async (sessionId) => {
  const response = await fetch(`${API_URL}/sessions/${sessionId}/complete`, {
    method: "PATCH",
    headers: getAuthHeaders(),
  });

  const data = await response.json();

  if (!response.ok) {
    throw new Error(data.message || "Не вдалося завершити консультацію.");
  }

  return data;
};
