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
import { useFarmer } from '../../context/FarmerContext';
import { Colors } from '../../constants/theme';
import { CropCard } from '../../components/farmer/CropCard';
import { BuyerCard } from '../../components/farmer/BuyerCard';
import { PRODUCT_COLLECTION_BANNERS, getCropImage } from '../../constants/crops';
import { SRI_LANKAN_MARKETS } from '../../services/locationService';

export default function FarmerHomeScreen() {
  const router = useRouter();
  const { user } = useAuth();
  const {
    crops,
    buyers,
    unreadNotifsCount,
    totalActiveCrops,
    totalOffersReceived,
    refreshData,
    deleteCrop,
  } = useFarmer();

  const [searchQuery, setSearchQuery] = useState('');
  const [refreshing, setRefreshing] = useState(false);

  const onRefresh = async () => {
    setRefreshing(true);
    await refreshData();
    setRefreshing(false);
  };

  const firstName = (user?.name || 'Farmer').split(' ')[0];

  const displayedCrops = searchQuery.trim()
    ? crops.filter(
        c =>
          c.cropName.toLowerCase().includes(searchQuery.toLowerCase()) ||
          c.category.toLowerCase().includes(searchQuery.toLowerCase()) ||
          c.district.toLowerCase().includes(searchQuery.toLowerCase())
      )
    : crops.slice(0, 3);

  const recommendedBuyers = buyers.slice(0, 2);
  const marketThumb = getCropImage('Big Onion');
  const mapBannerImage = PRODUCT_COLLECTION_BANNERS[4].imageUrl;

  return (
    <SafeAreaView style={styles.container} edges={['top', 'left', 'right']}>
      {/* Clean top bar */}
      <View style={styles.header}>
        <TouchableOpacity
          style={styles.profileRow}
          onPress={() => router.push('/(farmer)/profile' as any)}
          activeOpacity={0.8}
        >
          <Image
            source={{
              uri:
                user?.avatarUrl ||
                'https://images.unsplash.com/photo-1595273670150-bd0c3c392e46?auto=format&fit=crop&w=200&q=80',
            }}
            style={styles.avatar}
          />
          <View style={styles.profileText}>
            <Text style={styles.greeting} numberOfLines={1}>
              Hello, {firstName}
            </Text>
            <View style={styles.locationLine}>
              <Ionicons name="location-outline" size={12} color="#637169" />
              <Text style={styles.locationText} numberOfLines={1}>
                {user?.village ? `${user.village}, ` : ''}
                {user?.district || 'Sri Lanka'}
              </Text>
            </View>
          </View>
        </TouchableOpacity>

        <TouchableOpacity
          style={styles.bellBtn}
          onPress={() => router.push('/farmer/notifications' as any)}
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
            placeholder="Search your crops, buyers, or district"
            placeholderTextColor="#7A867E"
            value={searchQuery}
            onChangeText={setSearchQuery}
          />
          {searchQuery ? (
            <TouchableOpacity onPress={() => setSearchQuery('')} hitSlop={8}>
              <Ionicons name="close-circle" size={17} color="#7A867E" />
            </TouchableOpacity>
          ) : null}
        </View>

        {/* Single aligned summary strip */}
        <View style={styles.summaryStrip}>
          <TouchableOpacity
            style={styles.summaryCell}
            onPress={() => router.push('/(farmer)/crops' as any)}
            activeOpacity={0.75}
          >
            <Text style={styles.summaryValue}>{totalActiveCrops}</Text>
            <Text style={styles.summaryLabel}>Active lots</Text>
          </TouchableOpacity>

          <View style={styles.summaryDivider} />

          <TouchableOpacity
            style={styles.summaryCell}
            onPress={() => router.push('/(farmer)/crops' as any)}
            activeOpacity={0.75}
          >
            <Text style={styles.summaryValue}>{totalOffersReceived}</Text>
            <Text style={styles.summaryLabel}>Offers</Text>
          </TouchableOpacity>

          <View style={styles.summaryDivider} />

          <TouchableOpacity
            style={styles.summaryCell}
            onPress={() => router.push('/map' as any)}
            activeOpacity={0.75}
          >
            <Text style={styles.summaryValue}>{SRI_LANKAN_MARKETS.length}</Text>
            <Text style={styles.summaryLabel}>Buying centres</Text>
          </TouchableOpacity>
        </View>

        {/* Visual produce category strip */}
        <View style={styles.sectionHeader}>
          <Text style={styles.sectionTitle}>Explore produce</Text>
          <TouchableOpacity onPress={() => router.push('/(farmer)/prices' as any)}>
            <Text style={styles.sectionLink}>Price guide</Text>
          </TouchableOpacity>
        </View>

        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.bannerScroll}
        >
          {PRODUCT_COLLECTION_BANNERS.slice(0, 6).map(item => (
            <TouchableOpacity
              key={item.id}
              style={styles.collectionCard}
              onPress={() => router.push('/(farmer)/prices' as any)}
              activeOpacity={0.86}
            >
              <Image source={{ uri: item.imageUrl }} style={styles.collectionImg} resizeMode="cover" />
              <View style={styles.collectionShade} />
              <View style={styles.collectionText}>
                <Text style={styles.collectionTitle} numberOfLines={1}>
                  {item.title}
                </Text>
                <Text style={styles.collectionSub} numberOfLines={1}>
                  {item.subtitle}
                </Text>
              </View>
            </TouchableOpacity>
          ))}
        </ScrollView>

        {/* Clean 2x2 quick actions */}
        <Text style={styles.sectionTitleStandalone}>Manage farm</Text>
        <View style={styles.actionGrid}>
          <TouchableOpacity
            style={styles.actionTile}
            onPress={() => router.push('/farmer/crop-add' as any)}
            activeOpacity={0.8}
          >
            <Ionicons name="add-circle-outline" size={22} color={Colors.primary} />
            <Text style={styles.actionTitle}>List harvest</Text>
            <Text style={styles.actionSub}>Post a new crop lot</Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={styles.actionTile}
            onPress={() => router.push('/(farmer)/prices' as any)}
            activeOpacity={0.8}
          >
            <Ionicons name="trending-up-outline" size={22} color={Colors.primary} />
            <Text style={styles.actionTitle}>Price check</Text>
            <Text style={styles.actionSub}>Check fair market rate</Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={styles.actionTile}
            onPress={() => router.push('/farmer/nearby-buyers' as any)}
            activeOpacity={0.8}
          >
            <Ionicons name="people-outline" size={22} color={Colors.primary} />
            <Text style={styles.actionTitle}>Nearby buyers</Text>
            <Text style={styles.actionSub}>Match by distance</Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={styles.actionTile}
            onPress={() => router.push('/map' as any)}
            activeOpacity={0.8}
          >
            <Ionicons name="map-outline" size={22} color={Colors.primary} />
            <Text style={styles.actionTitle}>Market map</Text>
            <Text style={styles.actionSub}>{SRI_LANKAN_MARKETS.length} Economic Centres</Text>
          </TouchableOpacity>
        </View>

        {/* Editorial Market Rate Card with real crop photo */}
        <TouchableOpacity
          style={styles.marketCard}
          onPress={() => router.push('/(farmer)/prices' as any)}
          activeOpacity={0.86}
        >
          <Image source={{ uri: marketThumb }} style={styles.marketThumb} resizeMode="cover" />
          <View style={styles.marketBody}>
            <Text style={styles.marketEyebrow}>Today&apos;s reference · Dambulla DEC</Text>
            <Text style={styles.marketTitle}>Big Onion · LKR 265 /kg</Text>
            <Text style={styles.marketDesc} numberOfLines={2}>
              Wholesale range LKR 235–300/kg. Compare all 12 districts before accepting bids.
            </Text>
          </View>
          <Ionicons name="chevron-forward" size={18} color="#637169" />
        </TouchableOpacity>

        {/* Photographic Economic Centres Banner */}
        <TouchableOpacity
          style={styles.mapBanner}
          onPress={() => router.push('/map' as any)}
          activeOpacity={0.88}
        >
          <Image source={{ uri: mapBannerImage }} style={styles.mapBannerImg} resizeMode="cover" />
          <View style={styles.mapBannerShade} />
          <View style={styles.mapBannerContent}>
            <Text style={styles.mapBannerTitle}>Registered Buying Centres</Text>
            <Text style={styles.mapBannerSub}>
              Dambulla, Peliyagoda, Keppetipola, Meegoda &amp; 15 more centres
            </Text>
          </View>
          <View style={styles.mapBannerArrow}>
            <Ionicons name="arrow-forward" size={16} color="#13241B" />
          </View>
        </TouchableOpacity>

        {/* Nearby buyers */}
        <View style={styles.sectionHeader}>
          <Text style={styles.sectionTitle}>Buyers looking nearby</Text>
          <TouchableOpacity onPress={() => router.push('/(farmer)/buyers' as any)}>
            <Text style={styles.sectionLink}>See all</Text>
          </TouchableOpacity>
        </View>

        {recommendedBuyers.length === 0 ? (
          <View style={styles.emptyCard}>
            <Text style={styles.emptyTitle}>No buyers loaded yet</Text>
            <Text style={styles.emptyDesc}>
              Pull down to refresh once commercial buyers join the network.
            </Text>
          </View>
        ) : (
          recommendedBuyers.map(buyer => <BuyerCard key={buyer.id} buyer={buyer} />)
        )}

        {/* Recent listings */}
        <View style={styles.sectionHeader}>
          <Text style={styles.sectionTitle}>
            {searchQuery.trim() ? 'Matching listings' : 'Your recent listings'}
          </Text>
          <TouchableOpacity onPress={() => router.push('/(farmer)/crops' as any)}>
            <Text style={styles.sectionLink}>View all ({crops.length})</Text>
          </TouchableOpacity>
        </View>

        {displayedCrops.length === 0 ? (
          <View style={styles.emptyCard}>
            <Ionicons name="leaf-outline" size={28} color="#88988F" />
            <Text style={styles.emptyTitle}>No listings yet</Text>
            <Text style={styles.emptyDesc}>
              Tap &quot;List harvest&quot; above to publish your first crop lot.
            </Text>
          </View>
        ) : (
          displayedCrops.map(crop => (
            <CropCard key={crop.id} crop={crop} onDelete={id => deleteCrop(id)} />
          ))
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
    borderRadius: 21,
    backgroundColor: '#E5EAE3',
  },
  profileText: {
    flex: 1,
  },
  greeting: {
    fontSize: 17,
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
  summaryStrip: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FFFFFF',
    borderRadius: 12,
    borderWidth: 1,
    borderColor: '#E3E8E1',
    paddingVertical: 14,
    marginBottom: 20,
  },
  summaryCell: {
    flex: 1,
    alignItems: 'center',
  },
  summaryValue: {
    fontSize: 20,
    fontWeight: '800',
    color: '#13241B',
  },
  summaryLabel: {
    fontSize: 11,
    fontWeight: '500',
    color: '#637169',
    marginTop: 2,
  },
  summaryDivider: {
    width: 1,
    height: 28,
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
  bannerScroll: {
    gap: 10,
    paddingBottom: 18,
  },
  collectionCard: {
    width: 158,
    height: 104,
    borderRadius: 12,
    overflow: 'hidden',
    backgroundColor: '#DDE4DC',
    position: 'relative',
  },
  collectionImg: {
    width: '100%',
    height: '100%',
  },
  collectionShade: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    height: 54,
    backgroundColor: 'rgba(10, 24, 17, 0.58)',
  },
  collectionText: {
    position: 'absolute',
    bottom: 8,
    left: 10,
    right: 10,
  },
  collectionTitle: {
    fontSize: 13,
    fontWeight: '700',
    color: '#FFFFFF',
  },
  collectionSub: {
    fontSize: 10,
    color: 'rgba(255, 255, 255, 0.85)',
    marginTop: 1,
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
  marketCard: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FFFFFF',
    borderRadius: 12,
    borderWidth: 1,
    borderColor: '#E3E8E1',
    padding: 12,
    gap: 12,
    marginBottom: 12,
  },
  marketThumb: {
    width: 68,
    height: 68,
    borderRadius: 10,
    backgroundColor: '#E5EAE3',
  },
  marketBody: {
    flex: 1,
  },
  marketEyebrow: {
    fontSize: 11,
    fontWeight: '600',
    color: Colors.secondary,
    marginBottom: 2,
  },
  marketTitle: {
    fontSize: 15,
    fontWeight: '700',
    color: '#13241B',
  },
  marketDesc: {
    fontSize: 12,
    lineHeight: 16,
    color: '#637169',
    marginTop: 2,
  },
  mapBanner: {
    height: 108,
    borderRadius: 12,
    overflow: 'hidden',
    position: 'relative',
    justifyContent: 'flex-end',
    marginBottom: 20,
    backgroundColor: '#174D37',
  },
  mapBannerImg: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    width: '100%',
    height: '100%',
  },
  mapBannerShade: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: 'rgba(13, 38, 27, 0.56)',
  },
  mapBannerContent: {
    padding: 14,
    paddingRight: 58,
  },
  mapBannerTitle: {
    fontSize: 15,
    fontWeight: '700',
    color: '#FFFFFF',
  },
  mapBannerSub: {
    fontSize: 12,
    color: 'rgba(255, 255, 255, 0.88)',
    marginTop: 2,
  },
  mapBannerArrow: {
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
    gap: 4,
    marginBottom: 14,
  },
  emptyTitle: {
    fontSize: 14,
    fontWeight: '700',
    color: '#13241B',
  },
  emptyDesc: {
    fontSize: 12,
    color: '#637169',
    textAlign: 'center',
  },
});
