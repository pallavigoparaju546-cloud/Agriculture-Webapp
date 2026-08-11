import dotenv from 'dotenv';
import path from 'path';

dotenv.config({ path: path.resolve(__dirname, '../../.env') });
// Also try loading from server root (when running via tsx from server/)
dotenv.config({ path: path.resolve(process.cwd(), '.env') });

function requireEnv(key: string): string {
  const value = process.env[key];
  if (!value && process.env.NODE_ENV === 'production') {
    throw new Error(`Missing required environment variable: ${key}`);
  }
  return value ?? '';
}

function boolEnv(key: string, defaultValue: boolean): boolean {
  const value = process.env[key];
  if (value === undefined) return defaultValue;
  return value.toLowerCase() === 'true' || value === '1';
}

function intEnv(key: string, defaultValue: number): number {
  const value = process.env[key];
  const parsed = parseInt(value ?? '', 10);
  return isNaN(parsed) ? defaultValue : parsed;
}

export const config = {
  nodeEnv: process.env.NODE_ENV ?? 'development',
  port: intEnv('PORT', 3001),
  demoMode: boolEnv('DEMO_MODE', true),

  ai: {
    geminiApiKey: process.env.GEMINI_API_KEY ?? '',
    maxImageSizeMB: intEnv('UPLOAD_SIZE_LIMIT_MB', 10),
    maxImageSizeBytes: intEnv('UPLOAD_SIZE_LIMIT_MB', 10) * 1024 * 1024,
  },

  weather: {
    openWeatherApiKey: process.env.OPENWEATHER_API_KEY ?? '',
    cacheTtlSeconds: intEnv('WEATHER_CACHE_TTL_SECONDS', 600), // 10 minutes
  },

  db: {
    path: process.env.DATABASE_PATH ?? './data/cropguard.db',
  },

  security: {
    corsOrigin: process.env.CORS_ORIGIN ?? 'http://localhost:5173',
    rateLimitWindowMs: intEnv('RATE_LIMIT_WINDOW_MS', 900000),
    rateLimitMax: intEnv('RATE_LIMIT_MAX_REQUESTS', 100),
    sessionSecret: process.env.SESSION_SECRET ?? 'change-me-in-production',
  },

  upload: {
    allowedMimeTypes: ['image/jpeg', 'image/jpg', 'image/png', 'image/webp'],
    allowedExtensions: ['.jpg', '.jpeg', '.png', '.webp'],
    maxSizeBytes: intEnv('UPLOAD_SIZE_LIMIT_MB', 10) * 1024 * 1024,
    uploadDir: './uploads',
  },
} as const;

export type Config = typeof config;
