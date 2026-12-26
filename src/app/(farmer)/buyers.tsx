import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TextInput,
  TouchableOpacity,
  RefreshControl,
} from 'react-native';
import { useRouter } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { useFarmer } from '../../context/FarmerContext';
import { Colors } from '../../constants/theme';
import { BuyerCard } from '../../components/farmer/BuyerCard';

const DISTRICT_QUICK_FILTERS = [
  'All',
  'Colombo',
  'Matale',
  'Kandy',
  'Anuradhapura',
  'Galle',
  'Kurunegala',
];

export default function NearbyBuyersScreen() {
  const router = useRouter();
  const { buyers, refreshData } = useFarmer();
  const [search, setSearch] = useState('');
  const [selectedDistrict, setSelectedDistrict] = useState('All');
  const [refreshing, setRefreshing] = useState(false);

  const onRefresh = async () => {
    setRefreshing(true);
    await refreshData();
    setRefreshing(false);
  };

  const getDistrictCount = (district: string) =>
    district === 'All' ? buyers.length : buyers.filter(b => b.district === district).length;

  const filteredBuyers = buyers.filter(b => {
    const q = search.trim().toLowerCase();
    const matchesSearch =
      !q ||
      b.businessName.toLowerCase().includes(q) ||
      b.requiredCrop.toLowerCase().includes(q) ||
      b.district.toLowerCase().includes(q) ||
      b.businessType.toLowerCase().includes(q);

    const matchesDistrict =
      selectedDistrict === 'All' ? true : b.district === selectedDistrict;

    return matchesSearch && matchesDistrict;
  });

  return (
    <SafeAreaView style={styles.container} edges={['top']}>
      {/* Top Bar */}
      <View style={styles.header}>
        <Text style={styles.title}>Buyers</Text>

        <View style={styles.headerActions}>
          <TouchableOpacity
            style={styles.headerBtn}
            onPress={() => router.push('/farmer/nearby-buyers' as any)}
            activeOpacity={0.75}
          >
            <Ionicons name="options-outline" size={15} color={Colors.textDark} />
            <Text style={styles.headerBtnText}>Match</Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={styles.headerMapBtn}
            onPress={() => router.push('/map' as any)}
            activeOpacity={0.8}
          >
            <Ionicons name="map-outline" size={15} color={Colors.white} />
            <Text style={styles.headerMapBtnText}>Map</Text>
          </TouchableOpacity>
        </View>
      </View>

      {/* District Underline Tabs */}
      <View style={styles.tabBar}>
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.tabRow}
        >
          {DISTRICT_QUICK_FILTERS.map(district => {
            const isSelected = selectedDistrict === district;
            const count = getDistrictCount(district);
            return (
              <TouchableOpacity
                key={district}
                style={[styles.tabItem, isSelected && styles.tabItemActive]}
                onPress={() => setSelectedDistrict(district)}
                activeOpacity={0.7}
              >
                <Text style={[styles.tabLabel, isSelected && styles.tabLabelActive]}>
                  {district}
                </Text>
                {count > 0 && (
                  <Text style={[styles.tabCount, isSelected && styles.tabCountActive]}>
                    {count}
                  </Text>
                )}
              </TouchableOpacity>
            );
          })}
        </ScrollView>
      </View>

      {/* Buyer Cards List */}
      <ScrollView
        contentContainerStyle={styles.listContainer}
        showsVerticalScrollIndicator={false}
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} />}
      >
        {/* Search Input */}
        <View style={styles.searchBox}>
          <Ionicons name="search-outline" size={16} color={Colors.textMuted} />
          <TextInput
            style={styles.searchInput}
            placeholder="Search buyer, crop needed, or district"
            placeholderTextColor={Colors.textMuted}
            value={search}
            onChangeText={setSearch}
          />
          {search ? (
            <TouchableOpacity
              onPress={() => setSearch('')}
              hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
            >
              <Ionicons name="close-circle" size={16} color={Colors.textMuted} />
            </TouchableOpacity>
          ) : null}
        </View>

        {filteredBuyers.length > 0 ? (
          <>
            <Text style={styles.resultMeta}>
              {filteredBuyers.length} {filteredBuyers.length === 1 ? 'buyer' : 'buyers'} available
            </Text>
            {filteredBuyers.map(buyer => (
              <BuyerCard key={buyer.id} buyer={buyer} />
            ))}
          </>
        ) : (
          <View style={styles.emptyContainer}>
            <Ionicons name="storefront-outline" size={30} color={Colors.textMuted} style={{ marginBottom: 6 }} />
            <Text style={styles.emptyTitle}>No buyers match</Text>
            <Text style={styles.emptySubtitle}>
              Try another district tab or clear your search.
            </Text>
            {(search || selectedDistrict !== 'All') && (
              <TouchableOpacity
                style={styles.resetBtn}
                onPress={() => {
                  setSearch('');
                  setSelectedDistrict('All');
                }}
                activeOpacity={0.75}
              >
                <Text style={styles.resetBtnText}>Show all buyers</Text>
              </TouchableOpacity>
            )}
          </View>
        )}
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.background,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 18,
    paddingTop: 12,
    paddingBottom: 12,
    backgroundColor: Colors.white,
  },
  title: {
    fontSize: 22,
    fontWeight: '700',
    color: Colors.textDark,
    letterSpacing: -0.3,
  },
  headerActions: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  headerBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    backgroundColor: Colors.white,
    borderWidth: 1,
    borderColor: '#D5DDD3',
    paddingHorizontal: 11,
    paddingVertical: 7,
    borderRadius: 8,
  },
  headerBtnText: {
    fontSize: 12.5,
    fontWeight: '600',
    color: Colors.textDark,
  },
  headerMapBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    backgroundColor: Colors.primary,
    paddingHorizontal: 11,
    paddingVertical: 7,
    borderRadius: 8,
  },
  headerMapBtnText: {
    fontSize: 12.5,
    fontWeight: '600',
    color: Colors.white,
  },
  tabBar: {
    backgroundColor: Colors.white,
    borderTopWidth: StyleSheet.hairlineWidth,
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderColor: Colors.border,
  },
  tabRow: {
    paddingHorizontal: 18,
    gap: 20,
  },
  tabItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    paddingVertical: 11,
    borderBottomWidth: 2,
    borderBottomColor: 'transparent',
  },
  tabItemActive: {
    borderBottomColor: Colors.primary,
  },
  tabLabel: {
    fontSize: 13,
    fontWeight: '500',
    color: Colors.textSecondary,
  },
  tabLabelActive: {
    fontWeight: '700',
    color: Colors.textDark,
  },
  tabCount: {
    fontSize: 11.5,
    fontWeight: '500',
    color: Colors.textMuted,
  },
  tabCountActive: {
    color: Colors.primary,
    fontWeight: '600',
  },
  listContainer: {
    paddingHorizontal: 18,
    paddingTop: 14,
    paddingBottom: 36,
  },
  searchBox: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: Colors.white,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: Colors.border,
    paddingHorizontal: 12,
    height: 42,
    gap: 8,
    marginBottom: 12,
  },
  searchInput: {
    flex: 1,
    fontSize: 13.5,
    color: Colors.textDark,
  },
  resultMeta: {
    fontSize: 12,
    color: Colors.textMuted,
    fontWeight: '500',
    marginBottom: 10,
  },
  emptyContainer: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 52,
    paddingHorizontal: 20,
    gap: 6,
  },
  emptyTitle: {
    fontSize: 16,
    fontWeight: '700',
    color: Colors.textDark,
  },
  emptySubtitle: {
    fontSize: 13,
    color: Colors.textMuted,
    textAlign: 'center',
    maxWidth: 240,
    lineHeight: 19,
  },
  resetBtn: {
    marginTop: 12,
    borderWidth: 1,
    borderColor: '#D5DDD3',
    backgroundColor: Colors.white,
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 8,
  },
  resetBtnText: {
    fontSize: 13,
    fontWeight: '600',
    color: Colors.textDark,
  },
});
