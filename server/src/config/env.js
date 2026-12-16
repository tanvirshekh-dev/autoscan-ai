import dotenv from 'dotenv';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

dotenv.config({ path: path.resolve(__dirname, '../../.env') });

export const env = {
  nodeEnv: process.env.NODE_ENV || 'development',
  port: Number(process.env.PORT) || 5000,
  clientUrl: process.env.CLIENT_URL || 'http://localhost:5173',
  mongodbUri: process.env.MONGODB_URI || '',
  useInMemoryDb: process.env.USE_IN_MEMORY_DB !== 'false',
  jwtSecret: process.env.JWT_ACCESS_SECRET || 'autoscan-dev-jwt-secret-change-in-production-32chars',
  jwtExpiresIn: process.env.JWT_EXPIRES_IN || '7d',
  cookieName: process.env.COOKIE_NAME || 'autoscan_token',
  cookieSecure: process.env.COOKIE_SECURE === 'true',
  resetTokenExpiresMinutes: Number(process.env.RESET_TOKEN_EXPIRES_MINUTES) || 30,
  cloudinary: {
    cloudName: process.env.CLOUDINARY_CLOUD_NAME || '',
    apiKey: process.env.CLOUDINARY_API_KEY || '',
    apiSecret: process.env.CLOUDINARY_API_SECRET || '',
  },
  aiServiceUrl: process.env.AI_SERVICE_URL || 'http://localhost:8000',
  aiServiceInternalKey: process.env.AI_SERVICE_INTERNAL_KEY || 'autoscan-internal-dev-key',
  aiRequestTimeoutMs: Number(process.env.AI_REQUEST_TIMEOUT_MS) || 30000,
  aiAllowLocalDevMock: process.env.AI_ALLOW_LOCAL_DEV_MOCK !== 'false',
  maxFileSizeMb: Number(process.env.MAX_FILE_SIZE_MB) || 10,
  maxImagesPerInspection: Number(process.env.MAX_IMAGES_PER_INSPECTION) || 6,
  rateLimitWindowMs: Number(process.env.RATE_LIMIT_WINDOW_MS) || 15 * 60 * 1000,
  rateLimitMaxRequests: Number(process.env.RATE_LIMIT_MAX_REQUESTS) || 300,
};
