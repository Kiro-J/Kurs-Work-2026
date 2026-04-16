import React, { useEffect } from 'react';
import { View, Text, FlatList, StyleSheet, ActivityIndicator, TouchableOpacity } from 'react-native';
import { useDispatch, useSelector } from 'react-redux';
import { getUserBookings, cancelBooking } from '../../../../store/slices/bookingSlice';
import { theme } from '../../../../theme';

export default function BookingsScreen() {
  const dispatch = useDispatch();
  const { bookings, isLoading } = useSelector((state) => state.booking);

  useEffect(() => {
    dispatch(getUserBookings());
  }, []);

  const handleCancel = (bookingId) => {
    dispatch(cancelBooking(bookingId));
  };

  const getStatusColor = (status) => {
    switch (status) {
      case 'confirmed': return theme.colors.success;
      case 'pending': return theme.colors.warning;
      case 'cancelled': return theme.colors.error;
      case 'completed': return theme.colors.textLight;
      default: return theme.colors.textLight;
    }
  };

  const renderBooking = ({ item }) => (
    <View style={styles.card}>
      <View style={styles.header}>
        <Text style={styles.roomTitle}>Номер {item.room_number}</Text>
        <Text style={[styles.status, { color: getStatusColor(item.status) }]}>
          {item.status === 'confirmed' ? 'Подтверждено' : 
           item.status === 'pending' ? 'Ожидает' : 
           item.status === 'cancelled' ? 'Отменено' : item.status}
        </Text>
      </View>
      
      <View style={styles.dates}>
        <View>
          <Text style={styles.label}>Заезд</Text>
          <Text style={styles.date}>{new Date(item.check_in_date).toLocaleDateString('ru-RU')}</Text>
        </View>
        <View>
          <Text style={styles.label}>Выезд</Text>
          <Text style={styles.date}>{new Date(item.check_out_date).toLocaleDateString('ru-RU')}</Text>
        </View>
      </View>

      <View style={styles.footer}>
        <Text style={styles.guests}>{item.guest_count} гостей</Text>
        <Text style={styles.price}>{parseFloat(item.total_price).toLocaleString()} ₽</Text>
      </View>

      {item.status !== 'cancelled' && item.status !== 'completed' && (
        <TouchableOpacity 
          style={styles.cancelButton}
          onPress={() => handleCancel(item.booking_id)}
        >
          <Text style={styles.cancelButtonText}>Отменить</Text>
        </TouchableOpacity>
      )}
    </View>
  );

  if (isLoading) {
    return (
      <View style={styles.center}>
        <ActivityIndicator size="large" color={theme.colors.primary} />
      </View>
    );
  }

  if (bookings.length === 0) {
    return (
      <View style={styles.center}>
        <Text style={styles.emptyText}>У вас пока нет бронирований</Text>
      </View>
    );
  }

  return (
    <FlatList
      data={bookings}
      renderItem={renderBooking}
      keyExtractor={(item) => item.booking_id.toString()}
      contentContainerStyle={styles.list}
    />
  );
}

const styles = StyleSheet.create({
  list: { padding: 16 },
  center: { flex: 1, justifyContent: 'center', alignItems: 'center' },
  emptyText: { fontSize: 16, color: theme.colors.textLight },
  card: { backgroundColor: theme.colors.white, borderRadius: theme.borderRadius.lg, padding: 16, marginBottom: 16, ...theme.shadows.md },
  header: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16 },
  roomTitle: { fontSize: 18, fontWeight: 'bold', color: theme.colors.text },
  status: { fontSize: 14, fontWeight: '600' },
  dates: { flexDirection: 'row', justifyContent: 'space-between', marginBottom: 16 },
  label: { fontSize: 12, color: theme.colors.textLight, marginBottom: 4 },
  date: { fontSize: 16, color: theme.colors.text, fontWeight: '500' },
  footer: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', paddingTop: 16, borderTopWidth: 1, borderTopColor: theme.colors.border },
  guests: { fontSize: 14, color: theme.colors.textLight },
  price: { fontSize: 18, fontWeight: 'bold', color: theme.colors.primary },
  cancelButton: { marginTop: 12, padding: 12, borderWidth: 1, borderColor: theme.colors.error, borderRadius: theme.borderRadius.md, alignItems: 'center' },
  cancelButtonText: { color: theme.colors.error, fontSize: 14, fontWeight: '600' },
});
