import { clearAuthToken, getAuthToken } from './auth-session';

function resolveApiBaseUrl() {
  const configured = process.env.NEXT_PUBLIC_API_URL?.trim();
  if (typeof window !== 'undefined') {
    if (configured) {
      try {
        const configuredUrl = new URL(configured);
        const localHosts = new Set(['localhost', '127.0.0.1', '::1']);
        // Local API config in browser should use Next rewrite (/api) to avoid LAN/CORS issues.
        if (localHosts.has(configuredUrl.hostname)) {
          return '/api';
        }
        return configuredUrl.toString().replace(/\/$/, '');
      } catch {
        // Relative values like "/api" are supported.
        if (configured.startsWith('/')) return configured.replace(/\/$/, '');
        return '/api';
      }
    }
    return '/api';
  }
  if (configured) return configured;
  return 'http://localhost:3002';
}

export const API_BASE_URL = resolveApiBaseUrl();

function buildAuthHeaders() {
  const headers: Record<string, string> = {};
  const token = getAuthToken();
  if (token) {
    headers.Authorization = `Bearer ${token}`;
  }
  return headers;
}

function handleApiErrorStatus(status: number) {
  if (typeof window === 'undefined') return;
  if (status === 401 || status === 403) {
    clearAuthToken();
    if (!window.location.pathname.startsWith('/auth')) {
      window.location.href = '/auth/login';
    }
  }
}

async function buildApiError(response: Response) {
  handleApiErrorStatus(response.status);
  try {
    const payload = (await response.json()) as {
      error?: { message?: string | string[] };
      message?: string | string[];
    };
    const candidate = payload?.error?.message ?? payload?.message;
    if (Array.isArray(candidate)) {
      return new Error(candidate.join(', '));
    }
    if (typeof candidate === 'string' && candidate.trim()) {
      return new Error(candidate);
    }
  } catch {
    // ignore malformed JSON and keep status fallback
  }
  return new Error(`Request failed: ${response.status}`);
}

export async function getJson<T>(path: string): Promise<T> {
  const response = await fetch(`${API_BASE_URL}${path}`, {
    cache: 'no-store',
    headers: buildAuthHeaders(),
  });

  if (!response.ok) {
    throw await buildApiError(response);
  }

  return response.json() as Promise<T>;
}

export async function postJson<TResponse, TBody = unknown>(
  path: string,
  body?: TBody
): Promise<TResponse> {
  const response = await fetch(`${API_BASE_URL}${path}`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      ...buildAuthHeaders(),
    },
    body: body ? JSON.stringify(body) : undefined,
  });

  if (!response.ok) {
    throw await buildApiError(response);
  }

  return response.json() as Promise<TResponse>;
}

export async function patchJson<TResponse, TBody = unknown>(
  path: string,
  body?: TBody
): Promise<TResponse> {
  const response = await fetch(`${API_BASE_URL}${path}`, {
    method: 'PATCH',
    headers: {
      'Content-Type': 'application/json',
      ...buildAuthHeaders(),
    },
    body: body ? JSON.stringify(body) : undefined,
  });

  if (!response.ok) {
    throw await buildApiError(response);
  }

  return response.json() as Promise<TResponse>;
}

export async function deleteJson<TResponse>(path: string): Promise<TResponse> {
  const response = await fetch(`${API_BASE_URL}${path}`, {
    method: 'DELETE',
    headers: buildAuthHeaders(),
  });

  if (!response.ok) {
    throw await buildApiError(response);
  }

  return response.json() as Promise<TResponse>;
}
