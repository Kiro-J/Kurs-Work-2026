const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const pool = require('../config/database');

/**
 * Сервис аутентификации
 * Отвечает за регистрацию, вход и управление пользователями
 */
class AuthService {
  /**
   * Регистрация нового пользователя
   * @param {Object} userData - Данные пользователя
   * @returns {Promise<Object>} - Пользователь и токен
   */
  async register({ name, email, password, phone }) {
    // Проверка существования пользователя
    const existingUser = await pool.query('SELECT id FROM users WHERE email = $1', [email]);
    
    if (existingUser.rows.length > 0) {
      const error = new Error('User already exists');
      error.statusCode = 409;
      throw error;
    }

    // Хеширование пароля
    const salt = await bcrypt.genSalt(12);
    const passwordHash = await bcrypt.hash(password, salt);

    // Создание пользователя
    const result = await pool.query(
      `INSERT INTO users (name, email, password_hash, phone) 
       VALUES ($1, $2, $3, $4) 
       RETURNING id, name, email, role, created_at`,
      [name, email, passwordHash, phone]
    );

    const user = result.rows[0];

    // Генерация JWT токена
    const token = this.generateToken(user.id);

    return { user, token };
  }

  /**
   * Аутентификация пользователя
   * @param {string} email 
   * @param {string} password 
   * @returns {Promise<Object>} - Пользователь и токен
   */
  async login(email, password) {
    // Поиск пользователя по email
    const result = await pool.query(
      'SELECT * FROM users WHERE email = $1',
      [email]
    );

    if (result.rows.length === 0) {
      const error = new Error('Invalid credentials');
      error.statusCode = 401;
      throw error;
    }

    const user = result.rows[0];

    // Проверка пароля
    const isMatch = await bcrypt.compare(password, user.password_hash);
    
    if (!isMatch) {
      const error = new Error('Invalid credentials');
      error.statusCode = 401;
      throw error;
    }

    // Генерация JWT токена
    const token = this.generateToken(user.id);

    // Возвращаем данные без хеша пароля
    const { password_hash, ...userWithoutPassword } = user;
    
    return { user: userWithoutPassword, token };
  }

  /**
   * Получение профиля пользователя
   * @param {string} userId 
   * @returns {Promise<Object>} - Данные пользователя
   */
  async getProfile(userId) {
    const result = await pool.query(
      'SELECT id, name, email, role, phone, avatar_url, created_at FROM users WHERE id = $1',
      [userId]
    );

    if (result.rows.length === 0) {
      const error = new Error('User not found');
      error.statusCode = 404;
      throw error;
    }

    return result.rows[0];
  }

  /**
   * Генерация JWT токена
   * @private
   */
  generateToken(userId) {
    return jwt.sign(
      { id: userId },
      process.env.JWT_SECRET,
      { expiresIn: process.env.JWT_EXPIRES_IN || '7d' }
    );
  }
}

module.exports = new AuthService();
