# 🏨 Hostel Management App

Полнофункциональное приложение для управления хостелом с мобильным клиентом (React Native/Expo) и сервером (Node.js/Express).

## 📋 Возможности

### Клиент (Mobile App)
- **Авторизация/Регистрация** - JWT authentication
- **Просмотр номеров** - список с фото, ценами и удобствами
- **Бронирование** - создание, просмотр, отмена бронирований
- **Чат** - реальное время через WebSocket
- **Профиль** - управление аккаунтом

### Сервер (API)
- REST API с Express
- PostgreSQL база данных
- Socket.IO для чата
- JWT авторизация
- Валидация данных

## 🚀 Быстрый старт

### 1. База данных (PostgreSQL)

```bash
# Создайте базу данных
createdb hostel_db

# Импортируйте схему
psql -d hostel_db -f server/database/schema.sql
```

### 2. Сервер

```bash
cd server
npm install

# Настройте .env (порт, DB credentials, JWT secret)
cp .env.example .env

# Запуск
npm run dev
```

Сервер запустится на `http://localhost:5000`

### 3. Клиент

```bash
cd client
npm install

# Настройте .env (API_URL, WS_URL)
# Измените IP на ваш локальный IP адрес

# Запуск
npm start
```

Откройте Expo Go на телефоне или запустите эмулятор.

## 📁 Структура проекта

```
hostel-app/
├── server/                 # Backend
│   ├── config/            # Конфигурация БД
│   ├── controllers/       # Контроллеры
│   ├── middleware/        # Auth, errorHandler
│   ├── models/            # Модели данных
│   ├── routes/            # API роуты
│   ├── database/          # SQL схема
│   └── server.js          # Точка входа
│
└── client/                 # Frontend (React Native)
    ├── src/
    │   ├── api/           # API клиент
    │   ├── components/    # UI компоненты
    │   ├── features/      # Фичи (auth, rooms, booking, chat)
    │   ├── navigation/    # Навигация
    │   ├── store/         # Redux store
    │   ├── theme/         # Темы и стили
    │   └── i18n/          # Локализация
    └── App.js
```

## 🔧 Технологии

**Backend:**
- Node.js + Express
- PostgreSQL + pg
- Socket.IO
- JWT + bcryptjs
- Joi validation

**Frontend:**
- React Native + Expo
- Redux Toolkit
- React Navigation
- Axios
- Socket.IO Client

## 📝 API Endpoints

| Метод | Endpoint | Описание |
|-------|----------|----------|
| POST | `/api/auth/register` | Регистрация |
| POST | `/api/auth/login` | Вход |
| GET | `/api/rooms` | Список номеров |
| POST | `/api/bookings` | Создать бронь |
| GET | `/api/bookings` | Мои брони |

## 👥 Авторы

Создано для управления хостелом с полным циклом бронирования.

## 📄 Лицензия

MIT
