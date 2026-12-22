const multer = require('multer');
const AppError = require('../utils/AppError');

/**
 * Обработчик несуществующих маршрутов API.
 */
function apiNotFoundHandler(req, res, next) {
  next(new AppError('Маршрут API не найден', 404));
}

/**
 * Централизованный обработчик ошибок Express.
 * Всегда возвращает JSON формата { error: "..." }.
 */
function errorHandler(err, req, res, next) {
  if (res.headersSent) {
    return next(err);
  }

  // Ошибки загрузки файлов Multer
  if (err instanceof multer.MulterError) {
    if (err.code === 'LIMIT_FILE_SIZE') {
      return res.status(400).json({ error: 'Размер файла не должен превышать 5 МБ' });
    }
    return res.status(400).json({ error: 'Ошибка загрузки файла' });
  }

  // Некорректный JSON в теле запроса
  if (err.type === 'entity.parse.failed') {
    return res.status(400).json({ error: 'Некорректный формат JSON в теле запроса' });
  }

  if (err instanceof AppError) {
    const payload = { error: err.message };
    if (err.field) {
      payload.field = err.field;
    }
    return res.status(err.statusCode).json(payload);
  }

  console.error('Непредвиденная ошибка сервера:', err);
  return res.status(500).json({ error: 'Внутренняя ошибка сервера' });
}

module.exports = { apiNotFoundHandler, errorHandler };
