import React from 'react';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { Ionicons } from '@expo/vector-icons';
import RoomListScreen from '../features/rooms/screens/RoomListScreen';
import HomeScreen from '../features/profile/screens/HomeScreen';
import { theme } from '../theme';

const Stack = createNativeStackNavigator();
const Tab = createBottomTabNavigator();

// Главный навигатор с табами
const MainTabs = () => {
  return (
    <Tab.Navigator
      screenOptions={({ route }) => ({
        headerShown: false,
        tabBarIcon: ({ focused, color, size }) => {
          let iconName;

          if (route.name === 'Home') {
            iconName = focused ? 'home' : 'home-outline';
          } else if (route.name === 'Rooms') {
            iconName = focused ? 'bed' : 'bed-outline';
          } else if (route.name === 'Bookings') {
            iconName = focused ? 'calendar' : 'calendar-outline';
          } else if (route.name === 'Profile') {
            iconName = focused ? 'person' : 'person-outline';
          }

          return <Ionicons name={iconName} size={size} color={color} />;
        },
        tabBarActiveTintColor: theme.colors.primary,
        tabBarInactiveTintColor: theme.colors.textTertiary,
        tabBarStyle: {
          backgroundColor: theme.colors.white,
          borderTopColor: theme.colors.borderLight,
          paddingBottom: 8,
          paddingTop: 8,
          height: 60,
        },
      })}
    >
      <Tab.Screen 
        name="Home" 
        component={HomeScreen}
        options={{ title: 'Главная' }}
      />
      <Tab.Screen 
        name="Rooms" 
        component={RoomListScreen}
        options={{ title: 'Номера' }}
      />
      <Tab.Screen 
        name="Bookings" 
        component={HomeScreen} // Заглушка, будет реализовано
        options={{ title: 'Бронирования' }}
      />
      <Tab.Screen 
        name="Profile" 
        component={HomeScreen} // Заглушка, будет реализовано
        options={{ title: 'Профиль' }}
      />
    </Tab.Navigator>
  );
};

// Стек для деталей номера
const AppStackNavigator = () => {
  return (
    <Stack.Navigator screenOptions={{ headerShown: false }}>
      <Stack.Screen name="MainTabs" component={MainTabs} />
      {/* Дополнительные экраны будут добавлены здесь */}
    </Stack.Navigator>
  );
};

export default AppStackNavigator;
