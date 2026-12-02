let onUnauthorized = () => {};
export const setUnauthorizedHandler = (fn) => { onUnauthorized = fn; };

/** Admin API client. Cookies are httpOnly, so nothing sensitive is ever held in JS. */
export async function api(path, { method = 'GET', body } = {}) {
  let res;
  try {
    res = await fetch(`/api/admin${path}`, {
      method,
      credentials: 'same-origin',
      headers: body ? { 'Content-Type': 'application/json' } : undefined,
      body: body ? JSON.stringify(body) : undefined,
    });
  } catch {
    throw Object.assign(new Error('Network error. Check your connection.'), { status: 0 });
  }
  let data = null;
  try { data = await res.json(); } catch { /* empty body */ }
  if (res.status === 401 && !path.startsWith('/login') && !path.startsWith('/me')) onUnauthorized();
  if (!res.ok) throw Object.assign(new Error(data?.message || 'Request failed'), { status: res.status, errors: data?.errors });
  return data;
}

export const toQuery = (obj) => {
  const p = new URLSearchParams();
  Object.entries(obj).forEach(([k, v]) => {
    if (Array.isArray(v)) { if (v.length) p.set(k, v.join(',')); } else if (v !== '' && v !== false && v != null) p.set(k, String(v));
  });
  return p.toString();
};
