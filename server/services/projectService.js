const { all, get, run } = require('../db/database');
const { CATEGORIES } = require('../db/studioData');
const AppError = require('../utils/AppError');

function safeJsonParse(raw, fallback) {
  if (typeof raw !== 'string') return raw || fallback;
  try {
    return JSON.parse(raw);
  } catch {
    return fallback;
  }
}

/**
 * Преобразует строку БД в объект проекта для API.
 */
function mapProjectRow(row) {
  if (!row) return null;
  const parsedDescription = safeJsonParse(row.description, null);
  const description =
    parsedDescription && typeof parsedDescription === 'object'
      ? parsedDescription
      : { task: String(row.description || ''), solution: '', result: '' };

  return {
    id: row.id,
    title: row.title,
    slug: row.slug,
    category: row.category,
    client: row.client,
    year: row.year,
    shortDescription: row.shortDescription,
    description,
    cover: row.cover,
    images: safeJsonParse(row.images, []),
    tags: safeJsonParse(row.tags, []),
    isFeatured: Boolean(row.isFeatured),
    createdAt: row.createdAt,
  };
}

/**
 * Преобразует category (slug вроде 'branding' или название 'Брендинг') к каноническому названию категории.
 */
function resolveCategoryName(categoryParam) {
  if (!categoryParam) return '';
  const trimmed = String(categoryParam).trim();
  const bySlug = CATEGORIES.find((c) => c.slug.toLowerCase() === trimmed.toLowerCase());
  if (bySlug) return bySlug.name;
  const byName = CATEGORIES.find((c) => c.name.toLowerCase() === trimmed.toLowerCase());
  return byName ? byName.name : trimmed;
}

/**
 * Возвращает список проектов с фильтрацией и пагинацией.
 */
async function listProjects({ category, featured, q, page = 1, limit = 6 } = {}) {
  const conditions = [];
  const params = [];

  if (category && category !== 'all') {
    const resolvedCategory = resolveCategoryName(category);
    conditions.push('category = ?');
    params.push(resolvedCategory);
  }

  if (featured === 'true' || featured === true) {
    conditions.push('isFeatured = 1');
  }

  if (q && String(q).trim()) {
    const pattern = `%${String(q).trim().toLowerCase()}%`;
    conditions.push('(LOWER(title) LIKE ? OR LOWER(tags) LIKE ?)');
    params.push(pattern, pattern);
  }

  const whereClause = conditions.length > 0 ? `WHERE ${conditions.join(' AND ')}` : '';
  const safePage = Math.max(1, parseInt(page, 10) || 1);
  const safeLimit = Math.min(100, Math.max(1, parseInt(limit, 10) || 6));
  const offset = (safePage - 1) * safeLimit;

  const countRow = await get(`SELECT COUNT(*) AS total FROM projects ${whereClause}`, params);
  const total = countRow ? countRow.total : 0;

  const rows = await all(
    `SELECT * FROM projects ${whereClause}
     ORDER BY isFeatured DESC, year DESC, id DESC
     LIMIT ? OFFSET ?`,
    [...params, safeLimit, offset]
  );

  const items = rows.map(mapProjectRow);
  return {
    items,
    total,
    page: safePage,
    limit: safeLimit,
    hasMore: offset + items.length < total,
  };
}

/**
 * Возвращает одну работу по slug, а также 3 похожие работы и ссылки на соседние (prev/next).
 */
async function getProjectBySlug(slug) {
  const row = await get('SELECT * FROM projects WHERE slug = ?', [slug]);
  if (!row) {
    throw new AppError('Работа не найдена', 404);
  }

  const project = mapProjectRow(row);

  // 3 похожие работы из той же категории; если меньше 3 — добираем из других категорий
  const sameCategoryRows = await all(
    'SELECT * FROM projects WHERE category = ? AND id != ? ORDER BY isFeatured DESC, id DESC LIMIT 3',
    [project.category, project.id]
  );

  let relatedRows = [...sameCategoryRows];
  if (relatedRows.length < 3) {
    const excludeIds = [project.id, ...relatedRows.map((r) => r.id)];
    const placeholders = excludeIds.map(() => '?').join(', ');
    const extraRows = await all(
      `SELECT * FROM projects WHERE id NOT IN (${placeholders}) ORDER BY isFeatured DESC, id DESC LIMIT ?`,
      [...excludeIds, 3 - relatedRows.length]
    );
    relatedRows = [...relatedRows, ...extraRows];
  }

  // Предыдущая и следующая работы в общем упорядоченном списке
  const ordered = await all(
    'SELECT id, slug, title, category FROM projects ORDER BY isFeatured DESC, year DESC, id DESC'
  );
  const currentIndex = ordered.findIndex((item) => item.id === project.id);
  const prev = currentIndex > 0 ? ordered[currentIndex - 1] : null;
  const next = currentIndex >= 0 && currentIndex < ordered.length - 1 ? ordered[currentIndex + 1] : null;

  return {
    ...project,
    related: relatedRows.map(mapProjectRow),
    prev,
    next,
  };
}

/**
 * Возвращает категории с количеством работ в каждой.
 */
async function getCategoriesWithCounts() {
  const counts = await all('SELECT category, COUNT(*) AS count FROM projects GROUP BY category');
  const countMap = new Map(counts.map((c) => [c.category, c.count]));

  return CATEGORIES.map((cat) => ({
    name: cat.name,
    slug: cat.slug,
    count: countMap.get(cat.name) || 0,
  }));
}

function normalizeProjectPayload(payload) {
  const title = typeof payload.title === 'string' ? payload.title.trim() : '';
  const slug = typeof payload.slug === 'string' ? payload.slug.trim().toLowerCase() : '';
  const category = resolveCategoryName(payload.category);
  const cover = typeof payload.cover === 'string' ? payload.cover.trim() : '';
  const client = typeof payload.client === 'string' ? payload.client.trim() : '';
  const year = parseInt(payload.year, 10) || new Date().getFullYear();
  const shortDescription =
    typeof payload.shortDescription === 'string' ? payload.shortDescription.trim().slice(0, 150) : '';

  if (!title) throw new AppError('Поле title обязательно для заполнения', 400, 'title');
  if (!slug) throw new AppError('Поле slug обязательно для заполнения', 400, 'slug');
  if (!/^[a-z0-9-]+$/.test(slug)) {
    throw new AppError('Поле slug может содержать только латинские буквы, цифры и дефис', 400, 'slug');
  }
  if (!category) throw new AppError('Поле category обязательно для заполнения', 400, 'category');
  if (!cover) throw new AppError('Поле cover обязательно для заполнения', 400, 'cover');

  let descriptionObj = { task: '', solution: '', result: '' };
  if (typeof payload.description === 'string') {
    descriptionObj = { task: payload.description.trim(), solution: '', result: '' };
  } else if (payload.description && typeof payload.description === 'object') {
    descriptionObj = {
      task: String(payload.description.task || '').trim(),
      solution: String(payload.description.solution || '').trim(),
      result: String(payload.description.result || '').trim(),
    };
  }

  const images = Array.isArray(payload.images)
    ? payload.images.map((item) => String(item).trim()).filter(Boolean)
    : [];

  const tags = Array.isArray(payload.tags)
    ? payload.tags.map((item) => String(item).trim()).filter(Boolean)
    : typeof payload.tags === 'string'
      ? payload.tags
          .split(',')
          .map((t) => t.trim())
          .filter(Boolean)
      : [];

  const isFeatured = Boolean(payload.isFeatured);

  return {
    title,
    slug,
    category,
    client,
    year,
    shortDescription,
    description: JSON.stringify(descriptionObj),
    cover,
    images: JSON.stringify(images),
    tags: JSON.stringify(tags),
    isFeatured: isFeatured ? 1 : 0,
  };
}

/**
 * Создаёт новую работу. При совпадении slug возвращает 409.
 */
async function createProject(payload) {
  const data = normalizeProjectPayload(payload);

  const duplicate = await get('SELECT id FROM projects WHERE slug = ?', [data.slug]);
  if (duplicate) {
    throw new AppError('Работа с таким slug уже существует', 409, 'slug');
  }

  const result = await run(
    `INSERT INTO projects
     (title, slug, category, client, year, shortDescription, description, cover, images, tags, isFeatured)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
    [
      data.title,
      data.slug,
      data.category,
      data.client,
      data.year,
      data.shortDescription,
      data.description,
      data.cover,
      data.images,
      data.tags,
      data.isFeatured,
    ]
  );

  const created = await get('SELECT * FROM projects WHERE id = ?', [result.lastID]);
  return mapProjectRow(created);
}

/**
 * Обновляет существующую работу по id.
 */
async function updateProject(id, payload) {
  const projectId = parseInt(id, 10);
  if (!projectId) {
    throw new AppError('Некорректный идентификатор работы', 400);
  }

  const existing = await get('SELECT * FROM projects WHERE id = ?', [projectId]);
  if (!existing) {
    throw new AppError('Работа не найдена', 404);
  }

  const data = normalizeProjectPayload(payload);

  const duplicate = await get('SELECT id FROM projects WHERE slug = ? AND id != ?', [
    data.slug,
    projectId,
  ]);
  if (duplicate) {
    throw new AppError('Работа с таким slug уже существует', 409, 'slug');
  }

  await run(
    `UPDATE projects
     SET title = ?, slug = ?, category = ?, client = ?, year = ?,
         shortDescription = ?, description = ?, cover = ?, images = ?, tags = ?, isFeatured = ?
     WHERE id = ?`,
    [
      data.title,
      data.slug,
      data.category,
      data.client,
      data.year,
      data.shortDescription,
      data.description,
      data.cover,
      data.images,
      data.tags,
      data.isFeatured,
      projectId,
    ]
  );

  const updated = await get('SELECT * FROM projects WHERE id = ?', [projectId]);
  return mapProjectRow(updated);
}

/**
 * Удаляет работу по id.
 */
async function deleteProject(id) {
  const projectId = parseInt(id, 10);
  if (!projectId) {
    throw new AppError('Некорректный идентификатор работы', 400);
  }

  const result = await run('DELETE FROM projects WHERE id = ?', [projectId]);
  if (result.changes === 0) {
    throw new AppError('Работа не найдена', 404);
  }

  return { deleted: true, id: projectId };
}

module.exports = {
  listProjects,
  getProjectBySlug,
  getCategoriesWithCounts,
  createProject,
  updateProject,
  deleteProject,
};
