const express = require('express');
const router = express.Router();
const bookingService = require('../services/bookingService');
const { protect } = require('../middleware/auth');
const { body, validationResult } = require('express-validator');

/**
 * Валидация для создания бронирования
 */
const bookingValidation = [
  body('roomId').notEmpty().withMessage('Room ID is required'),
  body('checkInDate').isISO8601().withMessage('Valid check-in date is required'),
  body('checkOutDate').isISO8601().withMessage('Valid check-out date is required'),
];

/**
 * GET /api/bookings
 * Получение всех бронирований текущего пользователя
 */
router.get('/', protect, async (req, res, next) => {
  try {
    const bookings = await bookingService.getUserBookings(req.user.id);

    res.status(200).json({
      success: true,
      count: bookings.length,
      data: bookings,
    });
  } catch (error) {
    next(error);
  }
});

/**
 * GET /api/bookings/:id
 * Получение конкретного бронирования
 */
router.get('/:id', protect, async (req, res, next) => {
  try {
    const booking = await bookingService.getBookingById(req.params.id, req.user.id);

    res.status(200).json({
      success: true,
      data: booking,
    });
  } catch (error) {
    next(error);
  }
});

/**
 * POST /api/bookings
 * Создание нового бронирования
 */
router.post('/', protect, bookingValidation, async (req, res, next) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ success: false, message: errors.array()[0].msg });
    }

    const { roomId, checkInDate, checkOutDate, specialRequests } = req.body;

    const booking = await bookingService.createBooking({
      userId: req.user.id,
      roomId,
      checkInDate,
      checkOutDate,
      specialRequests,
    });

    res.status(201).json({
      success: true,
      message: 'Booking created successfully',
      data: booking,
    });
  } catch (error) {
    next(error);
  }
});

/**
 * PUT /api/bookings/:id/cancel
 * Отмена бронирования
 */
router.put('/:id/cancel', protect, async (req, res, next) => {
  try {
    const booking = await bookingService.cancelBooking(req.params.id, req.user.id);

    res.status(200).json({
      success: true,
      message: 'Booking cancelled successfully',
      data: booking,
    });
  } catch (error) {
    next(error);
  }
});

/**
 * GET /api/bookings/admin/all
 * Получение всех бронирований (только админ)
 */
router.get('/admin/all', protect, async (req, res, next) => {
  // Проверка роли админа может быть добавлена здесь или через middleware
  if (req.user.role !== 'admin') {
    return res.status(403).json({ success: false, message: 'Admin access required' });
  }

  try {
    const bookings = await bookingService.getAllBookings();

    res.status(200).json({
      success: true,
      count: bookings.length,
      data: bookings,
    });
  } catch (error) {
    next(error);
  }
});

module.exports = router;
