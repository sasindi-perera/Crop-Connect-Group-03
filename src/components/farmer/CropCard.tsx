import React from 'react';
import {
  View,
  Text,
  Image,
  StyleSheet,
  TouchableOpacity,
  Alert,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import { CropListing } from '../../types/farmer';
import { Colors, Shadows } from '../../constants/theme';
import { getCropImage } from '../../constants/crops';

interface CropCardProps {
  crop: CropListing;
  onDelete?: (id: string) => void;
  compact?: boolean;
}

export const CropCard: React.FC<CropCardProps> = ({ crop, onDelete, compact = false }) => {
  const router = useRouter();

  const getStatusMeta = (status: string) => {
    switch (status) {
      case 'Rescue Alert':
        return { dot: '#B42318', text: '#B42318', label: 'Rescue' };
      case 'Active':
        return { dot: '#1E7A4E', text: '#1E7A4E', label: 'Active' };
      case 'Under Offer':
        return { dot: '#B45309', text: '#B45309', label: 'Under offer' };
      case 'Sold':
        return { dot: '#64748B', text: '#64748B', label: 'Sold' };
      default:
        return { dot: '#1E7A4E', text: '#1E7A4E', label: status };
    }
  };

  const statusMeta = getStatusMeta(crop.status);

  const handleDelete = () => {
    Alert.alert(
      'Delete listing',
      `Remove "${crop.cropName}" from your listings?`,
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Delete',
          style: 'destructive',
          onPress: () => onDelete && onDelete(crop.id),
        },
      ]
    );
  };

  return (
    <TouchableOpacity
      style={[styles.card, Shadows.small]}
      onPress={() => router.push(`/farmer/crop/${crop.id}` as any)}
      activeOpacity={0.85}
    >
      <View style={styles.mainRow}>
        <Image
          source={{ uri: getCropImage(crop.cropName, crop.imageUrl) }}
          style={styles.thumb}
        />

        <View style={styles.info}>
          <View style={styles.titleRow}>
            <Text style={styles.cropTitle} numberOfLines={1}>
              {crop.cropName}
            </Text>
            <View style={styles.statusInline}>
              <View style={[styles.statusDot, { backgroundColor: statusMeta.dot }]} />
              <Text style={[styles.statusLabel, { color: statusMeta.text }]}>
                {statusMeta.label}
              </Text>
            </View>
          </View>

          <Text style={styles.metaText} numberOfLines={1}>
            {crop.village ? `${crop.village}, ` : ''}{crop.district} ·{' '}
            {new Date(crop.createdAt).toLocaleDateString('en-GB', { day: 'numeric', month: 'short' })}
          </Text>

          <View style={styles.priceRow}>
            <Text style={styles.priceText}>
              LKR {crop.pricePerKg}
              <Text style={styles.priceUnit}> /kg</Text>
            </Text>
            <Text style={styles.qtyText}>
              {crop.quantityKg.toLocaleString()} kg
            </Text>
          </View>
        </View>
      </View>

      {!compact && (
        <View style={styles.actionRow}>
          <TouchableOpacity
            style={styles.actionBtn}
            onPress={() => router.push(`/farmer/crop-edit/${crop.id}` as any)}
            activeOpacity={0.7}
          >
            <Ionicons name="pencil-outline" size={14} color={Colors.textDark} />
            <Text style={styles.actionBtnText}>Edit</Text>
          </TouchableOpacity>

          <View style={styles.actionDivider} />

          {crop.offersCount > 0 ? (
            <TouchableOpacity
              style={styles.actionBtn}
              onPress={() => router.push(`/farmer/compare-offers/${crop.id}` as any)}
              activeOpacity={0.7}
            >
              <Ionicons name="chatbubbles-outline" size={14} color={Colors.primary} />
              <Text style={styles.actionBtnOffersText}>
                {crop.offersCount} {crop.offersCount === 1 ? 'offer' : 'offers'}
              </Text>
            </TouchableOpacity>
          ) : (
            <TouchableOpacity
              style={styles.actionBtn}
              onPress={() => router.push(`/farmer/crop/${crop.id}` as any)}
              activeOpacity={0.7}
            >
              <Text style={styles.actionBtnText}>View details</Text>
              <Ionicons name="chevron-forward" size={13} color={Colors.textMuted} />
            </TouchableOpacity>
          )}

          {onDelete && (
            <>
              <View style={styles.actionDivider} />
              <TouchableOpacity
                style={styles.deleteBtn}
                onPress={handleDelete}
                hitSlop={{ top: 6, bottom: 6, left: 6, right: 6 }}
                activeOpacity={0.7}
              >
                <Ionicons name="trash-outline" size={15} color={Colors.error} />
              </TouchableOpacity>
            </>
          )}
        </View>
      )}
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
  mainRow: {
    flexDirection: 'row',
    padding: 12,
    gap: 12,
    alignItems: 'center',
  },
  thumb: {
    width: 78,
    height: 78,
    borderRadius: 10,
    backgroundColor: '#EEF2EC',
  },
  info: {
    flex: 1,
    justifyContent: 'space-between',
    minHeight: 74,
  },
  titleRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    gap: 8,
  },
  cropTitle: {
    fontSize: 15.5,
    fontWeight: '700',
    color: Colors.textDark,
    flex: 1,
  },
  statusInline: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  statusDot: {
    width: 6,
    height: 6,
    borderRadius: 3,
  },
  statusLabel: {
    fontSize: 11.5,
    fontWeight: '600',
  },
  metaText: {
    fontSize: 12,
    color: Colors.textSecondary,
    marginTop: 2,
  },
  priceRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'baseline',
    marginTop: 8,
  },
  priceText: {
    fontSize: 15,
    fontWeight: '700',
    color: Colors.primary,
  },
  priceUnit: {
    fontSize: 11.5,
    fontWeight: '400',
    color: Colors.textSecondary,
  },
  qtyText: {
    fontSize: 12.5,
    fontWeight: '600',
    color: Colors.textDark,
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
  actionBtnText: {
    fontSize: 12.5,
    fontWeight: '600',
    color: Colors.textDark,
  },
  actionBtnOffersText: {
    fontSize: 12.5,
    fontWeight: '700',
    color: Colors.primary,
  },
  actionDivider: {
    width: StyleSheet.hairlineWidth,
    height: 18,
    backgroundColor: Colors.border,
  },
  deleteBtn: {
    paddingHorizontal: 16,
    paddingVertical: 9,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
