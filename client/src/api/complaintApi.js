const API_URL = import.meta.env.VITE_API_URL;

const getAuthHeaders = () => {
  const token = localStorage.getItem("mentor_search_token");

  return {
    "Content-Type": "application/json; charset=utf-8",
    Authorization: `Bearer ${token}`,
  };
};

export const createComplaint = async ({
  reportedUserId,
  reason,
  description,
}) => {
  const body = {
    reason,
    description,
  };

  if (reportedUserId) {
    body.reportedUserId = reportedUserId;
  }

  const response = await fetch(`${API_URL}/complaints`, {
    method: "POST",
    headers: getAuthHeaders(),
    body: JSON.stringify(body),
  });

  const data = await response.json();

  if (!response.ok) {
    throw new Error(data.message || "Не вдалося створити скаргу.");
  }

  return data;
};

export const getMyComplaints = async () => {
  const response = await fetch(`${API_URL}/complaints/me`, {
    method: "GET",
    headers: getAuthHeaders(),
  });

  const data = await response.json();

  if (!response.ok) {
    throw new Error(data.message || "Не вдалося отримати ваші скарги.");
  }

  return data;
};

// export const getAllComplaints = async () => {
//   const response = await fetch(`${API_URL}/complaints/admin`, {
//     method: "GET",
//     headers: getAuthHeaders(),
//   });

//   const data = await response.json();

//   if (!response.ok) {
//     throw new Error(data.message || "Не вдалося отримати список скарг.");
//   }

//   return data;
// };

// export const updateComplaintStatus = async (complaintId, status) => {
//   const response = await fetch(`${API_URL}/complaints/${complaintId}/status`, {
//     method: "PATCH",
//     headers: getAuthHeaders(),
//     body: JSON.stringify({
//       status,
//     }),
//   });

//   const data = await response.json();

//   if (!response.ok) {
//     throw new Error(data.message || "Не вдалося оновити статус скарги.");
//   }

//   return data;
// };