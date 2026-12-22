const dev = 'http://localhost:4000';
export const API = (process.env.NEXT_PUBLIC_API_URL || dev).replace(/\/$/, '');
export const getToken = () => { try { return localStorage.getItem('doi.token'); } catch { return null; } };
export const setToken = (t) => { try { localStorage.setItem('doi.token', t); } catch {} };
export const clearToken = () => { try { localStorage.removeItem('doi.token'); } catch {} };
export function logout() { clearToken(); location.href = '/'; }
export const fotoUrl = (id, v) => `${API}/fotos/${id}?v=${v}`;

const auth = () => { const t = getToken(); return t ? { Authorization: `Bearer ${t}` } : {}; };

// Chama o backend. Nunca lança: devolve { ok, status, data } (status 0 = sem ligação).
export async function api(path, { method = 'GET', body } = {}) {
  try {
    const r = await fetch(API + path, {
      method,
      headers: { ...(body ? { 'Content-Type': 'application/json' } : {}), ...auth() },
      body: body ? JSON.stringify(body) : undefined,
    });
    return { ok: r.ok, status: r.status, data: await r.json().catch(() => null) };
  } catch { return { ok: false, status: 0, data: null }; }
}

// Envia um ficheiro (ex.: foto reduzida) como corpo bruto.
// O servidor gratuito pode estar a «acordar» (demora e responde 502/503/504) e as redes móveis falham: tenta até 3 vezes,
// com limite de tempo em cada uma. É seguro repetir: o PUT substitui sempre a mesma imagem.
export async function apiUpload(path, blob, method = 'PUT') {
  const esperas = [0, 1500, 4000];
  let ultimo = { ok: false, status: 0, data: null };
  for (const espera of esperas) {
    if (espera) await new Promise((r) => setTimeout(r, espera));
    const ctl = new AbortController(), t = setTimeout(() => ctl.abort(), 45000);
    try {
      const r = await fetch(API + path, { method, headers: { 'Content-Type': blob.type || 'application/octet-stream', ...auth() }, body: blob, signal: ctl.signal });
      ultimo = { ok: r.ok, status: r.status, data: await r.json().catch(() => null) };
      if (r.ok || ![502, 503, 504].includes(r.status)) return ultimo; // erro definitivo (401, 403, 413…): não adianta repetir
    } catch { ultimo = { ok: false, status: 0, data: null }; }
    finally { clearTimeout(t); }
  }
  return ultimo;
}

// Descarrega um ficheiro (ex.: CSV) com a sessão do utilizador.
export async function apiBlob(path) {
  try {
    const r = await fetch(API + path, { headers: auth() });
    if (!r.ok) return { ok: false, status: r.status, data: await r.json().catch(() => null) };
    return { ok: true, status: r.status, blob: await r.blob() };
  } catch { return { ok: false, status: 0, data: null }; }
}

// Mensagem de erro pronta para mostrar ao utilizador.
export const msgErro = (r, padrao = 'Não foi possível concluir. Tenta de novo.') => (r.status === 0 ? 'Sem ligação ao servidor. Tenta de novo.' : r.data?.erro || padrao);

// Endereço do logótipo ou da capa; ?v muda quando a imagem muda, por isso a cache é segura.
export const urlMarca = (id, tipo, v) => `${API}/marca/${id}/${tipo}?v=${v}`;
