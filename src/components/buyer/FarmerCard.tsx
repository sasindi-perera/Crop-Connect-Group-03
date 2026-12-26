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
import { FarmerLead } from '../../types/buyer';
import { Colors, Shadows } from '../../constants/theme';

interface FarmerCardProps {
  farmer: FarmerLead;
}

export const FarmerCard: React.FC<FarmerCardProps> = ({ farmer }) => {
  const router = useRouter();

  const handleCall = () => {
    Linking.openURL(`tel:${farmer.phone}`).catch(() => {});
  };

  return (
    <View style={[styles.card, Shadows.card]}>
      {/* Header Row */}
      <View style={styles.headerRow}>
        <Image source={{ uri: farmer.avatarUrl }} style={styles.avatar} />
        <View style={styles.headerInfo}>
          <View style={styles.titleRow}>
            <Text style={styles.farmerName}>{farmer.name}</Text>
            <View style={styles.verifiedTag}>
              <Ionicons name="checkmark-circle" size={14} color={Colors.secondary} />
              <Text style={styles.verifiedText}>Verified</Text>
            </View>
          </View>

          <View style={styles.locationRow}>
            <Ionicons name="location" size={12} color={Colors.textMuted} />
            <Text style={styles.locationText}>
              {farmer.village ? `${farmer.village}, ` : ''}{farmer.district}
            </Text>
          </View>

          <View style={styles.statsRow}>
            <Text style={styles.statText}>{farmer.activeListingsCount} active lots</Text>
            <Text style={styles.statDot}>·</Text>
            <View style={styles.ratingBadge}>
              <Ionicons name="star" size={11} color={Colors.orangeDark} />
              <Text style={styles.ratingText}>{farmer.rating}</Text>
            </View>
          </View>
        </View>
      </View>

      {/* Available Crops Chips */}
      <View style={styles.cropsSection}>
        <Text style={styles.cropsLabel}>Supplies</Text>
        <View style={styles.cropsWrap}>
          {farmer.cropsOffered.map((crop, i) => (
            <View key={i} style={styles.cropChip}>
              <Text style={styles.cropChipText}>{crop}</Text>
            </View>
          ))}
        </View>
      </View>

      {/* Bio snippet */}
      {farmer.bio ? (
        <Text style={styles.bioText} numberOfLines={2}>
          {farmer.bio}
        </Text>
      ) : null}

      {/* Actions Row */}
      <View style={styles.actionRow}>
        <TouchableOpacity style={styles.callBtn} onPress={handleCall} activeOpacity={0.75}>
          <Ionicons name="call-outline" size={14} color={Colors.white} />
          <Text style={styles.callBtnText}>Call</Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={styles.profileBtn}
          onPress={() => router.push(`/buyer/farmer/${farmer.id}` as any)}
          activeOpacity={0.75}
        >
          <Text style={styles.profileBtnText}>View profile & crops</Text>
          <Ionicons name="chevron-forward" size={14} color={Colors.textDark} />
        </TouchableOpacity>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  card: {
    backgroundColor: Colors.white,
    borderRadius: 12,
    padding: 15,
    borderWidth: 1,
    borderColor: Colors.border,
    marginBottom: 12,
  },
  headerRow: {
    flexDirection: 'row',
    gap: 12,
    marginBottom: 12,
  },
  avatar: {
    width: 48,
    height: 48,
    borderRadius: 24,
    backgroundColor: '#EEF2EC',
  },
  headerInfo: {
    flex: 1,
  },
  titleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 8,
  },
  farmerName: {
    fontSize: 15,
    fontWeight: '700',
    color: Colors.textDark,
    flexShrink: 1,
  },
  verifiedTag: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 3,
  },
  verifiedText: {
    fontSize: 11,
    fontWeight: '600',
    color: Colors.primary,
  },
  locationRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 3,
    marginTop: 2,
    marginBottom: 4,
  },
  locationText: {
    fontSize: 12,
    color: Colors.textSecondary,
  },
  statsRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  statText: {
    fontSize: 12,
    fontWeight: '500',
    color: Colors.textMuted,
  },
  statDot: {
    fontSize: 12,
    color: Colors.textMuted,
  },
  ratingBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 3,
  },
  ratingText: {
    fontSize: 12,
    fontWeight: '600',
    color: Colors.textDark,
  },
  cropsSection: {
    borderTopWidth: StyleSheet.hairlineWidth,
    borderTopColor: Colors.border,
    paddingTop: 10,
    marginBottom: 10,
  },
  cropsLabel: {
    fontSize: 11.5,
    fontWeight: '500',
    color: Colors.textMuted,
    marginBottom: 6,
  },
  cropsWrap: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 6,
  },
  cropChip: {
    backgroundColor: Colors.background,
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 6,
    borderWidth: 1,
    borderColor: Colors.border,
  },
  cropChipText: {
    fontSize: 11.5,
    fontWeight: '500',
    color: Colors.textDark,
  },
  bioText: {
    fontSize: 12.5,
    color: Colors.textSecondary,
    lineHeight: 17,
    marginBottom: 12,
  },
  actionRow: {
    flexDirection: 'row',
    gap: 8,
  },
  callBtn: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    backgroundColor: Colors.primary,
    paddingVertical: 9,
    borderRadius: 8,
  },
  callBtnText: {
    fontSize: 13,
    fontWeight: '600',
    color: Colors.white,
  },
  profileBtn: {
    flex: 1.5,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 4,
    backgroundColor: Colors.white,
    borderWidth: 1,
    borderColor: '#D5DDD3',
    paddingVertical: 9,
    borderRadius: 8,
  },
  profileBtnText: {
    fontSize: 12.5,
    fontWeight: '600',
    color: Colors.textDark,
  },
});
