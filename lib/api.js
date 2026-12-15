export const API = (process.env.NEXT_PUBLIC_API_URL || (process.env.NODE_ENV === 'production' ? 'https://bazare-s-1.onrender.com' : 'http://localhost:4000')).replace(/\/$/, '');
export const getToken = () => { try { return localStorage.getItem('doi.token'); } catch { return null; } };
export const setToken = (t) => { try { localStorage.setItem('doi.token', t); } catch {} };
export function logout() { try { localStorage.removeItem('doi.token'); } catch {} location.href = '/'; }

// Chama o backend. Nunca lança: devolve { ok, status, data } (status 0 = sem ligação).
export async function api(path, { method = 'GET', body } = {}) {
  try {
    const t = getToken();
    const r = await fetch(API + path, {
      method,
      headers: { ...(body ? { 'Content-Type': 'application/json' } : {}), ...(t ? { Authorization: `Bearer ${t}` } : {}) },
      body: body ? JSON.stringify(body) : undefined,
    });
    return { ok: r.ok, status: r.status, data: await r.json().catch(() => null) };
  } catch { return { ok: false, status: 0, data: null }; }
}
