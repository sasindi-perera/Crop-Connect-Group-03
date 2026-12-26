import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TextInput,
  TouchableOpacity,
  RefreshControl,
  Alert,
} from 'react-native';
import { useRouter } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { useFarmer } from '../../context/FarmerContext';
import { useAuth } from '../../context/AuthContext';
import { seedFarmerSampleListings } from '../../services/seedService';
import { Colors } from '../../constants/theme';
import { CropCard } from '../../components/farmer/CropCard';
import { CropStatus } from '../../types/farmer';

const STATUS_TABS: { key: CropStatus | 'All'; label: string }[] = [
  { key: 'All', label: 'All' },
  { key: 'Active', label: 'Active' },
  { key: 'Rescue Alert', label: 'Rescue' },
  { key: 'Under Offer', label: 'Offers' },
  { key: 'Sold', label: 'Sold' },
];

export default function MyCropsScreen() {
  const router = useRouter();
  const { user } = useAuth();
  const { crops, deleteCrop, refreshData } = useFarmer();

  const [search, setSearch] = useState('');
  const [selectedStatus, setSelectedStatus] = useState<CropStatus | 'All'>('All');
  const [refreshing, setRefreshing] = useState(false);
  const [isSeeding, setIsSeeding] = useState(false);

  const activeCount = crops.filter(c => c.status === 'Active' || c.status === 'Rescue Alert').length;
  const totalOffers = crops.reduce((sum, c) => sum + (c.offersCount || 0), 0);
  const totalKg = crops.reduce((sum, c) => sum + (c.quantityKg || 0), 0);
  const stockDisplay = totalKg >= 1000 ? `${(totalKg / 1000).toFixed(1)} t` : `${totalKg.toLocaleString()} kg`;

  const getTabCount = (key: CropStatus | 'All') =>
    key === 'All' ? crops.length : crops.filter(c => c.status === key).length;

  const handleSeedListings = async () => {
    if (!user) {
      Alert.alert('Sign In Required', 'Please sign in as a farmer to add sample crop listings.');
      return;
    }
    setIsSeeding(true);
    try {
      const count = await seedFarmerSampleListings(user);
      await refreshData();
      Alert.alert('Sample Crops Added', `Published ${count} demo harvest lots to Firestore.`);
    } catch (err: any) {
      Alert.alert('Error', err?.message || 'Could not add sample crop listings.');
    } finally {
      setIsSeeding(false);
    }
  };

  const onRefresh = async () => {
    setRefreshing(true);
    await refreshData();
    setRefreshing(false);
  };

  const filteredCrops = crops.filter(c => {
    const matchesSearch =
      c.cropName.toLowerCase().includes(search.toLowerCase()) ||
      c.district.toLowerCase().includes(search.toLowerCase()) ||
      c.category.toLowerCase().includes(search.toLowerCase());

    const matchesStatus =
      selectedStatus === 'All' ? true : c.status === selectedStatus;

    return matchesSearch && matchesStatus;
  });

  return (
    <SafeAreaView style={styles.container} edges={['top']}>
      {/* Top Bar */}
      <View style={styles.header}>
        <Text style={styles.title}>My crops</Text>
        <TouchableOpacity
          style={styles.addBtn}
          onPress={() => router.push('/farmer/crop-add' as any)}
          activeOpacity={0.8}
        >
          <Ionicons name="add" size={16} color={Colors.white} />
          <Text style={styles.addBtnText}>Add crop</Text>
        </TouchableOpacity>
      </View>

      {/* Inventory Summary Strip */}
      <View style={styles.summaryStrip}>
        <View style={styles.summaryCell}>
          <Text style={styles.summaryValue}>{activeCount}</Text>
          <Text style={styles.summaryLabel}>Live lots</Text>
        </View>
        <View style={styles.summaryDivider} />
        <View style={styles.summaryCell}>
          <Text style={styles.summaryValue}>{totalOffers}</Text>
          <Text style={styles.summaryLabel}>Offers</Text>
        </View>
        <View style={styles.summaryDivider} />
        <View style={styles.summaryCell}>
          <Text style={styles.summaryValue}>{stockDisplay}</Text>
          <Text style={styles.summaryLabel}>Total stock</Text>
        </View>
      </View>

      {/* Underline Status Tabs */}
      <View style={styles.tabBar}>
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.tabRow}
        >
          {STATUS_TABS.map(tab => {
            const isSelected = selectedStatus === tab.key;
            const count = getTabCount(tab.key);
            return (
              <TouchableOpacity
                key={tab.key}
                style={[styles.tabItem, isSelected && styles.tabItemActive]}
                onPress={() => setSelectedStatus(tab.key)}
                activeOpacity={0.7}
              >
                <Text
                  style={[
                    styles.tabLabel,
                    isSelected && styles.tabLabelActive,
                    tab.key === 'Rescue Alert' && !isSelected && count > 0 && { color: '#B42318' },
                  ]}
                >
                  {tab.label}
                </Text>
                <Text style={[styles.tabCount, isSelected && styles.tabCountActive]}>
                  {count}
                </Text>
              </TouchableOpacity>
            );
          })}
        </ScrollView>
      </View>

      {/* Crop List */}
      <ScrollView
        contentContainerStyle={styles.listContainer}
        showsVerticalScrollIndicator={false}
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} />}
      >
        {/* Search Bar */}
        <View style={styles.searchBox}>
          <Ionicons name="search-outline" size={16} color={Colors.textMuted} />
          <TextInput
            style={styles.searchInput}
            placeholder="Search by crop, category, or district"
            placeholderTextColor={Colors.textMuted}
            value={search}
            onChangeText={setSearch}
          />
          {search ? (
            <TouchableOpacity onPress={() => setSearch('')} hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}>
              <Ionicons name="close-circle" size={16} color={Colors.textMuted} />
            </TouchableOpacity>
          ) : null}
        </View>

        {filteredCrops.length > 0 ? (
          <>
            <Text style={styles.resultMeta}>
              Showing {filteredCrops.length} {filteredCrops.length === 1 ? 'listing' : 'listings'}
            </Text>
            {filteredCrops.map(crop => (
              <CropCard key={crop.id} crop={crop} onDelete={deleteCrop} />
            ))}
          </>
        ) : (
          <View style={styles.emptyContainer}>
            <Ionicons name="leaf-outline" size={30} color={Colors.textMuted} style={{ marginBottom: 6 }} />
            <Text style={styles.emptyTitle}>
              {search || selectedStatus !== 'All' ? 'No matching listings' : 'No crops listed yet'}
            </Text>
            <Text style={styles.emptySubtitle}>
              {search || selectedStatus !== 'All'
                ? 'Try clearing your search or switching status tabs.'
                : 'Add your first harvest batch to start receiving offers from buyers.'}
            </Text>

            <TouchableOpacity
              style={styles.emptyAddBtn}
              onPress={() => router.push('/farmer/crop-add' as any)}
              activeOpacity={0.8}
            >
              <Ionicons name="add" size={16} color={Colors.white} />
              <Text style={styles.emptyAddBtnText}>Add listing</Text>
            </TouchableOpacity>

            {crops.length === 0 && user?.role === 'farmer' && (
              <TouchableOpacity
                style={[styles.emptyOutlineBtn, isSeeding && { opacity: 0.6 }]}
                onPress={handleSeedListings}
                disabled={isSeeding}
                activeOpacity={0.75}
              >
                <Text style={styles.emptyOutlineBtnText}>
                  {isSeeding ? 'Adding sample lots...' : 'Add 2 sample listings'}
                </Text>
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
    paddingBottom: 10,
    backgroundColor: Colors.white,
  },
  title: {
    fontSize: 22,
    fontWeight: '700',
    color: Colors.textDark,
    letterSpacing: -0.3,
  },
  addBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    backgroundColor: Colors.primary,
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 8,
  },
  addBtnText: {
    fontSize: 13,
    fontWeight: '600',
    color: Colors.white,
  },
  summaryStrip: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: Colors.white,
    paddingHorizontal: 18,
    paddingTop: 6,
    paddingBottom: 14,
  },
  summaryCell: {
    flex: 1,
    alignItems: 'center',
  },
  summaryValue: {
    fontSize: 17,
    fontWeight: '700',
    color: Colors.textDark,
  },
  summaryLabel: {
    fontSize: 11.5,
    color: Colors.textMuted,
    marginTop: 2,
    fontWeight: '500',
  },
  summaryDivider: {
    width: StyleSheet.hairlineWidth,
    height: 26,
    backgroundColor: Colors.border,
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
    maxWidth: 260,
    lineHeight: 19,
    marginBottom: 14,
  },
  emptyAddBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    backgroundColor: Colors.primary,
    paddingHorizontal: 18,
    paddingVertical: 10,
    borderRadius: 8,
  },
  emptyAddBtnText: {
    fontSize: 13.5,
    fontWeight: '600',
    color: Colors.white,
  },
  emptyOutlineBtn: {
    marginTop: 8,
    borderWidth: 1,
    borderColor: '#D5DDD3',
    backgroundColor: Colors.white,
    paddingHorizontal: 16,
    paddingVertical: 9,
    borderRadius: 8,
  },
  emptyOutlineBtnText: {
    fontSize: 13,
    fontWeight: '600',
    color: Colors.textDark,
  },
});
