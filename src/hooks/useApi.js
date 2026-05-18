const BASE_URL = import.meta.env.VITE_API_URL || 'https://ght-booking.onrender.com';
const SECRET_TOKEN = import.meta.env.VITE_SECRET_TOKEN || '';

export async function apiGet(path, timeoutMs = 20000) {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);
  try {
    const res = await fetch(`${BASE_URL}${path}`, { signal: controller.signal });
    if (!res.ok) {
      const err = await res.json().catch(() => ({ error: 'Error desconocido' }));
      throw new Error(err.error ?? `HTTP ${res.status}`);
    }
    return res.json();
  } catch (err) {
    if (err.name === 'AbortError') throw new Error('Timeout: el servicio tardó demasiado');
    throw err;
  } finally {
    clearTimeout(timer);
  }
}

export async function apiPost(path, timeoutMs = 20000) {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);
  try {
    const res = await fetch(`${BASE_URL}${path}`, {
      method: 'POST',
      headers: { 'X-Secret-Token': SECRET_TOKEN },
      signal: controller.signal,
    });
    if (!res.ok) {
      const err = await res.json().catch(() => ({ error: 'Error desconocido' }));
      const error = new Error(err.error ?? `HTTP ${res.status}`);
      error.status = res.status;
      throw error;
    }
    return res.json();
  } catch (err) {
    if (err.name === 'AbortError') throw new Error('Timeout: el servicio tardó demasiado');
    throw err;
  } finally {
    clearTimeout(timer);
  }
}
