/**
 * Кастомный класс ошибки приложения для возврата корректных HTTP-статусов из сервисов и контроллеров.
 */
class AppError extends Error {
  constructor(message, statusCode = 500, field = null) {
    super(message);
    this.statusCode = statusCode;
    this.field = field;
    this.name = 'AppError';
  }
}

module.exports = AppError;
