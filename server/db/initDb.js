const bcrypt = require('bcrypt');
const config = require('../config/env');
const { exec, get, run } = require('./database');
const SEED_PROJECTS = require('./seedData');
const { generateAllImages } = require('../scripts/generateImages');

const SCHEMA_SQL = `
  CREATE TABLE IF NOT EXISTS admins (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    email TEXT NOT NULL UNIQUE,
    passwordHash TEXT NOT NULL,
    createdAt DATETIME DEFAULT CURRENT_TIMESTAMP
  );

  CREATE TABLE IF NOT EXISTS projects (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    title TEXT NOT NULL,
    slug TEXT NOT NULL UNIQUE,
    category TEXT NOT NULL,
    client TEXT NOT NULL DEFAULT '',
    year INTEGER NOT NULL DEFAULT 2025,
    shortDescription TEXT NOT NULL DEFAULT '',
    description TEXT NOT NULL DEFAULT '{}',
    cover TEXT NOT NULL,
    images TEXT NOT NULL DEFAULT '[]',
    tags TEXT NOT NULL DEFAULT '[]',
    isFeatured INTEGER NOT NULL DEFAULT 0,
    createdAt DATETIME DEFAULT CURRENT_TIMESTAMP
  );

  CREATE TABLE IF NOT EXISTS requests (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    name TEXT NOT NULL,
    email TEXT NOT NULL,
    phone TEXT DEFAULT '',
    service TEXT NOT NULL DEFAULT '',
    budget TEXT NOT NULL DEFAULT '',
    message TEXT NOT NULL,
    status TEXT NOT NULL DEFAULT 'new' CHECK (status IN ('new', 'in_progress', 'done')),
    createdAt DATETIME DEFAULT CURRENT_TIMESTAMP
  );
`;

/**
 * Создаёт администратора из .env при его отсутствии в БД.
 */
async function ensureAdminExists() {
  const existingAdmin = await get('SELECT id FROM admins WHERE email = ?', [config.adminEmail]);
  if (existingAdmin) return false;

  const passwordHash = await bcrypt.hash(config.adminPassword, 10);
  await run('INSERT INTO admins (email, passwordHash) VALUES (?, ?)', [
    config.adminEmail,
    passwordHash,
  ]);
  return true;
}

/**
 * Наполняет таблицу projects начальными 16 работами при первом запуске.
 */
async function seedProjectsIfEmpty() {
  const row = await get('SELECT COUNT(*) AS count FROM projects');
  if (row && row.count > 0) return 0;

  let inserted = 0;
  for (const item of SEED_PROJECTS) {
    await run(
      `INSERT INTO projects
       (title, slug, category, client, year, shortDescription, description, cover, images, tags, isFeatured)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [
        item.title,
        item.slug,
        item.category,
        item.client,
        item.year,
        item.shortDescription.slice(0, 150),
        JSON.stringify(item.description),
        item.cover,
        JSON.stringify(item.images),
        JSON.stringify(item.tags),
        item.isFeatured ? 1 : 0,
      ]
    );
    inserted += 1;
  }
  return inserted;
}

/**
 * Добавляет 2 демонстрационные заявки при первом запуске, чтобы панель /admin не была пустой.
 */
async function seedRequestsIfEmpty() {
  const row = await get('SELECT COUNT(*) AS count FROM requests');
  if (row && row.count > 0) return 0;

  const demoRequests = [
    {
      name: 'Тимур Алиев',
      email: 'aliev@steppetea.example',
      phone: '+7 (701) 450-11-22',
      service: 'Брендинг и айдентика',
      budget: '800 000 – 1 800 000 ₸',
      message: 'Нужен логотип и упаковка для новой линейки травяного чая из пяти вкусов.',
      status: 'new',
    },
    {
      name: 'Мадина Белова',
      email: 'belova@klen-studio.example',
      phone: '',
      service: 'Веб-сайты и цифровые витрины',
      budget: '1 800 000 – 3 500 000 ₸',
      message: 'Хотим обновить корпоративный сайт и добавить каталог проектов с фильтрацией.',
      status: 'in_progress',
    },
  ];

  for (const reqItem of demoRequests) {
    await run(
      `INSERT INTO requests (name, email, phone, service, budget, message, status)
       VALUES (?, ?, ?, ?, ?, ?, ?)`,
      [
        reqItem.name,
        reqItem.email,
        reqItem.phone,
        reqItem.service,
        reqItem.budget,
        reqItem.message,
        reqItem.status,
      ]
    );
  }
  return demoRequests.length;
}

/**
 * Полная инициализация БД и начальных ресурсов при старте сервера.
 */
async function initDatabase() {
  await exec(SCHEMA_SQL);
  await generateAllImages({ force: false });
  const adminCreated = await ensureAdminExists();
  const projectsSeeded = await seedProjectsIfEmpty();
  const requestsSeeded = await seedRequestsIfEmpty();

  return { adminCreated, projectsSeeded, requestsSeeded };
}

module.exports = { initDatabase };
