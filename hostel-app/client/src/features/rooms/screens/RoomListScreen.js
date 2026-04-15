import React, { useEffect, useState } from 'react';
import { View, Text, FlatList, Image, TouchableOpacity, StyleSheet, ActivityIndicator, RefreshControl } from 'react-native';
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
      <Image source={{ uri: item.image_url }} style={styles.image} />
      <View style={styles.cardContent}>
        <View style={styles.header}>
          <Text style={styles.title}>Номер {item.room_number}</Text>
          <Text style={styles.price}>{parseFloat(item.price_per_night).toLocaleString()} ₽</Text>
        </View>
        <Text style={styles.type}>{item.type_name}</Text>
        <View style={styles.details}>
          <Text style={styles.detail}>{item.area} м²</Text>
          <Text style={styles.detail}>•</Text>
          <Text style={styles.detail}>{item.floor} этаж</Text>
        </View>
        {item.metrics && item.metrics.length > 0 && (
          <View style={styles.metrics}>
            {item.metrics.slice(0, 3).map((metric, index) => (
              <View key={index} style={styles.metricBadge}>
                <Text style={styles.metricText}>{metric}</Text>
              </View>
            ))}
          </View>
        )}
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
      keyExtractor={(item) => item.room_number.toString()}
      contentContainerStyle={styles.list}
      refreshControl={
        <RefreshControl refreshing={refreshing} onRefresh={onRefresh} colors={[theme.colors.primary]} />
      }
    />
  );
}

const styles = StyleSheet.create({
  list: { padding: 16 },
  center: { flex: 1, justifyContent: 'center', alignItems: 'center' },
  card: { backgroundColor: theme.colors.white, borderRadius: theme.borderRadius.lg, marginBottom: 16, overflow: 'hidden', ...theme.shadows.md },
  image: { width: '100%', height: 180 },
  cardContent: { padding: 16 },
  header: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 8 },
  title: { fontSize: 18, fontWeight: 'bold', color: theme.colors.text },
  price: { fontSize: 18, fontWeight: 'bold', color: theme.colors.primary },
  type: { fontSize: 14, color: theme.colors.textLight, marginBottom: 8 },
  details: { flexDirection: 'row', alignItems: 'center', marginBottom: 12 },
  detail: { fontSize: 14, color: theme.colors.textLight, marginHorizontal: 4 },
  metrics: { flexDirection: 'row', flexWrap: 'wrap' },
  metricBadge: { backgroundColor: theme.colors.backgroundSecondary, paddingHorizontal: 8, paddingVertical: 4, borderRadius: 12, marginRight: 6, marginBottom: 6 },
  metricText: { fontSize: 12, color: theme.colors.textLight },
});
