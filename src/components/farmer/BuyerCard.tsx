import React from 'react';
import {
  View,
  Text,
  Image,
  StyleSheet,
  TouchableOpacity,
  Linking,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import { BuyerLead } from '../../types/farmer';
import { Colors, Shadows } from '../../constants/theme';

interface BuyerCardProps {
  buyer: BuyerLead;
  onEnquire?: (buyer: BuyerLead) => void;
}

export const BuyerCard: React.FC<BuyerCardProps> = ({ buyer, onEnquire }) => {
  const router = useRouter();

  const handleCall = () => {
    Linking.openURL(`tel:${buyer.phone}`).catch(() => {
      // no phone app available
    });
  };

  return (
    <TouchableOpacity
      style={[styles.card, Shadows.small]}
      onPress={() => router.push(`/farmer/buyer/${buyer.id}` as any)}
      activeOpacity={0.85}
    >
      {/* Top Row */}
      <View style={styles.topRow}>
        <Image source={{ uri: buyer.avatarUrl }} style={styles.avatar} />
        <View style={styles.headerInfo}>
          <View style={styles.titleRow}>
            <Text style={styles.businessName} numberOfLines={1}>
              {buyer.businessName}
            </Text>
            {buyer.verified && (
              <Ionicons name="checkmark-circle" size={15} color={Colors.primary} />
            )}
          </View>

          <Text style={styles.metaText} numberOfLines={1}>
            {buyer.businessType} · {buyer.district}
            {buyer.distanceKm ? ` · ${buyer.distanceKm} km` : ''}
          </Text>

          <View style={styles.needRow}>
            <Text style={styles.needText} numberOfLines={1}>
              Needs <Text style={styles.needBold}>{buyer.requiredCrop}</Text> ({buyer.requiredQuantityKg.toLocaleString()} kg)
            </Text>
            <Text style={styles.priceCap}>Up to LKR {buyer.maxPricePerKg}</Text>
          </View>
        </View>
      </View>

      {/* Hairline Footer Actions */}
      <View style={styles.actionRow}>
        <TouchableOpacity
          style={styles.actionBtn}
          onPress={handleCall}
          activeOpacity={0.7}
        >
          <Ionicons name="call-outline" size={14} color={Colors.primary} />
          <Text style={styles.callBtnText}>Call</Text>
        </TouchableOpacity>

        <View style={styles.actionDivider} />

        <TouchableOpacity
          style={styles.actionBtn}
          onPress={() => router.push(`/farmer/buyer/${buyer.id}` as any)}
          activeOpacity={0.7}
        >
          <Text style={styles.profileBtnText}>View profile</Text>
          <Ionicons name="chevron-forward" size={13} color={Colors.textMuted} />
        </TouchableOpacity>
      </View>
    </TouchableOpacity>
  );
};

const styles = StyleSheet.create({
  card: {
    backgroundColor: Colors.white,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: Colors.border,
    overflow: 'hidden',
    marginBottom: 10,
  },
  topRow: {
    flexDirection: 'row',
    padding: 13,
    gap: 12,
    alignItems: 'flex-start',
  },
  avatar: {
    width: 48,
    height: 48,
    borderRadius: 24,
    backgroundColor: '#EEF2EC',
  },
  headerInfo: {
    flex: 1,
    gap: 3,
  },
  titleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
  },
  businessName: {
    fontSize: 15,
    fontWeight: '700',
    color: Colors.textDark,
    flexShrink: 1,
  },
  metaText: {
    fontSize: 12,
    color: Colors.textSecondary,
  },
  needRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'baseline',
    gap: 8,
    marginTop: 5,
  },
  needText: {
    fontSize: 12.5,
    color: Colors.textSecondary,
    flex: 1,
  },
  needBold: {
    fontWeight: '600',
    color: Colors.textDark,
  },
  priceCap: {
    fontSize: 12.5,
    fontWeight: '700',
    color: Colors.primary,
  },
  actionRow: {
    flexDirection: 'row',
    alignItems: 'center',
    borderTopWidth: StyleSheet.hairlineWidth,
    borderTopColor: Colors.border,
    backgroundColor: '#FCFDFB',
  },
  actionBtn: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 5,
    paddingVertical: 9,
  },
  actionDivider: {
    width: StyleSheet.hairlineWidth,
    height: 18,
    backgroundColor: Colors.border,
  },
  callBtnText: {
    fontSize: 12.5,
    fontWeight: '600',
    color: Colors.primary,
  },
  profileBtnText: {
    fontSize: 12.5,
    fontWeight: '600',
    color: Colors.textDark,
  },
});
