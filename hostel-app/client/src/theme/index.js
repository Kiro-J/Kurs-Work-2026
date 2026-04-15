/**
 * Дизайн-система приложения Hostel
 * Стиль Airbnb: чистый, современный, с акцентом на контент
 */

export const colors = {
  // Основные цвета
  primary: '#FF5A5F', // Фирменный красный (Airbnb style)
  primaryDark: '#E0464A',
  primaryLight: '#FF8A90',
  
  // Нейтральные цвета
  white: '#FFFFFF',
  black: '#222222',
  gray: {
    100: '#F7F7F7',
    200: '#EBEBEB',
    300: '#DDDDDD',
    400: '#BDBDBD',
    500: '#828282',
    600: '#4F4F4F',
    700: '#333333',
    800: '#222222',
  },
  
  // Семантические цвета
  success: '#00A699',
  warning: '#FFB400',
  error: '#FF385C',
  info: '#008489',
  
  // Фон
  background: '#FFFFFF',
  backgroundSecondary: '#F7F7F7',
  cardBackground: '#FFFFFF',
  
  // Текст
  textPrimary: '#222222',
  textSecondary: '#717171',
  textTertiary: '#BDBDBD',
  
  // Границы
  border: '#DDDDDD',
  borderLight: '#EBEBEB',
};

export const spacing = {
  xs: 4,
  sm: 8,
  md: 16,
  lg: 24,
  xl: 32,
  xxl: 48,
};

export const borderRadius = {
  sm: 4,
  md: 8,
  lg: 12,
  xl: 16,
  full: 9999,
};

export const typography = {
  h1: {
    fontSize: 32,
    fontWeight: '700',
    lineHeight: 40,
  },
  h2: {
    fontSize: 24,
    fontWeight: '700',
    lineHeight: 32,
  },
  h3: {
    fontSize: 20,
    fontWeight: '600',
    lineHeight: 28,
  },
  body: {
    fontSize: 16,
    fontWeight: '400',
    lineHeight: 24,
  },
  bodySmall: {
    fontSize: 14,
    fontWeight: '400',
    lineHeight: 20,
  },
  caption: {
    fontSize: 12,
    fontWeight: '400',
    lineHeight: 16,
  },
};

export const shadows = {
  sm: {
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05,
    shadowRadius: 2,
    elevation: 1,
  },
  md: {
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  lg: {
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.15,
    shadowRadius: 8,
    elevation: 5,
  },
};

export const theme = {
  colors,
  spacing,
  borderRadius,
  typography,
  shadows,
};

export default theme;
