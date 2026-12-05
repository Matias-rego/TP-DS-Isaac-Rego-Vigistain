// src/lib/http.ts
import { api } from '@/api/client';

interface Options {
  params?: object;
  signal?: AbortSignal;
  silent?: boolean;        // no mostrar el toast automático
  authRedirect?: boolean;  // false: un 401 no redirige al login (ej: enlaces públicos)
}

const request = <T>(
  method: string,
  path: string,
  body?: unknown,
  { params, ...rest }: Options = {},
): Promise<T> => {
  const qs = new URLSearchParams();
  Object.entries(params ?? {}).forEach(([key, value]) => {
    if (value !== undefined && value !== null && value !== '') {
      qs.append(key, String(value));
    }
  });
  const query = qs.toString() ? `?${qs}` : '';

  return api<T>(`/api/${path}${query}`, {
    ...rest,
    method,
    body: body !== undefined ? JSON.stringify(body) : undefined,
  });
};

export const http = {
  get: <T>(path: string, options?: Options) =>
    request<T>('GET', path, undefined, options),

  post: <T>(path: string, body?: unknown, options?: Options) =>
    request<T>('POST', path, body, options),

  put: <T>(path: string, body?: unknown, options?: Options) =>
    request<T>('PUT', path, body, options),

  delete: <T = void>(path: string, options?: Options) =>
    request<T>('DELETE', path, undefined, options),
};