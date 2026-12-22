const fs = require('fs');
const path = require('path');
const express = require('express');

const authRoutes = require('./routes/authRoutes');
const projectRoutes = require('./routes/projectRoutes');
const requestRoutes = require('./routes/requestRoutes');
const uploadRoutes = require('./routes/uploadRoutes');
const publicRoutes = require('./routes/publicRoutes');
const { UPLOADS_DIR } = require('./middleware/upload');
const { apiNotFoundHandler, errorHandler } = require('./middleware/errorHandler');

function createApp() {
  const app = express();

  app.use(express.json({ limit: '2mb' }));
  app.use(express.urlencoded({ extended: true }));

  // Статические изображения проекта и пользовательские загрузки
  app.use('/images', express.static(path.resolve(__dirname, './public/images')));
  app.use('/uploads', express.static(UPLOADS_DIR));

  // Маршруты REST API
  app.use('/api/auth', authRoutes);
  app.use('/api/projects', projectRoutes);
  app.use('/api/requests', requestRoutes);
  app.use('/api/upload', uploadRoutes);
  app.use('/api', publicRoutes);

  // Неизвестные API-маршруты возвращают JSON 404
  app.use('/api', apiNotFoundHandler);

  // Раздача собранного React-приложения и SPA fallback для прямых переходов
  const clientDistDir = path.resolve(__dirname, '../client/dist');
  if (fs.existsSync(clientDistDir)) {
    app.use(express.static(clientDistDir));
    app.get('*', (req, res) => {
      res.sendFile(path.join(clientDistDir, 'index.html'));
    });
  } else {
    app.get('/', (req, res) => {
      res.json({ message: 'API студии «Модуль» работает. Сборка client/dist ещё не выполнена.' });
    });
  }

  // Централизованный обработчик ошибок
  app.use(errorHandler);

  return app;
}

module.exports = { createApp };
