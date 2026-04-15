/**
 * Глобальный обработчик ошибок
 * Обрабатывает все ошибки приложения и возвращает корректный ответ
 */
const errorHandler = (err, req, res, next) => {
  console.error('Error:', err.stack);

  let statusCode = err.statusCode || 500;
  let message = err.message || 'Internal Server Error';

  // Обработка ошибок валидации Joi/express-validator
  if (err.name === 'ValidationError' || err.name === 'JoiValidationError') {
    statusCode = 400;
    message = err.details ? err.details.map(d => d.message).join(', ') : err.message;
  }

  // Обработка ошибок JWT
  if (err.name === 'JsonWebTokenError') {
    statusCode = 401;
    message = 'Invalid token';
  }
  if (err.name === 'TokenExpiredError') {
    statusCode = 401;
    message = 'Token expired';
  }

  // Обработка ошибок PostgreSQL
  if (err.code) {
    if (err.code === '23505') { // Unique violation
      statusCode = 409;
      message = 'Resource already exists';
    } else if (err.code === '23503') { // Foreign key violation
      statusCode = 400;
      message = 'Related resource not found';
    }
  }

  // В production скрываем детали ошибок 500
  if (process.env.NODE_ENV === 'production' && statusCode === 500) {
    message = 'Something went wrong. Please try again later.';
  }

  res.status(statusCode).json({
    success: false,
    message,
    ...(process.env.NODE_ENV === 'development' && { stack: err.stack }),
  });
};

module.exports = errorHandler;
