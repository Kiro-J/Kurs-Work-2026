const { Pool } = require('pg');
require('dotenv').config();

const pool = new Pool({
  host: process.env.DB_HOST,
  port: process.env.DB_PORT,
  user: process.env.DB_USER,
  password: process.env.DB_PASSWORD,
  database: process.env.DB_NAME,
  max: 20, // Максимальное количество клиентов в пуле
  idleTimeoutMillis: 30000, // Время ожидания простоя перед закрытием
  connectionTimeoutMillis: 2000, // Таймаут подключения
});

// Проверка подключения при запуске
pool.on('connect', () => {
  console.log('✅ Подключено к базе данных PostgreSQL');
});

pool.on('error', (err) => {
  console.error('❌ Ошибка пула соединений:', err);
  process.exit(-1);
});

module.exports = pool;
