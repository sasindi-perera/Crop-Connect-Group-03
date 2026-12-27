import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { Colors } from '../../constants/theme';

interface LogoProps {
  size?: 'small' | 'medium' | 'large';
  showTagline?: boolean;
  light?: boolean;
}

export const Logo: React.FC<LogoProps> = ({
  size = 'medium',
  showTagline = true,
  light = false,
}) => {
  const iconSize = size === 'small' ? 18 : size === 'large' ? 28 : 22;
  const textSize = size === 'small' ? 18 : size === 'large' ? 28 : 22;
  const boxSize = size === 'small' ? 32 : size === 'large' ? 48 : 40;

  const textColor = light ? Colors.white : Colors.primary;
  const subColor = light ? 'rgba(255,255,255,0.78)' : Colors.textSecondary;

  return (
    <View style={styles.container}>
      <View style={styles.row}>
        <View
          style={[
            styles.iconBox,
            {
              width: boxSize,
              height: boxSize,
              borderRadius: Math.round(boxSize * 0.28),
              backgroundColor: light ? 'rgba(255,255,255,0.16)' : Colors.primary,
            },
          ]}
        >
          <Ionicons name="leaf-outline" size={iconSize} color={light ? '#F2B866' : '#FFFFFF'} />
        </View>
        <View style={styles.textGroup}>
          <Text style={[styles.title, { fontSize: textSize, color: textColor }]}>
            Crop<Text style={{ color: light ? '#F2B866' : Colors.orangeDark }}>Connect</Text>
          </Text>
          {showTagline && (
            <Text style={[styles.tagline, { color: subColor }]}>
              Sri Lanka Agricultural Market
            </Text>
          )}
        </View>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  iconBox: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  textGroup: {
    justifyContent: 'center',
  },
  title: {
    fontWeight: '800',
    letterSpacing: -0.4,
  },
  tagline: {
    fontSize: 12,
    fontWeight: '500',
    marginTop: 1,
  },
});
