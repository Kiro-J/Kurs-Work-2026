require('dotenv').config();
const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const morgan = require('morgan');
const http = require('http');
const { Server } = require('socket.io');

const pool = require('./config/database');
const logger = require('./middleware/logger');
const errorHandler = require('./middleware/errorHandler');
const { protect } = require('./middleware/auth');

// Импорт маршрутов
const authRoutes = require('./routes/authRoutes');
const roomRoutes = require('./routes/roomRoutes');
const bookingRoutes = require('./routes/bookingRoutes');

const app = express();
const PORT = process.env.PORT || 5000;

// Создание HTTP сервера для WebSocket
const server = http.createServer(app);

// Настройка Socket.IO
const io = new Server(server, {
  cors: {
    origin: process.env.CLIENT_URL || 'http://localhost:19006',
    methods: ['GET', 'POST'],
  },
});

// Middleware
app.use(helmet()); // Безопасность HTTP заголовков
app.use(cors({
  origin: process.env.CLIENT_URL || 'http://localhost:19006',
  credentials: true,
}));
app.use(express.json()); // Парсинг JSON
app.use(logger); // Логирование

// Проверка подключения к БД
pool.connect((err, client, release) => {
  if (err) {
    console.error('❌ Ошибка подключения к PostgreSQL:', err.stack);
    process.exit(1);
  } else {
    console.log('✅ Успешное подключение к PostgreSQL');
    release();
  }
});

// Маршруты API
app.get('/', (req, res) => {
  res.json({ 
    message: 'Hostel API is running...', 
    version: '1.0.0',
    endpoints: {
      auth: '/api/auth',
      rooms: '/api/rooms',
      bookings: '/api/bookings',
    }
  });
});

app.get('/api/health', async (req, res) => {
  try {
    await pool.query('SELECT NOW()');
    res.json({ 
      status: 'OK', 
      db: 'connected', 
      timestamp: new Date().toISOString() 
    });
  } catch (err) {
    res.status(503).json({ status: 'ERROR', db: 'disconnected' });
  }
});

// Подключение маршрутов
app.use('/api/auth', authRoutes);
app.use('/api/rooms', roomRoutes);
app.use('/api/bookings', bookingRoutes);

// Обработка 404
app.use((req, res, next) => {
  const err = new Error(`Not Found - ${req.originalUrl}`);
  err.statusCode = 404;
  next(err);
});

// Глобальный обработчик ошибок
app.use(errorHandler);

// WebSocket логика
io.on('connection', (socket) => {
  console.log('🔌 Client connected:', socket.id);

  // Присоединение к комнате бронирования
  socket.on('join_booking', (bookingId) => {
    socket.join(`booking_${bookingId}`);
    console.log(`Client ${socket.id} joined booking_${bookingId}`);
  });

  // Отправка сообщения в чат
  socket.on('send_message', async (data) => {
    const { bookingId, message, senderId } = data;
    
    // Сохранение сообщения в БД (упрощенно)
    try {
      const result = await pool.query(
        'INSERT INTO messages (booking_id, sender_id, content) VALUES ($1, $2, $3) RETURNING *',
        [bookingId, senderId, message]
      );
      
      // Отправка сообщения всем в комнате
      io.to(`booking_${bookingId}`).emit('receive_message', result.rows[0]);
    } catch (err) {
      console.error('Error saving message:', err);
      socket.emit('error', { message: 'Failed to send message' });
    }
  });

  // Отключение клиента
  socket.on('disconnect', () => {
    console.log('🔌 Client disconnected:', socket.id);
  });
});

// Запуск сервера
server.listen(PORT, () => {
  console.log(`🚀 Сервер запущен на порту ${PORT}`);
  console.log(`📡 WebSocket готов к подключениям`);
  console.log(`🌍 Environment: ${process.env.NODE_ENV || 'development'}`);
});

module.exports = { app, io };
