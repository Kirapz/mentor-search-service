const API_URL = import.meta.env.VITE_API_URL;

const getAuthHeaders = () => {
  const token = localStorage.getItem("mentor_search_token");

  return {
    "Content-Type": "application/json; charset=utf-8",
    Authorization: `Bearer ${token}`,
  };
};

export const createBooking = async (slotId) => {
  const response = await fetch(`${API_URL}/bookings`, {
    method: "POST",
    headers: getAuthHeaders(),
    body: JSON.stringify({
      slotId,
    }),
  });

  const data = await response.json();

  if (!response.ok) {
    throw new Error(data.message || "Не вдалося створити бронювання.");
  }

  return data;
};

export const getMyBookingsAsMentee = async () => {
  const response = await fetch(`${API_URL}/bookings/me/mentee`, {
    method: "GET",
    headers: getAuthHeaders(),
  });

  const data = await response.json();

  if (!response.ok) {
    throw new Error(data.message || "Не вдалося отримати бронювання.");
  }

  return data;
};

export const getMyBookingsAsMentor = async () => {
  const response = await fetch(`${API_URL}/bookings/me/mentor`, {
    method: "GET",
    headers: getAuthHeaders(),
  });

  const data = await response.json();

  if (!response.ok) {
    throw new Error(data.message || "Не вдалося отримати заявки.");
  }

  return data;
};

export const confirmBooking = async (bookingId) => {
  const response = await fetch(`${API_URL}/bookings/${bookingId}/confirm`, {
    method: "PATCH",
    headers: getAuthHeaders(),
  });

  const data = await response.json();

  if (!response.ok) {
    throw new Error(data.message || "Не вдалося підтвердити бронювання.");
  }

  return data;
};

export const rejectBooking = async (bookingId) => {
  const response = await fetch(`${API_URL}/bookings/${bookingId}/reject`, {
    method: "PATCH",
    headers: getAuthHeaders(),
  });

  const data = await response.json();

  if (!response.ok) {
    throw new Error(data.message || "Не вдалося відхилити бронювання.");
  }

  return data;
};

export const cancelBooking = async (bookingId) => {
  const response = await fetch(`${API_URL}/bookings/${bookingId}/cancel`, {
    method: "PATCH",
    headers: getAuthHeaders(),
  });

  const data = await response.json();

  if (!response.ok) {
    throw new Error(data.message || "Не вдалося скасувати бронювання.");
  }

  return data;
};
