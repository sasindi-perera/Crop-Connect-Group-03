import React from 'react';
import {
  View,
  Text,
  Image,
  StyleSheet,
  TouchableOpacity,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import { CropListing } from '../../types/farmer';
import { Colors, Shadows } from '../../constants/theme';
import { useBuyer } from '../../context/BuyerContext';
import { getCropImage } from '../../constants/crops';

interface BuyerCropCardProps {
  crop: CropListing;
  compact?: boolean;
  onPress?: () => void;
  onOfferPress?: () => void;
}

export const BuyerCropCard: React.FC<BuyerCropCardProps> = ({
  crop,
  compact = false,
  onPress,
  onOfferPress,
}) => {
  const router = useRouter();
  const { isCropSaved, toggleSaveCrop } = useBuyer();

  const isSaved = isCropSaved(crop.id);
  const handleCardPress = onPress || (() => router.push(`/buyer/crop/${crop.id}` as any));
  const handleOffer = onOfferPress || (() => router.push(`/buyer/make-offer/${crop.id}` as any));

  return (
    <TouchableOpacity
      style={[styles.card, Shadows.card]}
      onPress={handleCardPress}
      activeOpacity={0.9}
    >
      <View style={styles.imageContainer}>
        <Image source={{ uri: getCropImage(crop.cropName, crop.imageUrl) }} style={styles.image} />

        {/* Category Badge */}
        <View style={styles.categoryPill}>
          <Text style={styles.categoryPillText}>{crop.category}</Text>
        </View>

        {/* Rescue Badge if applicable */}
        {crop.isRescue && (
          <View style={styles.rescueBadge}>
            <Text style={styles.rescueBadgeText}>Rescue deal</Text>
          </View>
        )}

        {/* Save / Bookmark Button */}
        <TouchableOpacity
          style={styles.bookmarkBtn}
          onPress={() => toggleSaveCrop(crop.id)}
          activeOpacity={0.7}
        >
          <Ionicons
            name={isSaved ? 'bookmark' : 'bookmark-outline'}
            size={18}
            color={isSaved ? Colors.orange : Colors.white}
          />
        </TouchableOpacity>
      </View>

      <View style={styles.details}>
        {/* Title and Asking Price */}
        <View style={styles.titleRow}>
          <Text style={styles.cropTitle} numberOfLines={1}>
            {crop.cropName}
          </Text>
          <View style={styles.priceContainer}>
            <Text style={styles.priceValue}>LKR {crop.pricePerKg}</Text>
            <Text style={styles.priceUnit}>/kg</Text>
          </View>
        </View>

        {/* Farmer info and Location */}
        <View style={styles.farmerRow}>
          <Text style={styles.farmerName} numberOfLines={1}>
            Farmer: <Text style={styles.farmerBold}>{crop.farmerName}</Text>
          </Text>
        </View>

        <View style={styles.locationRow}>
          <Ionicons name="location-outline" size={13} color={Colors.textMuted} />
          <Text style={styles.locationText} numberOfLines={1}>
            {crop.village ? `${crop.village}, ` : ''}{crop.district} District
          </Text>
        </View>

        {/* Metrics Row: Volume, Harvest Date */}
        <View style={styles.specsRow}>
          <View style={styles.specItem}>
            <Ionicons name="cube-outline" size={13} color={Colors.secondary} />
            <Text style={styles.specText}>
              <Text style={styles.specBold}>{crop.quantityKg.toLocaleString()}</Text> kg available
            </Text>
          </View>

          <View style={styles.specItem}>
            <Ionicons name="calendar-outline" size={13} color={Colors.primary} />
            <Text style={styles.specText}>Harvest: {crop.harvestDate}</Text>
          </View>
        </View>

        {/* Total Lot Value and Action Button */}
        <View style={styles.bottomRow}>
          <View>
            <Text style={styles.totalLabel}>Total Lot Est.</Text>
            <Text style={styles.totalValue}>
              LKR {(crop.quantityKg * crop.pricePerKg).toLocaleString()}
            </Text>
          </View>

          <TouchableOpacity
            style={styles.offerButton}
            onPress={handleOffer}
            activeOpacity={0.8}
          >
            <Ionicons name="pricetag" size={14} color={Colors.white} />
            <Text style={styles.offerButtonText}>Make Offer</Text>
          </TouchableOpacity>
        </View>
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
    marginBottom: 14,
  },
  imageContainer: {
    width: '100%',
    height: 158,
    position: 'relative',
    backgroundColor: '#EEF2EC',
  },
  image: {
    width: '100%',
    height: '100%',
    resizeMode: 'cover',
  },
  categoryPill: {
    position: 'absolute',
    top: 10,
    left: 10,
    backgroundColor: 'rgba(19, 36, 27, 0.72)',
    paddingHorizontal: 9,
    paddingVertical: 3,
    borderRadius: 6,
  },
  categoryPillText: {
    color: Colors.white,
    fontSize: 11,
    fontWeight: '600',
  },
  rescueBadge: {
    position: 'absolute',
    bottom: 10,
    left: 10,
    backgroundColor: Colors.orangeDark,
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 6,
  },
  rescueBadgeText: {
    color: Colors.white,
    fontSize: 11,
    fontWeight: '600',
  },
  bookmarkBtn: {
    position: 'absolute',
    top: 10,
    right: 10,
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: 'rgba(19, 36, 27, 0.48)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  details: {
    padding: 14,
  },
  titleRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 3,
  },
  cropTitle: {
    fontSize: 16,
    fontWeight: '700',
    color: Colors.textDark,
    flex: 1,
    marginRight: 8,
  },
  priceContainer: {
    flexDirection: 'row',
    alignItems: 'baseline',
  },
  priceValue: {
    fontSize: 16,
    fontWeight: '700',
    color: Colors.primary,
  },
  priceUnit: {
    fontSize: 11.5,
    fontWeight: '400',
    color: Colors.textSecondary,
    marginLeft: 1,
  },
  farmerRow: {
    marginBottom: 3,
  },
  farmerName: {
    fontSize: 12,
    color: Colors.textSecondary,
  },
  farmerBold: {
    fontWeight: '600',
    color: Colors.textDark,
  },
  locationRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    marginBottom: 10,
  },
  locationText: {
    fontSize: 12,
    color: Colors.textSecondary,
  },
  specsRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    flexWrap: 'wrap',
    gap: 6,
    borderTopWidth: StyleSheet.hairlineWidth,
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderColor: Colors.border,
    paddingVertical: 8,
    marginBottom: 12,
  },
  specItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
  },
  specText: {
    fontSize: 12,
    color: Colors.textSecondary,
  },
  specBold: {
    fontWeight: '600',
    color: Colors.textDark,
  },
  bottomRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  totalLabel: {
    fontSize: 11,
    color: Colors.textMuted,
    fontWeight: '500',
  },
  totalValue: {
    fontSize: 14,
    fontWeight: '700',
    color: Colors.textDark,
  },
  offerButton: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: Colors.primary,
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: 8,
    gap: 6,
  },
  offerButtonText: {
    color: Colors.white,
    fontSize: 13,
    fontWeight: '600',
  },
});
