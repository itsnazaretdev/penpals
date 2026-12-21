// Todas las llamadas a la API pasan por aquí.
// Si cambia una URL, solo se toca este archivo.

const API_URL = import.meta.env.PUBLIC_API_URL ?? 'http://localhost:3000/api';

async function request(path, options = {}) {
  const response = await fetch(`${API_URL}${path}`, {
    headers: { 'Content-Type': 'application/json' },
    ...options
  });

  const data = await response.json().catch(() => null);

  if (!response.ok) {
    const message = data?.errors?.join('. ') ?? data?.error ?? `Error ${response.status}`;
    throw new Error(message);
  }
  return data;
}

export const getMe = () => request('/me');
export const getPenpals = () => request('/penpals');
export const getPenpal = (id) => request(`/penpals/${id}`);