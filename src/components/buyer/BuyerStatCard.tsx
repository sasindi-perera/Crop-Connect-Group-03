import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { Colors, Shadows } from '../../constants/theme';

interface BuyerStatCardProps {
  label: string;
  value: string | number;
  subtitle?: string;
  iconName: keyof typeof Ionicons.glyphMap;
  variant?: 'green' | 'orange' | 'blue' | 'purple';
  onPress?: () => void;
}

export const BuyerStatCard: React.FC<BuyerStatCardProps> = ({
  label,
  value,
  subtitle,
  iconName,
  variant = 'green',
  onPress,
}) => {
  let iconColor: string = Colors.primary;

  if (variant === 'orange') {
    iconColor = Colors.orangeDark;
  } else if (variant === 'blue') {
    iconColor = Colors.info;
  } else if (variant === 'purple') {
    iconColor = '#5B4B8A';
  }

  const Content = (
    <View style={[styles.card, Shadows.small]}>
      <View style={styles.topRow}>
        <Ionicons name={iconName} size={18} color={iconColor} />
        <Text style={styles.valueText}>{value}</Text>
      </View>

      <Text style={styles.labelText} numberOfLines={1}>
        {label}
      </Text>
      {subtitle && <Text style={styles.subtitleText}>{subtitle}</Text>}
    </View>
  );

  if (onPress) {
    return (
      <TouchableOpacity onPress={onPress} activeOpacity={0.75} style={styles.wrapper}>
        {Content}
      </TouchableOpacity>
    );
  }

  return <View style={styles.wrapper}>{Content}</View>;
};

const styles = StyleSheet.create({
  wrapper: {
    flex: 1,
  },
  card: {
    backgroundColor: Colors.white,
    padding: 13,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: Colors.border,
  },
  topRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 6,
  },
  valueText: {
    fontSize: 20,
    fontWeight: '700',
    color: Colors.textDark,
  },
  labelText: {
    fontSize: 12,
    fontWeight: '600',
    color: Colors.textDark,
  },
  subtitleText: {
    fontSize: 11,
    color: Colors.textMuted,
    marginTop: 2,
  },
});
