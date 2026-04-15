const pool = require('../config/database');

class Room {
  static async findAll() {
    const query = `
      SELECT r.*, rt.type_name,
        ARRAY_AGG(m.metric_name) FILTER (WHERE m.metric_name IS NOT NULL) as metrics
      FROM rooms r
      JOIN room_types rt ON r.room_type_id = rt.room_type_id
      LEFT JOIN room_type_metrics rtm ON r.room_type_id = rtm.room_type_id
      LEFT JOIN metrics m ON rtm.metric_id = m.metric_id
      WHERE r.is_active = TRUE
      GROUP BY r.room_number, rt.type_name
      ORDER BY r.room_number
    `;
    const result = await pool.query(query);
    return result.rows;
  }

  static async findByNumber(roomNumber) {
    const query = `
      SELECT r.*, rt.type_name,
        ARRAY_AGG(m.metric_name) FILTER (WHERE m.metric_name IS NOT NULL) as metrics
      FROM rooms r
      JOIN room_types rt ON r.room_type_id = rt.room_type_id
      LEFT JOIN room_type_metrics rtm ON r.room_type_id = rtm.room_type_id
      LEFT JOIN metrics m ON rtm.metric_id = m.metric_id
      WHERE r.room_number = $1
      GROUP BY r.room_number, rt.type_name
    `;
    const result = await pool.query(query, [roomNumber]);
    return result.rows[0];
  }

  static async checkAvailability(roomNumber, checkIn, checkOut) {
    const query = `
      SELECT COUNT(*) as count FROM bookings
      WHERE room_number = $1
        AND status != 'cancelled'
        AND (
          (check_in_date <= $2 AND check_out_date >= $3) OR
          (check_in_date <= $3 AND check_out_date >= $2)
        )
    `;
    const result = await pool.query(query, [roomNumber, checkIn, checkOut]);
    return parseInt(result.rows[0].count) === 0;
  }

  static async getStatus(roomNumber) {
    const query = `
      SELECT status, status_datetime FROM room_status
      WHERE room_number = $1
      ORDER BY status_datetime DESC
      LIMIT 1
    `;
    const result = await pool.query(query, [roomNumber]);
    return result.rows[0];
  }
}

module.exports = Room;
