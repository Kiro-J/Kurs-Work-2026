const express = require('express');
const router = express.Router();
const roomService = require('../services/roomService');
const { protect, admin } = require('../middleware/auth');

/**
 * GET /api/rooms
 * Получение списка всех номеров с фильтрацией
 * Query params: minPrice, maxPrice, capacity, available
 */
router.get('/', async (req, res, next) => {
  try {
    const { minPrice, maxPrice, capacity, available } = req.query;
    
    const filters = {};
    if (minPrice) filters.minPrice = parseFloat(minPrice);
    if (maxPrice) filters.maxPrice = parseFloat(maxPrice);
    if (capacity) filters.capacity = parseInt(capacity);
    if (available !== undefined) filters.available = available === 'true';

    const rooms = await roomService.getAllRooms(filters);

    res.status(200).json({
      success: true,
      count: rooms.length,
      data: rooms,
    });
  } catch (error) {
    next(error);
  }
});

/**
 * GET /api/rooms/:id
 * Получение деталей конкретного номера
 */
router.get('/:id', async (req, res, next) => {
  try {
    const room = await roomService.getRoomById(req.params.id);

    res.status(200).json({
      success: true,
      data: room,
    });
  } catch (error) {
    next(error);
  }
});

/**
 * POST /api/rooms
 * Создание нового номера (только админ)
 */
router.post('/', protect, admin, async (req, res, next) => {
  try {
    const room = await roomService.createRoom(req.body);

    res.status(201).json({
      success: true,
      message: 'Room created successfully',
      data: room,
    });
  } catch (error) {
    next(error);
  }
});

/**
 * PUT /api/rooms/:id
 * Обновление номера (только админ)
 */
router.put('/:id', protect, admin, async (req, res, next) => {
  try {
    const room = await roomService.updateRoom(req.params.id, req.body);

    res.status(200).json({
      success: true,
      message: 'Room updated successfully',
      data: room,
    });
  } catch (error) {
    next(error);
  }
});

module.exports = router;
