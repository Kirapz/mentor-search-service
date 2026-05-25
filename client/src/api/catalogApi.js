const API_URL = import.meta.env.VITE_API_URL;

export const getCatalogOptions = async () => {
  const response = await fetch(`${API_URL}/catalog/options`);

  const data = await response.json();

  if (!response.ok) {
    throw new Error(data.message || "Не вдалося отримати категорії та навички.");
  }

  return data;
};