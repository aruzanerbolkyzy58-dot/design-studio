const path = require('path');
const dotenv = require('dotenv');

// Загружаем переменные из корневого .env файла
dotenv.config({ path: path.resolve(__dirname, '../../.env') });

const config = {
  port: Number(process.env.PORT) || 3000,
  jwtSecret: process.env.JWT_SECRET || 'modul_studio_fallback_secret_change_me',
  jwtExpiresIn: process.env.JWT_EXPIRES_IN || '7d',
  adminEmail: process.env.ADMIN_EMAIL || 'admin@modul.studio',
  adminPassword: process.env.ADMIN_PASSWORD || 'Admin12345!',
  dbPath: path.resolve(__dirname, '../..', process.env.DB_PATH || './server/db/studio.sqlite'),
};

module.exports = config;
