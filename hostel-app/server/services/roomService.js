const pool = require('../config/database');

/**
 * Сервис управления номерами
 * Отвечает за CRUD операции с номерами и проверку доступности
 */
class RoomService {
  /**
   * Получение списка всех номеров с фильтрацией
   * @param {Object} filters - Параметры фильтрации
   * @returns {Promise<Array>} - Список номеров
   */
  async getAllRooms({ minPrice, maxPrice, capacity, available } = {}) {
    let query = 'SELECT * FROM rooms WHERE 1=1';
    const values = [];
    let paramIndex = 1;

    if (minPrice !== undefined) {
      query += ` AND price_per_night >= $${paramIndex}`;
      values.push(minPrice);
      paramIndex++;
    }

    if (maxPrice !== undefined) {
      query += ` AND price_per_night <= $${paramIndex}`;
      values.push(maxPrice);
      paramIndex++;
    }

    if (capacity !== undefined) {
      query += ` AND capacity >= $${paramIndex}`;
      values.push(capacity);
      paramIndex++;
    }

    if (available !== undefined) {
      query += ` AND is_available = $${paramIndex}`;
      values.push(available);
      paramIndex++;
    }

    query += ' ORDER BY price_per_night ASC';

    const result = await pool.query(query, values);
    return result.rows;
  }

  /**
   * Получение номера по ID
   * @param {string} id - ID номера
   * @returns {Promise<Object>} - Данные номера
   */
  async getRoomById(id) {
    const result = await pool.query('SELECT * FROM rooms WHERE id = $1', [id]);
    
    if (result.rows.length === 0) {
      const error = new Error('Room not found');
      error.statusCode = 404;
      throw error;
    }

    return result.rows[0];
  }

  /**
   * Проверка доступности номера на указанные даты
   * @param {string} roomId - ID номера
   * @param {Date} checkIn - Дата заезда
   * @param {Date} checkOut - Дата выезда
   * @returns {Promise<boolean>} - Доступен ли номер
   */
  async checkAvailability(roomId, checkIn, checkOut) {
    const result = await pool.query(
      `SELECT COUNT(*) as count FROM bookings 
       WHERE room_id = $1 
       AND status NOT IN ('cancelled')
       AND (
         (check_in_date BETWEEN $2 AND $3) OR
         (check_out_date BETWEEN $2 AND $3) OR
         (check_in_date <= $2 AND check_out_date >= $3)
       )`,
      [roomId, checkIn, checkOut]
    );

    return parseInt(result.rows[0].count) === 0;
  }

  /**
   * Создание нового номера (только админ)
   * @param {Object} roomData - Данные номера
   * @returns {Promise<Object>} - Созданный номер
   */
  async createRoom(roomData) {
    const { title, description, price_per_night, capacity, bed_type, amenities, images } = roomData;
    
    const result = await pool.query(
      `INSERT INTO rooms (title, description, price_per_night, capacity, bed_type, amenities, images)
       VALUES ($1, $2, $3, $4, $5, $6, $7)
       RETURNING *`,
      [title, description, price_per_night, capacity, bed_type, JSON.stringify(amenities || []), images || []]
    );

    return result.rows[0];
  }

  /**
   * Обновление номера (только админ)
   * @param {string} id - ID номера
   * @param {Object} roomData - Новые данные
   * @returns {Promise<Object>} - Обновленный номер
   */
  async updateRoom(id, roomData) {
    const fields = [];
    const values = [];
    let paramIndex = 1;

    for (const [key, value] of Object.entries(roomData)) {
      if (['title', 'description', 'price_per_night', 'capacity', 'bed_type', 'is_available'].includes(key)) {
        fields.push(`${key} = $${paramIndex}`);
        values.push(value);
        paramIndex++;
      }
    }

    if (fields.length === 0) {
      const error = new Error('No valid fields to update');
      error.statusCode = 400;
      throw error;
    }

    values.push(id);
    
    const query = `UPDATE rooms SET ${fields.join(', ')}, updated_at = CURRENT_TIMESTAMP 
                   WHERE id = $${paramIndex} RETURNING *`;

    const result = await pool.query(query, values);

    if (result.rows.length === 0) {
      const error = new Error('Room not found');
      error.statusCode = 404;
      throw error;
    }

    return result.rows[0];
  }
}

module.exports = new RoomService();
