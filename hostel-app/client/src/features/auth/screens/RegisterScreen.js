import React, { useState } from 'react';
import { View, Text, StyleSheet, Alert, ScrollView } from 'react-native';
import { useDispatch, useSelector } from 'react-redux';
import { useNavigation } from '@react-navigation/native';
import { register, clearError } from '../../../store/slices/authSlice';
import { Input, Button } from '../../../components';
import { theme } from '../../../theme';

const RegisterScreen = () => {
  const dispatch = useDispatch();
  const navigation = useNavigation();
  const { isLoading, error } = useSelector((state) => state.auth);

  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [phone, setPhone] = useState('');

  const handleRegister = async () => {
    if (!name || !email || !password) {
      Alert.alert('Ошибка', 'Заполните все обязательные поля');
      return;
    }

    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(email)) {
      Alert.alert('Ошибка', 'Введите корректный email');
      return;
    }

    if (password.length < 6) {
      Alert.alert('Ошибка', 'Пароль должен быть не менее 6 символов');
      return;
    }

    await dispatch(register({ name, email, password, phone }));
  };

  React.useEffect(() => {
    if (error) {
      Alert.alert('Ошибка регистрации', error);
      dispatch(clearError());
    }
  }, [error]);

  return (
    <ScrollView 
      style={styles.container}
      contentContainerStyle={styles.contentContainer}
      keyboardShouldPersistTaps="handled"
    >
      <View style={styles.header}>
        <Text style={styles.title}>Создать аккаунт</Text>
        <Text style={styles.subtitle}>Заполните форму для регистрации</Text>
      </View>

      <View style={styles.form}>
        <Input
          label="Имя"
          value={name}
          onChangeText={setName}
          placeholder="Иван Иванов"
        />
        
        <Input
          label="Email"
          value={email}
          onChangeText={setEmail}
          keyboardType="email-address"
          placeholder="example@mail.com"
          autoCapitalize="none"
        />
        
        <Input
          label="Телефон"
          value={phone}
          onChangeText={setPhone}
          keyboardType="phone-pad"
          placeholder="+7 (999) 000-00-00"
        />
        
        <Input
          label="Пароль"
          value={password}
          onChangeText={setPassword}
          secureTextEntry
          placeholder="••••••••"
        />

        <Button
          title="Зарегистрироваться"
          onPress={handleRegister}
          loading={isLoading}
          style={styles.registerButton}
        />

        <Button
          title="Уже есть аккаунт? Войти"
          type="link"
          onPress={() => navigation.navigate('Login')}
          style={styles.loginLink}
        />
      </View>
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: theme.colors.background,
  },
  contentContainer: {
    padding: theme.spacing.lg,
    justifyContent: 'center',
  },
  header: {
    marginBottom: theme.spacing.xl,
  },
  title: {
    fontSize: theme.typography.h1.fontSize,
    fontWeight: '700',
    color: theme.colors.textPrimary,
    marginBottom: theme.spacing.sm,
  },
  subtitle: {
    fontSize: theme.typography.body.fontSize,
    color: theme.colors.textSecondary,
  },
  form: {
    width: '100%',
  },
  registerButton: {
    marginTop: theme.spacing.md,
  },
  loginLink: {
    marginTop: theme.spacing.md,
    alignItems: 'center',
  },
});

export default RegisterScreen;
