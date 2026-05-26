const API_URL = import.meta.env.VITE_API_URL;

export const getApprovedMentors = async () => {
  const response = await fetch(`${API_URL}/mentors`);

  const data = await response.json();

  if (!response.ok) {
    throw new Error(data.message || "Не вдалося завантажити наставників.");
  }

  return data;
};

export const getMentorById = async (mentorId) => {
  const response = await fetch(`${API_URL}/mentors/${mentorId}`);

  const data = await response.json();

  if (!response.ok) {
    throw new Error(data.message || "Не вдалося завантажити профіль наставника.");
  }

  return data;
};

const getAuthHeaders = () => {
  const token = localStorage.getItem("mentor_search_token");

  return {
    "Content-Type": "application/json; charset=utf-8",
    Authorization: `Bearer ${token}`,
  };
};

export const getMyMentorProfile = async () => {
  const response = await fetch(`${API_URL}/mentors/me/profile`, {
    method: "GET",
    headers: getAuthHeaders(),
  });

  const data = await response.json();

  if (!response.ok) {
    throw new Error(data.message || "Не вдалося отримати профіль наставника.");
  }

  return data;
};

export const updateMyMentorProfile = async ({
  description,
  experience,
  education,
  hourlyRate,
  phone,
  categoryIds,
  skillIds,
}) => {
  const response = await fetch(`${API_URL}/mentors/me/profile`, {
    method: "PATCH",
    headers: getAuthHeaders(),
    body: JSON.stringify({
      description,
      experience,
      education,
      hourlyRate,
      phone,
      categoryIds,
      skillIds,
    }),
  });

  const data = await response.json();

  if (!response.ok) {
    throw new Error(data.message || "Не вдалося оновити профіль наставника.");
  }

  return data;
};