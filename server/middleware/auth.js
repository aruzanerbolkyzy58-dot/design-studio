const jwt = require('jsonwebtoken');
const config = require('../config/env');
const AppError = require('../utils/AppError');

/**
 * Проверяет JWT-токен в заголовке Authorization: Bearer <token>.
 * При отсутствии, истечении или неверной подписи возвращает 401.
 */
function requireAuth(req, res, next) {
  const authHeader = req.headers.authorization || '';
  if (!authHeader.startsWith('Bearer ')) {
    return next(new AppError('Требуется авторизация', 401));
  }

  const token = authHeader.slice(7).trim();
  if (!token) {
    return next(new AppError('Токен авторизации отсутствует', 401));
  }

  try {
    const decoded = jwt.verify(token, config.jwtSecret);
    req.admin = { id: decoded.id, email: decoded.email };
    return next();
  } catch (err) {
    return next(new AppError('Сессия истекла или токен недействителен', 401));
  }
}

module.exports = { requireAuth };
