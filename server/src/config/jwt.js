import logger from '../utils/logger.js';

const FALLBACK_JWT_SECRET = 'dev-insecure-jwt-secret-change-me';

let hasWarnedAboutFallback = false;

export const getJwtSecret = () => {
  if (process.env.JWT_SECRET) {
    return process.env.JWT_SECRET;
  }

  if (process.env.NODE_ENV === 'production') {
    throw new Error('JWT_SECRET is required in production.');
  }

  if (!hasWarnedAboutFallback) {
    logger.warn('JWT_SECRET not set. Using an insecure development fallback secret.');
    hasWarnedAboutFallback = true;
  }

  return FALLBACK_JWT_SECRET;
};
