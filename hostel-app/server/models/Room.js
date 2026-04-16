const pool = require('../config/database');

class Room {
  static async findAll() {
    const query = `
      SELECT id, room_number, type, price, is_occupied, created_at
      FROM rooms
      ORDER BY room_number
    `;
    const result = await pool.query(query);
    return result.rows;
  }

  static async findByNumber(roomNumber) {
    const query = `
      SELECT id, room_number, type, price, is_occupied, created_at
      FROM rooms
      WHERE room_number = $1
    `;
    const result = await pool.query(query, [roomNumber]);
    return result.rows[0];
  }

  static async checkAvailability(roomNumber, checkIn, checkOut) {
    // For simple implementation, just check is_occupied status
    const query = `
      SELECT is_occupied FROM rooms
      WHERE room_number = $1
    `;
    const result = await pool.query(query, [roomNumber]);
    if (result.rows.length === 0) return false;
    return !result.rows[0].is_occupied;
  }

  static async getStatus(roomNumber) {
    const query = `
      SELECT is_occupied as status, created_at as status_datetime
      FROM rooms
      WHERE room_number = $1
    `;
    const result = await pool.query(query, [roomNumber]);
    return result.rows[0];
  }
}

module.exports = Room;
