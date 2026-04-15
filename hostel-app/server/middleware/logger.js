const morgan = require('morgan');

// Настройка логгера для разработки и производства
const logger = morgan(process.env.NODE_ENV === 'production' ? 'combined' : 'dev');

module.exports = logger;
