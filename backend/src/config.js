import 'dotenv/config';

const config = {
  port: parseInt(process.env.PORT || '3000', 10),
  jwtSecret: process.env.JWT_SECRET,
  jwtExpiresIn: '24h',
  encryptionSecret: process.env.ENCRYPTION_SECRET,
  adminUsername: process.env.ADMIN_USERNAME || 'admin',
  adminPassword: process.env.ADMIN_PASSWORD,
  anthropicBaseUrl: 'https://api.anthropic.com',
  corsOrigin: process.env.CORS_ORIGIN || true,
  rateLimit: {
    max: 100,
    timeWindow: '1 minute',
  },
};

export default config;
