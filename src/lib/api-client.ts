import { API_BASE_URL } from '@/config';

interface RequestOptions extends RequestInit {
  params?: Record<string, string | number | boolean | undefined>;
  retry?: boolean;
}

export class ApiClient {
  private unauthorizedHandler?: () => Promise<boolean>;

  constructor(private readonly baseUrl: string) {}

  setUnauthorizedHandler(handler: () => Promise<boolean>) {
    this.unauthorizedHandler = handler;
  }

  private buildUrl(path: string, params?: Record<string, unknown>) {
    const base = this.baseUrl.replace(/\/+$/, '');
    const targetPath = path.replace(/^\/+/, '');
    const url = new URL(`${base}/${targetPath}`);
    if (params) {
      Object.entries(params).forEach(([key, value]) => {
        if (value === undefined || value === null || value === '') return;
        url.searchParams.set(key, String(value));
      });
    }
    return url.toString();
  }

  async request<T>(path: string, options: RequestOptions = {}): Promise<T> {
    const url = this.buildUrl(path, options.params);
    console.log('url', url);
    const response = await fetch(url, {
      ...options,
      headers: {
        'Content-Type': 'application/json',
        ...(options.headers ?? {})
      },
      credentials: 'include',
      body: options.body ? JSON.stringify(options.body) : undefined
    } as RequestInit);

    if (!response.ok) {
      if (response.status === 401 && this.unauthorizedHandler && options.retry !== false) {
        const refreshed = await this.unauthorizedHandler();
        if (refreshed) {
          return this.request<T>(path, { ...options, retry: false });
        }
      }
      const errorBody = await response.json().catch(() => ({}));
      const error = new Error(errorBody.message ?? 'Request failed');
      (error as any).code = errorBody.code ?? response.status;
      throw error;
    }

    if (response.status === 204) return null as T;
    const contentType = response.headers.get('content-type');
    if (contentType?.includes('application/json')) {
      return response.json();
    }
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    return (await response.text()) as any;
  }

  get<T>(path: string, options?: RequestOptions) {
    return this.request<T>(path, { ...options, method: 'GET' });
  }

  post<T>(path: string, body?: unknown, options?: RequestOptions) {
    return this.request<T>(path, { ...options, method: 'POST', body });
  }

  patch<T>(path: string, body?: unknown, options?: RequestOptions) {
    return this.request<T>(path, { ...options, method: 'PATCH', body });
  }
}

export const apiClient = new ApiClient(API_BASE_URL);
