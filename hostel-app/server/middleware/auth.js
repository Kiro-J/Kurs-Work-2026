const jwt = require('jsonwebtoken');
const pool = require('../config/database');

/**
 * Middleware для проверки JWT токена
 * Добавляет объект пользователя в req.user если токен валиден
 */
const protect = async (req, res, next) => {
  let token;

  // Проверка токена в заголовке Authorization: Bearer <token>
  if (req.headers.authorization && req.headers.authorization.startsWith('Bearer')) {
    try {
      token = req.headers.authorization.split(' ')[1];

      // Верификация токена
      const decoded = jwt.verify(token, process.env.JWT_SECRET);

      // Поиск пользователя в БД
      const result = await pool.query(
        'SELECT id, name, email, role FROM users WHERE id = $1',
        [decoded.id]
      );

      if (result.rows.length === 0) {
        return res.status(401).json({ success: false, message: 'User not found' });
      }

      req.user = result.rows[0];
      next();
    } catch (error) {
      if (error.name === 'TokenExpiredError') {
        return res.status(401).json({ success: false, message: 'Token expired' });
      }
      return res.status(401).json({ success: false, message: 'Not authorized, invalid token' });
    }
  }

  if (!token) {
    return res.status(401).json({ success: false, message: 'Not authorized, no token' });
  }
};

/**
 * Middleware для проверки роли администратора
 * Должен использоваться после protect
 */
const admin = (req, res, next) => {
  if (req.user && req.user.role === 'admin') {
    next();
  } else {
    res.status(403).json({ success: false, message: 'Not authorized as admin' });
  }
};

module.exports = { protect, admin };
