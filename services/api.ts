export const API_BASE_URL = '/api/v1/app';
export const TOKEN_KEY = 'study_link_token';

export class ApiError extends Error {
  constructor(public message: string, public status?: number) {
    super(message);
    this.name = 'ApiError';
  }
}

export const api = {
  get: async (endpoint: string) => request(endpoint, 'GET'),
  post: async (endpoint: string, body: any) => request(endpoint, 'POST', body),
  put: async (endpoint: string, body: any) => request(endpoint, 'PUT', body),
  patch: async (endpoint: string, body: any) => request(endpoint, 'PATCH', body),
  delete: async (endpoint: string) => request(endpoint, 'DELETE'),

  /**
   * Streaming request for AI responses
   * Returns a ReadableStream
   */
  stream: async (endpoint: string, body: any): Promise<ReadableStream<Uint8Array>> => {
    const headers: Record<string, string> = {
      'Content-Type': 'application/json',
      'Accept': 'text/event-stream'
    };

    const token = localStorage.getItem(TOKEN_KEY);
    if (token) {
      headers['Authorization'] = `Bearer ${token}`;
    }

    const response = await fetch(resolveUrl(endpoint), {
      method: 'POST',
      headers,
      body: JSON.stringify(body)
    });

    if (!response.ok) {
      const errorText = await response.text();
      let errorMsg = `请求失败: ${response.statusText}`;
      try {
        const errJson = JSON.parse(errorText);
        errorMsg = errJson.message || errJson.msg || errorMsg;
      } catch (e) {
        // not json
      }
      throw new ApiError(errorMsg, response.status);
    }

    if (!response.body) {
      throw new ApiError('响应体为空');
    }

    return response.body;
  }
};

async function request(endpoint: string, method: string, body?: any) {
  try {
    const headers: Record<string, string> = { 'Content-Type': 'application/json' };

    // Inject JWT Token
    const token = localStorage.getItem(TOKEN_KEY);
    if (token) {
      headers['Authorization'] = `Bearer ${token}`;
    }

    const config: RequestInit = { method, headers };

    if (body) {
      config.body = JSON.stringify(body);
    }

    const response = await fetch(resolveUrl(endpoint), config);

    if (!response.ok) {
      throw new ApiError(`请求失败: ${response.statusText} (${response.status})`, response.status);
    }

    const json = await response.json();

    if (json && typeof json.code === 'number') {
      if (json.code === 0) {
        return json.data;
      }
      throw new ApiError(json.message || json.msg || '操作失败', json.code);
    }

    return json;
  } catch (error: any) {
    throw error;
  }
}

function resolveUrl(endpoint: string) {
  if (endpoint.startsWith('http://') || endpoint.startsWith('https://') || endpoint.startsWith('/api/')) {
    return endpoint;
  }
  return `${API_BASE_URL}${endpoint}`;
}
