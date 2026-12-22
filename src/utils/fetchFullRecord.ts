export const fetchFullRecord = async <T>(url: string, fallback: T): Promise<T> => {
  const token = localStorage.getItem('auth_token');
  try {
    const response = await fetch(url, {
      headers: { Authorization: `Bearer ${token}`, Accept: 'application/json' },
    });
    return response.ok ? await response.json() : fallback;
  } catch {
    return fallback;
  }
};
