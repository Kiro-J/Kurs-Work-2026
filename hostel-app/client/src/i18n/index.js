import i18n from 'i18next';
import { initReactI18next } from 'react-i18next';
import * as Localization from 'expo-localization';

// Ресурсы переводов
const resources = {
  en: {
    translation: {
      // Общие
      'loading': 'Loading...',
      'error': 'Error',
      'retry': 'Retry',
      'cancel': 'Cancel',
      'confirm': 'Confirm',
      'save': 'Save',
      'delete': 'Delete',
      
      // Авторизация
      'login': 'Login',
      'register': 'Register',
      'logout': 'Logout',
      'email': 'Email',
      'password': 'Password',
      'name': 'Name',
      'phone': 'Phone',
      'forgotPassword': 'Forgot Password?',
      'noAccount': "Don't have an account?",
      'haveAccount': 'Already have an account?',
      'signIn': 'Sign In',
      'signUp': 'Sign Up',
      
      // Номера
      'rooms': 'Rooms',
      'roomDetails': 'Room Details',
      'pricePerNight': 'per night',
      'capacity': 'Capacity',
      'guests': 'guests',
      'amenities': 'Amenities',
      'availability': 'Availability',
      'bookNow': 'Book Now',
      
      // Бронирование
      'booking': 'Booking',
      'bookings': 'My Bookings',
      'checkIn': 'Check-in',
      'checkOut': 'Check-out',
      'selectDates': 'Select dates',
      'totalPrice': 'Total Price',
      'specialRequests': 'Special Requests',
      'bookingConfirmed': 'Booking Confirmed!',
      'bookingCancelled': 'Booking Cancelled',
      'cancelBooking': 'Cancel Booking',
      
      // Оплата
      'payment': 'Payment',
      'payNow': 'Pay Now',
      'paymentSuccess': 'Payment Successful',
      'paymentFailed': 'Payment Failed',
      
      // Чат
      'chat': 'Chat',
      'sendMessage': 'Send Message',
      'typeMessage': 'Type a message...',
      'admin': 'Admin',
      
      // Уведомления
      'notifications': 'Notifications',
      'newMessage': 'New Message',
      'bookingReminder': 'Booking Reminder',
      
      // Ошибки
      'invalidEmail': 'Invalid email address',
      'passwordTooShort': 'Password must be at least 6 characters',
      'requiredField': 'This field is required',
      'networkError': 'Network error. Please try again.',
      'serverError': 'Server error. Please try again later.',
    },
  },
  ru: {
    translation: {
      // Общие
      'loading': 'Загрузка...',
      'error': 'Ошибка',
      'retry': 'Повторить',
      'cancel': 'Отмена',
      'confirm': 'Подтвердить',
      'save': 'Сохранить',
      'delete': 'Удалить',
      
      // Авторизация
      'login': 'Вход',
      'register': 'Регистрация',
      'logout': 'Выход',
      'email': 'Email',
      'password': 'Пароль',
      'name': 'Имя',
      'phone': 'Телефон',
      'forgotPassword': 'Забыли пароль?',
      'noAccount': 'Нет аккаунта?',
      'haveAccount': 'Уже есть аккаунт?',
      'signIn': 'Войти',
      'signUp': 'Зарегистрироваться',
      
      // Номера
      'rooms': 'Номера',
      'roomDetails': 'Детали номера',
      'pricePerNight': 'за ночь',
      'capacity': 'Вместимость',
      'guests': 'гостей',
      'amenities': 'Удобства',
      'availability': 'Доступность',
      'bookNow': 'Забронировать',
      
      // Бронирование
      'booking': 'Бронирование',
      'bookings': 'Мои бронирования',
      'checkIn': 'Заезд',
      'checkOut': 'Выезд',
      'selectDates': 'Выберите даты',
      'totalPrice': 'Итого',
      'specialRequests': 'Особые пожелания',
      'bookingConfirmed': 'Бронирование подтверждено!',
      'bookingCancelled': 'Бронирование отменено',
      'cancelBooking': 'Отменить бронирование',
      
      // Оплата
      'payment': 'Оплата',
      'payNow': 'Оплатить',
      'paymentSuccess': 'Оплата успешна',
      'paymentFailed': 'Оплата не удалась',
      
      // Чат
      'chat': 'Чат',
      'sendMessage': 'Отправить',
      'typeMessage': 'Введите сообщение...',
      'admin': 'Администратор',
      
      // Уведомления
      'notifications': 'Уведомления',
      'newMessage': 'Новое сообщение',
      'bookingReminder': 'Напоминание о бронировании',
      
      // Ошибки
      'invalidEmail': 'Некорректный email',
      'passwordTooShort': 'Пароль должен быть не менее 6 символов',
      'requiredField': 'Обязательное поле',
      'networkError': 'Ошибка сети. Попробуйте снова.',
      'serverError': 'Ошибка сервера. Попробуйте позже.',
    },
  },
};

// Определение языка устройства
const systemLanguage = Localization.getLocales()[0]?.languageCode || 'en';

i18n
  .use(initReactI18next)
  .init({
    resources,
    lng: systemLanguage,
    fallbackLng: 'en',
    interpolation: {
      escapeValue: false, // React уже экранирует значения
    },
    compatibilityJSON: 'v3',
  });

export default i18n;
