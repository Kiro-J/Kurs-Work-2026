import React from 'react';
import { View, Text, Image, TouchableOpacity, StyleSheet } from 'react-native';
import { theme } from '../../theme';

/**
 * Компонент карточки номера
 * @param {Object} room - Данные номера
 * @param {function} onPress - Обработчик нажатия
 */
const RoomCard = ({ room, onPress }) => {
  const imageUrl = room.images?.[0] || 'https://via.placeholder.com/400x300?text=No+Image';

  return (
    <TouchableOpacity 
      style={styles.card} 
      onPress={onPress}
      activeOpacity={0.8}
    >
      <Image source={{ uri: imageUrl }} style={styles.image} />
      <View style={styles.content}>
        <View style={styles.header}>
          <Text style={styles.title} numberOfLines={1}>{room.title}</Text>
          <View style={styles.priceContainer}>
            <Text style={styles.price}>${room.price_per_night}</Text>
            <Text style={styles.priceLabel}> / ночь</Text>
          </View>
        </View>
        
        <Text style={styles.description} numberOfLines={2}>
          {room.description || 'Описание отсутствует'}
        </Text>
        
        <View style={styles.footer}>
          <View style={styles.amenity}>
            <Text style={styles.amenityText}>👤 {room.capacity} гост.</Text>
          </View>
          {room.bed_type && (
            <View style={styles.amenity}>
              <Text style={styles.amenityText}>🛏️ {room.bed_type}</Text>
            </View>
          )}
        </View>
      </View>
    </TouchableOpacity>
  );
};

const styles = StyleSheet.create({
  card: {
    backgroundColor: theme.colors.cardBackground,
    borderRadius: theme.borderRadius.lg,
    marginBottom: theme.spacing.md,
    overflow: 'hidden',
    ...theme.shadows.md,
  },
  image: {
    width: '100%',
    height: 200,
    backgroundColor: theme.colors.gray[200],
  },
  content: {
    padding: theme.spacing.md,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: theme.spacing.sm,
  },
  title: {
    fontSize: theme.typography.h3.fontSize,
    fontWeight: '600',
    color: theme.colors.textPrimary,
    flex: 1,
    marginRight: theme.spacing.sm,
  },
  priceContainer: {
    flexDirection: 'row',
    alignItems: 'baseline',
  },
  price: {
    fontSize: theme.typography.h3.fontSize,
    fontWeight: '700',
    color: theme.colors.textPrimary,
  },
  priceLabel: {
    fontSize: theme.typography.bodySmall.fontSize,
    color: theme.colors.textSecondary,
  },
  description: {
    fontSize: theme.typography.body.fontSize,
    color: theme.colors.textSecondary,
    lineHeight: 22,
    marginBottom: theme.spacing.sm,
  },
  footer: {
    flexDirection: 'row',
    gap: theme.spacing.md,
  },
  amenity: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  amenityText: {
    fontSize: theme.typography.bodySmall.fontSize,
    color: theme.colors.textSecondary,
  },
});

export default RoomCard;
