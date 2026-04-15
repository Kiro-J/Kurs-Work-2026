import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import api from '../../api/client';

/**
 * Асинхронный экшен для создания бронирования
 */
export const createBooking = createAsyncThunk(
  'booking/create',
  async ({ roomId, checkInDate, checkOutDate, specialRequests }, { rejectWithValue }) => {
    try {
      const { data } = await api.post('/bookings', {
        roomId,
        checkInDate,
        checkOutDate,
        specialRequests,
      });
      return data.data;
    } catch (error) {
      return rejectWithValue(error.response?.data?.message || 'Ошибка создания бронирования');
    }
  }
);

/**
 * Асинхронный экшен для получения всех бронирований пользователя
 */
export const getUserBookings = createAsyncThunk(
  'booking/getUserBookings',
  async (_, { rejectWithValue }) => {
    try {
      const { data } = await api.get('/bookings');
      return data.data;
    } catch (error) {
      return rejectWithValue(error.response?.data?.message || 'Ошибка получения бронирований');
    }
  }
);

/**
 * Асинхронный экшен для отмены бронирования
 */
export const cancelBooking = createAsyncThunk(
  'booking/cancel',
  async (bookingId, { rejectWithValue }) => {
    try {
      const { data } = await api.put(`/bookings/${bookingId}/cancel`);
      return data.data;
    } catch (error) {
      return rejectWithValue(error.response?.data?.message || 'Ошибка отмены бронирования');
    }
  }
);

const bookingSlice = createSlice({
  name: 'booking',
  initialState: {
    bookings: [],
    currentBooking: null,
    isLoading: false,
    error: null,
  },
  reducers: {
    clearError: (state) => {
      state.error = null;
    },
    setCurrentBooking: (state, action) => {
      state.currentBooking = action.payload;
    },
  },
  extraReducers: (builder) => {
    builder
      // Create Booking
      .addCase(createBooking.pending, (state) => {
        state.isLoading = true;
        state.error = null;
      })
      .addCase(createBooking.fulfilled, (state, action) => {
        state.isLoading = false;
        state.bookings.unshift(action.payload);
        state.currentBooking = action.payload;
      })
      .addCase(createBooking.rejected, (state, action) => {
        state.isLoading = false;
        state.error = action.payload;
      })
      // Get User Bookings
      .addCase(getUserBookings.pending, (state) => {
        state.isLoading = true;
        state.error = null;
      })
      .addCase(getUserBookings.fulfilled, (state, action) => {
        state.isLoading = false;
        state.bookings = action.payload;
      })
      .addCase(getUserBookings.rejected, (state, action) => {
        state.isLoading = false;
        state.error = action.payload;
      })
      // Cancel Booking
      .addCase(cancelBooking.pending, (state) => {
        state.isLoading = true;
        state.error = null;
      })
      .addCase(cancelBooking.fulfilled, (state, action) => {
        state.isLoading = false;
        const index = state.bookings.findIndex(b => b.id === action.payload.id);
        if (index !== -1) {
          state.bookings[index] = action.payload;
        }
      })
      .addCase(cancelBooking.rejected, (state, action) => {
        state.isLoading = false;
        state.error = action.payload;
      });
  },
});

export const { clearError, setCurrentBooking } = bookingSlice.actions;
export default bookingSlice.reducer;
