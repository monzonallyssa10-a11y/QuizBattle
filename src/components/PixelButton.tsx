import React from 'react';
import { TouchableOpacity, Text, StyleSheet, ViewStyle } from 'react-native';
import { colors } from '../theme/colors';

type Props = {
  label: string;
  onPress: () => void;
  variant?: 'primary' | 'secondary' | 'danger';
  style?: ViewStyle;
  disabled?: boolean;
};

export function PixelButton({ label, onPress, variant = 'primary', style, disabled }: Props) {
  const bg =
    variant === 'primary' ? colors.primary :
    variant === 'danger' ? colors.wrong :
    colors.surfaceAlt;

  const textColor =
    variant === 'primary' ? colors.background :
    colors.white;

  return (
    <TouchableOpacity
      onPress={onPress}
      disabled={disabled}
      style={[styles.button, { backgroundColor: bg, opacity: disabled ? 0.5 : 1 }, style]}
      activeOpacity={0.7}
    >
      <Text style={[styles.label, { color: textColor }]}>{label}</Text>
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  button: {
    paddingVertical: 12,
    paddingHorizontal: 20,
    borderRadius: 8,
    alignItems: 'center',
  },
  label: {
    fontFamily: 'monospace',
    fontSize: 11,
    letterSpacing: 1,
  },
});