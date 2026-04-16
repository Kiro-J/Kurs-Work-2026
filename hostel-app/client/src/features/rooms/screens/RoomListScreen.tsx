import React, { useEffect, useState } from 'react';
import { View, Text, FlatList, TouchableOpacity, StyleSheet, ActivityIndicator, RefreshControl, ScrollView } from 'react-native';
import api from '../../../../api/client';
import { theme } from '../../../../theme';

export default function RoomListScreen({ navigation }) {
  const [rooms, setRooms] = useState([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  const fetchRooms = async () => {
    try {
      const response = await api.get('/rooms');
      setRooms(response.data.data || []);
    } catch (error) {
      console.error('Error fetching rooms:', error);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  useEffect(() => {
    fetchRooms();
  }, []);

  const onRefresh = () => {
    setRefreshing(true);
    fetchRooms();
  };

  const renderRoom = ({ item }) => (
    <TouchableOpacity 
      style={styles.card}
      onPress={() => navigation.navigate('RoomDetails', { room: item })}
    >
      <View style={styles.cardContent}>
        <View style={styles.header}>
          <Text style={styles.title}>Номер {item.room_number}</Text>
          <Text style={styles.price}>{parseFloat(item.price).toLocaleString()} ₽</Text>
        </View>
        <Text style={styles.type}>{item.type}</Text>
        <View style={styles.statusContainer}>
          <View style={[styles.statusBadge, item.is_occupied ? styles.occupied : styles.available]}>
            <Text style={styles.statusText}>
              {item.is_occupied ? 'Занят' : 'Свободен'}
            </Text>
          </View>
        </View>
      </View>
    </TouchableOpacity>
  );

  if (loading) {
    return (
      <View style={styles.center}>
        <ActivityIndicator size="large" color={theme.colors.primary} />
      </View>
    );
  }

  return (
    <FlatList
      data={rooms}
      renderItem={renderRoom}
      keyExtractor={(item) => item.id.toString()}
      contentContainerStyle={styles.list}
      refreshControl={
        <RefreshControl refreshing={refreshing} onRefresh={onRefresh} colors={[theme.colors.primary]} />
      }
      ListEmptyComponent={
        <View style={styles.center}>
          <Text style={styles.emptyText}>Нет доступных номеров</Text>
        </View>
      }
    />
  );
}

const styles = StyleSheet.create({
  list: { padding: 16 },
  center: { flex: 1, justifyContent: 'center', alignItems: 'center', minHeight: 300 },
  emptyText: { fontSize: 16, color: theme.colors.textLight, textAlign: 'center' },
  card: { backgroundColor: theme.colors.white, borderRadius: theme.borderRadius.lg, marginBottom: 16, overflow: 'hidden', ...theme.shadows.md },
  cardContent: { padding: 16 },
  header: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 8 },
  title: { fontSize: 18, fontWeight: 'bold', color: theme.colors.text },
  price: { fontSize: 18, fontWeight: 'bold', color: theme.colors.primary },
  type: { fontSize: 14, color: theme.colors.textLight, marginBottom: 12 },
  statusContainer: { marginTop: 8 },
  statusBadge: { paddingHorizontal: 12, paddingVertical: 6, borderRadius: 16, alignSelf: 'flex-start' },
  occupied: { backgroundColor: '#fee2e2' },
  available: { backgroundColor: '#dcfce7' },
  statusText: { fontSize: 12, fontWeight: '600' },
  occupiedText: { color: '#dc2626' },
  availableText: { color: '#16a34a' },
});
