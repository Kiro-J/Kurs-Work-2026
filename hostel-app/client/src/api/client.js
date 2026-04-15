import axios from 'axios';
import * as SecureStore from 'expo-secure-store';

// Базовый URL API из переменных окружения
const API_URL = process.env.API_URL || 'http://localhost:5000/api';

/**
 * Создание экземпляра Axios с настройками по умолчанию
 */
const api = axios.create({
  baseURL: API_URL,
  headers: {
    'Content-Type': 'application/json',
  },
  timeout: 10000, // 10 секунд таймаут
});

/**
 * Интерцептор запроса
 * Автоматически добавляет JWT токен к каждому запросу
 */
api.interceptors.request.use(
  async (config) => {
    try {
      const token = await SecureStore.getItemAsync('accessToken');
      if (token) {
        config.headers.Authorization = `Bearer ${token}`;
      }
    } catch (error) {
      console.error('Error getting token from SecureStore:', error);
    }
    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

/**
 * Интерцептор ответа
 * Обрабатывает ошибки авторизации (истекший токен и т.д.)
 */
api.interceptors.response.use(
  (response) => response,
  async (error) => {
    const originalRequest = error.config;

    // Если ошибка 401 и запрос еще не был повторен
    if (error.response?.status === 401 && !originalRequest._retry) {
      originalRequest._retry = true;

      // Удаляем токен и перенаправляем на экран входа
      await SecureStore.deleteItemAsync('accessToken');
      
      // Здесь можно добавить навигацию на экран входа
      // navigation.navigate('Login');
      
      return Promise.reject(error);
    }

    return Promise.reject(error);
  }
);

export default api;
