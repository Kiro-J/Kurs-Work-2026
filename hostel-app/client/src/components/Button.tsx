import React from 'react';
import { View, Text, TouchableOpacity, StyleSheet, ActivityIndicator } from 'react-native';
import { theme } from '../../theme';

/**
 * Компонент кнопки
 * @param {string} title - Текст кнопки
 * @param {function} onPress - Обработчик нажатия
 * @param {string} type - Тип кнопки (primary, secondary, link)
 * @param {boolean} loading - Состояние загрузки
 * @param {boolean} disabled - Состояние блокировки
 */
const Button = ({ 
  title, 
  onPress, 
  type = 'primary', 
  loading = false, 
  disabled = false,
  style,
}) => {
  const getButtonStyle = () => {
    if (type === 'link') {
      return styles.linkButton;
    }
    if (type === 'secondary') {
      return styles.secondaryButton;
    }
    return styles.primaryButton;
  };

  const getTextStyle = () => {
    if (type === 'link') {
      return styles.linkText;
    }
    if (type === 'secondary') {
      return styles.secondaryText;
    }
    return styles.primaryText;
  };

  return (
    <TouchableOpacity
      style={[
        styles.button,
        getButtonStyle(),
        disabled && styles.disabledButton,
        style,
      ]}
      onPress={onPress}
      disabled={disabled || loading}
      activeOpacity={0.7}
    >
      {loading ? (
        <ActivityIndicator color={type === 'link' ? theme.colors.primary : theme.colors.white} />
      ) : (
        <Text style={[styles.text, getTextStyle()]}>{title}</Text>
      )}
    </TouchableOpacity>
  );
};

const styles = StyleSheet.create({
  button: {
    paddingVertical: theme.spacing.md,
    paddingHorizontal: theme.spacing.lg,
    borderRadius: theme.borderRadius.lg,
    alignItems: 'center',
    justifyContent: 'center',
    minHeight: 52,
  },
  primaryButton: {
    backgroundColor: theme.colors.primary,
    ...theme.shadows.md,
  },
  secondaryButton: {
    backgroundColor: theme.colors.backgroundSecondary,
    borderWidth: 1,
    borderColor: theme.colors.border,
  },
  linkButton: {
    backgroundColor: 'transparent',
    paddingVertical: theme.spacing.sm,
  },
  disabledButton: {
    opacity: 0.5,
  },
  text: {
    fontSize: theme.typography.body.fontSize,
    fontWeight: '600',
  },
  primaryText: {
    color: theme.colors.white,
  },
  secondaryText: {
    color: theme.colors.textPrimary,
  },
  linkText: {
    color: theme.colors.primary,
    textDecorationLine: 'none',
  },
});

export default Button;
