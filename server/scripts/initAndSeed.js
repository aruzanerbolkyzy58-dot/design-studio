const { initDatabase } = require('../db/initDb');

initDatabase()
  .then((summary) => {
    console.log('Инициализация БД завершена:', summary);
    process.exit(0);
  })
  .catch((err) => {
    console.error('Ошибка инициализации БД:', err);
    process.exit(1);
  });
