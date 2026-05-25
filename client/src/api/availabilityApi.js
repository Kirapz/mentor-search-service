const API_URL = import.meta.env.VITE_API_URL;

const getAuthHeaders = () => {
  const token = localStorage.getItem("mentor_search_token");

  return {
    "Content-Type": "application/json; charset=utf-8",
    Authorization: `Bearer ${token}`,
  };
};

export const getMyAvailabilitySlots = async () => {
  const response = await fetch(`${API_URL}/availability-slots/me`, {
    method: "GET",
    headers: getAuthHeaders(),
  });

  const data = await response.json();

  if (!response.ok) {
    throw new Error(data.message || "Не вдалося отримати слоти доступності.");
  }

  return data;
};

export const createMyAvailabilitySlot = async ({ startTime, endTime }) => {
  const response = await fetch(`${API_URL}/availability-slots/me`, {
    method: "POST",
    headers: getAuthHeaders(),
    body: JSON.stringify({
      startTime,
      endTime,
    }),
  });

  const data = await response.json();

  if (!response.ok) {
    throw new Error(data.message || "Не вдалося створити слот доступності.");
  }

  return data;
};

export const deleteMyAvailabilitySlot = async (slotId) => {
  const response = await fetch(`${API_URL}/availability-slots/me/${slotId}`, {
    method: "DELETE",
    headers: getAuthHeaders(),
  });

  const data = await response.json();

  if (!response.ok) {
    throw new Error(data.message || "Не вдалося видалити слот доступності.");
  }

  return data;
};