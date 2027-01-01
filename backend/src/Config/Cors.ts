const DEFAULT_ALLOWED_ORIGINS = [
  'http://localhost:5173',
  'https://localhost:5173',
  'http://localhost:8000',
  'https://flazly.in',
  'https://app.flazly.in',
  'https://flazly.com',
  'https://app.flazly.com',
  'https://www.flazly.com',
];

/**
 * Shared CORS origin validator for both HTTP bootstrap and the Socket.IO gateway.
 */
export function isAllowedCorsOrigin(origin?: string): boolean {
  if (!origin) return true;
  if (/^https?:\/\/(localhost|127\.0\.0\.1)(:\d+)?$/.test(origin)) {
    return true;
  }
  const extraOrigins = (process.env.ALLOWED_ORIGINS || '')
    .split(',')
    .map((s) => s.trim())
    .filter(Boolean);
  return DEFAULT_ALLOWED_ORIGINS.includes(origin) || extraOrigins.includes(origin);
}

export function corsOriginCallback(
  origin: string | undefined,
  callback: (err: Error | null, allow?: boolean) => void
): void {
  if (isAllowedCorsOrigin(origin)) {
    callback(null, true);
  } else {
    callback(new Error('Not allowed by CORS'));
  }
}
