import React from 'react';
import { View, Text, TouchableOpacity, StyleSheet, Alert } from 'react-native';
import { useDispatch, useSelector } from 'react-redux';
import { Ionicons } from '@expo/vector-icons';
import { logout } from '../../../store/slices/authSlice';
import { theme } from '../../../theme';

export default function ProfileScreen({ navigation }) {
  const dispatch = useDispatch();
  const { user } = useSelector((state) => state.auth);

  const handleLogout = () => {
    Alert.alert(
      'Выход',
      'Вы уверены, что хотите выйти?',
      [
        { text: 'Отмена', style: 'cancel' },
        { 
          text: 'Выйти', 
          style: 'destructive',
          onPress: () => dispatch(logout())
        },
      ]
    );
  };

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <View style={styles.avatar}>
          <Ionicons name="person" size={40} color={theme.colors.white} />
        </View>
        <Text style={styles.name}>{user?.name || 'Гость'}</Text>
        <Text style={styles.email}>{user?.email || ''}</Text>
        <Text style={styles.role}>{user?.role === 'admin' ? 'Администратор' : 'Гость'}</Text>
      </View>

      <View style={styles.menu}>
        <TouchableOpacity style={styles.menuItem}>
          <Ionicons name="settings-outline" size={24} color={theme.colors.text} />
          <Text style={styles.menuText}>Настройки</Text>
          <Ionicons name="chevron-forward" size={24} color={theme.colors.textLight} />
        </TouchableOpacity>

        <TouchableOpacity style={styles.menuItem}>
          <Ionicons name="help-circle-outline" size={24} color={theme.colors.text} />
          <Text style={styles.menuText}>Помощь</Text>
          <Ionicons name="chevron-forward" size={24} color={theme.colors.textLight} />
        </TouchableOpacity>

        <TouchableOpacity style={[styles.menuItem, styles.logoutItem]} onPress={handleLogout}>
          <Ionicons name="log-out-outline" size={24} color={theme.colors.error} />
          <Text style={[styles.menuText, styles.logoutText]}>Выйти</Text>
        </TouchableOpacity>
      </View>

      <Text style={styles.version}>Версия 1.0.0</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: theme.colors.backgroundSecondary },
  header: { backgroundColor: theme.colors.white, padding: 24, alignItems: 'center' },
  avatar: { width: 80, height: 80, borderRadius: 40, backgroundColor: theme.colors.primary, justifyContent: 'center', alignItems: 'center', marginBottom: 16 },
  name: { fontSize: 24, fontWeight: 'bold', color: theme.colors.text, marginBottom: 4 },
  email: { fontSize: 16, color: theme.colors.textLight, marginBottom: 8 },
  role: { fontSize: 14, color: theme.colors.primary, fontWeight: '600', backgroundColor: '#FFF0F0', paddingHorizontal: 12, paddingVertical: 4, borderRadius: 12 },
  menu: { marginTop: 16, backgroundColor: theme.colors.white },
  menuItem: { flexDirection: 'row', alignItems: 'center', padding: 16, borderBottomWidth: 1, borderBottomColor: theme.colors.border },
  menuText: { flex: 1, fontSize: 16, color: theme.colors.text, marginLeft: 12 },
  logoutItem: { borderBottomWidth: 0 },
  logoutText: { color: theme.colors.error },
  version: { textAlign: 'center', marginTop: 32, color: theme.colors.textLight, fontSize: 12 },
});
