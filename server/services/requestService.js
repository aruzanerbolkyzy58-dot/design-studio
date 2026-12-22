const { all, get, run } = require('../db/database');
const AppError = require('../utils/AppError');

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const VALID_STATUSES = new Set(['new', 'in_progress', 'done']);

/**
 * Создаёт новую заявку от посетителя с обязательной серверной валидацией.
 */
async function createRequest(payload) {
  const name = typeof payload.name === 'string' ? payload.name.trim() : '';
  const email = typeof payload.email === 'string' ? payload.email.trim() : '';
  const phone = typeof payload.phone === 'string' ? payload.phone.trim() : '';
  const service = typeof payload.service === 'string' ? payload.service.trim() : '';
  const budget = typeof payload.budget === 'string' ? payload.budget.trim() : '';
  const message = typeof payload.message === 'string' ? payload.message.trim() : '';

  if (!name) {
    throw new AppError('Поле «Имя» (name) обязательно для заполнения', 400, 'name');
  }
  if (!email) {
    throw new AppError('Поле «Email» (email) обязательно для заполнения', 400, 'email');
  }
  if (!EMAIL_REGEX.test(email)) {
    throw new AppError('Поле «Email» (email) имеет неверный формат', 400, 'email');
  }
  if (message.length < 10) {
    throw new AppError(
      'Поле «Описание задачи» (message) должно содержать не менее 10 символов',
      400,
      'message'
    );
  }

  const result = await run(
    `INSERT INTO requests (name, email, phone, service, budget, message, status)
     VALUES (?, ?, ?, ?, ?, ?, 'new')`,
    [name, email, phone, service, budget, message]
  );

  return get('SELECT * FROM requests WHERE id = ?', [result.lastID]);
}

/**
 * Возвращает список заявок с опциональной фильтрацией по статусу и счётчиком новых заявок.
 */
async function listRequests({ status } = {}) {
  let sql = 'SELECT * FROM requests';
  const params = [];

  if (status && status !== 'all') {
    if (!VALID_STATUSES.has(status)) {
      throw new AppError('Некорректный статус фильтрации', 400, 'status');
    }
    sql += ' WHERE status = ?';
    params.push(status);
  }

  sql += ' ORDER BY createdAt DESC, id DESC';

  const items = await all(sql, params);
  const newCountRow = await get("SELECT COUNT(*) AS count FROM requests WHERE status = 'new'");

  return {
    items,
    newCount: newCountRow ? newCountRow.count : 0,
  };
}

/**
 * Обновляет статус заявки (new / in_progress / done).
 */
async function updateRequestStatus(id, status) {
  const requestId = parseInt(id, 10);
  if (!requestId) {
    throw new AppError('Некорректный идентификатор заявки', 400);
  }

  if (!VALID_STATUSES.has(status)) {
    throw new AppError('Недопустимый статус заявки (разрешены: new, in_progress, done)', 400, 'status');
  }

  const existing = await get('SELECT id FROM requests WHERE id = ?', [requestId]);
  if (!existing) {
    throw new AppError('Заявка не найдена', 404);
  }

  await run('UPDATE requests SET status = ? WHERE id = ?', [status, requestId]);
  return get('SELECT * FROM requests WHERE id = ?', [requestId]);
}

/**
 * Удаляет заявку по id.
 */
async function deleteRequest(id) {
  const requestId = parseInt(id, 10);
  if (!requestId) {
    throw new AppError('Некорректный идентификатор заявки', 400);
  }

  const result = await run('DELETE FROM requests WHERE id = ?', [requestId]);
  if (result.changes === 0) {
    throw new AppError('Заявка не найдена', 404);
  }

  return { deleted: true, id: requestId };
}

module.exports = {
  createRequest,
  listRequests,
  updateRequestStatus,
  deleteRequest,
};
