export const ENV_CONFIG = {
  apiBaseUrl: import.meta.env.VITE_API_BASE_URL || 'http://localhost:8080/api/v1',
  useMockApi: import.meta.env.VITE_USE_MOCK_API !== 'false',
  enableDeviceSimulator: import.meta.env.VITE_ENABLE_DEVICE_SIMULATOR === 'true',
  appEnv: import.meta.env.VITE_APP_ENV || 'development',
};

export async function fetchWithTimeout(
  url: string,
  options: RequestInit = {},
  timeoutMs = 8000
): Promise<Response> {
  const controller = new AbortController();
  const id = setTimeout(() => controller.abort(), timeoutMs);
  try {
    return await fetch(url, {
      ...options,
      signal: options.signal ?? controller.signal,
      credentials: 'include',
    });
  } finally {
    clearTimeout(id);
  }
}
