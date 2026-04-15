const Room = require('../models/Room');

exports.getAllRooms = async (req, res, next) => {
  try {
    const rooms = await Room.findAll();
    res.json({ success: true, data: rooms });
  } catch (err) {
    next(err);
  }
};

exports.getRoomByNumber = async (req, res, next) => {
  try {
    const room = await Room.findByNumber(parseInt(req.params.roomNumber));
    if (!room) {
      return res.status(404).json({ success: false, message: 'Room not found' });
    }
    
    const status = await Room.getStatus(room.room_number);
    
    res.json({ 
      success: true, 
      data: { ...room, current_status: status } 
    });
  } catch (err) {
    next(err);
  }
};

exports.checkAvailability = async (req, res, next) => {
  try {
    const { roomNumber, checkIn, checkOut } = req.query;
    
    if (!roomNumber || !checkIn || !checkOut) {
      return res.status(400).json({ 
        success: false, 
        message: 'Missing required parameters: roomNumber, checkIn, checkOut' 
      });
    }

    const isAvailable = await Room.checkAvailability(roomNumber, checkIn, checkOut);
    
    res.json({ 
      success: true, 
      data: { available: isAvailable } 
    });
  } catch (err) {
    next(err);
  }
};
