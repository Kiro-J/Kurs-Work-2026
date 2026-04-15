const pool = require('../config/database');

class Booking {
  static async create({ userId, roomNumber, checkIn, checkOut, guestCount, bookingInfo, totalPrice }) {
    const client = await pool.connect();
    try {
      await client.query('BEGIN');
      
      // Create booking
      const bookingQuery = `
        INSERT INTO bookings (user_id, room_number, check_in_date, check_out_date, guest_count, booking_info, total_price, status)
        VALUES ($1, $2, $3, $4, $5, $6, $7, 'confirmed')
        RETURNING *
      `;
      const bookingResult = await client.query(bookingQuery, [userId, roomNumber, checkIn, checkOut, guestCount, bookingInfo, totalPrice]);
      const booking = bookingResult.rows[0];

      // Create booking control
      const controlQuery = `
        INSERT INTO booking_controls (booking_id, control_date, status, notes)
        VALUES ($1, CURRENT_DATE, 'confirmed', 'Booking created via API')
      `;
      await client.query(controlQuery, [booking.booking_id]);

      // Create stay record
      const stayQuery = `
        INSERT INTO stays (booking_id, stay_date, guest_count, check_in_date, check_out_date, total_cost, room_number, status)
        VALUES ($1, CURRENT_DATE, $2, $3, $4, $5, $6, 'active')
      `;
      await client.query(stayQuery, [booking.booking_id, guestCount, checkIn, checkOut, totalPrice, roomNumber]);

      await client.query('COMMIT');
      return booking;
    } catch (error) {
      await client.query('ROLLBACK');
      throw error;
    } finally {
      client.release();
    }
  }

  static async findByUser(userId) {
    const query = `
      SELECT b.*, r.room_number, r.area, r.floor, rt.type_name as room_type
      FROM bookings b
      JOIN rooms r ON b.room_number = r.room_number
      JOIN room_types rt ON r.room_type_id = rt.room_type_id
      WHERE b.user_id = $1
      ORDER BY b.created_at DESC
    `;
    const result = await pool.query(query, [userId]);
    return result.rows;
  }

  static async findById(bookingId) {
    const query = `
      SELECT b.*, r.room_number, r.area, r.floor, rt.type_name as room_type,
        ARRAY_AGG(m.metric_name) FILTER (WHERE m.metric_name IS NOT NULL) as metrics
      FROM bookings b
      JOIN rooms r ON b.room_number = r.room_number
      JOIN room_types rt ON r.room_type_id = rt.room_type_id
      LEFT JOIN room_type_metrics rtm ON r.room_type_id = rtm.room_type_id
      LEFT JOIN metrics m ON rtm.metric_id = m.metric_id
      WHERE b.booking_id = $1
      GROUP BY b.booking_id, r.room_number, r.area, r.floor, rt.type_name
    `;
    const result = await pool.query(query, [bookingId]);
    return result.rows[0];
  }

  static async updateStatus(bookingId, status) {
    const query = `
      UPDATE bookings SET status = $1 WHERE booking_id = $2
      RETURNING *
    `;
    const result = await pool.query(query, [status, bookingId]);
    return result.rows[0];
  }
}

module.exports = Booking;
