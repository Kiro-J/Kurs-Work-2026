const express = require('express');
const router = express.Router();
const roomController = require('../controllers/roomController');

// Public routes
router.get('/', roomController.getAllRooms);
router.get('/:roomNumber', roomController.getRoomByNumber);
router.get('/availability/check', roomController.checkAvailability);

module.exports = router;
