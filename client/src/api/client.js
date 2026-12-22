const TOKEN_KEY = 'modul_admin_token';

export function getToken() {
  return localStorage.getItem(TOKEN_KEY) || '';
}

export function setToken(token) {
  localStorage.setItem(TOKEN_KEY, token);
}

export function clearToken() {
  localStorage.removeItem(TOKEN_KEY);
}

export async function apiFetch(url, options = {}) {
  const { auth = false, body, headers = {}, ...rest } = options;
  const finalHeaders = { ...headers };

  let finalBody = body;
  if (body && !(body instanceof FormData) && typeof body === 'object') {
    finalHeaders['Content-Type'] = 'application/json';
    finalBody = JSON.stringify(body);
  }

  if (auth) {
    const token = getToken();
    if (token) {
      finalHeaders.Authorization = `Bearer ${token}`;
    }
  }

  const response = await fetch(url, {
    ...rest,
    headers: finalHeaders,
    body: finalBody,
  });

  const data = await response.json().catch(() => ({}));

  if (!response.ok) {
    if (response.status === 401 && auth) {
      clearToken();
    }
    const err = new Error(data.error || 'Произошла ошибка при обращении к серверу');
    err.status = response.status;
    err.field = data.field || null;
    throw err;
  }

  return data;
}
