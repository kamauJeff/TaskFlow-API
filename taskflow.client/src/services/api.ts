
const API_BASE_URL = '/api';

const TOKEN_KEY = 'taskflow_token';

export class ApiError extends Error {
  public readonly status: number;
  public readonly errors?: Record<string, string[]>;

  constructor(
    status: number,
    message: string,
    errors?: Record<string, string[]>,
  ) {
    super(message);

    this.name = 'ApiError';
    this.status = status;
    this.errors = errors;
  }
}

interface RequestOptions extends RequestInit {
  requiresAuth?: boolean;
}

async function request<T>(
  endpoint: string,
  options: RequestOptions = {},
): Promise<T> {
  const { requiresAuth = false, ...fetchOptions } = options;

  const headers = new Headers(fetchOptions.headers);

  if (fetchOptions.body && !headers.has('Content-Type')) {
    headers.set('Content-Type', 'application/json');
  }

  headers.set('Accept', 'application/json');

  if (requiresAuth) {
    const token = localStorage.getItem(TOKEN_KEY);

    if (token) {
      headers.set('Authorization', `Bearer ${token}`);
    }
  }

  const response = await fetch(`${API_BASE_URL}${endpoint}`, {
    ...fetchOptions,
    headers,
  });

  if (response.status === 204) {
    return undefined as T;
  }

  if (!response.ok) {
    const contentType = response.headers.get('content-type');

    let errorData: Record<string, unknown> = {};

    if (contentType?.includes('application/json')) {
      errorData = await response.json();
    }

    const message =
      typeof errorData.message === 'string'
        ? errorData.message
        : typeof errorData.detail === 'string'
          ? errorData.detail
          : typeof errorData.title === 'string'
            ? errorData.title
            : `Request failed with status ${response.status}`;

    const errors =
      errorData.errors &&
      typeof errorData.errors === 'object' &&
      !Array.isArray(errorData.errors)
        ? errorData.errors as Record<string, string[]>
        : undefined;

    throw new ApiError(response.status, message, errors);
  }

  return response.json() as Promise<T>;
}

export const api = {
  get<T>(endpoint: string, requiresAuth = false) {
    return request<T>(endpoint, {
      method: 'GET',
      requiresAuth,
    });
  },

  post<T>(endpoint: string, body: unknown, requiresAuth = false) {
    return request<T>(endpoint, {
      method: 'POST',
      body: JSON.stringify(body),
      requiresAuth,
    });
  },

  put<T>(endpoint: string, body: unknown, requiresAuth = false) {
    return request<T>(endpoint, {
      method: 'PUT',
      body: JSON.stringify(body),
      requiresAuth,
    });
  },

  delete<T>(endpoint: string, requiresAuth = false) {
    return request<T>(endpoint, {
      method: 'DELETE',
      requiresAuth,
    });
  },
};
