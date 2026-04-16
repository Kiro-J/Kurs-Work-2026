const { Pool } = require('pg');
require('dotenv').config();

const pool = new Pool({
  host: process.env.DB_HOST || 'localhost',
  port: process.env.DB_PORT || 5432,
  database: process.env.DB_NAME || 'hostel_db',
  user: process.env.DB_USER || 'postgres',
  password: process.env.DB_PASSWORD || 'postgres',
});

async function initDB() {
  const client = await pool.connect();
  
  try {
    // Создаем таблицу rooms, если она не существует
    await client.query(`
      CREATE TABLE IF NOT EXISTS rooms (
        id SERIAL PRIMARY KEY,
        room_number VARCHAR(10) NOT NULL UNIQUE,
        type VARCHAR(50) NOT NULL,
        price DECIMAL(10, 2) NOT NULL,
        is_occupied BOOLEAN DEFAULT false,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      )
    `);
    
    console.log('✅ Таблица rooms создана или уже существует');

    // Проверяем, есть ли уже данные
    const countResult = await client.query('SELECT COUNT(*) FROM rooms');
    const count = parseInt(countResult.rows[0].count);

    if (count === 0) {
      // Вставляем тестовые данные
      const mockData = [
        ['101', 'Одноместный', 1500.00, false],
        ['102', 'Двухместный', 2500.00, true],
        ['103', 'Трехместный', 3500.00, false],
        ['201', 'Люкс', 5000.00, false],
        ['202', 'Стандарт', 2000.00, true],
        ['203', 'Эконом', 1200.00, false],
        ['301', 'Семейный', 4500.00, false],
        ['302', 'Одноместный', 1600.00, true],
      ];

      for (const [roomNumber, type, price, isOccupied] of mockData) {
        await client.query(
          `INSERT INTO rooms (room_number, type, price, is_occupied) 
           VALUES ($1, $2, $3, $4)`,
          [roomNumber, type, price, isOccupied]
        );
      }
      
      console.log('✅ Тестовые данные успешно добавлены');
    } else {
      console.log(`ℹ️ В базе уже есть ${count} записей`);
    }

  } catch (error) {
    console.error('❌ Ошибка при инициализации БД:', error);
  } finally {
    client.release();
    await pool.end();
  }
}

initDB();
