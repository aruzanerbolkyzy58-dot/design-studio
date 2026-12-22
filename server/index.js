const config = require('./config/env');
const { initDatabase } = require('./db/initDb');
const { createApp } = require('./app');

async function startServer() {
  try {
    const dbSummary = await initDatabase();
    console.log('База данных готова:', dbSummary);

    const app = createApp();
    app.listen(config.port, () => {
      console.log(`Сервер запущен на http://localhost:${config.port}`);
    });
  } catch (err) {
    console.error('Критическая ошибка запуска сервера:', err);
    process.exit(1);
  }
}

startServer();
