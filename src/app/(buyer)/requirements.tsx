import React, { useState, useMemo } from 'react';
import {
  View,
  Text,
  StyleSheet,
  FlatList,
  TouchableOpacity,
  TextInput,
  RefreshControl,
  StatusBar,
  Alert,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import { useBuyer } from '../../context/BuyerContext';
import { useAuth } from '../../context/AuthContext';
import { seedBuyerSampleRequirements } from '../../services/seedService';
import { RequirementCard } from '../../components/buyer/RequirementCard';
import { Colors, Spacing, FontSize, BorderRadius, Shadows } from '../../constants/theme';

type StatusFilter = 'All' | 'Active' | 'Fulfilled' | 'Closed';

export default function BuyerRequirementsScreen() {
  const router = useRouter();
  const { user } = useAuth();
  const { requirements, isLoading, refreshData } = useBuyer();
  const [activeFilter, setActiveFilter] = useState<StatusFilter>('All');
  const [searchQuery, setSearchQuery] = useState('');
  const [refreshing, setRefreshing] = useState(false);
  const [isSeeding, setIsSeeding] = useState(false);

  const handleSeedRequirements = async () => {
    if (!user) {
      Alert.alert('Sign In Required', 'Please sign in as a buyer to add sample requirements.');
      return;
    }
    setIsSeeding(true);
    try {
      const count = await seedBuyerSampleRequirements(user);
      await refreshData();
      Alert.alert('Sample Requirements Added', `Posted ${count} demo purchase requirements to Firestore.`);
    } catch (err: any) {
      Alert.alert('Error', err?.message || 'Could not add sample requirements.');
    } finally {
      setIsSeeding(false);
    }
  };

  const onRefresh = async () => {
    setRefreshing(true);
    await refreshData();
    setRefreshing(false);
  };

  const filteredRequirements = useMemo(() => {
    return requirements.filter((item) => {
      const matchesFilter = activeFilter === 'All' || item.status === activeFilter;
      const matchesSearch =
        item.cropName.toLowerCase().includes(searchQuery.toLowerCase()) ||
        item.preferredDistrict.toLowerCase().includes(searchQuery.toLowerCase()) ||
        item.category.toLowerCase().includes(searchQuery.toLowerCase());
      return matchesFilter && matchesSearch;
    });
  }, [requirements, activeFilter, searchQuery]);

  const activeCount = requirements.filter((r) => r.status === 'Active').length;
  const fulfilledCount = requirements.filter((r) => r.status === 'Fulfilled').length;
  const closedCount = requirements.filter((r) => r.status === 'Closed').length;

  const filters: { key: StatusFilter; label: string; count: number }[] = [
    { key: 'All', label: 'All', count: requirements.length },
    { key: 'Active', label: 'Active', count: activeCount },
    { key: 'Fulfilled', label: 'Fulfilled', count: fulfilledCount },
    { key: 'Closed', label: 'Closed', count: closedCount },
  ];

  return (
    <SafeAreaView style={styles.safeArea} edges={['top', 'left', 'right']}>
      <StatusBar barStyle="dark-content" />

      {/* Screen Header */}
      <View style={styles.header}>
        <View style={styles.headerTop}>
          <View style={{ flex: 1, paddingRight: 10 }}>
            <Text style={styles.headerTitle}>Requirements</Text>
            <Text style={styles.headerSubtitle}>Post what you need to buy from farmers</Text>
          </View>
          <TouchableOpacity
            style={styles.postBtn}
            onPress={() => router.push('/buyer/requirement-post' as any)}
            activeOpacity={0.8}
          >
            <Ionicons name="add" size={16} color="#FFFFFF" />
            <Text style={styles.postBtnText}>Post new</Text>
          </TouchableOpacity>
        </View>

        {/* Search Bar */}
        <View style={styles.searchBox}>
          <Ionicons name="search-outline" size={18} color={Colors.textMuted} />
          <TextInput
            style={styles.searchInput}
            placeholder="Search by crop, district or category..."
            placeholderTextColor={Colors.textMuted}
            value={searchQuery}
            onChangeText={setSearchQuery}
          />
          {searchQuery ? (
            <TouchableOpacity onPress={() => setSearchQuery('')}>
              <Ionicons name="close-circle" size={18} color={Colors.textMuted} />
            </TouchableOpacity>
          ) : null}
        </View>
      </View>

      {/* Filter Tabs */}
      <View style={styles.filterBar}>
        {filters.map((f) => {
          const isSelected = activeFilter === f.key;
          return (
            <TouchableOpacity
              key={f.key}
              style={[styles.filterChip, isSelected && styles.filterChipActive]}
              onPress={() => setActiveFilter(f.key)}
              activeOpacity={0.8}
            >
              <Text style={[styles.filterChipText, isSelected && styles.filterChipTextActive]}>
                {f.label}
              </Text>
              <View style={[styles.badge, isSelected && styles.badgeActive]}>
                <Text style={[styles.badgeText, isSelected && styles.badgeTextActive]}>
                  {f.count}
                </Text>
              </View>
            </TouchableOpacity>
          );
        })}
      </View>

      {/* Requirements List */}
      <FlatList
        style={{ flex: 1, backgroundColor: Colors.background }}
        data={filteredRequirements}
        keyExtractor={(item) => item.id}
        renderItem={({ item }) => <RequirementCard requirement={item} />}
        contentContainerStyle={styles.listContent}
        showsVerticalScrollIndicator={false}
        refreshControl={
          <RefreshControl
            refreshing={refreshing || isLoading}
            onRefresh={onRefresh}
            colors={[Colors.secondary]}
          />
        }
        ListEmptyComponent={
          <View style={styles.emptyContainer}>
            <View style={styles.emptyIconCircle}>
              <Ionicons name="document-text-outline" size={48} color={Colors.secondary} />
            </View>
            <Text style={styles.emptyTitle}>
              {searchQuery ? 'No matching requirements found' : 'No requirements posted yet'}
            </Text>
            <Text style={styles.emptySubtitle}>
              {searchQuery
                ? 'Try adjusting your search criteria or clearing filters.'
                : 'Post your demand specifications so local farmers can reach out with offers directly.'}
            </Text>
            <TouchableOpacity
              style={styles.emptyActionBtn}
              onPress={() => router.push('/buyer/requirement-post' as any)}
            >
              <Ionicons name="add-circle-outline" size={18} color="#FFFFFF" />
              <Text style={styles.emptyActionText}>Create Purchase Requirement</Text>
            </TouchableOpacity>

            {requirements.length === 0 && user?.role === 'buyer' && (
              <TouchableOpacity
                style={[styles.emptyActionBtn, { backgroundColor: Colors.primary, marginTop: 10, opacity: isSeeding ? 0.6 : 1 }]}
                onPress={handleSeedRequirements}
                disabled={isSeeding}
              >
                <Ionicons name="cloud-upload-outline" size={18} color="#FFFFFF" />
                <Text style={styles.emptyActionText}>
                  {isSeeding ? 'Adding...' : 'Load 2 Sample Requirements'}
                </Text>
              </TouchableOpacity>
            )}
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
    paddingTop: 14,
    paddingBottom: 12,
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: Colors.border,
  },
  headerTop: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 10,
  },
  headerTitle: {
    fontSize: 20,
    fontWeight: '700',
    color: Colors.textDark,
    letterSpacing: -0.2,
  },
  headerSubtitle: {
    fontSize: 12.5,
    color: Colors.textSecondary,
    marginTop: 2,
  },
  postBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: Colors.primary,
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 8,
    gap: 4,
  },
  postBtnText: {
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
    height: 42,
    gap: 8,
  },
  searchInput: {
    flex: 1,
    fontSize: FontSize.sm,
    color: Colors.text,
  },
  filterBar: {
    flexDirection: 'row',
    paddingHorizontal: Spacing.lg,
    paddingVertical: Spacing.sm,
    backgroundColor: '#FFFFFF',
    borderBottomWidth: 1,
    borderBottomColor: Colors.border,
    gap: Spacing.xs,
  },
  filterChip: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: Spacing.sm,
    paddingVertical: 6,
    borderRadius: BorderRadius.full,
    backgroundColor: Colors.background,
    borderWidth: 1,
    borderColor: Colors.border,
    gap: 4,
  },
  filterChipActive: {
    backgroundColor: Colors.farmerBg,
    borderColor: Colors.secondary,
  },
  filterChipText: {
    fontSize: FontSize.xs,
    color: Colors.textSecondary,
    fontWeight: '600',
  },
  filterChipTextActive: {
    color: Colors.primary,
    fontWeight: '700',
  },
  badge: {
    backgroundColor: Colors.border,
    paddingHorizontal: 5,
    paddingVertical: 1,
    borderRadius: 8,
  },
  badgeActive: {
    backgroundColor: Colors.secondary,
  },
  badgeText: {
    fontSize: 10,
    fontWeight: '700',
    color: Colors.textSecondary,
  },
  badgeTextActive: {
    color: '#FFFFFF',
  },
  listContent: {
    padding: Spacing.lg,
    gap: Spacing.md,
    paddingBottom: Spacing.xxl,
  },
  emptyContainer: {
    paddingVertical: Spacing.xxl * 1.5,
    paddingHorizontal: Spacing.xl,
    alignItems: 'center',
  },
  emptyIconCircle: {
    width: 80,
    height: 80,
    borderRadius: 40,
    backgroundColor: Colors.farmerBg,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: Spacing.md,
  },
  emptyTitle: {
    fontSize: FontSize.lg,
    fontWeight: '700',
    color: Colors.text,
    textAlign: 'center',
    marginBottom: Spacing.xs,
  },
  emptySubtitle: {
    fontSize: FontSize.sm,
    color: Colors.textSecondary,
    textAlign: 'center',
    lineHeight: 20,
    marginBottom: Spacing.lg,
  },
  emptyActionBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: Colors.primary,
    paddingVertical: Spacing.sm + 2,
    paddingHorizontal: Spacing.lg,
    borderRadius: BorderRadius.md,
    gap: Spacing.xs,
  },
  emptyActionText: {
    color: '#FFFFFF',
    fontWeight: '700',
    fontSize: FontSize.sm,
  },
});
