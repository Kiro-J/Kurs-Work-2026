const pool = require('../config/database');
const roomService = require('./roomService');

/**
 * Сервис управления бронированиями
 * Отвечает за создание, получение и отмену бронирований
 */
class BookingService {
  /**
   * Создание нового бронирования
   * Использует транзакцию для целостности данных
   * @param {Object} bookingData - Данные бронирования
   * @returns {Promise<Object>} - Созданное бронирование
   */
  async createBooking({ userId, roomId, checkInDate, checkOutDate, specialRequests }) {
    const client = await pool.connect();

    try {
      await client.query('BEGIN');

      // Проверка существования номера
      const roomCheck = await client.query('SELECT price_per_night FROM rooms WHERE id = $1', [roomId]);
      if (roomCheck.rows.length === 0) {
        const error = new Error('Room not found');
        error.statusCode = 404;
        throw error;
      }

      const pricePerNight = parseFloat(roomCheck.rows[0].price_per_night);

      // Проверка доступности
      const isAvailable = await roomService.checkAvailability(roomId, checkInDate, checkOutDate);
      if (!isAvailable) {
        const error = new Error('Room is not available for selected dates');
        error.statusCode = 409;
        throw error;
      }

      // Расчет общей стоимости
      const checkIn = new Date(checkInDate);
      const checkOut = new Date(checkOutDate);
      const nights = Math.ceil((checkOut - checkIn) / (1000 * 60 * 60 * 24));
      const totalPrice = pricePerNight * nights;

      // Создание бронирования
      const result = await client.query(
        `INSERT INTO bookings (user_id, room_id, check_in_date, check_out_date, total_price, special_requests)
         VALUES ($1, $2, $3, $4, $5, $6)
         RETURNING *`,
        [userId, roomId, checkInDate, checkOutDate, totalPrice, specialRequests || null]
      );

      await client.query('COMMIT');
      return result.rows[0];
    } catch (error) {
      await client.query('ROLLBACK');
      throw error;
    } finally {
      client.release();
    }
  }

  /**
   * Получение всех бронирований пользователя
   * @param {string} userId - ID пользователя
   * @returns {Promise<Array>} - Список бронирований
   */
  async getUserBookings(userId) {
    const result = await pool.query(
      `SELECT b.*, r.title as room_title, r.images 
       FROM bookings b
       JOIN rooms r ON b.room_id = r.id
       WHERE b.user_id = $1
       ORDER BY b.created_at DESC`,
      [userId]
    );

    return result.rows;
  }

  /**
   * Получение бронирования по ID
   * @param {string} id - ID бронирования
   * @param {string} userId - ID владельца (для проверки прав)
   * @returns {Promise<Object>} - Данные бронирования
   */
  async getBookingById(id, userId) {
    const result = await pool.query(
      `SELECT b.*, r.title as room_title, r.description, r.images 
       FROM bookings b
       JOIN rooms r ON b.room_id = r.id
       WHERE b.id = $1 AND b.user_id = $2`,
      [id, userId]
    );

    if (result.rows.length === 0) {
      const error = new Error('Booking not found or access denied');
      error.statusCode = 404;
      throw error;
    }

    return result.rows[0];
  }

  /**
   * Отмена бронирования
   * @param {string} id - ID бронирования
   * @param {string} userId - ID пользователя
   * @returns {Promise<Object>} - Обновленное бронирование
   */
  async cancelBooking(id, userId) {
    const result = await pool.query(
      `UPDATE bookings 
       SET status = 'cancelled', updated_at = CURRENT_TIMESTAMP
       WHERE id = $1 AND user_id = $2 AND status NOT IN ('cancelled', 'completed')
       RETURNING *`,
      [id, userId]
    );

    if (result.rows.length === 0) {
      const error = new Error('Booking not found or cannot be cancelled');
      error.statusCode = 400;
      throw error;
    }

    return result.rows[0];
  }

  /**
   * Подтверждение оплаты (вызывается после успешной оплаты)
   * @param {string} id - ID бронирования
   * @param {string} paymentIntentId - ID платежной транзакции
   * @returns {Promise<Object>} - Обновленное бронирование
   */
  async confirmPayment(id, paymentIntentId) {
    const result = await pool.query(
      `UPDATE bookings 
       SET status = 'confirmed', payment_status = 'paid', payment_intent_id = $1, updated_at = CURRENT_TIMESTAMP
       WHERE id = $2
       RETURNING *`,
      [paymentIntentId, id]
    );

    if (result.rows.length === 0) {
      const error = new Error('Booking not found');
      error.statusCode = 404;
      throw error;
    }

    return result.rows[0];
  }

  /**
   * Получение всех бронирований (для админа)
   * @returns {Promise<Array>} - Список всех бронирований
   */
  async getAllBookings() {
    const result = await pool.query(
      `SELECT b.*, r.title as room_title, u.name as user_name, u.email as user_email
       FROM bookings b
       JOIN rooms r ON b.room_id = r.id
       JOIN users u ON b.user_id = u.id
       ORDER BY b.created_at DESC`
    );

    return result.rows;
  }
}

module.exports = new BookingService();
