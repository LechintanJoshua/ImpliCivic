import type { ApiErrorResponse } from '../types';

const TOKEN_STORAGE_KEY = 'implicivic_token';
const USER_STORAGE_KEY = 'implicivic_user';

export class ApiError extends Error {
  readonly status: number;

  constructor(status: number, message: string) {
    super(message);
    this.name = 'ApiError';
    this.status = status;
  }
}

type UnauthorizedHandler = () => void;

let unauthorizedHandler: UnauthorizedHandler | null = null;

export function setUnauthorizedHandler(handler: UnauthorizedHandler | null): void {
  unauthorizedHandler = handler;
}

export function getStoredToken(): string | null {
  return localStorage.getItem(TOKEN_STORAGE_KEY);
}

export function setStoredToken(token: string | null): void {
  if (token === null) {
    localStorage.removeItem(TOKEN_STORAGE_KEY);
  } else {
    localStorage.setItem(TOKEN_STORAGE_KEY, token);
  }
}

export function getStoredUserJson(): string | null {
  return localStorage.getItem(USER_STORAGE_KEY);
}

export function setStoredUserJson(userJson: string | null): void {
  if (userJson === null) {
    localStorage.removeItem(USER_STORAGE_KEY);
  } else {
    localStorage.setItem(USER_STORAGE_KEY, userJson);
  }
}

export function clearStoredSession(): void {
  localStorage.removeItem(TOKEN_STORAGE_KEY);
  localStorage.removeItem(USER_STORAGE_KEY);
}

export function getApiBaseUrl(): string {
  const raw = import.meta.env.VITE_API_BASE_URL?.trim() ?? '';
  return raw.replace(/\/+$/, '');
}

export function buildQueryString(
  params: Record<string, string | number | undefined | null>,
): string {
  const searchParams = new URLSearchParams();

  for (const [key, value] of Object.entries(params)) {
    if (value === undefined || value === null) {
      continue;
    }
    const str = String(value).trim();
    if (str !== '') {
      searchParams.set(key, str);
    }
  }

  const query = searchParams.toString();
  return query ? `?${query}` : '';
}

function defaultMessageForStatus(status: number): string {
  switch (status) {
    case 400:
      return 'Datele trimise sunt invalide.';
    case 401:
      return 'Sesiunea a expirat sau nu ești autentificat.';
    case 403:
      return 'Nu ai permisiunea de a efectua această acțiune.';
    case 404:
      return 'Resursa solicitată nu a fost găsită.';
    case 409:
      return 'Înregistrarea există deja.';
    case 503:
      return 'Serviciul este temporar indisponibil.';
    default:
      return `Eroare de comunicare cu serverul (${status}).`;
  }
}

async function parseErrorResponse(response: Response): Promise<ApiError> {
  let message = defaultMessageForStatus(response.status);

  try {
    const contentType = response.headers.get('Content-Type') ?? '';
    if (contentType.includes('application/json')) {
      const data = (await response.json()) as Partial<ApiErrorResponse>;
      if (typeof data.error === 'string' && data.error.trim() !== '') {
        message = data.error;
      }
    }
  } catch {
    // Păstrăm mesajul implicit dacă corpul răspunsului nu poate fi parsat
  }

  return new ApiError(response.status, message);
}

export interface RequestOptions {
  method?: 'GET' | 'POST' | 'PATCH' | 'DELETE';
  body?: unknown;
  auth?: boolean;
  signal?: AbortSignal;
}

export async function apiRequest<T>(
  path: string,
  options: RequestOptions = {},
): Promise<T> {
  const { method = 'GET', body, auth = false, signal } = options;
  const headers = new Headers();

  if (body !== undefined) {
    headers.set('Content-Type', 'application/json');
  }

  if (auth) {
    const token = getStoredToken();
    if (token) {
      headers.set('Authorization', `Bearer ${token}`);
    }
  }

  const response = await fetch(`${getApiBaseUrl()}${path}`, {
    method,
    headers,
    body: body !== undefined ? JSON.stringify(body) : undefined,
    signal,
  });

  if (!response.ok) {
    if (response.status === 401 && auth) {
      clearStoredSession();
      unauthorizedHandler?.();
    }
    throw await parseErrorResponse(response);
  }

  if (response.status === 204) {
    return undefined as T;
  }

  return (await response.json()) as T;
}

export async function apiDownloadBlob(
  path: string,
  signal?: AbortSignal,
): Promise<{ blob: Blob; filename: string }> {
  const headers = new Headers();
  const token = getStoredToken();

  if (token) {
    headers.set('Authorization', `Bearer ${token}`);
  }

  const response = await fetch(`${getApiBaseUrl()}${path}`, {
    method: 'GET',
    headers,
    signal,
  });

  if (!response.ok) {
    if (response.status === 401) {
      clearStoredSession();
      unauthorizedHandler?.();
    }
    throw await parseErrorResponse(response);
  }

  const blob = await response.blob();
  const disposition = response.headers.get('Content-Disposition') ?? '';
  const match = /filename="?([^";]+)"?/i.exec(disposition);
  const filename = match?.[1] ?? 'sesizari_export.csv';

  return { blob, filename };
}
