export class ApiError extends Error {
  constructor(
    readonly status: number,
    message: string,
  ) {
    super(message);
  }
}

type Headers = Record<string, string>;

async function send(method: string, url: string, body?: unknown, headers: Headers = {}) {
  try {
    return await fetch(`/api${url}`, {
      method,
      headers: body === undefined ? headers : { ...headers, 'Content-Type': 'application/json' },
      body: body === undefined ? undefined : JSON.stringify(body),
    });
  } catch {
    throw new ApiError(0, 'Cannot reach the server. Check the network connection.');
  }
}

async function request<T>(
  method: string,
  url: string,
  body?: unknown,
  headers?: Headers,
): Promise<T> {
  const response = await send(method, url, body, headers);
  const data = await response.json().catch(() => null);
  if (!response.ok || data === null) {
    throw new ApiError(response.status, data?.message ?? 'Cannot reach the queue server.');
  }
  return data as T;
}

/** Downloads a file and gives back its contents. */
async function getFile(url: string, headers?: Headers): Promise<Blob> {
  const response = await send('GET', url, undefined, headers);
  if (response.ok) return response.blob();
  const data = await response.json().catch(() => null);
  throw new ApiError(response.status, data?.message ?? 'Cannot reach the queue server.');
}

export const http = {
  getFile,
  get: <T>(url: string, headers?: Headers) =>
    request<T>('GET', url, undefined, headers),
  post: <T>(url: string, body?: unknown, headers?: Headers) =>
    request<T>('POST', url, body, headers),
  delete: <T>(url: string, headers?: Headers) => request<T>('DELETE', url, undefined, headers),
  put: <T>(url: string, body: unknown, headers?: Headers) =>
    request<T>('PUT', url, body, headers),
};

export function errorMessage(error: unknown): string {
  return error instanceof Error ? error.message : 'Something went wrong';
}
