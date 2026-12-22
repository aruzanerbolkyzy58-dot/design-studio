const bcrypt = require('bcrypt');
const jwt = require('jsonwebtoken');
const config = require('../config/env');
const { get } = require('../db/database');
const AppError = require('../utils/AppError');

/**
 * Аутентификация администратора по email и паролю.
 * Возвращает JWT и базовые данные администратора.
 */
async function loginAdmin({ email, password }) {
  const normalizedEmail = typeof email === 'string' ? email.trim().toLowerCase() : '';
  const rawPassword = typeof password === 'string' ? password : '';

  if (!normalizedEmail) {
    throw new AppError('Укажите email', 400, 'email');
  }
  if (!rawPassword) {
    throw new AppError('Укажите пароль', 400, 'password');
  }

  const admin = await get('SELECT id, email, passwordHash FROM admins WHERE LOWER(email) = ?', [
    normalizedEmail,
  ]);

  if (!admin) {
    throw new AppError('Неверный email или пароль', 401);
  }

  const isMatch = await bcrypt.compare(rawPassword, admin.passwordHash);
  if (!isMatch) {
    throw new AppError('Неверный email или пароль', 401);
  }

  const token = jwt.sign(
    { id: admin.id, email: admin.email },
    config.jwtSecret,
    { expiresIn: config.jwtExpiresIn }
  );

  return {
    token,
    admin: {
      id: admin.id,
      email: admin.email,
    },
  };
}

module.exports = { loginAdmin };
