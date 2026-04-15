const Booking = require('../models/Booking');
const Room = require('../models/Room');
const Joi = require('joi');

const bookingSchema = Joi.object({
  roomNumber: Joi.number().required(),
  checkIn: Joi.date().iso().required(),
  checkOut: Joi.date().iso().greater(Joi.ref('checkIn')).required(),
  guestCount: Joi.number().min(1).required(),
  bookingInfo: Joi.string().max(500).optional(),
});

exports.createBooking = async (req, res, next) => {
  try {
    const { error } = bookingSchema.validate(req.body);
    if (error) {
      return res.status(400).json({ success: false, message: error.details[0].message });
    }

    const { roomNumber, checkIn, checkOut, guestCount, bookingInfo } = req.body;
    const userId = req.user.user_id;

    // Check if room exists
    const room = await Room.findByNumber(roomNumber);
    if (!room) {
      return res.status(404).json({ success: false, message: 'Room not found' });
    }

    // Check availability
    const isAvailable = await Room.checkAvailability(roomNumber, checkIn, checkOut);
    if (!isAvailable) {
      return res.status(409).json({ 
        success: false, 
        message: 'Room is not available for the selected dates' 
      });
    }

    // Calculate total price
    const checkInDate = new Date(checkIn);
    const checkOutDate = new Date(checkOut);
    const nights = Math.ceil((checkOutDate - checkInDate) / (1000 * 60 * 60 * 24));
    const totalPrice = nights * parseFloat(room.price_per_night);

    // Create booking with transaction
    const booking = await Booking.create({
      userId,
      roomNumber,
      checkIn,
      checkOut,
      guestCount,
      bookingInfo,
      totalPrice,
    });

    res.status(201).json({
      success: true,
      message: 'Booking created successfully',
      data: booking,
    });
  } catch (err) {
    next(err);
  }
};

exports.getUserBookings = async (req, res, next) => {
  try {
    const userId = req.user.user_id;
    const bookings = await Booking.findByUser(userId);
    
    res.json({
      success: true,
      data: bookings,
    });
  } catch (err) {
    next(err);
  }
};

exports.getBookingById = async (req, res, next) => {
  try {
    const booking = await Booking.findById(parseInt(req.params.id));
    
    if (!booking) {
      return res.status(404).json({ success: false, message: 'Booking not found' });
    }

    // Check if user owns this booking or is admin
    if (booking.user_id !== req.user.user_id && req.user.role !== 'admin') {
      return res.status(403).json({ success: false, message: 'Access denied' });
    }

    res.json({
      success: true,
      data: booking,
    });
  } catch (err) {
    next(err);
  }
};

exports.cancelBooking = async (req, res, next) => {
  try {
    const bookingId = parseInt(req.params.id);
    const booking = await Booking.findById(bookingId);

    if (!booking) {
      return res.status(404).json({ success: false, message: 'Booking not found' });
    }

    if (booking.user_id !== req.user.user_id && req.user.role !== 'admin') {
      return res.status(403).json({ success: false, message: 'Access denied' });
    }

    if (booking.status === 'cancelled') {
      return res.status(400).json({ success: false, message: 'Booking already cancelled' });
    }

    const updatedBooking = await Booking.updateStatus(bookingId, 'cancelled');

    res.json({
      success: true,
      message: 'Booking cancelled successfully',
      data: updatedBooking,
    });
  } catch (err) {
    next(err);
  }
};
