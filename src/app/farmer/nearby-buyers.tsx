import React, { useState, useMemo } from 'react';
import {
  View,
  Text,
  StyleSheet,
  FlatList,
  TouchableOpacity,
  TextInput,
  Linking,
  ScrollView,
  StatusBar,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import { useFarmer } from '../../context/FarmerContext';
import { useLocation } from '../../context/LocationContext';
import { locationService } from '../../services/locationService';
import { MatchTier } from '../../types/location';
import { Colors, Spacing, FontSize, BorderRadius, Shadows } from '../../constants/theme';

export default function NearbyBuyersMatchingScreen() {
  const router = useRouter();
  const { crops, buyers } = useFarmer();
  const { userLocation } = useLocation();

  const [selectedCropId, setSelectedCropId] = useState<string>('all');
  const [maxDistanceKm, setMaxDistanceKm] = useState<number>(100);
  const [onlyVerified, setOnlyVerified] = useState<boolean>(false);
  const [sortBy, setSortBy] = useState<'score' | 'distance' | 'verified'>('score');
  const [searchQuery, setSearchQuery] = useState('');

  // Selected crop reference
  const activeCrop = crops.find((c) => c.id === selectedCropId);

  // Compute rule-based matching results
  const matchedResults = useMemo(() => {
    const listingForMatching = activeCrop
      ? {
          cropName: activeCrop.cropName,
          category: activeCrop.category,
          quantityKg: activeCrop.quantityKg,
          pricePerKg: activeCrop.pricePerKg,
          district: activeCrop.district,
          coords: locationService.getDistrictCoordinates(activeCrop.district),
        }
      : {
          cropName: '',
          quantityKg: 2000,
          pricePerKg: 250,
          district: userLocation.district || 'Dambulla',
          coords: userLocation.coords,
        };

    const rawMatches = locationService.matchBuyersForFarmer(
      listingForMatching,
      buyers.map((b) => ({
        ...b,
        verificationStatus: b.verified ? 'Verified' : 'Pending',
        coords: locationService.getDistrictCoordinates(b.district),
      }))
    );

    return rawMatches.filter((match) => {
      const b = match.item;
      const matchesSearch =
        b.businessName.toLowerCase().includes(searchQuery.toLowerCase()) ||
        b.ownerName.toLowerCase().includes(searchQuery.toLowerCase()) ||
        b.district.toLowerCase().includes(searchQuery.toLowerCase()) ||
        (b.requiredCrop && b.requiredCrop.toLowerCase().includes(searchQuery.toLowerCase()));

      const matchesDistance = match.distanceKm === null || match.distanceKm <= maxDistanceKm;
      const matchesVerified = !onlyVerified || b.verified;

      return matchesSearch && matchesDistance && matchesVerified;
    });
  }, [activeCrop, buyers, userLocation, searchQuery, maxDistanceKm, onlyVerified]);

  const sortedResults = useMemo(() => {
    return [...matchedResults].sort((a, b) => {
      if (sortBy === 'distance') {
        return (a.distanceKm || 9999) - (b.distanceKm || 9999);
      }
      if (sortBy === 'verified') {
        return (b.item.verified ? 1 : 0) - (a.item.verified ? 1 : 0);
      }
      return b.matchScore - a.matchScore;
    });
  }, [matchedResults, sortBy]);

  const getTierBadge = (tier: MatchTier) => {
    switch (tier) {
      case 'Excellent Match':
        return { bg: '#EAF6F0', text: Colors.secondary, border: '#C2E5D4' };
      case 'Good Match':
        return { bg: '#FEF3C7', text: '#D97706', border: '#FDE68A' };
      default:
        return { bg: '#F1F5F9', text: '#64748B', border: '#E2E8F0' };
    }
  };

  const handleCall = (phone: string) => {
    Linking.openURL(`tel:${phone}`).catch(() => {});
  };

  const handleDirections = (buyer: any) => {
    const coords = locationService.getDistrictCoordinates(buyer.district);
    locationService.openExternalMaps(coords, buyer.businessName);
  };

  return (
    <SafeAreaView style={styles.safeArea} edges={['top']}>
      <StatusBar barStyle="dark-content" />

      {/* Screen Header */}
      <View style={styles.header}>
        <View style={styles.headerTop}>
          <TouchableOpacity
            style={styles.backBtn}
            onPress={() => router.back()}
            hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
          >
            <Ionicons name="arrow-back" size={22} color={Colors.textDark} />
          </TouchableOpacity>
          <View style={styles.headerTextCol}>
            <Text style={styles.headerTitle}>Match buyers</Text>
            <Text style={styles.headerSubtitle}>
              Sorted by distance, crop & budget
            </Text>
          </View>
          <TouchableOpacity
            style={styles.mapViewBtn}
            onPress={() => router.push('/map' as any)}
            activeOpacity={0.8}
          >
            <Ionicons name="map-outline" size={15} color={Colors.white} />
            <Text style={styles.mapViewBtnText}>Map</Text>
          </TouchableOpacity>
        </View>

        {/* Search Input */}
        <View style={styles.searchBox}>
          <Ionicons name="search-outline" size={16} color={Colors.textMuted} />
          <TextInput
            style={styles.searchInput}
            placeholder="Search buyer, crop, or district"
            placeholderTextColor={Colors.textMuted}
            value={searchQuery}
            onChangeText={setSearchQuery}
          />
          {searchQuery ? (
            <TouchableOpacity onPress={() => setSearchQuery('')}>
              <Ionicons name="close-circle" size={16} color={Colors.textMuted} />
            </TouchableOpacity>
          ) : null}
        </View>
      </View>

      {/* Crop Selector Horizontal Strip */}
      <View style={styles.cropSelectorBar}>
        <Text style={styles.selectorLabel}>Match for crop</Text>
        <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.cropChips}>
          <TouchableOpacity
            style={[styles.cropChip, selectedCropId === 'all' && styles.cropChipActive]}
            onPress={() => setSelectedCropId('all')}
          >
            <Text style={[styles.cropChipText, selectedCropId === 'all' && styles.cropChipTextActive]}>
              All crops ({crops.length})
            </Text>
          </TouchableOpacity>

          {crops.map((c) => {
            const isSel = selectedCropId === c.id;
            return (
              <TouchableOpacity
                key={c.id}
                style={[styles.cropChip, isSel && styles.cropChipActive]}
                onPress={() => setSelectedCropId(c.id)}
              >
                <Text style={[styles.cropChipText, isSel && styles.cropChipTextActive]}>
                  {c.cropName} ({c.quantityKg} kg)
                </Text>
              </TouchableOpacity>
            );
          })}
        </ScrollView>
      </View>

      {/* Filter & Sort Bar */}
      <View style={styles.filterBar}>
        <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.filterScroll}>
          {/* Max Distance Filter Chips */}
          {[25, 50, 100, 200].map((dist) => {
            const isSel = maxDistanceKm === dist;
            return (
              <TouchableOpacity
                key={dist}
                style={[styles.filterChip, isSel && styles.filterChipActive]}
                onPress={() => setMaxDistanceKm(dist)}
              >
                <Text style={[styles.filterChipText, isSel && styles.filterChipTextActive]}>
                  ≤ {dist} km
                </Text>
              </TouchableOpacity>
            );
          })}

          {/* Verified Toggle */}
          <TouchableOpacity
            style={[styles.filterChip, onlyVerified && styles.filterChipActive]}
            onPress={() => setOnlyVerified(!onlyVerified)}
          >
            <Ionicons
              name={onlyVerified ? 'checkmark-circle' : 'shield-outline'}
              size={12}
              color={onlyVerified ? '#FFFFFF' : Colors.textSecondary}
            />
            <Text style={[styles.filterChipText, onlyVerified && styles.filterChipTextActive]}>
              Verified
            </Text>
          </TouchableOpacity>
        </ScrollView>
      </View>

      {/* Rule-Based Transparency Banner */}
      <View style={styles.transparencyNotice}>
        <Text style={styles.transparencyText}>
          Rule-based matching using distance, required crop, volume, and price cap.
        </Text>
      </View>

      {/* Matched Buyers List */}
      <FlatList
        data={sortedResults}
        keyExtractor={(item) => item.item.id}
        contentContainerStyle={styles.listContent}
        showsVerticalScrollIndicator={false}
        renderItem={({ item }) => {
          const buyer = item.item;
          const tier = getTierBadge(item.matchTier);

          return (
            <View style={[styles.buyerCard, Shadows.card]}>
              {/* Header with Title and Match Score Pill */}
              <View style={styles.cardHeader}>
                <View style={styles.buyerIdentity}>
                  <Text style={styles.businessName} numberOfLines={1}>
                    {buyer.businessName}
                  </Text>
                  <Text style={styles.buyerType}>
                    Proprietor: {buyer.ownerName} • {buyer.businessType}
                  </Text>
                </View>

                <View style={[styles.tierBadge, { backgroundColor: tier.bg, borderColor: tier.border }]}>
                  <Text style={[styles.scoreNum, { color: tier.text }]}>{item.matchScore}%</Text>
                  <Text style={[styles.tierText, { color: tier.text }]}>{item.matchTier}</Text>
                </View>
              </View>

              {/* Proximity & Distance Bar */}
              <View style={styles.distanceBar}>
                <Ionicons name="navigate-outline" size={14} color={Colors.primary} />
                <Text style={styles.distanceText}>
                  <Text style={{ fontWeight: '700' }}>{item.distanceFormatted}</Text> ({buyer.district} District)
                </Text>
                {buyer.verified && (
                  <View style={styles.verifiedTag}>
                    <Ionicons name="checkmark-circle" size={12} color={Colors.secondary} />
                    <Text style={styles.verifiedTagText}>Verified</Text>
                  </View>
                )}
              </View>

              {/* Demand Specification Box */}
              <View style={styles.demandBox}>
                <View style={styles.demandCol}>
                  <Text style={styles.demandLabel}>Required Crop</Text>
                  <Text style={styles.demandVal}>{buyer.requiredCrop || 'Bulk Vegetables'}</Text>
                </View>
                <View style={styles.demandDivider} />
                <View style={styles.demandCol}>
                  <Text style={styles.demandLabel}>Volume Wanted</Text>
                  <Text style={styles.demandVal}>
                    {buyer.requiredQuantityKg ? `${buyer.requiredQuantityKg.toLocaleString()} kg` : 'Flexible Batch'}
                  </Text>
                </View>
                <View style={styles.demandDivider} />
                <View style={styles.demandCol}>
                  <Text style={styles.demandLabel}>Budget Ceiling</Text>
                  <Text style={styles.demandPrice}>
                    {buyer.maxPricePerKg ? `LKR ${buyer.maxPricePerKg}/kg` : 'Market Fair'}
                  </Text>
                </View>
              </View>

              {/* Match Explanation Reasons */}
              <View style={styles.reasonsList}>
                {item.matchReasons.map((reason, idx) => (
                  <View key={idx} style={styles.reasonRow}>
                    <Ionicons name="checkmark-circle-outline" size={12} color={Colors.secondary} />
                    <Text style={styles.reasonText}>{reason}</Text>
                  </View>
                ))}
              </View>

              {/* Action Buttons */}
              <View style={styles.cardActionsRow}>
                <TouchableOpacity
                  style={styles.directionsActionBtn}
                  onPress={() => handleDirections(buyer)}
                  activeOpacity={0.8}
                >
                  <Ionicons name="navigate" size={14} color={Colors.text} />
                  <Text style={styles.directionsActionText}>Directions</Text>
                </TouchableOpacity>

                <TouchableOpacity
                  style={styles.callActionBtn}
                  onPress={() => handleCall(buyer.phone)}
                  activeOpacity={0.8}
                >
                  <Ionicons name="call-outline" size={14} color={Colors.primary} />
                  <Text style={styles.callActionText}>Call</Text>
                </TouchableOpacity>

                <TouchableOpacity
                  style={styles.viewProfileBtn}
                  onPress={() => router.push(`/farmer/buyer/${buyer.id}` as any)}
                  activeOpacity={0.85}
                >
                  <Text style={styles.viewProfileBtnText}>View profile</Text>
                  <Ionicons name="chevron-forward" size={13} color="#FFFFFF" />
                </TouchableOpacity>
              </View>
            </View>
          );
        }}
        ListEmptyComponent={
          <View style={styles.emptyContainer}>
            <Ionicons name="business-outline" size={48} color={Colors.textMuted} />
            <Text style={styles.emptyTitle}>No Matching Buyers Nearby</Text>
            <Text style={styles.emptySubtitle}>
              Try increasing your maximum distance radius or selecting &ldquo;All crops&rdquo;.
            </Text>
          </View>
        }
      />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: Colors.background,
  },
  header: {
    backgroundColor: Colors.white,
    paddingHorizontal: 18,
    paddingTop: 10,
    paddingBottom: 12,
    gap: 10,
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: Colors.border,
  },
  headerTop: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  backBtn: {
    width: 34,
    height: 34,
    justifyContent: 'center',
    alignItems: 'flex-start',
  },
  headerTextCol: {
    flex: 1,
  },
  headerTitle: {
    fontSize: 18,
    fontWeight: '700',
    color: Colors.textDark,
    letterSpacing: -0.2,
  },
  headerSubtitle: {
    fontSize: 12,
    color: Colors.textSecondary,
    marginTop: 1,
  },
  mapViewBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: Colors.primary,
    paddingHorizontal: 11,
    paddingVertical: 7,
    borderRadius: 8,
    gap: 4,
  },
  mapViewBtnText: {
    color: '#FFFFFF',
    fontWeight: '600',
    fontSize: 12.5,
  },
  searchBox: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: Colors.background,
    borderWidth: 1,
    borderColor: Colors.border,
    borderRadius: 10,
    paddingHorizontal: 12,
    height: 40,
    gap: 8,
  },
  searchInput: {
    flex: 1,
    fontSize: 13.5,
    color: Colors.textDark,
  },
  cropSelectorBar: {
    backgroundColor: '#FFFFFF',
    paddingHorizontal: 18,
    paddingVertical: 8,
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: Colors.border,
    gap: 6,
  },
  selectorLabel: {
    fontSize: 11.5,
    fontWeight: '600',
    color: Colors.textMuted,
  },
  cropChips: {
    gap: 8,
    paddingVertical: 2,
  },
  cropChip: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 20,
    backgroundColor: Colors.background,
    borderWidth: 1,
    borderColor: Colors.border,
  },
  cropChipActive: {
    backgroundColor: Colors.primary,
    borderColor: Colors.primary,
  },
  cropChipText: {
    fontSize: 12,
    fontWeight: '500',
    color: Colors.textSecondary,
  },
  cropChipTextActive: {
    color: '#FFFFFF',
    fontWeight: '600',
  },
  filterBar: {
    backgroundColor: '#FFFFFF',
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: Colors.border,
    paddingVertical: 8,
  },
  filterScroll: {
    paddingHorizontal: 18,
    gap: 8,
  },
  filterChip: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 11,
    paddingVertical: 5,
    borderRadius: 20,
    backgroundColor: Colors.background,
    borderWidth: 1,
    borderColor: Colors.border,
    gap: 4,
  },
  filterChipActive: {
    backgroundColor: Colors.textDark,
    borderColor: Colors.textDark,
  },
  filterChipText: {
    fontSize: 12,
    fontWeight: '500',
    color: Colors.textSecondary,
  },
  filterChipTextActive: {
    color: '#FFFFFF',
    fontWeight: '600',
  },
  transparencyNotice: {
    paddingHorizontal: 18,
    paddingVertical: 7,
    backgroundColor: Colors.background,
  },
  transparencyText: {
    fontSize: 11.5,
    color: Colors.textMuted,
  },
  listContent: {
    backgroundColor: Colors.background,
    paddingHorizontal: 18,
    paddingTop: 6,
    gap: 10,
    paddingBottom: 36,
  },
  buyerCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 12,
    padding: 14,
    borderWidth: 1,
    borderColor: Colors.border,
    gap: 10,
  },
  cardHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
  },
  buyerIdentity: {
    flex: 1,
    marginRight: Spacing.xs,
  },
  businessName: {
    fontSize: FontSize.md,
    fontWeight: '700',
    color: Colors.text,
  },
  buyerType: {
    fontSize: FontSize.xs,
    color: Colors.textSecondary,
    marginTop: 2,
  },
  tierBadge: {
    alignItems: 'center',
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: BorderRadius.md,
    borderWidth: 1,
  },
  scoreNum: {
    fontSize: FontSize.xs,
    fontWeight: '800',
  },
  tierText: {
    fontSize: 9,
    fontWeight: '700',
  },
  distanceBar: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: Colors.background,
    borderRadius: BorderRadius.sm,
    paddingHorizontal: Spacing.sm,
    paddingVertical: 5,
    gap: 6,
  },
  distanceText: {
    fontSize: 11,
    color: Colors.text,
    flex: 1,
  },
  verifiedTag: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#EAF6F0',
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 4,
    gap: 3,
  },
  verifiedTagText: {
    fontSize: 10,
    fontWeight: '700',
    color: Colors.secondary,
  },
  demandBox: {
    flexDirection: 'row',
    backgroundColor: '#F8FAFC',
    borderRadius: BorderRadius.md,
    padding: Spacing.sm,
    borderWidth: 1,
    borderColor: Colors.border,
    alignItems: 'center',
  },
  demandCol: {
    flex: 1,
    alignItems: 'center',
  },
  demandDivider: {
    width: 1,
    height: 24,
    backgroundColor: Colors.border,
  },
  demandLabel: {
    fontSize: 10,
    color: Colors.textMuted,
  },
  demandVal: {
    fontSize: FontSize.xs,
    fontWeight: '700',
    color: Colors.text,
    marginTop: 2,
    textAlign: 'center',
  },
  demandPrice: {
    fontSize: FontSize.xs,
    fontWeight: '800',
    color: Colors.primary,
    marginTop: 2,
  },
  reasonsList: {
    gap: 3,
    paddingVertical: 2,
  },
  reasonRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
  },
  reasonText: {
    fontSize: 11,
    color: Colors.textSecondary,
  },
  cardActionsRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    borderTopWidth: StyleSheet.hairlineWidth,
    borderTopColor: Colors.border,
    paddingTop: 10,
  },
  directionsActionBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 10,
    paddingVertical: 7,
    borderRadius: 8,
    backgroundColor: Colors.white,
    borderWidth: 1,
    borderColor: '#D5DDD3',
    gap: 4,
  },
  directionsActionText: {
    fontSize: 12,
    fontWeight: '600',
    color: Colors.textDark,
  },
  callActionBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 12,
    paddingVertical: 7,
    borderRadius: 8,
    backgroundColor: Colors.white,
    borderWidth: 1,
    borderColor: '#D5DDD3',
    gap: 4,
  },
  callActionText: {
    fontSize: 12,
    fontWeight: '600',
    color: Colors.primary,
  },
  viewProfileBtn: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 7,
    borderRadius: 8,
    backgroundColor: Colors.primary,
    gap: 4,
  },
  viewProfileBtnText: {
    fontSize: 12,
    fontWeight: '600',
    color: '#FFFFFF',
  },
  emptyContainer: {
    paddingVertical: Spacing.xxl * 2,
    alignItems: 'center',
  },
  emptyTitle: {
    fontSize: FontSize.md,
    fontWeight: '700',
    color: Colors.text,
    marginTop: Spacing.xs,
  },
  emptySubtitle: {
    fontSize: FontSize.xs,
    color: Colors.textSecondary,
    textAlign: 'center',
    marginTop: 2,
  },
});
