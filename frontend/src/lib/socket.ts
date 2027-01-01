export const getSocketUrl = (): string => {
  const apiBaseUrl =
    import.meta.env.VITE_API_BASE_URL ||
    (import.meta.env.DEV ? 'http://localhost:8001/api/v1' : '/api/v1');
  return import.meta.env.VITE_SOCKET_URL || apiBaseUrl.replace('/api/v1', '');
};
