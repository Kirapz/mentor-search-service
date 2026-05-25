const API_URL = import.meta.env.VITE_API_URL;

const getAuthHeaders = () => {
  const token = localStorage.getItem("mentor_search_token");

  return {
    "Content-Type": "application/json",
    Authorization: `Bearer ${token}`,
  };
};

export const getPendingMentorProfiles = async () => {
  const response = await fetch(`${API_URL}/admin/mentor-profiles/pending`, {
    method: "GET",
    headers: getAuthHeaders(),
  });

  const data = await response.json();

  if (!response.ok) {
    throw new Error(
      data.message || "Не вдалося отримати профілі наставників."
    );
  }

  return data;
};

export const approveMentorProfile = async (profileId) => {
  const response = await fetch(
    `${API_URL}/admin/mentor-profiles/${profileId}/approve`,
    {
      method: "PATCH",
      headers: getAuthHeaders(),
    }
  );

  const data = await response.json();

  if (!response.ok) {
    throw new Error(
      data.message || "Не вдалося схвалити профіль наставника."
    );
  }

  return data;
};

export const rejectMentorProfile = async (profileId, reason = "") => {
  const response = await fetch(
    `${API_URL}/admin/mentor-profiles/${profileId}/reject`,
    {
      method: "PATCH",
      headers: getAuthHeaders(),
      body: JSON.stringify({ reason }),
    }
  );

  const data = await response.json();

  if (!response.ok) {
    throw new Error(
      data.message || "Не вдалося відхилити профіль наставника."
    );
  }

  return data;
};

export const getAllComplaints = async () => {
  const response = await fetch(`${API_URL}/complaints/admin`, {
    method: "GET",
    headers: getAuthHeaders(),
  });

  const data = await response.json();

  if (!response.ok) {
    throw new Error(data.message || "Не вдалося отримати список скарг.");
  }

  return data;
};

export const updateComplaintStatus = async (complaintId, status) => {
  const response = await fetch(`${API_URL}/complaints/${complaintId}/status`, {
    method: "PATCH",
    headers: getAuthHeaders(),
    body: JSON.stringify({
      status,
    }),
  });

  const data = await response.json();

  if (!response.ok) {
    throw new Error(data.message || "Не вдалося оновити статус скарги.");
  }

  return data;
};