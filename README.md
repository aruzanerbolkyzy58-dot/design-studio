# Дизайн-студия «Модуль» (`modul.studio`)

Клиент-серверное веб-приложение портфолио вымышленной дизайн-студии **«Модуль»** с публичной витриной проектов, формой приёма заявок и защищённой панелью управления `/admin`.

> Все названия компаний, имена, контакты и кейсы являются вымышленными. Изображения сгенерированы программно в формате `.webp`.

---

## Технологии

- **Backend**: Node.js, Express, SQLite (`sqlite3`), JWT (`jsonwebtoken`), `bcrypt`, `multer`, `express-rate-limit`, `sharp`
- **Frontend**: React 18, Vite, React Router v6
- **Архитектура сервера**: слоистое разделение на `routes → controllers → services → db` + централизованный обработчик ошибок

---

## Установка и запуск

1. Клонируйте репозиторий и установите зависимости (установятся и серверные, и клиентские пакеты):

```bash
npm install
```

2. Создайте файл `.env` на основе `.env.example`:

```bash
cp .env.example .env
```

*(На Windows PowerShell: `Copy-Item .env.example .env`)*

3. Запустите проект одной командой:

```bash
npm start
```

Команда соберёт фронтенд (`client/dist`), при первом запуске создаст базу данных SQLite, добавит администратора из `.env`, наполнит 16 работами (по 4 в каждой категории) и запустит сайт и API по адресу:

- **Публичный сайт**: http://localhost:3000
- **Панель управления**: http://localhost:3000/admin

### Учебные данные администратора (из `.env.example`)

- **Email**: `admin@modul.studio`
- **Пароль**: `Admin12345!`

---

## REST API

Все ответы возвращаются в JSON. Ошибки имеют единый формат `{ "error": "..." }` с кодами `400`, `401`, `404`, `409`, `429`, `500`.

### Публичные маршруты

| Метод | Адрес | Назначение |
| --- | --- | --- |
| `GET` | `/api/projects` | Список работ (`category`, `featured=true`, `q`, `page`, `limit`) |
| `GET` | `/api/projects/:slug` | Карточка работы, 3 похожие работы (`related`), `prev` и `next` |
| `GET` | `/api/categories` | Категории с количеством работ |
| `GET` | `/api/studio` | Услуги, команда, тексты о студии, контакты, варианты бюджета |
| `POST` | `/api/requests` | Отправка заявки (не более 5 запросов в минуту с одного IP) |

### Административные маршруты (требуется `Authorization: Bearer <token>`)

| Метод | Адрес | Назначение |
| --- | --- | --- |
| `POST` | `/api/auth/login` | Вход администратора, выдача JWT |
| `GET` | `/api/auth/me` | Проверка текущего токена |
| `POST` | `/api/projects` | Создание работы (`409` при повторе `slug`) |
| `PUT` | `/api/projects/:id` | Редактирование работы |
| `DELETE` | `/api/projects/:id` | Удаление работы |
| `POST` | `/api/upload` | Загрузка изображения (`jpg`, `png`, `webp` до 5 МБ) |
| `GET` | `/api/requests` | Список заявок (фильтр `?status=new\|in_progress\|done`) |
| `PATCH` | `/api/requests/:id` | Изменение статуса заявки |
| `DELETE` | `/api/requests/:id` | Удаление заявки |

---

## Скриншоты

> Перед сдачей сохраните скриншоты в папку `docs/screenshots/` с указанными именами:

- Главная страница: `docs/screenshots/home.png`
- Портфолио (`/works`): `docs/screenshots/works.png`
- Страница работы (`/works/:slug`): `docs/screenshots/work-detail.png`
- Панель управления (`/admin`): `docs/screenshots/admin.png`
- Мобильная версия (`375 px`): `docs/screenshots/mobile.png`
