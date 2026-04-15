import { configureStore } from '@reduxjs/toolkit';
import authReducer from './slices/authSlice';
import bookingReducer from './slices/bookingSlice';

/**
 * Настройка Redux Store
 * Централизованное хранилище состояния приложения
 */
export const store = configureStore({
  reducer: {
    auth: authReducer,
    booking: bookingReducer,
  },
  middleware: (getDefaultMiddleware) =>
    getDefaultMiddleware({
      serializableCheck: {
        // Игнорируем проверки для дат и других несериализуемых значений
        ignoredActions: ['persist/PERSIST'],
        ignoredPaths: ['auth.token'],
      },
    }),
});

// Экспорт типов для TypeScript (если понадобится в будущем)
// export type RootState = ReturnType<typeof store.getState>;
// export type AppDispatch = typeof store.dispatch;

export default store;
