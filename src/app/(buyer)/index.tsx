import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  Image,
  TouchableOpacity,
  TextInput,
  RefreshControl,
} from 'react-native';
import { useRouter } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { useAuth } from '../../context/AuthContext';
import { useBuyer } from '../../context/BuyerContext';
import { Colors } from '../../constants/theme';
import { BuyerCropCard } from '../../components/buyer/BuyerCropCard';
import { FarmerCard } from '../../components/buyer/FarmerCard';
import { SRI_LANKAN_CROP_CATALOG, PRODUCT_COLLECTION_BANNERS } from '../../constants/crops';
import { SRI_LANKAN_MARKETS } from '../../services/locationService';

const FEATURED_PRODUCE = [
  'Rice',
  'Tomato',
  'Big Onion',
  'Red Onion',
  'Carrot',
  'Potato',
  'Green Chilli',
  'Banana',
  'Mango',
  'Papaya',
]
  .map(name => SRI_LANKAN_CROP_CATALOG.find(c => c.name === name))
  .filter((c): c is NonNullable<typeof c> => Boolean(c));

export default function BuyerDashboardScreen() {
  const router = useRouter();
  const { user } = useAuth();
  const {
    crops,
    farmers,
    unreadNotifsCount,
    totalAvailableCropsCount,
    sentOffersCount,
    acceptedOffersCount,
    activeRequirementsCount,
    refreshData,
  } = useBuyer();

  const [search, setSearch] = useState('');
  const [refreshing, setRefreshing] = useState(false);

  const onRefresh = async () => {
    setRefreshing(true);
    await refreshData();
    setRefreshing(false);
  };

  const recentCrops = search.trim()
    ? crops.filter(
        c =>
          c.cropName.toLowerCase().includes(search.toLowerCase()) ||
          c.district.toLowerCase().includes(search.toLowerCase()) ||
          c.category.toLowerCase().includes(search.toLowerCase())
      )
    : crops.slice(0, 3);

  const recommendedFarmers = farmers.slice(0, 2);
  const marketHeroImg = PRODUCT_COLLECTION_BANNERS[3].imageUrl;

  return (
    <SafeAreaView style={styles.container} edges={['top', 'left', 'right']}>
      {/* Clean top bar */}
      <View style={styles.header}>
        <TouchableOpacity
          style={styles.profileRow}
          onPress={() => router.push('/(buyer)/profile' as any)}
          activeOpacity={0.8}
        >
          <Image
            source={{
              uri:
                user?.avatarUrl ||
                'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=200&q=80',
            }}
            style={styles.avatar}
          />
          <View style={styles.profileText}>
            <Text style={styles.businessName} numberOfLines={1}>
              {user?.businessName || user?.name || 'Commercial Buyer'}
            </Text>
            <View style={styles.locationLine}>
              <Ionicons name="location-outline" size={12} color="#637169" />
              <Text style={styles.locationText} numberOfLines={1}>
                Buyer · {user?.district || 'Colombo'}
              </Text>
            </View>
          </View>
        </TouchableOpacity>

        <TouchableOpacity
          style={styles.bellBtn}
          onPress={() => router.push('/buyer/notifications' as any)}
          activeOpacity={0.75}
          accessibilityLabel="Notifications"
        >
          <Ionicons name="notifications-outline" size={21} color="#13241B" />
          {unreadNotifsCount > 0 && (
            <View style={styles.bellBadge}>
              <Text style={styles.bellBadgeText}>
                {unreadNotifsCount > 9 ? '9+' : unreadNotifsCount}
              </Text>
            </View>
          )}
        </TouchableOpacity>
      </View>

      <ScrollView
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} />}
      >
        {/* Search */}
        <View style={styles.searchBox}>
          <Ionicons name="search-outline" size={18} color="#7A867E" />
          <TextInput
            style={styles.searchInput}
            placeholder="Search fresh crops, districts, or growers"
            placeholderTextColor="#7A867E"
            value={search}
            onChangeText={setSearch}
            onSubmitEditing={() => router.push('/(buyer)/browse' as any)}
          />
          {search ? (
            <TouchableOpacity onPress={() => setSearch('')} hitSlop={8}>
              <Ionicons name="close-circle" size={17} color="#7A867E" />
            </TouchableOpacity>
          ) : null}
        </View>

        {/* Aligned 2x2 summary grid inside one calm card */}
        <View style={styles.statsCard}>
          <View style={styles.statsRow}>
            <TouchableOpacity
              style={styles.statCell}
              onPress={() => router.push('/(buyer)/browse' as any)}
              activeOpacity={0.75}
            >
              <Text style={styles.statValue}>{totalAvailableCropsCount}</Text>
              <Text style={styles.statLabel}>Available lots</Text>
            </TouchableOpacity>
            <View style={styles.statVDivider} />
            <TouchableOpacity
              style={styles.statCell}
              onPress={() => router.push('/(buyer)/offers' as any)}
              activeOpacity={0.75}
            >
              <Text style={styles.statValue}>{sentOffersCount}</Text>
              <Text style={styles.statLabel}>Sent offers</Text>
            </TouchableOpacity>
          </View>
          <View style={styles.statHDivider} />
          <View style={styles.statsRow}>
            <TouchableOpacity
              style={styles.statCell}
              onPress={() => router.push('/(buyer)/offers' as any)}
              activeOpacity={0.75}
            >
              <Text style={styles.statValue}>{acceptedOffersCount}</Text>
              <Text style={styles.statLabel}>Accepted bids</Text>
            </TouchableOpacity>
            <View style={styles.statVDivider} />
            <TouchableOpacity
              style={styles.statCell}
              onPress={() => router.push('/(buyer)/requirements' as any)}
              activeOpacity={0.75}
            >
              <Text style={styles.statValue}>{activeRequirementsCount}</Text>
              <Text style={styles.statLabel}>Open requests</Text>
            </TouchableOpacity>
          </View>
        </View>

        {/* Browse by crop — real unique photographs */}
        <View style={styles.sectionHeader}>
          <Text style={styles.sectionTitle}>Shop by produce</Text>
          <TouchableOpacity onPress={() => router.push('/(buyer)/browse' as any)}>
            <Text style={styles.sectionLink}>Browse all</Text>
          </TouchableOpacity>
        </View>

        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.produceScroll}
        >
          {FEATURED_PRODUCE.map(crop => (
            <TouchableOpacity
              key={crop.name}
              style={styles.produceItem}
              onPress={() => router.push('/(buyer)/browse' as any)}
              activeOpacity={0.8}
            >
              <Image
                source={{ uri: crop.imageUrl }}
                style={styles.producePhoto}
                resizeMode="cover"
              />
              <Text style={styles.produceLabel} numberOfLines={1}>
                {crop.name}
              </Text>
            </TouchableOpacity>
          ))}
        </ScrollView>

        {/* Clean 2x2 quick actions */}
        <Text style={styles.sectionTitleStandalone}>Procurement</Text>
        <View style={styles.actionGrid}>
          <TouchableOpacity
            style={styles.actionTile}
            onPress={() => router.push('/(buyer)/browse' as any)}
            activeOpacity={0.8}
          >
            <Ionicons name="grid-outline" size={21} color={Colors.primary} />
            <Text style={styles.actionTitle}>Browse lots</Text>
            <Text style={styles.actionSub}>Filter by district</Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={styles.actionTile}
            onPress={() => router.push('/buyer/requirement-post' as any)}
            activeOpacity={0.8}
          >
            <Ionicons name="add-circle-outline" size={21} color={Colors.primary} />
            <Text style={styles.actionTitle}>Post demand</Text>
            <Text style={styles.actionSub}>Share quantity needed</Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={styles.actionTile}
            onPress={() => router.push('/buyer/nearby-farmers' as any)}
            activeOpacity={0.8}
          >
            <Ionicons name="people-outline" size={21} color={Colors.primary} />
            <Text style={styles.actionTitle}>Nearby growers</Text>
            <Text style={styles.actionSub}>Match by distance</Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={styles.actionTile}
            onPress={() => router.push('/(buyer)/offers' as any)}
            activeOpacity={0.8}
          >
            <Ionicons name="pricetags-outline" size={21} color={Colors.primary} />
            <Text style={styles.actionTitle}>My offers</Text>
            <Text style={styles.actionSub}>Track pending bids</Text>
          </TouchableOpacity>
        </View>

        {/* Photographic Economic Centres Banner */}
        <TouchableOpacity
          style={styles.marketBanner}
          onPress={() => router.push('/map' as any)}
          activeOpacity={0.88}
        >
          <Image source={{ uri: marketHeroImg }} style={styles.marketBannerImg} resizeMode="cover" />
          <View style={styles.marketBannerShade} />
          <View style={styles.marketBannerCopy}>
            <Text style={styles.marketBannerTitle}>
              {SRI_LANKAN_MARKETS.length} Registered Buying Centres
            </Text>
            <Text style={styles.marketBannerSub}>
              View Economic Centres and nearby farm lots on the map
            </Text>
          </View>
          <View style={styles.marketBannerArrow}>
            <Ionicons name="arrow-forward" size={16} color="#13241B" />
          </View>
        </TouchableOpacity>

        {/* Recently added listings */}
        <View style={styles.sectionHeader}>
          <Text style={styles.sectionTitle}>
            {search.trim() ? 'Search results' : 'Freshly listed harvests'}
          </Text>
          <TouchableOpacity onPress={() => router.push('/(buyer)/browse' as any)}>
            <Text style={styles.sectionLink}>See all ({crops.length})</Text>
          </TouchableOpacity>
        </View>

        {recentCrops.length > 0 ? (
          recentCrops.map(crop => <BuyerCropCard key={crop.id} crop={crop} />)
        ) : (
          <View style={styles.emptyCard}>
            <Ionicons name="leaf-outline" size={28} color="#88988F" />
            <Text style={styles.emptyTitle}>No harvest listings found</Text>
          </View>
        )}

        {/* Recommended farmers */}
        <View style={styles.sectionHeader}>
          <Text style={styles.sectionTitle}>Growers to watch</Text>
          <TouchableOpacity onPress={() => router.push('/buyer/farmers' as any)}>
            <Text style={styles.sectionLink}>View all ({farmers.length})</Text>
          </TouchableOpacity>
        </View>

        {recommendedFarmers.length > 0 ? (
          recommendedFarmers.map(farmer => <FarmerCard key={farmer.id} farmer={farmer} />)
        ) : (
          <View style={styles.emptyCard}>
            <Text style={styles.emptyTitle}>Pull down to load registered farmers</Text>
          </View>
        )}
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#FAFBF8',
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    paddingVertical: 12,
    backgroundColor: '#FFFFFF',
    borderBottomWidth: 1,
    borderBottomColor: '#E5EAE3',
  },
  profileRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    flex: 1,
    marginRight: 12,
  },
  avatar: {
    width: 42,
    height: 42,
    borderRadius: 10,
    backgroundColor: '#E5EAE3',
  },
  profileText: {
    flex: 1,
  },
  businessName: {
    fontSize: 16,
    fontWeight: '700',
    color: '#13241B',
    letterSpacing: -0.2,
  },
  locationLine: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 3,
    marginTop: 2,
  },
  locationText: {
    fontSize: 12,
    color: '#637169',
  },
  bellBtn: {
    width: 40,
    height: 40,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: '#E3E8E1',
    backgroundColor: '#FFFFFF',
    alignItems: 'center',
    justifyContent: 'center',
    position: 'relative',
  },
  bellBadge: {
    position: 'absolute',
    top: 4,
    right: 4,
    minWidth: 16,
    height: 16,
    borderRadius: 8,
    backgroundColor: Colors.error,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 3,
  },
  bellBadgeText: {
    fontSize: 9,
    fontWeight: '700',
    color: '#FFFFFF',
  },
  scrollContent: {
    paddingHorizontal: 16,
    paddingTop: 14,
    paddingBottom: 32,
  },
  searchBox: {
    flexDirection: 'row',
    alignItems: 'center',
    height: 44,
    borderRadius: 10,
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderColor: '#DCE2DA',
    paddingHorizontal: 12,
    gap: 8,
    marginBottom: 14,
  },
  searchInput: {
    flex: 1,
    fontSize: 14,
    color: '#13241B',
  },
  statsCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 12,
    borderWidth: 1,
    borderColor: '#E3E8E1',
    marginBottom: 20,
    overflow: 'hidden',
  },
  statsRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  statCell: {
    flex: 1,
    paddingVertical: 14,
    paddingHorizontal: 14,
    alignItems: 'center',
  },
  statValue: {
    fontSize: 20,
    fontWeight: '800',
    color: '#13241B',
  },
  statLabel: {
    fontSize: 11,
    fontWeight: '500',
    color: '#637169',
    marginTop: 2,
  },
  statVDivider: {
    width: 1,
    height: 36,
    backgroundColor: '#E5EAE3',
  },
  statHDivider: {
    height: 1,
    backgroundColor: '#E5EAE3',
  },
  sectionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'baseline',
    marginBottom: 10,
    marginTop: 4,
  },
  sectionTitle: {
    fontSize: 16,
    fontWeight: '700',
    color: '#13241B',
    letterSpacing: -0.2,
  },
  sectionTitleStandalone: {
    fontSize: 16,
    fontWeight: '700',
    color: '#13241B',
    letterSpacing: -0.2,
    marginBottom: 10,
  },
  sectionLink: {
    fontSize: 13,
    fontWeight: '600',
    color: Colors.primary,
  },
  produceScroll: {
    gap: 12,
    paddingBottom: 18,
  },
  produceItem: {
    width: 74,
    alignItems: 'center',
  },
  producePhoto: {
    width: 66,
    height: 66,
    borderRadius: 14,
    backgroundColor: '#E5EAE3',
    marginBottom: 6,
  },
  produceLabel: {
    fontSize: 11,
    fontWeight: '600',
    color: '#2C3D34',
    textAlign: 'center',
  },
  actionGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
    rowGap: 10,
    marginBottom: 18,
  },
  actionTile: {
    width: '48.5%',
    backgroundColor: '#FFFFFF',
    borderRadius: 12,
    borderWidth: 1,
    borderColor: '#E3E8E1',
    padding: 14,
  },
  actionTitle: {
    fontSize: 14,
    fontWeight: '700',
    color: '#13241B',
    marginTop: 8,
  },
  actionSub: {
    fontSize: 12,
    color: '#637169',
    marginTop: 2,
  },
  marketBanner: {
    height: 110,
    borderRadius: 12,
    overflow: 'hidden',
    position: 'relative',
    justifyContent: 'flex-end',
    marginBottom: 20,
    backgroundColor: '#174D37',
  },
  marketBannerImg: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    width: '100%',
    height: '100%',
  },
  marketBannerShade: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: 'rgba(13, 38, 27, 0.56)',
  },
  marketBannerCopy: {
    padding: 14,
    paddingRight: 58,
  },
  marketBannerTitle: {
    fontSize: 15,
    fontWeight: '700',
    color: '#FFFFFF',
  },
  marketBannerSub: {
    fontSize: 12,
    color: 'rgba(255, 255, 255, 0.88)',
    marginTop: 2,
  },
  marketBannerArrow: {
    position: 'absolute',
    right: 14,
    bottom: 14,
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: '#FFFFFF',
    alignItems: 'center',
    justifyContent: 'center',
  },
  emptyCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 12,
    borderWidth: 1,
    borderColor: '#E3E8E1',
    padding: 20,
    alignItems: 'center',
    gap: 6,
    marginBottom: 14,
  },
  emptyTitle: {
    fontSize: 13,
    fontWeight: '600',
    color: '#637169',
  },
});
